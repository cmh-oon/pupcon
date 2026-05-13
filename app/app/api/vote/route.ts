import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { isMockMode } from '@/lib/mock';

export async function POST(req: NextRequest) {
  const voterId = req.headers.get('x-ait-user-id') ?? 'anonymous-dev';
  // mock 모드에선 헤더 없어도 통과시키도록 fallback

  const { entryId } = (await req.json()) as { entryId?: string };
  if (!entryId) {
    return NextResponse.json({ error: 'Missing entryId' }, { status: 400 });
  }

  if (isMockMode()) {
    return NextResponse.json({ ok: true, mock: true });
  }

  if (voterId === 'anonymous-dev') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // 중복 투표 방지
  const exists = await prisma.vote.findUnique({
    where: { entryId_voterId: { entryId, voterId } },
  });
  if (exists) {
    return NextResponse.json({ error: 'Already voted' }, { status: 409 });
  }

  // 트랜잭션으로 원자적 증가
  await prisma.$transaction([
    prisma.vote.create({ data: { entryId, voterId } }),
    prisma.entry.update({
      where: { id: entryId },
      data: { voteCount: { increment: 1 } },
    }),
  ]);

  return NextResponse.json({ ok: true });
}
