'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { AASHRAM_SESSIONS } from '@/lib/aashram';
import { AASHRAM_NAME, GurujiPhoto, LotusIcon, PROPELUS_URL } from './AashramUI';

interface Poster {
  key: string;
  title: string;
  line: string;
  path: string;
}

const POSTERS: Poster[] = [
  { key: 'register', title: 'Register here', line: 'Scan to register', path: '/aashram/register' },
  ...AASHRAM_SESSIONS.map((s) => ({ key: s.slug, title: s.name, line: 'Scan to check in', path: `/aashram/check-in/${s.slug}` })),
  { key: 'my-team', title: 'Check My Team', line: 'Scan to see your team colour', path: '/aashram/my-team' },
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
          margin: 0,
          errorCorrectionLevel: 'H',
          color: { dark: '#14121c', light: '#ffffff' },
        }),
      ] as const)
    ).then((entries) => setCodes(Object.fromEntries(entries)));
  }, []);

  return (
    <div className="bg-aashram-cream min-h-screen py-8 print:py-0 print:bg-white">
      <div className="max-w-container mx-auto px-5 mb-8 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="m-0 font-serif text-heading-1 text-aashram-ink">Aashram QR Posters</h1>
          <p className="m-0 text-body-sm text-aashram-muted">9 A4 posters. Use Print or Save as PDF for all posters, or download any single QR code below its poster.</p>
        </div>
        <button type="button" onClick={() => window.print()} className="h-12 px-6 rounded-radius-full bg-aashram-primary text-white text-body-md font-medium shadow-aa-cta">
          Print or Save as PDF
        </button>
      </div>

      <div className="flex flex-col items-center gap-8 print:gap-0">
        {POSTERS.map((p) => (
          <div key={p.key} className="flex flex-col items-center gap-3">
          <section className="aashram-poster relative bg-aashram-ivory shadow-shadow-lg print:shadow-none flex flex-col items-center text-center box-border px-16 pt-20 pb-16 font-sans text-aashram-text">
            <div aria-hidden="true" className="absolute inset-7 border-2 border-aashram-gold rounded-radius-2xl" />
            <div aria-hidden="true" className="absolute inset-9 border border-aashram-gold-line rounded-radius-xl" />
            <GurujiPhoto size="lg" />
            <p className="m-0 mt-4 text-aa-body font-bold tracking-aa-wide text-aashram-primary">{AASHRAM_NAME}</p>
            <h2 className="m-0 mt-5 font-serif text-aa-poster-title font-semibold text-aashram-ink max-w-xl">{p.title}</h2>
            <p className="m-0 mt-4 text-aa-poster-line font-semibold text-aashram-primary">{p.line}</p>
            <div className="relative mt-6 bg-surface-card border border-aashram-line rounded-aa-card p-6 shadow-aa-card">
              {codes[p.key] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={codes[p.key]} alt={`QR code for ${p.title}`} className="aashram-poster-qr block" />
              ) : (
                <div className="aashram-poster-qr bg-aashram-cream animate-pulse-soft" />
              )}
              <div aria-hidden="true" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-radius-xl bg-surface-card flex items-center justify-center text-aashram-primary">
                <LotusIcon withBase={false} className="w-12 h-9" />
              </div>
            </div>
            <p className="m-0 mt-5 text-aa-poster-body text-aashram-body">Open your phone camera and point it at the code</p>
            <div className="mt-auto flex items-center gap-4 bg-aashram-ink border-2 border-aashram-gold rounded-radius-full px-8 py-3 shadow-aa-session">
              <span className="text-aa-small font-bold tracking-aa-wide text-aashram-gold-soft">POWERED BY</span>
              <span className="w-px h-8 bg-aashram-gold-soft/55" />
              <a href={PROPELUS_URL} target="_blank" rel="noopener" className="text-heading-1 font-bold text-white">PropelusAI</a>
            </div>
          </section>
          {codes[p.key] && (
            <a
              href={codes[p.key]}
              download={`aashram-qr-${p.key}.png`}
              className="print:hidden h-11 px-5 rounded-radius-full border-2 border-aashram-primary bg-surface-card text-aashram-primary text-body-sm font-semibold flex items-center"
            >
              Download QR code only ({p.title})
            </a>
          )}
          </div>
        ))}
      </div>
    </div>
  );
}
