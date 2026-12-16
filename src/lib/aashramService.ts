/**
 * aashramService.ts — Server side logic for Aashram registration,
 * attendance, statistics, Excel export and the daily email report.
 */
import ExcelJS from 'exceljs';
import { connectDB } from '@/lib/mongodb';
import { AashramParticipant, type IAashramParticipant } from '@/models/AashramParticipant';
import { AashramAttendance } from '@/models/AashramAttendance';
import { AashramMeta } from '@/models/AashramMeta';
import { sendAashramReportEmail } from '@/lib/email';
import {
  AASHRAM_DEFAULT_REPORT_EMAILS,
  AASHRAM_GAME_DATES,
  AASHRAM_MAX_REGISTRATIONS,
  AASHRAM_PHASE_ONE_DATES,
  AASHRAM_PHASE_TWO_DATES,
  AASHRAM_REPORTS,
  AASHRAM_RESET_LOCK_DATE,
  AASHRAM_SESSIONS,
  PHASE_ONE_TEAMS,
  PHASE_TWO_TEAMS,
  activeTeamFor,
  assignTeams,
  formatAashramId,
  formatDisplayDate,
  formatSessionTime,
  getSession,
  isPhaseTwo,
  istParts,
  normalisePhone,
  teamLabel,
} from '@/lib/aashram';

