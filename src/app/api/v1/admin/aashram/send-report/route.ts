import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth';
import { sendReport } from '@/lib/aashramService';
import { handleError } from '@/lib/aashramHttp';
import { istParts } from '@/lib/aashram';

export const dynamic = 'force-dynamic';

export const POST = withAuth(async (req: NextRequest) => {
  try {
    const body = await req.json().catch(() => ({}));
    const date = typeof body?.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.date) ? body.date : istParts().date;
    return NextResponse.json({ success: true, data: await sendReport(date, 'Attendance Report') });
  } catch (error) {
    return handleError(error, 'send report');
  }
});
