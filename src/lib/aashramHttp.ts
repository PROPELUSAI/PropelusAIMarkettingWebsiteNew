import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { AashramError } from '@/lib/aashramService';

const hits = new Map<string, { count: number; reset: number }>();

/* Light in memory limit per IP to stop number guessing. */
export function rateLimited(req: NextRequest, limit = 40, windowMs = 60_000): boolean {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown';
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.reset < now) {
    hits.set(ip, { count: 1, reset: now + windowMs });
    if (hits.size > 5000) {
      hits.forEach((v, k) => {
        if (v.reset < now) hits.delete(k);
      });
    }
    return false;
  }
  entry.count += 1;
  return entry.count > limit;
}

export function tooMany() {
  return NextResponse.json(
    { success: false, code: 'rate_limited', message: 'Too many tries. Please wait a minute and try again.' },
    { status: 429 }
  );
}

export function handleError(error: unknown, where: string) {
  if (error instanceof AashramError) {
    return NextResponse.json({ success: false, code: error.code, message: error.message }, { status: error.status });
  }
  if (error instanceof ZodError) {
    return NextResponse.json(
      { success: false, code: 'invalid', message: error.issues[0]?.message || 'Please check the details.' },
      { status: 400 }
    );
  }
  console.error(`Aashram ${where} error:`, error);
  return NextResponse.json(
    { success: false, code: 'server', message: 'Something went wrong. Please try again.' },
    { status: 500 }
  );
}
