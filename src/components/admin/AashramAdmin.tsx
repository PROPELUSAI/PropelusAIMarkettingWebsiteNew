'use client';

import { useEffect, useState } from 'react';
import {
  useDeleteAashramParticipantMutation,
  useExportAashramExcelMutation,
  useGetAashramParticipantsQuery,
  useGetAashramSettingsQuery,
  useGetAashramStatsQuery,
  useResetAashramDataMutation,
  useSendAashramReportMutation,
  useUpdateAashramSettingsMutation,
} from '@/store/api/aashramApi';
import { AASHRAM_RESET_LOCK_DATE, formatDisplayDate, teamLabel } from '@/lib/aashram';
import { TEAM_DOT, TEAM_SOFT } from '@/components/aashram/teamStyles';

function errText(error: unknown): string {
  const e = error as { data?: { message?: string } };
  return e?.data?.message || 'Something went wrong.';
}

const btn = 'px-4 py-2.5 text-body-sm font-medium rounded-radius-md border border-neutral-200 bg-surface-card hover:border-brand-primary hover:text-brand-primary transition-colors disabled:opacity-50';
const btnPrimary = 'px-4 py-2.5 text-body-sm font-medium rounded-radius-md bg-brand-primary text-white hover:bg-brand-accent transition-colors disabled:opacity-50';

