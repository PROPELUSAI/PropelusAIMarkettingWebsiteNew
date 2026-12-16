'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { AASHRAM_SESSIONS, formatSessionTime } from '@/lib/aashram';
import { Ornament } from './AashramUI';

interface Poster {
  key: string;
  eyebrow: string;
  title: string;
  line: string;
  path: string;
}

const POSTERS: Poster[] = [
  { key: 'register', eyebrow: '18 and 19 December', title: 'Registration', line: 'Scan to register and receive your ID and team colour', path: '/aashram/register' },
  ...AASHRAM_SESSIONS.map((s) => ({
    key: s.slug,
    eyebrow: `Daily at ${formatSessionTime(s.start)}`,
    title: s.name,
    line: 'Scan to mark your attendance',
    path: `/aashram/check-in/${s.slug}`,
  })),
  { key: 'my-team', eyebrow: 'Anytime', title: 'Check My Team', line: 'Scan to see your team colour for today', path: '/aashram/my-team' },
];

export default function PostersClient() {
  const [codes, setCodes] = useState<Record<string, string>>({});

  useEffect(() => {
    const origin = window.location.origin;
    Promise.all(
      POSTERS.map(async (p) => [
        p.key,
        await QRCode.toDataURL(`${origin}${p.path}`, {
          width: 1200,
          margin: 1,
          errorCorrectionLevel: 'M',
          color: { dark: '#1e1b5e', light: '#ffffff' },
        }),
      ] as const)
    ).then((entries) => setCodes(Object.fromEntries(entries)));
  }, []);

  return (
    <div className="bg-aashram-cream min-h-screen py-8 print:py-0 print:bg-white">
      <div className="max-w-container mx-auto px-5 mb-8 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="font-serif text-heading-1 text-aashram-ink">Aashram QR Posters</h1>
          <p className="text-body-sm text-aashram-muted">9 A4 posters. Print them once and use them every day.</p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="h-12 px-6 rounded-radius-full bg-aashram-ink text-white text-body-md font-medium shadow-shadow-soft"
        >
          Print or Save as PDF
        </button>
      </div>

      <div className="flex flex-col items-center gap-8 print:gap-0">
        {POSTERS.map((p) => (
          <section key={p.key} className="aashram-poster bg-aashram-ivory shadow-shadow-lg print:shadow-none flex flex-col items-center text-center px-16 py-20">
            <p className="text-eyebrow uppercase text-aashram-gold">Aashram Retreat</p>
            <div className="mt-6"><Ornament /></div>
            <p className="mt-10 text-heading-3 font-medium text-aashram-muted">{p.eyebrow}</p>
            <h2 className="mt-3 font-serif text-display-lg font-medium text-aashram-ink">{p.title}</h2>
            <div className="mt-12 p-6 bg-surface-card rounded-radius-2xl border border-aashram-line shadow-shadow-gold">
              {codes[p.key] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={codes[p.key]} alt={`QR code for ${p.title}`} className="aashram-poster-qr" />
              ) : (
                <div className="aashram-poster-qr bg-aashram-cream animate-pulse-soft" />
              )}
            </div>
            <p className="mt-12 font-serif text-heading-1 font-medium text-aashram-ink">{p.line}</p>
            <div className="flex-1" />
            <p className="text-body-sm text-aashram-muted">Powered by PropelusAI</p>
          </section>
        ))}
      </div>
    </div>
  );
}
