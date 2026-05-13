import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { isMockMode } from '@/lib/mock';

/**
 * 토스 로그인 "연결 끊기" 콜백 — 회원 탈퇴 시 토스가 본 라우트로 이벤트 전송.
 *
 * 콘솔 등록값:
 * - URL: https://pupcon.vercel.app/api/callback/account-disconnect
 * - HTTP method: POST
 * - Basic Auth header: AIT_DISCONNECT_AUTH 환경변수와 동일한 값
 *
 * 동작:
 * 1. Authorization 헤더 검증 (Basic <base64(user:pass)>)
 * 2. body에서 userId(or anonymousKey) 추출
 * 3. 해당 회원의 출품/응원/광고 이벤트/보상 익명화 처리
 * 4. (선택) Vercel Blob의 사진 파일 삭제는 별도 batch (큰 작업)
 *
 * 멱등성 — 같은 요청 재호출되어도 결과 동일.
 */
export async function POST(req: NextRequest) {
  // 1. Basic Auth 검증
  const auth = req.headers.get('authorization') ?? '';
  const expected = process.env.AIT_DISCONNECT_AUTH;

  if (process.env.NODE_ENV === 'production') {
    if (!expected) {
      return NextResponse.json(
        { error: 'Server misconfigured: AIT_DISCONNECT_AUTH missing' },
        { status: 500 }
      );
    }
    if (auth !== `Basic ${expected}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  // 2. body 파싱
  const body = (await req.json().catch(() => ({}))) as {
    userId?: string;
    anonymousKey?: string;
    [k: string]: unknown;
  };
  const userId = body.userId ?? body.anonymousKey;
  if (!userId) {
    return NextResponse.json(
      { error: 'Missing userId/anonymousKey in body' },
      { status: 400 }
    );
  }

  // 3. mock 모드 처리
  if (isMockMode()) {
    console.log('[disconnect:mock] would anonymize', userId);
    return NextResponse.json({ ok: true, mock: true, userId });
  }

  // 4. 익명화 처리 (트랜잭션)
  const anonymousId = `deleted-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const [entriesUpdated, votesUpdated, adEventsDeleted, rewardsUpdated] =
    await prisma.$transaction([
      prisma.entry.updateMany({
        where: { userId },
        data: { userId: anonymousId, caption: null },
      }),
      prisma.vote.updateMany({
        where: { voterId: userId },
        data: { voterId: anonymousId },
      }),
      prisma.adEvent.deleteMany({
        where: { userId },
      }),
      prisma.reward.updateMany({
        where: { winnerId: userId },
        data: { winnerId: anonymousId, notes: 'user_disconnected' },
      }),
    ]);

  // TODO: Vercel Blob 사진 파일 삭제는 별도 batch job으로 위임
  //  - prisma.entry.findMany({where:{userId: anonymousId}}) → photoUrl 추출
  //  - @vercel/blob 의 del(photoUrl) 호출
  //  - 사진 삭제 실패 시에도 익명화는 완료된 것으로 처리

  return NextResponse.json({
    ok: true,
    userId,
    anonymizedAs: anonymousId,
    counts: {
      entries: entriesUpdated.count,
      votes: votesUpdated.count,
      adEventsDeleted: adEventsDeleted.count,
      rewards: rewardsUpdated.count,
    },
  });
}

// GET — 콘솔의 "테스트하기" 버튼 대응 (단순 ping)
export async function GET(req: NextRequest) {
  const auth = req.headers.get('authorization') ?? '';
  const expected = process.env.AIT_DISCONNECT_AUTH;
  const authorized =
    process.env.NODE_ENV !== 'production' ||
    (expected && auth === `Basic ${expected}`);

  return NextResponse.json({
    ok: true,
    route: '/api/callback/account-disconnect',
    authorized: !!authorized,
    expects: 'POST { userId: string } with Basic Auth header',
  });
}
