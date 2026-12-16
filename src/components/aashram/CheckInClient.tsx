'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useAashramCheckInMutation, type CheckInResult } from '@/store/api/aashramApi';
import { AashramShell, Card, Field, Notice, PrimaryButton, SecondaryLink, TeamCard, errorMessage, recallPhone, rememberPhone } from './AashramUI';

export default function CheckInClient({ slug, name, time }: { slug: string; name: string; time: string }) {
  const [phone, setPhone] = useState('');
  const [result, setResult] = useState<CheckInResult | null>(null);
  const [checkIn, { isLoading, error, reset }] = useAashramCheckInMutation();

  useEffect(() => {
    setPhone(recallPhone());
  }, []);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await checkIn({ session: slug, phone }).unwrap();
      rememberPhone(phone);
      setResult(res);
    } catch {
      // shown below
    }
  };

  if (result) {
    return (
      <AashramShell eyebrow={result.alreadyMarked ? 'Already checked in' : 'Attendance marked'} title={`Welcome, ${result.name.split(' ')[0]}`}>
        <div className="space-y-5">
          <TeamCard team={result.team} label={result.teamLabel} caption={result.phase === 2 ? 'Your team from 22 December' : undefined} />
          <Card className="text-center">
            <p className="font-serif text-heading-1 text-aashram-ink">{result.session}</p>
            <p className="mt-1 text-body-md text-aashram-muted">{result.displayDate}</p>
            <div className="mt-4 pt-4 border-t border-aashram-line flex justify-between text-body-sm text-aashram-ink-soft">
              <span>ID {result.aashramId}</span>
              <span>Checked in at {result.time}</span>
            </div>
          </Card>
          {result.alreadyMarked && (
            <Notice tone="info">Your attendance for this session is already marked. It counts only once.</Notice>
          )}
          <button
            type="button"
            onClick={() => {
              setResult(null);
              setPhone('');
              reset();
            }}
            className="w-full text-center text-body-sm text-aashram-muted underline underline-offset-4"
          >
            Check in another person
          </button>
        </div>
      </AashramShell>
    );
  }

  return (
    <AashramShell eyebrow={`Session at ${time}`} title={name} subtitle="Enter your registered phone number to mark your attendance.">
      <Card>
        <form onSubmit={onSubmit} className="space-y-5" noValidate>
          <Field
            label="Phone Number"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => {
              if (error) reset();
              setPhone(e.target.value);
            }}
            placeholder="10 digit mobile number"
            maxLength={20}
            required
          />
          {error && <Notice tone="error">{errorMessage(error)}</Notice>}
          <PrimaryButton type="submit" loading={isLoading} disabled={!phone}>
            Mark My Attendance
          </PrimaryButton>
        </form>
      </Card>
      <div className="mt-5">
        <SecondaryLink href="/aashram/register">Not registered yet? Register here</SecondaryLink>
      </div>
    </AashramShell>
  );
}
