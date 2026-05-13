import { NextRequest, NextResponse } from 'next/server';
import { createDailyContest } from '@/lib/contest';
import { isMockMode } from '@/lib/mock';

/**
 * Vercel Cron: 매일 00:00 KST (= 15:00 UTC 전날) 새 콘테스트 생성.
 * vercel.json: schedule "0 15 * * *"
 */
export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (isMockMode()) {
    return NextResponse.json({
      ok: true,
      mock: true,
      note: 'mock 모드에서는 콘테스트가 코드로 즉시 생성됨.',
    });
  }

  const { contest, created } = await createDailyContest();
  return NextResponse.json({
    ok: true,
    created,
    contestId: contest.id,
    theme: contest.theme,
    startAt: contest.startAt,
    endAt: contest.endAt,
  });
}

function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return process.env.NODE_ENV !== 'production';
  const auth = req.headers.get('authorization');
  if (auth === `Bearer ${secret}`) return true;
  const querySecret = new URL(req.url).searchParams.get('secret');
  return querySecret === secret;
}
