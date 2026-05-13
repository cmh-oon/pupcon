import { NextRequest, NextResponse } from 'next/server';
import { closeContest } from '@/lib/contest';
import { isMockMode } from '@/lib/mock';
import { prisma } from '@/lib/db';
import { notifyWinner } from '@/lib/notify';

/**
 * Vercel Cron: 매일 20:00 KST (= 11:00 UTC) 마감 + 1위 선정 + Reward 생성.
 * vercel.json: schedule "0 11 * * *"
 *
 * 보안:
 * - Vercel Cron은 Authorization: Bearer ${CRON_SECRET} 헤더 자동 첨부
 * - localhost 수동 호출 시: ?secret=xxx 또는 dev 모드면 우회
 */
export async function GET(req: NextRequest) {
  const authorized = isAuthorized(req);
  if (!authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (isMockMode()) {
    return NextResponse.json({
      ok: true,
      mock: true,
      note: 'DATABASE_URL 미설정 → mock 모드. 실 DB 연결 후 cron 동작.',
    });
  }

  // 활성 콘테스트 모두 마감 (이론상 1개)
  const active = await prisma.contest.findMany({
    where: { isActive: true },
  });

  const results = [];
  for (const c of active) {
    try {
      const r = await closeContest(c.id);
      let notifyResult = null;
      if (r.reward && !r.alreadyClosed) {
        notifyResult = await notifyWinner({
          contestId: c.id,
          contestTheme: c.theme,
          winnerId: r.reward.winnerId,
          voteCount: r.reward.voteCount,
          prize: r.reward.prize,
        });
      }
      results.push({
        contestId: c.id,
        theme: c.theme,
        winnerId: r.reward?.winnerId ?? null,
        voteCount: r.reward?.voteCount ?? null,
        alreadyClosed: r.alreadyClosed,
        notify: notifyResult,
      });
    } catch (e) {
      results.push({ contestId: c.id, error: String(e) });
    }
  }

  return NextResponse.json({
    ok: true,
    closedAt: new Date().toISOString(),
    results,
  });
}

function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  // dev / mock 모드에서는 무인증으로 허용 (개발 편의)
  if (!secret) return process.env.NODE_ENV !== 'production';

  const auth = req.headers.get('authorization');
  if (auth === `Bearer ${secret}`) return true;

  const querySecret = new URL(req.url).searchParams.get('secret');
  return querySecret === secret;
}
