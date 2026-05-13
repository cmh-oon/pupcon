import { NextResponse } from 'next/server';
import { getActiveContest } from '@/lib/contest';

export const dynamic = 'force-dynamic';

export async function GET() {
  const contest = await getActiveContest();
  if (!contest) {
    return NextResponse.json({ error: 'No active contest' }, { status: 404 });
  }
  return NextResponse.json(contest);
}
