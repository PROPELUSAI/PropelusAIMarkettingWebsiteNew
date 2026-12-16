import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { withAuth } from '@/lib/auth';
import { getReportEmails, setReportEmails } from '@/lib/aashramService';
import { handleError } from '@/lib/aashramHttp';

export const dynamic = 'force-dynamic';

export const GET = withAuth(async () => {
  try {
    return NextResponse.json({ success: true, data: { reportEmails: await getReportEmails() } });
  } catch (error) {
    return handleError(error, 'settings');
  }
});

const schema = z.object({ reportEmails: z.array(z.string().max(200)).max(30) });

export const PUT = withAuth(async (req: NextRequest) => {
  try {
    const { reportEmails } = schema.parse(await req.json());
    return NextResponse.json({ success: true, data: { reportEmails: await setReportEmails(reportEmails) } });
  } catch (error) {
    return handleError(error, 'settings');
  }
});
