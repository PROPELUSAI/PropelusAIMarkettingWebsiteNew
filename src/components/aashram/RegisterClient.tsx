'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { useAashramRegisterMutation, type RegisterResult } from '@/store/api/aashramApi';
import {
  AashramShell, CompactHeader, ErrorLine, Field, FormCard, HeroHeader, Icons, PhoneField,
  PrimaryButton, SoulCard, StatusBlock, SuccessHeading, TeamCard, apiError, rememberPhone, spacedId,
} from './AashramUI';

type Screen = 'form' | 'done' | 'full' | 'offline';

export default function RegisterClient() {
  const [form, setForm] = useState({ name: '', age: '', city: '', phone: '' });
  const [screen, setScreen] = useState<Screen>('form');
  const [result, setResult] = useState<RegisterResult | null>(null);
  const [inlineError, setInlineError] = useState('');
  const [register, { isLoading }] = useAashramRegisterMutation();

  const set = (key: keyof typeof form) => (value: string) => {
    setInlineError('');
    setForm((f) => ({ ...f, [key]: value }));
  };

  const submit = async () => {
    setInlineError('');
    try {
      const res = await register({ ...form, age: Number(form.age) }).unwrap();
      rememberPhone(form.phone);
      setResult(res);
      setScreen('done');
      window.scrollTo({ top: 0 });
    } catch (err) {
      const e = apiError(err);
      if (e.code === 'offline') setScreen('offline');
      else if (e.code === 'full') setScreen('full');
      else setInlineError(e.message);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit();
  };

  if (screen === 'full') {
    return (
      <AashramShell gap="lg">
        <CompactHeader />
        <StatusBlock tone="lilac" icon={Icons.people} title="Registrations are full" text="Thank you for your interest. Every place for this retreat has been filled." />
        <p className="m-0 rounded-radius-2xl bg-aashram-lilac px-5 py-4 text-center text-aa-body text-aashram-ink">Please speak to the help desk at the entrance.</p>
      </AashramShell>
    );
  }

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

  if (screen === 'done' && result) {
    const p = result.participant;
    const id = spacedId(p.aashramId);
    return (
      <AashramShell gap="sm">
        <SuccessHeading tag={result.alreadyRegistered ? 'ALREADY REGISTERED' : 'YOU ARE REGISTERED'} title={`Welcome, ${p.name}`} />
        <div className="self-center flex items-center gap-3 px-5 py-3 rounded-radius-full bg-surface-card border-2 border-dashed border-aashram-gold">
          <span className="text-aa-small font-semibold text-aashram-soft">Your ID</span>
          <span className="text-aa-id text-aashram-ink">{id}</span>
        </div>
        <TeamCard team={p.team} label={p.teamLabel} name={p.name} id={id} right="Aashram 2026" />
        <div className="flex items-center gap-3.5 rounded-radius-xl bg-aashram-lilac px-4 py-3 text-aashram-primary">
          {Icons.camera}
          <div className="flex flex-col gap-0.5">
            <span className="text-aa-button font-bold text-aashram-ink">Please take a screenshot</span>
            <span className="text-aa-small text-aashram-body">Keep your ID and team colour handy all retreat.</span>
          </div>
        </div>
        <Link href="/aashram/my-team" className="self-center text-aa-label font-semibold text-aashram-primary hover:text-aashram-ink px-2 py-1">
          Check my team anytime
        </Link>
        <SoulCard />
      </AashramShell>
    );
  }

  const ready = form.name.trim() && form.age && form.city.trim() && form.phone.replace(/\D/g, '').length >= 10;

  return (
    <AashramShell gap="sm">
      <HeroHeader />
      <div className="flex flex-col gap-2.5 text-center animate-slide-up">
        <h1 className="m-0 font-serif text-aa-title-sm font-semibold text-aashram-ink">Welcome to the retreat</h1>
        <p className="m-0 text-aa-body text-aashram-muted">Register once to receive your team colour and personal ID.</p>
      </div>
      <FormCard onSubmit={onSubmit}>
        <Field id="name" label="Full name" type="text" placeholder="Your name" autoComplete="name" maxLength={120} value={form.name} onChange={(e) => set('name')(e.target.value)} />
        <div className="flex gap-3">
          <Field id="age" label="Age" type="number" inputMode="numeric" placeholder="00" min={1} max={120} className="w-24 shrink-0" value={form.age} onChange={(e) => set('age')(e.target.value.slice(0, 3))} />
          <Field id="city" label="City" type="text" placeholder="Your city" autoComplete="address-level2" maxLength={120} className="flex-1" value={form.city} onChange={(e) => set('city')(e.target.value)} />
        </div>
        <PhoneField value={form.phone} onChange={set('phone')} />
        {inlineError && <ErrorLine>{inlineError}</ErrorLine>}
        <div className="mt-1">
          <PrimaryButton type="submit" loading={isLoading} disabled={!ready}>Register</PrimaryButton>
        </div>
        <p className="m-0 text-center text-aa-small text-aashram-soft">Your details are used only for retreat attendance.</p>
      </FormCard>
      <div className="flex justify-center">
        <Link href="/aashram/my-team" className="text-aa-label font-semibold text-aashram-primary hover:text-aashram-ink">Already registered? Check my team</Link>
      </div>
    </AashramShell>
  );
}