export class AashramError extends Error {
  status: number;
  code: string;
  constructor(code: string, message: string, status = 400) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

function publicParticipant(p: IAashramParticipant, isoDate: string) {
  const team = activeTeamFor(p, isoDate);
  return {
    aashramId: p.aashramId,
    name: p.name,
    team,
    teamLabel: teamLabel(team),
    phase: isPhaseTwo(isoDate) ? 2 : 1,
  };
}

/* ── Registration ── */

export interface RegisterInput {
  name: string;
  age: number;
  city: string;
  phone: string;
}

export async function registerParticipant(input: RegisterInput) {
  await connectDB();
  const phone = normalisePhone(input.phone);
  if (!phone) throw new AashramError('invalid_phone', 'Please enter a valid phone number.');

  const name = input.name.trim().replace(/\s+/g, ' ');
  const city = input.city.trim().replace(/\s+/g, ' ');
  const age = Math.round(Number(input.age));
  if (!name) throw new AashramError('invalid_name', 'Please enter your name.');
  if (!city) throw new AashramError('invalid_city', 'Please enter your city.');
  if (!Number.isFinite(age) || age < 1 || age > 120) {
    throw new AashramError('invalid_age', 'Please enter a valid age.');
  }

  const today = istParts().date;
  const existing = await AashramParticipant.findOne({ phone });
  if (existing) {
    return { alreadyRegistered: true, participant: publicParticipant(existing, today) };
  }

  const total = await AashramParticipant.countDocuments();
  if (total >= AASHRAM_MAX_REGISTRATIONS) {
    throw new AashramError('full', 'Registrations are now full. Please contact the help desk.', 409);
  }

  const counter = await AashramMeta.findOneAndUpdate(
    { key: 'counter' },
    { $inc: { seq: 1 } },
    { upsert: true, new: true }
  );
  const sequence = counter.seq ?? 1;
  const teams = assignTeams(sequence);

  try {
    const created = await AashramParticipant.create({
      aashramId: formatAashramId(sequence),
      sequence,
      name,
      age,
      city,
      phone,
      ...teams,
    });
    return { alreadyRegistered: false, participant: publicParticipant(created, today) };
  } catch (err: unknown) {
    if ((err as { code?: number }).code === 11000) {
      const again = await AashramParticipant.findOne({ phone });
      if (again) return { alreadyRegistered: true, participant: publicParticipant(again, today) };
    }
    throw err;
  }
}

/* ── Attendance ── */

export async function checkIn(sessionSlug: string, rawPhone: string) {
  await connectDB();
  const session = getSession(sessionSlug);
  if (!session) throw new AashramError('invalid_session', 'This session QR code is not valid.', 404);
  const phone = normalisePhone(rawPhone);
  if (!phone) throw new AashramError('invalid_phone', 'Please enter a valid phone number.');

  const participant = await AashramParticipant.findOne({ phone });
  if (!participant) {
    throw new AashramError(
      'not_registered',
      'This number is not registered yet. Please register first at the help desk.',
      404
    );
  }

  const { date, time } = istParts();
  const team = activeTeamFor(participant, date);
  const base = {
    ...publicParticipant(participant, date),
    session: session.name,
    sessionTime: formatSessionTime(session.start),
    date,
    displayDate: formatDisplayDate(date),
  };

  const already = await AashramAttendance.findOne({ participant: participant._id, date, session: session.slug });
  if (already) return { alreadyMarked: true, ...base, time: already.time };

  try {
    await AashramAttendance.create({
      participant: participant._id,
      aashramId: participant.aashramId,
      name: participant.name,
      phone: participant.phone,
      age: participant.age,
      city: participant.city,
      team,
      date,
      time,
      session: session.slug,
    });
  } catch (err: unknown) {
    if ((err as { code?: number }).code !== 11000) throw err;
    return { alreadyMarked: true, ...base, time };
  }
  return { alreadyMarked: false, ...base, time };
}

export async function findMyTeam(rawPhone: string) {
  await connectDB();
  const phone = normalisePhone(rawPhone);
  if (!phone) throw new AashramError('invalid_phone', 'Please enter a valid phone number.');
  const participant = await AashramParticipant.findOne({ phone });
  if (!participant) {
    throw new AashramError('not_registered', 'This number is not registered yet.', 404);
  }
  const { date } = istParts();
  return { ...publicParticipant(participant, date), displayDate: formatDisplayDate(date) };
}

/* ── Statistics ── */

function teamsForDate(date: string) {
  return isPhaseTwo(date) ? PHASE_TWO_TEAMS : PHASE_ONE_TEAMS;
}

export async function getStats(date: string) {
  await connectDB();
  const teams = teamsForDate(date);
  const phaseDates = isPhaseTwo(date) ? AASHRAM_PHASE_TWO_DATES : AASHRAM_PHASE_ONE_DATES;
  const teamField = isPhaseTwo(date) ? '$teamPhaseTwo' : '$teamPhaseOne';

  const [totalRegistered, teamMembers, daily, cumulative] = await Promise.all([
    AashramParticipant.countDocuments(),
    AashramParticipant.aggregate([{ $group: { _id: teamField, count: { $sum: 1 } } }]),
    AashramAttendance.aggregate([
      { $match: { date } },
      { $group: { _id: { session: '$session', team: '$team' }, count: { $sum: 1 } } },
    ]),
    AashramAttendance.aggregate([
      { $match: { date: { $in: phaseDates.filter((d) => d <= date) } } },
      { $group: { _id: '$team', count: { $sum: 1 } } },
    ]),
  ]);

  const memberMap = Object.fromEntries(teamMembers.map((t: { _id: string; count: number }) => [t._id, t.count]));
  const cumulativeMap = Object.fromEntries(cumulative.map((t: { _id: string; count: number }) => [t._id, t.count]));

  const sessions = AASHRAM_SESSIONS.map((s) => {
    const byTeam: Record<string, number> = {};
    let total = 0;
    for (const t of teams) {
      const found = daily.find(
        (d: { _id: { session: string; team: string }; count: number }) =>
          d._id.session === s.slug && d._id.team === t.key
      );
      byTeam[t.key] = found ? found.count : 0;
      total += byTeam[t.key];
    }
    return { slug: s.slug, name: s.name, time: formatSessionTime(s.start), start: s.start, byTeam, total };
  });

  const teamRows = teams.map((t) => ({
    key: t.key,
    label: t.label,
    members: memberMap[t.key] ?? 0,
    today: sessions.reduce((sum, s) => sum + (s.byTeam[t.key] ?? 0), 0),
    overall: cumulativeMap[t.key] ?? 0,
  }));

  const leader = (field: 'today' | 'overall') => {
    const max = Math.max(...teamRows.map((t) => t[field]));
    if (max <= 0) return null;
    return teamRows.filter((t) => t[field] === max).map((t) => t.label).join(' and ');
  };

  return {
    date,
    displayDate: formatDisplayDate(date),
    phase: isPhaseTwo(date) ? 2 : 1,
    totalRegistered,
    maxRegistrations: AASHRAM_MAX_REGISTRATIONS,
    totalToday: teamRows.reduce((sum, t) => sum + t.today, 0),
    teams: teamRows,
    sessions,
    topTeamToday: leader('today'),
    overallLeader: leader('overall'),
    gameDates: AASHRAM_GAME_DATES,
  };
}

export async function listParticipants(search: string, page: number, limit: number) {
  await connectDB();
  const q = search.trim();
  const filter = q
    ? {
        $or: [
          { name: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } },
          { phone: { $regex: q.replace(/\D/g, '') || '^$' } },
          { aashramId: { $regex: q.replace(/[^A-Za-z0-9]/g, ''), $options: 'i' } },
          { city: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } },
        ],
      }
    : {};
  const [items, total] = await Promise.all([
    AashramParticipant.find(filter).sort({ sequence: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    AashramParticipant.countDocuments(filter),
  ]);
  const today = istParts().date;
  return {
    total,
    page,
    limit,
    items: items.map((p) => ({
      _id: String(p._id),
      aashramId: p.aashramId,
      name: p.name,
      age: p.age,
      city: p.city,
      phone: p.phone,
      teamPhaseOne: p.teamPhaseOne,
      teamPhaseTwo: p.teamPhaseTwo,
      currentTeam: activeTeamFor(p, today),
      createdAt: p.createdAt,
    })),
  };
}

export async function deleteParticipant(id: string) {
  await connectDB();
  const { date } = istParts();
  if (date >= AASHRAM_RESET_LOCK_DATE) {
    throw new AashramError('locked', 'Deleting is switched off once the event has started.', 403);
  }
  await AashramAttendance.deleteMany({ participant: id });
  await AashramParticipant.deleteOne({ _id: id });
}

export async function resetAllData() {
  await connectDB();
  const { date } = istParts();
  if (date >= AASHRAM_RESET_LOCK_DATE) {
    throw new AashramError('locked', 'Reset is switched off once the event has started.', 403);
  }
  await Promise.all([
    AashramAttendance.deleteMany({}),
    AashramParticipant.deleteMany({}),
    AashramMeta.deleteMany({ key: { $ne: 'settings' } }),
  ]);
}

/* ── Settings ── */

export async function getReportEmails(): Promise<string[]> {
  await connectDB();
  const settings = await AashramMeta.findOne({ key: 'settings' });
  return settings?.reportEmails?.length ? settings.reportEmails : AASHRAM_DEFAULT_REPORT_EMAILS;
}

export async function setReportEmails(emails: string[]): Promise<string[]> {
  await connectDB();
  const clean = Array.from(
    new Set(emails.map((e) => e.trim().toLowerCase()).filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)))
  );
  if (!clean.length) throw new AashramError('invalid_emails', 'Add at least one valid email.');
  await AashramMeta.findOneAndUpdate({ key: 'settings' }, { reportEmails: clean }, { upsert: true });
  return clean;
}

