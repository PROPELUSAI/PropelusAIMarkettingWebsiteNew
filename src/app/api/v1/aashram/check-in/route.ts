import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { checkIn } from '@/lib/aashramService';
import { handleError, rateLimited, tooMany } from '@/lib/aashramHttp';

export const dynamic = 'force-dynamic';

const schema = z.object({
  session: z.string().trim().min(1).max(80),
  phone: z.string().trim().min(6, 'Please enter a valid phone number.').max(20),
});

export async function POST(req: NextRequest) {
  if (rateLimited(req)) return tooMany();
  try {
    const data = schema.parse(await req.json());
    return NextResponse.json({ success: true, data: await checkIn(data.session, data.phone) });
  } catch (error) {
    return handleError(error, 'check-in');
  }
}
