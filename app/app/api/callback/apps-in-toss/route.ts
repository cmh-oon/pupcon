import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { isMockMode } from '@/lib/mock';

/**
 * 앱인토스 → 서버 광고 콜백.
 *
 * ⚠️ 현재는 Basic Auth 검증으로 구현. 출품 직전 mTLS 또는 서명 기반으로 강화 권장.
 */
export async function POST(req: NextRequest) {
  const auth = req.headers.get('authorization') ?? '';
  const expected =
    'Basic ' +
    Buffer.from(
      `${process.env.AIT_CLIENT_ID}:${process.env.AIT_CLIENT_SECRET}`
    ).toString('base64');

  if (auth !== expected) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await req.json()) as {
    userId?: string;
    eventType?: string;
    adSlot?: string;
  };
  const { userId, eventType, adSlot } = body;

  if (!userId || !eventType || !adSlot) {
    return NextResponse.json(
      { error: 'Missing fields: userId/eventType/adSlot' },
      { status: 400 }
    );
  }

  if (isMockMode()) {
    return NextResponse.json({ ok: true, mock: true });
  }

  await prisma.adEvent.create({
    data: { userId, eventType, adSlot },
  });

  if (eventType === 'AD_REWARD_GRANTED' && adSlot === 'SUBMIT_TICKET') {
    // TODO: 출품권 적립 모델 추가 시 prisma.ticket.upsert(...) 처리
  }

  return NextResponse.json({ ok: true });
}
