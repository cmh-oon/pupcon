import { prisma } from './db';
import {
  getMockContest,
  isMockMode,
  kstCloseTime,
  kstStartOfToday,
  MOCK_THEMES,
} from './mock';

const DEFAULT_PRIZE = '스타벅스 아메리카노 5,000원';

export async function getActiveContest() {
  if (isMockMode()) {
    return getMockContest();
  }

  const now = new Date();
  return prisma.contest.findFirst({
    where: {
      isActive: true,
      startAt: { lte: now },
      endAt: { gte: now },
    },
    include: {
      entries: {
        orderBy: { voteCount: 'desc' },
        take: 20,
      },
    },
  });
}

/**
 * 콘테스트 마감 + 1위 선정 + Reward 레코드 생성.
 * Cron(20:00 KST)에서 호출. 멱등성 보장.
 */
export async function closeContest(contestId: string) {
  const contest = await prisma.contest.findUnique({
    where: { id: contestId },
    include: { reward: true },
  });
  if (!contest) throw new Error(`Contest ${contestId} not found`);

  if (!contest.isActive && contest.reward) {
    return { contest, reward: contest.reward, alreadyClosed: true };
  }

  const entries = await prisma.entry.findMany({
    where: { contestId },
    orderBy: { voteCount: 'desc' },
  });

  await Promise.all(
    entries.map((e, i) =>
      prisma.entry.update({
        where: { id: e.id },
        data: { rank: i + 1 },
      })
    )
  );

  await prisma.contest.update({
    where: { id: contestId },
    data: { isActive: false },
  });

  const winner = entries[0];
  let reward = null;
  if (winner) {
    reward = await prisma.reward.upsert({
      where: { contestId },
      create: {
        contestId,
        winnerId: winner.userId,
        entryId: winner.id,
        voteCount: winner.voteCount,
        prize: DEFAULT_PRIZE,
      },
      update: {},
    });
  }

  return { contest, reward, alreadyClosed: false, winner };
}

/**
 * 새 콘테스트 자동 생성 (Cron 00:00 KST 또는 수동).
 * 멱등성 보장.
 */
export async function createDailyContest(now = new Date()) {
  const startAt = kstStartOfToday();
  const endAt = kstCloseTime(startAt);

  const existing = await prisma.contest.findFirst({
    where: { isActive: true, startAt: { lte: now }, endAt: { gte: now } },
  });
  if (existing) return { contest: existing, created: false };

  const dayIndex = Math.floor(startAt.getTime() / (1000 * 60 * 60 * 24));
  const t = MOCK_THEMES[dayIndex % MOCK_THEMES.length];

  const contest = await prisma.contest.create({
    data: {
      theme: t.theme,
      themeEmoji: t.emoji,
      startAt,
      endAt,
      isActive: true,
      type: 'DAILY',
    },
  });

  return { contest, created: true };
}

export async function getContestById(contestId: string) {
  if (isMockMode()) {
    const m = getMockContest();
    return m.id === contestId ? m : null;
  }
  return prisma.contest.findUnique({
    where: { id: contestId },
    include: {
      entries: { orderBy: { voteCount: 'desc' } },
      reward: true,
    },
  });
}
