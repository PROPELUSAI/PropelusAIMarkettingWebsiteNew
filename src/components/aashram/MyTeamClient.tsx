'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useAashramMyTeamMutation, type MyTeamResult } from '@/store/api/aashramApi';
import { AashramShell, Card, Field, Notice, PrimaryButton, SecondaryLink, TeamCard, errorMessage, recallPhone, rememberPhone } from './AashramUI';

export default function MyTeamClient() {
  const [phone, setPhone] = useState('');
  const [result, setResult] = useState<MyTeamResult | null>(null);
  const [lookup, { isLoading, error, reset }] = useAashramMyTeamMutation();

  useEffect(() => {
    setPhone(recallPhone());
  }, []);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await lookup({ phone }).unwrap();
      rememberPhone(phone);
      setResult(res);
    } catch {
      // shown below
    }
  };

  if (result) {
    return (
      <AashramShell eyebrow={result.displayDate} title={result.name}>
        <div className="space-y-5">
          <TeamCard team={result.team} label={result.teamLabel} caption={result.phase === 2 ? 'Your team from 22 to 24 December' : 'Your team from 19 to 21 December'} />
          <Card className="text-center">
            <p className="text-eyebrow uppercase text-aashram-muted">Your ID</p>
            <p className="font-serif text-heading-1 text-aashram-ink mt-1">{result.aashramId}</p>
          </Card>
          <button
            type="button"
            onClick={() => {
              setResult(null);
              setPhone('');
              reset();
            }}
            className="w-full text-center text-body-sm text-aashram-muted underline underline-offset-4"
          >
            Check another number
          </button>
        </div>
      </AashramShell>
    );
  }

  return (
    <AashramShell eyebrow="Aashram Retreat" title="Check My Team" subtitle="Enter your registered phone number to see your team colour for today.">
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
            Show My Team
          </PrimaryButton>
        </form>
      </Card>
      <div className="mt-5">
        <SecondaryLink href="/aashram/register">Not registered yet? Register here</SecondaryLink>
      </div>
    </AashramShell>
  );
}
