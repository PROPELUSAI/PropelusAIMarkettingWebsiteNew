'use client';

import { useState, type FormEvent } from 'react';
import { useAashramRegisterMutation, type RegisterResult } from '@/store/api/aashramApi';
import { AashramShell, Card, Field, Notice, PrimaryButton, SecondaryLink, TeamCard, errorMessage, rememberPhone } from './AashramUI';

export default function RegisterClient() {
  const [form, setForm] = useState({ name: '', age: '', city: '', phone: '' });
  const [result, setResult] = useState<RegisterResult | null>(null);
  const [register, { isLoading, error, reset }] = useAashramRegisterMutation();

  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    if (error) reset();
    setForm((f) => ({ ...f, [key]: e.target.value }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await register({ ...form, age: Number(form.age) }).unwrap();
      rememberPhone(form.phone);
      setResult(res);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      // shown below
    }
  };

  if (result) {
    const p = result.participant;
    return (
      <AashramShell eyebrow={result.alreadyRegistered ? 'Welcome back' : 'Registration complete'} title={`Namaste, ${p.name.split(' ')[0]}`}>
        <div className="space-y-5">
          <TeamCard team={p.team} label={p.teamLabel} />
          <Card className="text-center">
            <p className="text-eyebrow uppercase text-aashram-muted">Your ID</p>
            <p className="font-serif text-display-sm text-aashram-ink mt-1">{p.aashramId}</p>
            <p className="mt-1 text-body-sm text-aashram-muted">{p.name}</p>
          </Card>
          <Notice tone="info">
            {result.alreadyRegistered
              ? 'This number is already registered. Here are your details.'
              : 'Please take a screenshot of this screen and keep it with you.'}
          </Notice>
          <p className="text-center text-body-sm text-aashram-muted px-2">
            At every session, scan the QR code at the entrance and enter this phone number to mark your attendance.
          </p>
        </div>
      </AashramShell>
    );
  }

  return (
    <AashramShell eyebrow="Aashram Retreat" title="Registration" subtitle="Fill in your details to receive your ID and team colour.">
      <Card>
        <form onSubmit={onSubmit} className="space-y-5" noValidate>
          <Field label="Full Name" name="name" autoComplete="name" value={form.name} onChange={update('name')} placeholder="Your full name" required maxLength={120} />
          <Field label="Age" name="age" type="number" inputMode="numeric" min={1} max={120} value={form.age} onChange={update('age')} placeholder="Your age" required />
          <Field label="City" name="city" autoComplete="address-level2" value={form.city} onChange={update('city')} placeholder="Your city" required maxLength={120} />
          <Field label="Phone Number" name="phone" type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={update('phone')} placeholder="10 digit mobile number" required maxLength={20} hint="You will use this number to mark attendance." />
          {error && <Notice tone="error">{errorMessage(error)}</Notice>}
          <PrimaryButton type="submit" loading={isLoading} disabled={!form.name || !form.age || !form.city || !form.phone}>
            Register
          </PrimaryButton>
        </form>
      </Card>
      <div className="mt-5">
        <SecondaryLink href="/aashram/my-team">Already registered? Check my team</SecondaryLink>
      </div>
    </AashramShell>
  );
}
