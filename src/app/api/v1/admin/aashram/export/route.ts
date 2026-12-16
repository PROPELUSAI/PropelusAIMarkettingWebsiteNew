import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth';
import { buildWorkbook } from '@/lib/aashramService';
import { handleError } from '@/lib/aashramHttp';

export const dynamic = 'force-dynamic';

export const GET = withAuth(async (req: NextRequest) => {
  try {
    const param = req.nextUrl.searchParams.get('date');
    const date = param && /^\d{4}-\d{2}-\d{2}$/.test(param) ? param : undefined;
    const buffer = await buildWorkbook(date);
    const name = date ? `aashram-attendance-${date}.xlsx` : 'aashram-attendance-all.xlsx';
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${name}"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    return handleError(error, 'export');
  }
});
