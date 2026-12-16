'use client';

import Link from 'next/link';
import type { ReactNode, InputHTMLAttributes } from 'react';
import { TEAM_CARD } from './teamStyles';

export function Ornament() {
  return (
    <div className="flex items-center justify-center gap-3 text-aashram-gold" aria-hidden="true">
      <span className="h-px w-10 bg-aashram-gold-soft" />
      <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
        <path d="M7 0 L8.6 5.4 L14 7 L8.6 8.6 L7 14 L5.4 8.6 L0 7 L5.4 5.4 Z" />
      </svg>
      <span className="h-px w-10 bg-aashram-gold-soft" />
    </div>
  );
}

export function AashramShell({ children, eyebrow, title, subtitle }: {
  children: ReactNode;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
}) {
  return (
    <div className="min-h-screen bg-aashram-ivory text-aashram-ink font-sans flex flex-col">
      <div className="pointer-events-none fixed inset-x-0 top-0 h-72 bg-gradient-to-b from-aashram-gold-light to-transparent" />
      <main className="relative flex-1 w-full max-w-md mx-auto px-5 pt-10 pb-8 animate-fade-in">
        {(eyebrow || title) && (
          <header className="text-center mb-8">
            {eyebrow && <p className="text-eyebrow uppercase text-aashram-gold mb-3">{eyebrow}</p>}
            {title && <h1 className="font-serif text-display-sm font-medium text-aashram-ink">{title}</h1>}
            {subtitle && <p className="mt-3 text-body-md text-aashram-muted">{subtitle}</p>}
            <div className="mt-5">
              <Ornament />
            </div>
          </header>
        )}
        {children}
      </main>
      <footer className="relative text-center pb-8 text-caption text-aashram-muted">
        Powered by{' '}
        <Link href="/" className="font-medium text-aashram-ink-soft hover:text-brand-primary transition-colors">
          PropelusAI
        </Link>
      </footer>
    </div>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bg-surface-card border border-aashram-line rounded-radius-2xl shadow-shadow-soft p-6 ${className}`}>
      {children}
    </div>
  );
}

export function Field({ label, hint, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  return (
    <label className="block">
      <span className="block text-body-sm font-medium text-aashram-ink-soft mb-2">{label}</span>
      <input
        {...props}
        className="w-full h-14 px-4 rounded-radius-xl border border-aashram-line bg-aashram-ivory text-body-lg text-aashram-ink placeholder:text-aashram-muted/60 focus:outline-none focus:border-aashram-gold focus:ring-2 focus:ring-aashram-gold-light transition-colors duration-duration-fast"
      />
      {hint && <span className="block mt-1.5 text-caption text-aashram-muted">{hint}</span>}
    </label>
  );
}

export function PrimaryButton({ children, loading, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      {...props}
      disabled={props.disabled || loading}
      className="w-full h-14 rounded-radius-full bg-aashram-ink text-white text-body-lg font-medium shadow-shadow-soft hover:bg-brand-800 active:opacity-90 disabled:opacity-60 transition-all duration-duration-fast flex items-center justify-center gap-2"
    >
      {loading && <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
      {children}
    </button>
  );
}

export function SecondaryLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="w-full h-12 rounded-radius-full border border-aashram-line text-body-md font-medium text-aashram-ink-soft hover:border-aashram-gold hover:text-aashram-ink transition-colors flex items-center justify-center"
    >
      {children}
    </Link>
  );
}

export function Notice({ tone, children }: { tone: 'error' | 'info'; children: ReactNode }) {
  const cls = tone === 'error'
    ? 'bg-status-error-light text-status-error border-status-error/20'
    : 'bg-aashram-gold-light text-aashram-ink-soft border-aashram-gold-soft';
  return <div role="alert" className={`rounded-radius-xl border px-4 py-3 text-body-sm ${cls}`}>{children}</div>;
}

export function TeamCard({ team, label, caption }: { team: string; label: string; caption?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-radius-2xl px-6 py-8 text-center shadow-shadow-lg animate-scale-in ${TEAM_CARD[team] ?? 'bg-aashram-ink text-white'}`}>
      <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/10" />
      <div className="absolute -left-12 -bottom-14 w-44 h-44 rounded-full bg-white/10" />
      <p className="relative text-eyebrow uppercase text-inherit opacity-80">Your Team</p>
      <p className="relative font-serif text-team-xl text-inherit mt-2">Team {label}</p>
      {caption && <p className="relative mt-2 text-body-sm text-inherit opacity-90">{caption}</p>}
    </div>
  );
}

export function errorMessage(error: unknown): string {
  const e = error as { status?: number | string; data?: { message?: string } };
  if (e?.data?.message) return e.data.message;
  if (e?.status === 'FETCH_ERROR') return 'No internet connection. Please check your network and try again.';
  return 'Something went wrong. Please try again.';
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