/* ── Excel ── */

const HEADER_FILL: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2D2986' } };

function styleHeader(sheet: ExcelJS.Worksheet) {
  const row = sheet.getRow(1);
  row.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  row.fill = HEADER_FILL;
  row.alignment = { vertical: 'middle' };
  row.height = 22;
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
}

async function addAttendanceSheet(wb: ExcelJS.Workbook, name: string, filter: Record<string, unknown>) {
  const sheet = wb.addWorksheet(name);
  sheet.columns = [
    { header: 'Date', key: 'date', width: 14 },
    { header: 'Session', key: 'session', width: 30 },
    { header: 'Time', key: 'time', width: 10 },
    { header: 'ID', key: 'aashramId', width: 10 },
    { header: 'Name', key: 'name', width: 28 },
    { header: 'Phone', key: 'phone', width: 16 },
    { header: 'Age', key: 'age', width: 8 },
    { header: 'City', key: 'city', width: 18 },
    { header: 'Team', key: 'team', width: 14 },
  ];
  const order = Object.fromEntries(AASHRAM_SESSIONS.map((s, i) => [s.slug, i]));
  const rows = await AashramAttendance.find(filter).lean();
  rows.sort((a, b) =>
    a.date === b.date ? (order[a.session] ?? 0) - (order[b.session] ?? 0) || a.time.localeCompare(b.time) : a.date.localeCompare(b.date)
  );
  for (const r of rows) {
    sheet.addRow({
      date: r.date,
      session: getSession(r.session)?.name ?? r.session,
      time: r.time,
      aashramId: r.aashramId,
      name: r.name,
      phone: r.phone,
      age: r.age,
      city: r.city,
      team: teamLabel(r.team),
    });
  }
  styleHeader(sheet);
  sheet.autoFilter = { from: 'A1', to: 'I1' };
}

