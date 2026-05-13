import { NextResponse } from 'next/server';
import { getActiveContest } from '@/lib/contest';

export const dynamic = 'force-dynamic';

export async function GET() {
  const contest = await getActiveContest();
  if (!contest) {
    return NextResponse.json({ entries: [] });
  }
  return NextResponse.json({
    contestId: contest.id,
    theme: contest.theme,
    entries: contest.entries,
  });
}
