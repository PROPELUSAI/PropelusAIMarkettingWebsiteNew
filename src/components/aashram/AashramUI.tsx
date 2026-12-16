'use client';

import Link from 'next/link';
import type { ReactNode, InputHTMLAttributes, ButtonHTMLAttributes } from 'react';
import { TEAM_CARD, TEAM_RULE } from './teamStyles';

export const AASHRAM_NAME = 'OM SIDDHESHWAR BRAHMRISHI AASHRAM';
export const SOUL_URL = 'https://app.propelusaisoul.com';
export const PROPELUS_URL = 'https://www.propelusai.com';

export function LotusIcon({ className = '', withBase = true }: { className?: string; withBase?: boolean }) {
  return (
    <svg className={className} width="34" height="24" viewBox="0 0 44 30" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M22 3c-4 5-4 13 0 22 4-9 4-17 0-22z" />
      <path d="M22 25c-6-3-11-9-12-16 6 1 10 6 12 16z" />
      <path d="M22 25c6-3 11-9 12-16-6 1-10 6-12 16z" />
      {withBase && <path d="M4 26c6 2 30 2 36 0" />}
    </svg>
  );
}

export function GurujiPhoto({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const box = size === 'lg' ? 'w-32 h-32 p-1.5' : 'w-24 h-24 p-1';
  return (
    <div className={`${box} rounded-radius-full bg-surface-card border-2 border-aashram-gold shadow-aa-gold box-border shrink-0`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/aashram/guruji.jpg" alt="Om Siddheshwar Brahmrishi Ji" className="w-full h-full rounded-radius-full object-cover block" />
    </div>
  );
}

export function HeroHeader() {
  return (
    <div className="flex flex-col items-center gap-1.5 animate-slide-up">
      <GurujiPhoto />
      <p className="mt-1.5 text-aa-small font-bold tracking-aa-wider text-aashram-primary text-center">
        OM SIDDHESHWAR
        <br />
        BRAHMRISHI AASHRAM
      </p>
    </div>
  );
}

export function CompactHeader() {
  return (
    <div className="flex items-center justify-center gap-2.5">
      <LotusIcon className="text-aashram-gold-ink" />
      <span className="text-aa-tag text-aashram-primary">
        OM SIDDHESHWAR
        <br />
        BRAHMRISHI AASHRAM
      </span>
    </div>
  );
}

export function AashramShell({ children, gap = 'md' }: { children: ReactNode; gap?: 'sm' | 'md' | 'lg' }) {
  const g = gap === 'sm' ? 'gap-4' : gap === 'lg' ? 'gap-6' : 'gap-5';
  return (
    <div className="min-h-screen bg-aashram-ivory text-aashram-text font-sans">
      <main className={`w-full max-w-aa-phone mx-auto min-h-screen box-border px-6 pt-7 pb-6 flex flex-col ${g}`}>
        {children}
        <p className="mt-auto pt-4 text-center text-aa-caption text-aashram-faint tracking-wide">
          Powered by{' '}
          <a href={PROPELUS_URL} target="_blank" rel="noopener" className="font-bold text-aashram-primary hover:text-aashram-ink">PropelusAI</a>
        </p>
      </main>
    </div>
  );
}

export function FormCard({ children, onSubmit }: { children: ReactNode; onSubmit: (e: React.FormEvent) => void }) {
  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="bg-surface-card border border-aashram-line rounded-aa-card px-5 py-6 shadow-aa-card flex flex-col gap-4 animate-slide-up"
    >
      {children}
    </form>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`bg-surface-card border border-aashram-line rounded-radius-2xl px-5 py-4 shadow-aa-card ${className}`}>{children}</div>;
}

const inputCls =
  'h-14 w-full min-w-0 box-border border-2 border-aashram-field rounded-aa-field bg-aashram-paper px-4 text-aa-input font-medium text-aashram-text placeholder:text-aashram-faint focus:outline-none focus:border-aashram-primary focus:ring-4 focus:ring-aashram-primary/15 transition-colors';

export function Field({ label, id, hint, className = '', ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; id: string; hint?: string }) {
  return (
    <div className={`flex flex-col gap-2 min-w-0 ${className}`}>
      <label htmlFor={id} className="text-aa-label font-semibold text-aashram-label">{label}</label>
      <input id={id} {...props} className={inputCls} />
      {hint && <span className="text-aa-small text-aashram-soft">{hint}</span>}
    </div>
  );
}

export function PhoneField({ id = 'phone', label = 'Phone number', hint, value, onChange }: {
  id?: string;
  label?: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-aa-label font-semibold text-aashram-label">{label}</label>
      <div className="flex gap-2">
        <div className="h-14 box-border border-2 border-aashram-field rounded-aa-field bg-aashram-cream px-3.5 flex items-center text-aa-input font-semibold text-aashram-label">+91</div>
        <input
          id={id}
          name="phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="10 digit number"
          maxLength={14}
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^\d\s]/g, ''))}
          className={inputCls}
        />
      </div>
      {hint && <span className="text-aa-small text-aashram-soft">{hint}</span>}
    </div>
  );
}

