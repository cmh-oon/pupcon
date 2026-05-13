import { NextRequest, NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { prisma } from '@/lib/db';
import { getActiveContest } from '@/lib/contest';
import { isMockMode } from '@/lib/mock';

// Vercel serverless body limit ~4.5MB. 안전 마진으로 4MB.
// 클라이언트가 자동 압축(최대 변 1280px, q=0.82)으로 보통 1MB 이하로 보냄.
const MAX_PHOTO_BYTES = 4 * 1024 * 1024;

export async function POST(req: NextRequest) {
  // 토스앱 WebView 가 주입하는 사용자 식별 헤더
  const userId = req.headers.get('x-ait-user-id');
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const form = await req.formData();
  const photo = form.get('photo');
  const caption = (form.get('caption') as string | null) ?? '';

  if (!(photo instanceof File)) {
    return NextResponse.json({ error: 'No photo' }, { status: 400 });
  }

  if (photo.size > MAX_PHOTO_BYTES) {
    return NextResponse.json(
      { error: '사진 크기는 4MB 이하여야 해요 (자동 압축 후에도 큰 사진이에요)' },
      { status: 413 }
    );
  }

  if (isMockMode()) {
    // mock 모드: 실제 저장 없이 성공으로 처리 (UI 흐름 검증용)
    return NextResponse.json({
      ok: true,
      mock: true,
      note: 'DATABASE_URL 미설정으로 mock 응답을 반환했어요.',
    });
  }

  // 1. 활성 콘테스트 조회
  const contest = await getActiveContest();
  if (!contest) {
    return NextResponse.json({ error: 'No active contest' }, { status: 404 });
  }

  // 2. 중복 출품 확인
  const existing = await prisma.entry.findUnique({
    where: { contestId_userId: { contestId: contest.id, userId } },
  });
  if (existing) {
    return NextResponse.json({ error: 'Already submitted' }, { status: 409 });
  }

  // 3. Vercel Blob 업로드
  const blob = await put(`entries/${contest.id}/${userId}`, photo, {
    access: 'public',
  });

  // 4. DB 저장
  await prisma.entry.create({
    data: {
      contestId: contest.id,
      userId,
      photoUrl: blob.url,
      caption: caption || null,
    },
  });

  return NextResponse.json({ ok: true });
}
