import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth';
import { getStats } from '@/lib/aashramService';
import { handleError } from '@/lib/aashramHttp';
import { istParts } from '@/lib/aashram';

export const dynamic = 'force-dynamic';

export const GET = withAuth(async (req: NextRequest) => {
  try {
    const param = req.nextUrl.searchParams.get('date');
    const date = param && /^\d{4}-\d{2}-\d{2}$/.test(param) ? param : istParts().date;
    return NextResponse.json({ success: true, data: { ...(await getStats(date)), today: istParts().date } });
  } catch (error) {
    return handleError(error, 'stats');
  }
});
