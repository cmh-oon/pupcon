import { NextRequest, NextResponse } from 'next/server';

/**
 * 디버그 라우트: 클라이언트가 보낸 요청 헤더(특히 x-ait-user-id)를 그대로 echo.
 * SDK 헤더 전달이 정상인지 확인하는 용도.
 */
export async function GET(req: NextRequest) {
  return NextResponse.json({
    receivedAt: new Date().toISOString(),
    headers: {
      'x-ait-user-id': req.headers.get('x-ait-user-id') ?? null,
      'user-agent': req.headers.get('user-agent') ?? null,
    },
    note: 'aitFetch가 x-ait-user-id 헤더를 자동 첨부했어야 합니다.',
  });
}
