import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getMockContest, getMockReward, isMockMode } from '@/lib/mock';

/**
 * 어드민 — Reward 목록 조회 + 발송 상태 마킹.
 *
 * 인증:
 * - ADMIN_TOKEN env 있으면 헤더 x-admin-token 검증
 * - 없으면 dev/mock 모드 무인증 (NODE_ENV !== 'production')
 */

function isAdmin(req: NextRequest): boolean {
  const token = process.env.ADMIN_TOKEN;
  if (!token) return process.env.NODE_ENV !== 'production';
  return req.headers.get('x-admin-token') === token;
}

export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  if (isMockMode()) {
    const c = getMockContest();
    const r = getMockReward(c.id);
    return NextResponse.json({
      mock: true,
      rewards: r
        ? [
            {
              id: r.id,
              contestId: r.contestId,
              contestTheme: c.theme,
              winnerId: r.winnerId,
              voteCount: r.voteCount,
              prize: r.prize,
              status: r.status,
              sentAt: r.sentAt,
              notes: r.notes,
              createdAt: r.createdAt,
            },
          ]
        : [],
    });
  }

  const rewards = await prisma.reward.findMany({
    orderBy: { createdAt: 'desc' },
    include: { contest: { select: { theme: true } } },
  });
  return NextResponse.json({
    rewards: rewards.map((r) => ({
      id: r.id,
      contestId: r.contestId,
      contestTheme: r.contest.theme,
      winnerId: r.winnerId,
      voteCount: r.voteCount,
      prize: r.prize,
      status: r.status,
      sentAt: r.sentAt,
      notes: r.notes,
      createdAt: r.createdAt,
    })),
  });
}

export async function PATCH(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id, status, notes } = (await req.json()) as {
    id?: string;
    status?: 'PENDING' | 'SENT' | 'CLAIMED';
    notes?: string;
  };
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  if (isMockMode()) {
    return NextResponse.json({ ok: true, mock: true, note: 'mock 모드는 PATCH가 영구 저장 안 됨' });
  }

  const data: { status?: 'PENDING' | 'SENT' | 'CLAIMED'; notes?: string; sentAt?: Date | null } = {};
  if (status) data.status = status;
  if (notes !== undefined) data.notes = notes;
  if (status === 'SENT') data.sentAt = new Date();
  if (status === 'PENDING') data.sentAt = null;

  const updated = await prisma.reward.update({ where: { id }, data });
  return NextResponse.json({ ok: true, reward: updated });
}
