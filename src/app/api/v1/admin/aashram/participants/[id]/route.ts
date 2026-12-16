import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth';
import { deleteParticipant } from '@/lib/aashramService';
import { handleError } from '@/lib/aashramHttp';

export const dynamic = 'force-dynamic';

export const DELETE = withAuth(async (_req: NextRequest, _user, context) => {
  try {
    const id = context?.params?.id;
    if (!id || !/^[a-f0-9]{24}$/i.test(id)) {
      return NextResponse.json({ success: false, message: 'Invalid id' }, { status: 400 });
    }
    await deleteParticipant(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleError(error, 'delete participant');
  }
});
