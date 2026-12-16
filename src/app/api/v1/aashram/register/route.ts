import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { registerParticipant } from '@/lib/aashramService';
import { handleError, rateLimited, tooMany } from '@/lib/aashramHttp';

export const dynamic = 'force-dynamic';

const schema = z.object({
  name: z.string().trim().min(1, 'Please enter your name.').max(120),
  age: z.coerce.number({ message: 'Please enter a valid age.' }).int().min(1, 'Please enter a valid age.').max(120, 'Please enter a valid age.'),
  city: z.string().trim().min(1, 'Please enter your city.').max(120),
  phone: z.string().trim().min(6, 'Please enter a valid phone number.').max(20),
});

export async function POST(req: NextRequest) {
  if (rateLimited(req, 20)) return tooMany();
  try {
    const data = schema.parse(await req.json());
    const result = await registerParticipant(data);
    return NextResponse.json({ success: true, data: result }, { status: result.alreadyRegistered ? 200 : 201 });
  } catch (error) {
    return handleError(error, 'register');
  }
}