export function PrimaryButton({ children, loading, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      {...props}
      disabled={props.disabled || loading}
      className="h-16 w-full rounded-aa-btn bg-aashram-primary text-white text-aa-button font-semibold shadow-aa-cta hover:bg-aashram-primary-dark active:opacity-90 disabled:opacity-60 transition-colors flex items-center justify-center gap-2.5"
    >
      {loading && <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-radius-full animate-spin" />}
      {children}
    </button>
  );
}

export function OutlineButton({ children, href, onClick }: { children: ReactNode; href?: string; onClick?: () => void }) {
  const cls = 'h-16 w-full rounded-aa-btn border-2 border-aashram-primary bg-surface-card text-aashram-primary text-aa-button font-semibold flex items-center justify-center hover:bg-aashram-lilac transition-colors';
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  return <button type="button" onClick={onClick} className={cls}>{children}</button>;
}

export function CheckBadge() {
  return (
    <div className="w-16 h-16 rounded-radius-full bg-aashram-gold-pale border-2 border-aashram-gold flex items-center justify-center">
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="text-aashram-gold-deep" aria-hidden="true">
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </div>
  );
}

export function SuccessHeading({ tag, title }: { tag: string; title: string }) {
  return (
    <div className="flex flex-col items-center gap-3 text-center animate-slide-up">
      <CheckBadge />
      <p className="text-aa-small font-bold tracking-aa-wide text-aashram-primary">{tag}</p>
      <h1 className="m-0 font-serif text-aa-title-lg font-semibold text-aashram-ink">{title}</h1>
    </div>
  );
}

export function TeamCard({ team, label, name, id, tag = 'YOUR TEAM', right }: {
  team: string;
  label: string;
  name: string;
  id: string;
  tag?: string;
  right?: string;
}) {
  const long = label.length > 7;
  return (
    <div className={`rounded-aa-team px-6 py-6 min-h-56 box-border flex flex-col justify-between gap-3 shadow-aa-team animate-scale-in ${TEAM_CARD[team] ?? 'bg-aashram-ink text-white'}`}>
      <div className="flex items-center justify-between">
        <span className="text-aa-small font-bold tracking-aa-wider">{tag}</span>
        <LotusIcon withBase={false} />
      </div>
      <p className={`m-0 font-serif text-inherit ${long ? 'text-aa-team-sm' : 'text-aa-team'}`}>{label}</p>
      <div className={`flex items-end justify-between gap-3 pt-3.5 border-t ${TEAM_RULE[team] ?? 'border-white/35'}`}>
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="text-aa-body font-semibold truncate">{name}</span>
          <span className="text-aa-small opacity-90">ID {id}</span>
        </div>
        {right && <span className="text-aa-small font-semibold shrink-0">{right}</span>}
      </div>
    </div>
  );
}

export function SoulCard() {
  return (
    <div className="bg-aashram-night border border-aashram-gold-soft/45 rounded-radius-2xl px-4 py-4 flex flex-col gap-2.5 shadow-aa-night animate-slide-up">
      <div className="flex items-center justify-between gap-3">
        <a href={SOUL_URL} target="_blank" rel="noopener" aria-label="Soul by PropelusAI">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/aashram/soul-logo.png" alt="Soul by PropelusAI" className="w-32 h-9 object-contain object-left" />
        </a>
        <a href={SOUL_URL} target="_blank" rel="noopener" className="h-11 px-5 rounded-radius-full bg-aashram-gold-soft text-aashram-ink flex items-center text-aa-small font-bold">
          Try Soul
        </a>
      </div>
      <p className="m-0 text-aa-small text-aashram-lilac-text">
        Social media, by voice. Say what you want and{' '}
        <a href={SOUL_URL} target="_blank" rel="noopener" className="font-semibold text-aashram-gold-soft underline underline-offset-2">Soul</a> gets it done.
      </p>
    </div>
  );
}

export function StatusBlock({ tone, icon, title, text }: { tone: 'lilac' | 'error'; icon: ReactNode; title: string; text: ReactNode }) {
  return (
    <div className="mt-8 flex flex-col items-center gap-4 text-center animate-slide-up">
      <div className={`w-24 h-24 rounded-radius-full flex items-center justify-center ${tone === 'error' ? 'bg-aashram-error-pale text-aashram-error-deep' : 'bg-aashram-lilac text-aashram-primary'}`}>
        {icon}
      </div>
      <h1 className="m-0 font-serif text-aa-title font-semibold text-aashram-ink">{title}</h1>
      <p className="m-0 text-aa-body text-aashram-body">{text}</p>
    </div>
  );
}

export const Icons = {
  checkCircle: (
    <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M7.5 12.5l3 3 6-6.5" /></svg>
  ),
  phoneX: (
    <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="7" y="3" width="10" height="18" rx="2.5" /><path d="M10.5 9.5l3 3M13.5 9.5l-3 3" /><path d="M11 18h2" /></svg>
  ),
  people: (
    <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="9" cy="9" r="3.5" /><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" /><circle cx="16.5" cy="9.5" r="2.5" /><path d="M16 14c2.5 0 4 1.6 4.5 4.5" /></svg>
  ),
  offline: (
    <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 9a14 14 0 0 1 19 0" /><path d="M5.5 12.5a9.5 9.5 0 0 1 13 0" /><path d="M9 16a4.5 4.5 0 0 1 6 0" /><path d="M12 19.5h.01" /><path d="M3 3l18 18" /></svg>
  ),
  camera: (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
  ),
};

export function ErrorLine({ children }: { children: ReactNode }) {
  return <p role="alert" className="m-0 rounded-aa-field bg-aashram-error-pale text-aashram-error-deep px-4 py-3 text-aa-small">{children}</p>;
}

export function apiError(error: unknown): { code: string; message: string } {
  const e = error as { status?: number | string; data?: { code?: string; message?: string } };
  if (e?.status === 'FETCH_ERROR' || e?.status === 'TIMEOUT_ERROR') return { code: 'offline', message: 'No internet connection.' };
  return { code: e?.data?.code || 'server', message: e?.data?.message || 'Something went wrong. Please try again.' };
}

export function spacedId(id: string): string {
  return id.replace(/^([A-Z]+)(\d+)$/, '$1 $2');
}

export function prettyPhone(phone: string): string {
  const d = phone.replace(/\D/g, '').slice(-10);
  return d.length === 10 ? `+91 ${d.slice(0, 5)} ${d.slice(5)}` : phone;
}

export function todayLabel(): string {
  return new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' }).format(new Date());
}

const PHONE_KEY = 'aashram_phone';

export function rememberPhone(phone: string) {
  try {
    localStorage.setItem(PHONE_KEY, phone);
  } catch {
    // storage not available
  }
}

export function recallPhone(): string {
  try {
    return localStorage.getItem(PHONE_KEY) || '';
  } catch {
    return '';
  }
}
