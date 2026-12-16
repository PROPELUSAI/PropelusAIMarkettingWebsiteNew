'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { useAashramMyTeamMutation, type MyTeamResult } from '@/store/api/aashramApi';
import {
  AashramShell, CompactHeader, ErrorLine, FormCard, Icons, PhoneField, PrimaryButton, StatusBlock, TeamCard,
  apiError, recallPhone, rememberPhone, spacedId,
} from './AashramUI';
import { PHASE_TWO_TEAMS } from '@/lib/aashram';
import { TEAM_CARD } from './teamStyles';

export default function MyTeamClient() {
  const [phone, setPhone] = useState('');
  const [result, setResult] = useState<MyTeamResult | null>(null);
  const [inlineError, setInlineError] = useState('');
  const [offline, setOffline] = useState(false);
  const [lookup, { isLoading }] = useAashramMyTeamMutation();

  useEffect(() => {
    setPhone(recallPhone());
  }, []);

  const submit = async () => {
    setInlineError('');
    setResult(null);
    try {
      const res = await lookup({ phone }).unwrap();
      rememberPhone(phone);
      setOffline(false);
      setResult(res);
    } catch (err) {
      const e = apiError(err);
      if (e.code === 'offline') setOffline(true);
      else if (e.code === 'not_registered') setInlineError('We could not find this number. Please check it, or register first.');
      else setInlineError(e.message);
    }
  };

  if (offline) {
    return (
      <AashramShell gap="lg">
        <CompactHeader />
        <StatusBlock tone="error" icon={Icons.offline} title="No internet connection" text="Please turn on mobile data or Wi-Fi, then tap Retry." />
        <div className="mt-auto">
          <PrimaryButton type="button" loading={isLoading} onClick={submit}>Retry</PrimaryButton>
        </div>
      </AashramShell>
    );
  }

  return (
    <AashramShell gap="sm">
      <CompactHeader />
      <div className="flex flex-col gap-1.5 text-center">
        <h1 className="m-0 font-serif text-aa-title font-semibold text-aashram-ink">Check my team</h1>
        <p className="m-0 text-aa-label text-aashram-muted">Enter your number to see today&apos;s colour.</p>
      </div>
      <FormCard onSubmit={(e: FormEvent) => { e.preventDefault(); submit(); }}>
        <PhoneField value={phone} onChange={(v) => { setInlineError(''); setPhone(v); }} />
        {inlineError && <ErrorLine>{inlineError}</ErrorLine>}
        <PrimaryButton type="submit" loading={isLoading} disabled={phone.replace(/\D/g, '').length < 10}>Show my team</PrimaryButton>
      </FormCard>
      {result && (
        <TeamCard team={result.team} label={result.teamLabel} name={result.name} id={spacedId(result.aashramId)} tag="YOUR TEAM TODAY" />
      )}
      {(!result || result.phase === 1) && (
        <div className="flex flex-col gap-2.5">
          <span className="text-aa-small text-aashram-body">From 22nd December, teams change to:</span>
          <div className="grid grid-cols-4 gap-2">
            {PHASE_TWO_TEAMS.map((t) => (
              <span key={t.key} className={`rounded-radius-lg px-1 py-2.5 text-center text-aa-small font-bold ${TEAM_CARD[t.key]}`}>{t.label}</span>
            ))}
          </div>
          <span className="text-aa-caption text-aashram-faint">Check this page again on 22nd to see your new team.</span>
        </div>
      )}
      {!result && (
        <p className="m-0 text-center text-aa-label text-aashram-body">
          Not registered yet? <Link href="/aashram/register" className="font-semibold text-aashram-primary">Register here</Link>
        </p>
      )}
    </AashramShell>
  );
}
