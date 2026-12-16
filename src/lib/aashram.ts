/**
 * aashram.ts — Shared configuration and helpers for the Aashram retreat
 * registration and attendance system.
 */

export const AASHRAM_TIMEZONE = 'Asia/Kolkata';
export const AASHRAM_MAX_REGISTRATIONS = 800;
export const AASHRAM_TEAM_SIZE = 200;
export const AASHRAM_ID_PREFIX = 'ASH';

/* Game days. Phase one uses the first set of colours, phase two the second. */
export const AASHRAM_PHASE_ONE_DATES = ['2026-12-19', '2026-12-20', '2026-12-21'];
export const AASHRAM_PHASE_TWO_DATES = ['2026-12-22', '2026-12-23', '2026-12-24'];
export const AASHRAM_GAME_DATES = [...AASHRAM_PHASE_ONE_DATES, ...AASHRAM_PHASE_TWO_DATES];
export const AASHRAM_PHASE_TWO_START = AASHRAM_PHASE_TWO_DATES[0];

/* Data reset is allowed only before registrations open at the venue. */
export const AASHRAM_RESET_LOCK_DATE = '2026-12-18';

export const AASHRAM_DEFAULT_REPORT_EMAILS = [
  'raghav.dubey@propelusai.com',
  'namratha.mehta9@gmail.com',
];

export type TeamKey =
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'sky-blue'
  | 'navy-blue'
  | 'purple'
  | 'pink';

export interface TeamInfo {
  key: TeamKey;
  label: string;
}

export const PHASE_ONE_TEAMS: TeamInfo[] = [
  { key: 'red', label: 'Red' },
  { key: 'orange', label: 'Orange' },
  { key: 'yellow', label: 'Yellow' },
  { key: 'green', label: 'Green' },
];

export const PHASE_TWO_TEAMS: TeamInfo[] = [
  { key: 'sky-blue', label: 'Sky Blue' },
  { key: 'navy-blue', label: 'Navy Blue' },
  { key: 'purple', label: 'Purple' },
  { key: 'pink', label: 'Pink' },
];

export const ALL_TEAMS: TeamInfo[] = [...PHASE_ONE_TEAMS, ...PHASE_TWO_TEAMS];

export function teamLabel(key: string): string {
  return ALL_TEAMS.find((t) => t.key === key)?.label ?? key;
}

export interface SessionInfo {
  slug: string;
  name: string;
  start: string; // HH:mm, IST
  durationMinutes: number;
}

export const AASHRAM_SESSIONS: SessionInfo[] = [
  { slug: 'siddhasana-yoga', name: 'Siddhasana Yoga', start: '07:00', durationMinutes: 60 },
  { slug: 'pooja', name: 'Pooja', start: '09:30', durationMinutes: 60 },
  { slug: 'awaken-first-session', name: 'Awaken First Session', start: '11:00', durationMinutes: 60 },
  { slug: 'mantra-vibes', name: 'Mantra Vibes', start: '15:00', durationMinutes: 30 },
  { slug: 'divine-game-zone', name: 'Divine Game Zone', start: '15:30', durationMinutes: 60 },
  { slug: 'ashtalakshmi-talent-fiesta', name: 'Ashtalakshmi Talent Fiesta', start: '16:30', durationMinutes: 60 },
  { slug: 'the-grand-divine-evening', name: 'The Grand Divine Evening', start: '19:00', durationMinutes: 60 },
];

export function getSession(slug: string): SessionInfo | undefined {
  return AASHRAM_SESSIONS.find((s) => s.slug === slug);
}

export function formatSessionTime(start: string): string {
  const [h, m] = start.split(':').map(Number);
  const suffix = h >= 12 ? 'pm' : 'am';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${hour} ${suffix}` : `${hour}:${String(m).padStart(2, '0')} ${suffix}`;
}

/* Report schedule, IST. The 6:30 pm report covers sessions that started before it. */
export const AASHRAM_REPORTS = [
  { key: 'evening', time: '18:30', label: 'Evening Report' },
  { key: 'final', time: '19:30', label: 'Final Report' },
] as const;

/* ── Time helpers (always IST, independent of server timezone) ── */

export function istParts(date: Date = new Date()): { date: string; time: string } {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: AASHRAM_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = Object.fromEntries(fmt.formatToParts(date).map((p) => [p.type, p.value]));
  const hour = parts.hour === '24' ? '00' : parts.hour;
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${hour}:${parts.minute}` };
}

export function formatDisplayDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12));
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

export function isPhaseTwo(isoDate: string): boolean {
  return isoDate >= AASHRAM_PHASE_TWO_START;
}

/* ── Team assignment ──
 * Registration number n (starting at 0) gets phase one team n mod 4.
 * Phase two team is (n + floor(n / 4)) mod 4, which keeps all four teams
 * equal and spreads every phase one team evenly across the new teams.
 */
export function assignTeams(sequence: number): { teamPhaseOne: TeamKey; teamPhaseTwo: TeamKey } {
  const n = sequence - 1;
  const one = ((n % 4) + 4) % 4;
  const two = (n + Math.floor(n / 4)) % 4;
  return { teamPhaseOne: PHASE_ONE_TEAMS[one].key, teamPhaseTwo: PHASE_TWO_TEAMS[two].key };
}

export function activeTeamFor(
  participant: { teamPhaseOne: string; teamPhaseTwo: string },
  isoDate: string
): string {
  return isPhaseTwo(isoDate) ? participant.teamPhaseTwo : participant.teamPhaseOne;
}

export function formatAashramId(sequence: number): string {
  return `${AASHRAM_ID_PREFIX}${String(sequence).padStart(4, '0')}`;
}

/* ── Phone normalisation ── */
export function normalisePhone(raw: string): string | null {
  const digits = (raw || '').replace(/\D/g, '');
  let d = digits;
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  if (d.length === 10 && /^[6-9]/.test(d)) return d;
  if (digits.length >= 10 && digits.length <= 15 && !/^(91|0)/.test(digits)) return digits;
  return null;
}

export function sessionStatusAt(
  session: SessionInfo,
  time: string
): 'upcoming' | 'live' | 'done' {
  const [sh, sm] = session.start.split(':').map(Number);
  const [th, tm] = time.split(':').map(Number);
  const start = sh * 60 + sm;
  const now = th * 60 + tm;
  if (now < start) return 'upcoming';
  if (now < start + session.durationMinutes) return 'live';
  return 'done';
}

export function formatSessionRange(session: SessionInfo): string {
  const [h, m] = session.start.split(':').map(Number);
  const end = h * 60 + m + session.durationMinutes;
  const fmt = (mins: number) => {
    const hh = Math.floor(mins / 60) % 24;
    const mm = mins % 60;
    const suffix = hh >= 12 ? 'PM' : 'AM';
    const h12 = hh % 12 === 0 ? 12 : hh % 12;
    return `${h12}:${String(mm).padStart(2, '0')} ${suffix}`;
  };
  return `${fmt(h * 60 + m)} to ${fmt(end)}`;
}
