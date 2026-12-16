'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { useAashramCheckInMutation, type CheckInResult } from '@/store/api/aashramApi';
import {
  AashramShell, CompactHeader, ErrorLine, FormCard, Icons, OutlineButton, PhoneField, PrimaryButton, SoulCard,
  StatusBlock, SuccessHeading, TeamCard, apiError, prettyPhone, recallPhone, rememberPhone, spacedId, todayLabel,
} from './AashramUI';
import { TEAM_CARD } from './teamStyles';

type Screen = 'form' | 'done' | 'already' | 'not-registered' | 'offline';

function firstName(name: string) {
  return name.split(' ')[0];
}

function shortDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d, 12)));
}

function time12(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
}

export default function CheckInClient({ slug, name, range }: { slug: string; name: string; range: string }) {
  const [phone, setPhone] = useState('');
  const [today, setToday] = useState('');
  const [screen, setScreen] = useState<Screen>('form');
  const [result, setResult] = useState<CheckInResult | null>(null);
  const [inlineError, setInlineError] = useState('');
  const [checkIn, { isLoading }] = useAashramCheckInMutation();

  useEffect(() => {
    setPhone(recallPhone());
    setToday(todayLabel());
  }, []);

  const submit = async () => {
    setInlineError('');
    try {
      const res = await checkIn({ session: slug, phone }).unwrap();
      rememberPhone(phone);
      setResult(res);
      setScreen(res.alreadyMarked ? 'already' : 'done');
      window.scrollTo({ top: 0 });
    } catch (err) {
      const e = apiError(err);
      if (e.code === 'offline') setScreen('offline');
      else if (e.code === 'not_registered') setScreen('not-registered');
      else setInlineError(e.message);
    }
  };

  const reset = () => {
    setScreen('form');
    setResult(null);
    setPhone('');
  };

  if (screen === 'offline') {
    return (
      <AashramShell gap="lg">
        <CompactHeader />
        <StatusBlock tone="error" icon={Icons.offline} title="No internet connection" text="Your details are safe. Please turn on mobile data or Wi-Fi, then tap Retry." />
        <div className="mt-auto">
          <PrimaryButton type="button" loading={isLoading} onClick={submit}>Retry</PrimaryButton>
        </div>
      </AashramShell>
    );
  }

  if (screen === 'not-registered') {
    return (
      <AashramShell gap="lg">
        <CompactHeader />
        <StatusBlock tone="error" icon={Icons.phoneX} title="We could not find this number" text="Please check the number, or register first. It takes less than a minute." />
        <p className="m-0 self-center bg-surface-card border border-aashram-line rounded-radius-xl px-5 py-3.5 text-aa-button font-semibold tracking-wide text-aashram-ink">{prettyPhone(phone)}</p>
        <div className="mt-auto flex flex-col gap-3.5">
          <PrimaryButton type="button" onClick={() => setScreen('form')}>Try again</PrimaryButton>
          <OutlineButton href="/aashram/register">Register now</OutlineButton>
        </div>
      </AashramShell>
    );
  }

  if (screen === 'already' && result) {
    return (
      <AashramShell gap="lg">
        <CompactHeader />
        <StatusBlock
          tone="lilac"
          icon={Icons.checkCircle}
          title="You are already checked in"
          text={`Namaste, ${firstName(result.name)}. Your attendance for this session is already marked. There is no need to scan again.`}
        />
        <Card2>
          <div className="flex flex-col gap-1 min-w-0">
            <span className="text-aa-input font-bold text-aashram-ink">{result.session}</span>
            <span className="text-aa-small text-aashram-soft">Marked at {time12(result.time)}, {shortDate(result.date)}</span>
          </div>
          <span className={`shrink-0 text-aa-label font-bold px-4 py-2.5 rounded-radius-full ${TEAM_CARD[result.team] ?? ''}`}>{result.teamLabel}</span>
        </Card2>
        <div className="mt-auto">
          <OutlineButton onClick={reset}>Done</OutlineButton>
        </div>
      </AashramShell>
    );
  }

  if (screen === 'done' && result) {
    const id = spacedId(result.aashramId);
    return (
      <AashramShell gap="sm">
        <SuccessHeading tag="CHECKED IN" title={`Welcome, ${firstName(result.name)}`} />
        <div className="bg-surface-card border border-aashram-line rounded-radius-2xl px-5 py-4 flex flex-col gap-3 shadow-aa-card">
          <Row label="Session" value={result.session} strong />
          <div className="h-px bg-aashram-divider" />
          <Row label="Date" value={shortDate(result.date)} />
          <div className="h-px bg-aashram-divider" />
          <Row label="Time marked" value={time12(result.time)} />
        </div>
        <TeamCard team={result.team} label={result.teamLabel} name={result.name} id={id} tag="YOUR TEAM TODAY" />
        <p className="m-0 text-center text-aa-label text-aashram-body">Please join your team. Enjoy the session.</p>
        <SoulCard />
        <button type="button" onClick={reset} className="self-center text-aa-small font-semibold text-aashram-primary underline underline-offset-4">
          Check in another person
        </button>
      </AashramShell>
    );
  }

  return (
    <AashramShell gap="lg">
      <CompactHeader />
      <div className="bg-aashram-ink rounded-aa-team px-6 py-6 flex flex-col gap-3 shadow-aa-session animate-slide-up">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-radius-full bg-aashram-gold-soft" />
          <span className="text-aa-small font-bold tracking-aa-wider text-aashram-gold-soft">NOW CHECKING IN</span>
        </div>
        <h1 className="m-0 font-serif text-aa-title font-semibold text-white">{name}</h1>
        <div className="flex flex-col gap-1 pt-3 border-t border-aashram-gold-soft/35">
          <span className="text-aa-button font-semibold text-white">{range}</span>
          <span className="text-aa-label text-aashram-lilac-text">{today || ' '}</span>
        </div>
      </div>
      <FormCard onSubmit={(e: FormEvent) => { e.preventDefault(); submit(); }}>
        <PhoneField label="Your phone number" hint="Use the number you registered with." value={phone} onChange={(v) => { setInlineError(''); setPhone(v); }} />
        {inlineError && <ErrorLine>{inlineError}</ErrorLine>}
        <PrimaryButton type="submit" loading={isLoading} disabled={phone.replace(/\D/g, '').length < 10}>Check In</PrimaryButton>
      </FormCard>
      <p className="m-0 text-center text-aa-label text-aashram-body">
        Not registered yet? <Link href="/aashram/register" className="font-semibold text-aashram-primary">Register here</Link>
      </p>
    </AashramShell>
  );
}

function Card2({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-surface-card border border-aashram-line rounded-radius-2xl px-5 py-4 flex items-center justify-between gap-3 shadow-aa-card">{children}</div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-aa-label text-aashram-soft">{label}</span>
      <span className={`text-aa-body text-aashram-ink text-right ${strong ? 'font-bold' : 'font-semibold'}`}>{value}</span>
    </div>
  );
}