async function addParticipantsSheet(wb: ExcelJS.Workbook) {
  const sheet = wb.addWorksheet('Registrations');
  sheet.columns = [
    { header: 'ID', key: 'aashramId', width: 10 },
    { header: 'Name', key: 'name', width: 28 },
    { header: 'Phone', key: 'phone', width: 16 },
    { header: 'Age', key: 'age', width: 8 },
    { header: 'City', key: 'city', width: 18 },
    { header: 'Team 19 to 21 Dec', key: 'one', width: 18 },
    { header: 'Team 22 to 24 Dec', key: 'two', width: 18 },
    { header: 'Registered On', key: 'registered', width: 20 },
  ];
  const people = await AashramParticipant.find().sort({ sequence: 1 }).lean();
  for (const p of people) {
    const when = istParts(new Date(p.createdAt));
    sheet.addRow({
      aashramId: p.aashramId,
      name: p.name,
      phone: p.phone,
      age: p.age,
      city: p.city,
      one: teamLabel(p.teamPhaseOne),
      two: teamLabel(p.teamPhaseTwo),
      registered: `${when.date} ${when.time}`,
    });
  }
  styleHeader(sheet);
  sheet.autoFilter = { from: 'A1', to: 'H1' };
}

function addSummarySheet(wb: ExcelJS.Workbook, stats: Awaited<ReturnType<typeof getStats>>) {
  const sheet = wb.addWorksheet('Summary');
  sheet.columns = [{ width: 32 }, ...stats.teams.map(() => ({ width: 14 })), { width: 12 }];
  sheet.addRow([`Aashram Attendance, ${stats.displayDate}`]).font = { bold: true, size: 14 };
  sheet.addRow([]);
  sheet.addRow(['Total registered', stats.totalRegistered]);
  sheet.addRow(['Total attendance today', stats.totalToday]);
  sheet.addRow(['Top team today', stats.topTeamToday ?? 'None yet']);
  sheet.addRow(['Overall leader so far', stats.overallLeader ?? 'None yet']);
  sheet.addRow([]);
  const head = sheet.addRow(['Session', ...stats.teams.map((t) => t.label), 'Total']);
  head.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  head.fill = HEADER_FILL;
  for (const s of stats.sessions) {
    sheet.addRow([`${s.name} (${s.time})`, ...stats.teams.map((t) => s.byTeam[t.key] ?? 0), s.total]);
  }
  const total = sheet.addRow(['Total today', ...stats.teams.map((t) => t.today), stats.totalToday]);
  total.font = { bold: true };
  sheet.addRow(['Overall in this round', ...stats.teams.map((t) => t.overall)]).font = { bold: true };
  sheet.addRow(['Team members', ...stats.teams.map((t) => t.members)]);
}

