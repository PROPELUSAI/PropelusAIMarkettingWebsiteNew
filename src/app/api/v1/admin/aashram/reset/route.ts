import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth';
import { resetAllData } from '@/lib/aashramService';
import { handleError } from '@/lib/aashramHttp';

export const dynamic = 'force-dynamic';

export const POST = withAuth(async (req: NextRequest) => {
  try {
    const body = await req.json().catch(() => ({}));
    if (body?.confirm !== 'RESET') {
      return NextResponse.json({ success: false, message: 'Type RESET to confirm.' }, { status: 400 });
    }
    await resetAllData();
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleError(error, 'reset');
  }
});
