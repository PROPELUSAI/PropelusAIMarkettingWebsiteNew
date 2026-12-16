import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth';
import { listParticipants } from '@/lib/aashramService';
import { handleError } from '@/lib/aashramHttp';

export const dynamic = 'force-dynamic';

export const GET = withAuth(async (req: NextRequest) => {
  try {
    const sp = req.nextUrl.searchParams;
    const page = Math.max(1, parseInt(sp.get('page') || '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(sp.get('limit') || '25', 10) || 25));
    return NextResponse.json({ success: true, data: await listParticipants(sp.get('search') || '', page, limit) });
  } catch (error) {
    return handleError(error, 'participants');
  }
});