export async function buildWorkbook(date?: string): Promise<Buffer> {
  await connectDB();
  const wb = new ExcelJS.Workbook();
  wb.creator = 'PropelusAI';
  wb.created = new Date();
  if (date) {
    addSummarySheet(wb, await getStats(date));
    await addAttendanceSheet(wb, 'Attendance', { date });
  } else {
    await addAttendanceSheet(wb, 'All Attendance', {});
  }
  await addParticipantsSheet(wb);
  const out = await wb.xlsx.writeBuffer();
  return Buffer.from(out as ArrayBuffer);
}

/* ── Daily email report ── */

const TEAM_SWATCH: Record<string, string> = {
  red: '#c62828',
  orange: '#f28c28',
  yellow: '#f6c33b',
  green: '#2e7d4f',
  'sky-blue': '#6ec1ea',
  'navy-blue': '#1f2f6b',
  purple: '#6b3fa0',
  pink: '#ec6fa8',
};

function esc(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function reportHtml(stats: Awaited<ReturnType<typeof getStats>>, label: string, dashboardUrl: string, site: string) {
  const cell = 'padding:10px 12px;border-bottom:1px solid #ece7dc;font-size:14px;color:#2b2540;';
  const head = 'padding:10px 12px;font-size:12px;letter-spacing:0.06em;text-transform:uppercase;color:#7a6f57;text-align:left;border-bottom:1px solid #d9cfb8;';
  const teamCards = stats.teams
    .map(
      (t) => `<td style="padding:6px;width:25%;"><div style="background:#ffffff;border:1px solid #ece7dc;border-radius:12px;padding:14px;">
        <div style="width:28px;height:6px;border-radius:3px;background:${TEAM_SWATCH[t.key]};margin-bottom:10px;"></div>
        <div style="font-size:13px;color:#7a6f57;">${esc(t.label)}</div>
        <div style="font-size:24px;font-weight:600;color:#1e1b5e;">${t.today}</div>
        <div style="font-size:12px;color:#9a8f77;">Overall ${t.overall}</div></div></td>`
    )
    .join('');
  const sessionRows = stats.sessions
    .map(
      (s) => `<tr><td style="${cell}">${esc(s.name)}<div style="font-size:12px;color:#9a8f77;">${s.time}</div></td>${stats.teams
        .map((t) => `<td style="${cell}text-align:center;">${s.byTeam[t.key] ?? 0}</td>`)
        .join('')}<td style="${cell}text-align:center;font-weight:600;">${s.total}</td></tr>`
    )
    .join('');
  return `<!DOCTYPE html><html><body style="margin:0;background:#faf7f0;font-family:Georgia,'Times New Roman',serif;">
  <div style="max-width:640px;margin:0 auto;padding:32px 16px;">
    <div style="text-align:center;margin-bottom:24px;">
      <img src="${site}/aashram/guruji.jpg" width="84" height="84" alt="" style="display:block;margin:0 auto 12px;border-radius:50%;border:2px solid #c9a458;">
      <div style="font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:bold;letter-spacing:0.18em;color:#3e2a9e;">OM SIDDHESHWAR BRAHMRISHI AASHRAM</div>
      <div style="font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:0.2em;text-transform:uppercase;color:#b8893a;margin-top:10px;">${esc(label)}</div>
      <h1 style="margin:8px 0 4px;font-size:30px;font-weight:normal;color:#241a5c;">Attendance Report</h1>
      <div style="font-size:15px;color:#7a6f57;">${esc(stats.displayDate)}</div>
    </div>
    <table role="presentation" width="100%" style="border-collapse:collapse;margin-bottom:8px;font-family:Arial,Helvetica,sans-serif;"><tr>
      <td style="padding:6px;width:33%;"><div style="background:#241a5c;border-radius:12px;padding:16px;color:#ffffff;"><div style="font-size:12px;opacity:0.75;">Registered</div><div style="font-size:26px;font-weight:600;">${stats.totalRegistered}</div></div></td>
      <td style="padding:6px;width:33%;"><div style="background:#241a5c;border-radius:12px;padding:16px;color:#ffffff;"><div style="font-size:12px;opacity:0.75;">Attendance today</div><div style="font-size:26px;font-weight:600;">${stats.totalToday}</div></div></td>
      <td style="padding:6px;width:33%;"><div style="background:#3e2a9e;border-radius:12px;padding:16px;color:#ffffff;"><div style="font-size:12px;opacity:0.85;">Top team today</div><div style="font-size:20px;font-weight:600;">${esc(stats.topTeamToday ?? 'None yet')}</div></div></td>
    </tr></table>
    <table role="presentation" width="100%" style="border-collapse:collapse;margin-bottom:20px;font-family:Arial,Helvetica,sans-serif;"><tr>${teamCards}</tr></table>
    <div style="background:#ffffff;border:1px solid #ece7dc;border-radius:14px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;">
      <table role="presentation" width="100%" style="border-collapse:collapse;">
        <tr><th style="${head}">Session</th>${stats.teams.map((t) => `<th style="${head}text-align:center;">${esc(t.label)}</th>`).join('')}<th style="${head}text-align:center;">Total</th></tr>
        ${sessionRows}
      </table>
    </div>
    <p style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#2b2540;margin:20px 4px 6px;">Overall leader so far in this round: <strong>${esc(stats.overallLeader ?? 'None yet')}</strong></p>
    <p style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#7a6f57;margin:6px 4px;">The full list of every entry is attached as an Excel file.</p>
    <div style="text-align:center;margin:28px 0;"><a href="${dashboardUrl}" style="display:inline-block;background:#3e2a9e;color:#ffffff;text-decoration:none;padding:12px 26px;border-radius:999px;font-family:Arial,Helvetica,sans-serif;font-size:14px;">Open live dashboard</a></div>
    <div style="text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#9a8f77;">Powered by <a href="https://www.propelusai.com" style="color:#3e2a9e;font-weight:bold;text-decoration:none;">PropelusAI</a></div>
  </div></body></html>`;
}

export async function sendReport(date: string, label: string) {
  const [stats, emails, workbook] = await Promise.all([getStats(date), getReportEmails(), buildWorkbook(date)]);
  const site = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.propelusai.com').replace(/\/$/, '');
  const dashboardUrl = `${site}/propelusaiadmin279#/aashram`;
  const subject = `Aashram ${label}, ${stats.displayDate}`;
  const text = [
    `Aashram ${label}, ${stats.displayDate}`,
    `Registered: ${stats.totalRegistered}`,
    `Attendance today: ${stats.totalToday}`,
    ...stats.teams.map((t) => `${t.label}: ${t.today} today, ${t.overall} overall`),
    `Top team today: ${stats.topTeamToday ?? 'None yet'}`,
    `Overall leader: ${stats.overallLeader ?? 'None yet'}`,
    `Live dashboard: ${dashboardUrl}`,
  ].join('\n');
  const ok = await sendAashramReportEmail({
    to: emails,
    subject,
    html: reportHtml(stats, label, dashboardUrl, site),
    text,
    attachment: {
      filename: `aashram-attendance-${date}.xlsx`,
      content: workbook.toString('base64'),
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    },
  });
  if (!ok) throw new AashramError('email_failed', 'The report email could not be sent. Check the email settings.', 502);
  return { sentTo: emails, subject };
}

/* Called every minute by the scheduler. Sends each report once per game day. */
export async function runScheduledReports() {
  const { date, time } = istParts();
  if (!AASHRAM_GAME_DATES.includes(date)) return;
  await connectDB();
  for (const slot of AASHRAM_REPORTS) {
    const [sh, sm] = slot.time.split(':').map(Number);
    const [th, tm] = time.split(':').map(Number);
    const diff = th * 60 + tm - (sh * 60 + sm);
    if (diff < 0 || diff > 45) continue;
    const key = `report:${date}:${slot.key}`;
    try {
      await AashramMeta.create({ key, sentAt: new Date() });
    } catch (err: unknown) {
      if ((err as { code?: number }).code === 11000) continue;
      throw err;
    }
    try {
      await sendReport(date, slot.label);
    } catch (err) {
      console.error(`Aashram ${slot.key} report failed:`, err);
      await AashramMeta.deleteOne({ key });
    }
  }
}
