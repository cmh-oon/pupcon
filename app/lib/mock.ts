/**
 * DB 미연결 상태에서도 UI를 확인할 수 있도록 하는 mock 데이터.
 * `DATABASE_URL` 이 비어있거나 placeholder 면 mock 모드로 동작해요.
 *
 * 22명 출품작 mock — 검증된 unsplash URL (HTTP 200) + 견종/장면별 캡션.
 */

export function isMockMode(): boolean {
  const url = process.env.DATABASE_URL ?? '';
  return url === '' || url.startsWith('postgresql://...') || url.includes('placeholder');
}

export const MOCK_THEMES = [
  { theme: '오늘은 잠자는 강아지', emoji: '😴' },
  { theme: '비 오는 날의 산책', emoji: '🌧️' },
  { theme: '간식 앞의 진지한 표정', emoji: '🍖' },
  { theme: '수영하는 강아지', emoji: '🏊' },
];

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

export function kstStartOfToday(): Date {
  const utcDay = Math.floor((Date.now() + KST_OFFSET_MS) / (24 * 60 * 60 * 1000));
  return new Date(utcDay * 24 * 60 * 60 * 1000 - KST_OFFSET_MS);
}

export function kstCloseTime(date = new Date()): Date {
  const utcDay = Math.floor((date.getTime() + KST_OFFSET_MS) / (24 * 60 * 60 * 1000));
  return new Date(utcDay * 24 * 60 * 60 * 1000 + 11 * 60 * 60 * 1000);
}

export function kstEndOfToday(): Date {
  const utcDay = Math.floor((Date.now() + KST_OFFSET_MS) / (24 * 60 * 60 * 1000));
  return new Date(utcDay * 24 * 60 * 60 * 1000 + (24 * 60 * 60 * 1000 - 1) - KST_OFFSET_MS);
}

const U = (id: string) => `https://images.unsplash.com/${id}?w=600&q=80`;

// 22개 entries — 모든 URL HTTP 200 검증 완료 (2026-05-11)
const SAMPLE_ENTRIES: Array<{ photo: string; caption: string; voteCount: number }> = [
  { photo: U('photo-1552053831-71594a27632d'), caption: '햇살 머금은 골든이의 미소 ☀️', voteCount: 132 },
  { photo: U('photo-1560807707-8cc77767d783'), caption: '꿈속에서도 간식 생각만 하는 두부', voteCount: 116 },
  { photo: U('photo-1517849845537-4d257902454a'), caption: '낮잠 자는 콩이의 분홍 발바닥', voteCount: 102 },
  { photo: U('photo-1561037404-61cd46aa615b'), caption: '구름빵 같은 뽀삐의 단잠 ☁️', voteCount: 91 },
  { photo: U('photo-1587300003388-59208cc962cb'), caption: '간식 앞에서 두근두근 호두 🍖', voteCount: 83 },
  { photo: U('photo-1543466835-00a7907e9de1'), caption: '비 오는 날 진지한 마음이 🌧️', voteCount: 76 },
  { photo: U('photo-1546238232-20216dec9f72'), caption: '얼음 위에서도 신난 허스키 미루', voteCount: 69 },
  { photo: U('photo-1591769225440-811ad7d6eab3'), caption: '풀밭 굴리기가 세상에서 제일 좋아', voteCount: 62 },
  { photo: U('photo-1530281700549-e82e7bf110d6'), caption: '졸린 눈으로 인사하는 모카', voteCount: 56 },
  { photo: U('photo-1518717758536-85ae29035b6d'), caption: '시그니처 윙크의 불도그 만두', voteCount: 51 },
  { photo: U('photo-1601758228041-f3b2795255f1'), caption: '햇살 받은 곱슬 푸들 곰돌이', voteCount: 47 },
  { photo: U('photo-1587402092301-725e37c70fd8'), caption: '첫 산책 너무 신난 백구 사랑이', voteCount: 43 },
  { photo: U('photo-1612536057832-2ff7ead58194'), caption: '큰 형아의 진지한 출근길', voteCount: 38 },
  { photo: U('photo-1568572933382-74d440642117'), caption: '비글 만두는 만두가 좋아', voteCount: 34 },
  { photo: U('photo-1605568427561-40dd23c2acea'), caption: '두근두근 산책가자 보리야', voteCount: 30 },
  { photo: U('photo-1583337130417-3346a1be7dee'), caption: '꽃잎 위에서 한 컷, 시바 별이 🌸', voteCount: 26 },
  { photo: U('photo-1574144611937-0df059b5ef3e'), caption: '풀잎 점프 마스터 보더콜리 밤이', voteCount: 23 },
  { photo: U('photo-1576201836106-db1758fd1c97'), caption: '솜사탕인지 강아지인지 럭키 ☁️', voteCount: 19 },
  { photo: U('photo-1444212477490-ca407925329e'), caption: '리트리버의 황금 미소 햇님이', voteCount: 16 },
  { photo: U('photo-1450778869180-41d0601e046e'), caption: '커다란 눈망울의 첫인사 콩이', voteCount: 13 },
  { photo: U('photo-1518495973542-4542c06a5843'), caption: '햇살 아래 꿀잠 자는 황금이', voteCount: 10 },
  { photo: U('photo-1437957146754-f6377debe171'), caption: '분홍 코 분홍 발바닥 분홍이 💕', voteCount: 7 },
];

export function getMockContest() {
  const now = new Date();
  const startAt = kstStartOfToday();
  const closeAt = kstCloseTime(startAt);
  const endOfDay = kstEndOfToday();
  const todayKey = new Date(startAt.getTime() + KST_OFFSET_MS).toISOString().slice(0, 10);
  const dayIndex = Math.floor(startAt.getTime() / (1000 * 60 * 60 * 24));
  const themeIdx = dayIndex % MOCK_THEMES.length;
  const t = MOCK_THEMES[themeIdx];

  const isClosed = now >= closeAt;
  const isAnnouncementWindow = isClosed && now < endOfDay;

  return {
    id: `mock-contest-${todayKey}`,
    theme: t.theme,
    themeEmoji: t.emoji,
    startAt,
    endAt: closeAt,
    closeAt,
    isActive: !isClosed,
    type: 'DAILY' as const,
    createdAt: startAt,
    isAnnouncementWindow,
    entries: SAMPLE_ENTRIES.map((s, i) => ({
      id: `mock-e${i + 1}`,
      contestId: `mock-contest-${todayKey}`,
      userId: `mock-user-${i + 1}`,
      photoUrl: s.photo,
      caption: s.caption,
      voteCount: s.voteCount,
      rank: isClosed ? i + 1 : null,
      createdAt: startAt,
    })),
  };
}

export function getMockReward(contestId: string) {
  const contest = getMockContest();
  if (contest.isActive) return null;
  const winner = contest.entries[0];
  return {
    id: `mock-reward-${contestId}`,
    contestId,
    winnerId: winner.userId,
    entryId: winner.id,
    voteCount: winner.voteCount,
    prize: '스타벅스 아메리카노 5,000원',
    status: 'PENDING' as const,
    sentAt: null,
    claimedAt: null,
    notes: null,
    createdAt: contest.closeAt,
  };
}

export type MockContest = ReturnType<typeof getMockContest>;
export type MockEntry = MockContest['entries'][number];
export type MockReward = NonNullable<ReturnType<typeof getMockReward>>;