export default function AashramAdmin() {
  const [date, setDate] = useState<string | undefined>(undefined);
  const { data: stats, isLoading, error, isFetching } = useGetAashramStatsQuery(date, { pollingInterval: 30000 });
  const [exportExcel, { isLoading: exporting }] = useExportAashramExcelMutation();
  const [sendReport, { isLoading: sending }] = useSendAashramReportMutation();
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(null), 6000);
    return () => clearTimeout(t);
  }, [message]);

  if (isLoading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-brand-primary border-t-transparent rounded-full animate-spin" /></div>;
  if (error || !stats) return <div className="p-4 bg-status-error-light text-status-error rounded-radius-md text-body-sm">Failed to load Aashram data.</div>;

  const dates = Array.from(new Set([...stats.gameDates, stats.today])).sort();

  const download = async (forDate?: string) => {
    try {
      const url = await exportExcel({ date: forDate }).unwrap();
      const a = document.createElement('a');
      a.href = url;
      a.download = forDate ? `aashram-attendance-${forDate}.xlsx` : 'aashram-attendance-all.xlsx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (err) {
      setMessage({ tone: 'error', text: errText(err) });
    }
  };

  const send = async () => {
    try {
      const res = await sendReport({ date: stats.date }).unwrap();
      setMessage({ tone: 'ok', text: `Report sent to ${res.sentTo.join(', ')}` });
    } catch (err) {
      setMessage({ tone: 'error', text: errText(err) });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-heading-2 text-text-primary">Aashram Retreat</h2>
          <p className="text-body-sm text-text-muted">
            {stats.displayDate}, {stats.phase === 2 ? 'Round two teams' : 'Round one teams'}
            {isFetching && <span className="ml-2 text-brand-primary">Updating</span>}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btn} onClick={() => download(stats.date)} disabled={exporting}>Excel for this day</button>
          <button type="button" className={btn} onClick={() => download()} disabled={exporting}>Excel for all days</button>
          <a className={btn} href="/aashram/posters" target="_blank" rel="noreferrer">QR posters</a>
          <button type="button" className={btnPrimary} onClick={send} disabled={sending}>{sending ? 'Sending' : 'Send report now'}</button>
        </div>
      </div>

      {message && (
        <div className={`p-3 rounded-radius-md text-body-sm ${message.tone === 'ok' ? 'bg-status-success-light text-status-success' : 'bg-status-error-light text-status-error'}`}>
          {message.text}
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto pb-1">
        {dates.map((d) => {
          const active = d === stats.date;
          return (
            <button
              key={d}
              type="button"
              onClick={() => setDate(d)}
              className={`shrink-0 px-3 py-2 rounded-radius-md text-body-sm border transition-colors ${active ? 'bg-brand-primary text-white border-brand-primary' : 'bg-surface-card border-neutral-200 text-text-secondary hover:border-brand-primary'}`}
            >
              {formatDisplayDate(d).replace(/ \d{4}$/, '')}
              {d === stats.today && <span className="ml-1 opacity-75">(today)</span>}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Registered" value={`${stats.totalRegistered}`} hint={`of ${stats.maxRegistrations}`} />
        <StatCard label="Attendance this day" value={`${stats.totalToday}`} />
        <StatCard label="Top team this day" value={stats.topTeamToday ?? 'None yet'} />
        <StatCard label="Overall leader" value={stats.overallLeader ?? 'None yet'} hint="This round so far" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.teams.map((t) => (
          <div key={t.key} className="bg-surface-card border border-neutral-200 rounded-radius-lg p-5">
            <div className="flex items-center gap-2 mb-3">
              <span className={`w-3 h-3 rounded-radius-full ${TEAM_DOT[t.key]}`} />
              <span className="text-body-sm font-medium text-text-primary">Team {t.label}</span>
            </div>
            <p className="text-heading-1 font-bold text-text-primary">{t.today}</p>
            <p className="text-caption text-text-muted">this day</p>
            <div className="mt-3 pt-3 border-t border-neutral-100 flex justify-between text-caption text-text-muted">
              <span>Overall {t.overall}</span>
              <span>{t.members} members</span>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-surface-card border border-neutral-200 rounded-radius-lg overflow-x-auto">
        <table className="w-full text-body-sm">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50">
              <th className="text-left px-4 py-3 font-medium text-text-muted">Session</th>
              {stats.teams.map((t) => (
                <th key={t.key} className="text-center px-4 py-3 font-medium text-text-muted">{t.label}</th>
              ))}
              <th className="text-center px-4 py-3 font-medium text-text-muted">Total</th>
            </tr>
          </thead>
          <tbody>
            {stats.sessions.map((s) => (
              <tr key={s.slug} className="border-b border-neutral-100">
                <td className="px-4 py-3">
                  <p className="font-medium text-text-primary">{s.name}</p>
                  <p className="text-caption text-text-muted">{s.time}</p>
                </td>
                {stats.teams.map((t) => (
                  <td key={t.key} className="text-center px-4 py-3 text-text-secondary">{s.byTeam[t.key] ?? 0}</td>
                ))}
                <td className="text-center px-4 py-3 font-semibold text-text-primary">{s.total}</td>
              </tr>
            ))}
            <tr className="bg-neutral-50">
              <td className="px-4 py-3 font-semibold text-text-primary">Total</td>
              {stats.teams.map((t) => (
                <td key={t.key} className="text-center px-4 py-3 font-semibold text-text-primary">{t.today}</td>
              ))}
              <td className="text-center px-4 py-3 font-bold text-text-primary">{stats.totalToday}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <Participants today={stats.today} />
      <ReportSettings />
      {stats.today < AASHRAM_RESET_LOCK_DATE && <ResetPanel onDone={(text) => setMessage({ tone: 'ok', text })} />}
    </div>
  );
}

function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="bg-surface-card border border-neutral-200 rounded-radius-lg p-5">
      <p className="text-body-sm text-text-muted mb-1">{label}</p>
      <p className="text-heading-2 font-bold text-text-primary">{value}</p>
      {hint && <p className="text-caption text-text-muted">{hint}</p>}
    </div>
  );
}

function Participants({ today }: { today: string }) {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const { data, isFetching } = useGetAashramParticipantsQuery({ search: query, page, limit: 25 });
  const [remove] = useDeleteAashramParticipantMutation();
  const canDelete = today < AASHRAM_RESET_LOCK_DATE;

  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <div className="bg-surface-card border border-neutral-200 rounded-radius-lg">
      <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200">
        <div>
          <h3 className="text-heading-4 text-text-primary">Registrations</h3>
          <p className="text-caption text-text-muted">{data?.total ?? 0} people {isFetching && 'loading'}</p>
        </div>
        <input
          type="text"
          placeholder="Search name, phone, ID or city"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:w-72 px-4 py-2.5 text-body-sm rounded-radius-md border border-neutral-200 bg-surface-input focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-body-sm">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50">
              <th className="text-left px-4 py-3 font-medium text-text-muted">ID</th>
              <th className="text-left px-4 py-3 font-medium text-text-muted">Name</th>
              <th className="text-left px-4 py-3 font-medium text-text-muted">Phone</th>
              <th className="text-left px-4 py-3 font-medium text-text-muted hidden md:table-cell">Age</th>
              <th className="text-left px-4 py-3 font-medium text-text-muted hidden md:table-cell">City</th>
              <th className="text-left px-4 py-3 font-medium text-text-muted">19 to 21</th>
              <th className="text-left px-4 py-3 font-medium text-text-muted">22 to 24</th>
              {canDelete && <th className="px-4 py-3" />}
            </tr>
          </thead>
          <tbody>
            {(data?.items ?? []).map((p) => (
              <tr key={p._id} className="border-b border-neutral-100 hover:bg-neutral-50">
                <td className="px-4 py-3 font-medium text-text-primary">{p.aashramId}</td>
                <td className="px-4 py-3 text-text-primary">{p.name}</td>
                <td className="px-4 py-3 text-text-muted">{p.phone}</td>
                <td className="px-4 py-3 text-text-muted hidden md:table-cell">{p.age}</td>
                <td className="px-4 py-3 text-text-muted hidden md:table-cell">{p.city}</td>
                <td className="px-4 py-3"><TeamPill team={p.teamPhaseOne} /></td>
                <td className="px-4 py-3"><TeamPill team={p.teamPhaseTwo} /></td>
                {canDelete && (
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      className="text-caption text-status-error hover:underline"
                      onClick={() => {
                        if (window.confirm(`Delete ${p.name} (${p.aashramId})?`)) remove(p._id);
                      }}
                    >
                      Delete
                    </button>
                  </td>
                )}
              </tr>
            ))}
            {data && data.items.length === 0 && (
              <tr><td colSpan={8} className="text-center py-10 text-text-muted">No registrations found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="p-4 flex items-center justify-end gap-2 text-body-sm">
          <button type="button" className={btn} disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
          <span className="text-text-muted px-2">Page {page} of {pages}</span>
          <button type="button" className={btn} disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}

function TeamPill({ team }: { team: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-caption font-medium rounded-radius-full ${TEAM_SOFT[team] ?? 'bg-neutral-100'}`}>
      <span className={`w-2 h-2 rounded-radius-full ${TEAM_DOT[team] ?? 'bg-neutral-400'}`} />
      {teamLabel(team)}
    </span>
  );
}

function ReportSettings() {
  const { data } = useGetAashramSettingsQuery();
  const [save, { isLoading }] = useUpdateAashramSettingsMutation();
  const [emails, setEmails] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (data) setEmails(data.reportEmails);
  }, [data]);

  const persist = async (next: string[]) => {
    try {
      const res = await save({ reportEmails: next }).unwrap();
      setEmails(res.reportEmails);
      setStatus('Saved');
    } catch (err) {
      setStatus(errText(err));
    }
    setTimeout(() => setStatus(''), 4000);
  };

  return (
    <div className="bg-surface-card border border-neutral-200 rounded-radius-lg p-5">
      <h3 className="text-heading-4 text-text-primary">Daily report emails</h3>
      <p className="text-caption text-text-muted mb-4">
        Sent automatically from 19 to 24 December at 6:30 pm (first 6 sessions) and 7:30 pm (with The Grand Divine Evening).
      </p>
      <div className="flex flex-wrap gap-2 mb-4">
        {emails.map((e) => (
          <span key={e} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-radius-full bg-brand-light text-brand-primary text-body-sm">
            {e}
            {emails.length > 1 && (
              <button type="button" aria-label={`Remove ${e}`} className="opacity-70 hover:opacity-100" onClick={() => persist(emails.filter((x) => x !== e))}>
                x
              </button>
            )}
          </span>
        ))}
      </div>
      <form
        className="flex flex-col sm:flex-row gap-2"
        onSubmit={(ev) => {
          ev.preventDefault();
          if (!draft.trim()) return;
          persist([...emails, draft.trim()]);
          setDraft('');
        }}
      >
        <input
          type="email"
          placeholder="Add another email"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="flex-1 px-4 py-2.5 text-body-sm rounded-radius-md border border-neutral-200 bg-surface-input focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
        />
        <button type="submit" className={btnPrimary} disabled={isLoading}>Add email</button>
      </form>
      {status && <p className="mt-2 text-caption text-text-muted">{status}</p>}
    </div>
  );
}

function ResetPanel({ onDone }: { onDone: (text: string) => void }) {
  const [reset, { isLoading }] = useResetAashramDataMutation();
  return (
    <div className="bg-status-error-light border border-status-error/20 rounded-radius-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <h3 className="text-heading-4 text-status-error">Clear test data</h3>
        <p className="text-caption text-text-secondary">Removes all registrations and attendance. Available only until 17 December, then it switches off.</p>
      </div>
      <button
        type="button"
        disabled={isLoading}
        className="px-4 py-2.5 text-body-sm font-medium rounded-radius-md bg-status-error text-white disabled:opacity-50"
        onClick={async () => {
          const typed = window.prompt('Type RESET to remove all Aashram registrations and attendance.');
          if (typed !== 'RESET') return;
          try {
            await reset().unwrap();
            onDone('All test data cleared. IDs will start again from ASH0001.');
          } catch (err) {
            window.alert(errText(err));
          }
        }}
      >
        Clear all data
      </button>
    </div>
  );
}
