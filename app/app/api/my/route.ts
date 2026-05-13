import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getMockContest, getMockReward, isMockMode } from '@/lib/mock';

/**
 * 사용자별 출품 내역 + 받은 보상 + 진행중 콘테스트의 내 출품.
 * 헤더 x-ait-user-id 필수 (aitFetch가 자동 첨부).
 */
export async function GET(req: NextRequest) {
  const userId = req.headers.get('x-ait-user-id');
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (isMockMode()) {
    // 시연용: mock 모드에서는 mock-user-1(=오늘 1등)의 데이터 노출
    const contest = getMockContest();
    const reward = getMockReward(contest.id);
    const myEntries = contest.entries.slice(0, 1).map((e) => ({
      id: e.id,
      photoUrl: e.photoUrl,
      caption: e.caption,
      voteCount: e.voteCount,
      rank: e.rank,
      contestId: e.contestId,
      contestTheme: contest.theme,
      contestEmoji: contest.themeEmoji,
      createdAt: e.createdAt,
    }));
    const myRewards = reward
      ? [
          {
            id: reward.id,
            contestId: reward.contestId,
            voteCount: reward.voteCount,
            prize: reward.prize,
            status: reward.status,
            sentAt: reward.sentAt,
            contestTheme: contest.theme,
            createdAt: reward.createdAt,
          },
        ]
      : [];
    return NextResponse.json({
      mock: true,
      userId,
      entries: myEntries,
      rewards: myRewards,
    });
  }

  const [entries, rewards] = await Promise.all([
    prisma.entry.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { contest: { select: { theme: true, themeEmoji: true } } },
    }),
    prisma.reward.findMany({
      where: { winnerId: userId },
      orderBy: { createdAt: 'desc' },
      include: { contest: { select: { theme: true } } },
    }),
  ]);

  return NextResponse.json({
    userId,
    entries: entries.map((e) => ({
      id: e.id,
      photoUrl: e.photoUrl,
      caption: e.caption,
      voteCount: e.voteCount,
      rank: e.rank,
      contestId: e.contestId,
      contestTheme: e.contest.theme,
      contestEmoji: e.contest.themeEmoji,
      createdAt: e.createdAt,
    })),
    rewards: rewards.map((r) => ({
      id: r.id,
      contestId: r.contestId,
      voteCount: r.voteCount,
      prize: r.prize,
      status: r.status,
      sentAt: r.sentAt,
      contestTheme: r.contest.theme,
      createdAt: r.createdAt,
    })),
  });
}
