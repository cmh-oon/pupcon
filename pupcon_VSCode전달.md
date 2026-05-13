# 댕콘 (pupcon) — VS Code 전달 패키지

> **2026-05-04 명칭 확정**: 한글 "댕콘" / 영문 "pupcon" (이전 후보 귀욤댕 / gwiyomddaeng·kyeyomdang 폐기)
> Next.js 15 + Vercel 기반 강아지 사진 콘테스트 앱인토스 미니앱

---

## 📁 프로젝트 구조

```
pupcon/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                  ← 홈 (오늘의 테마 + 출품작 피드)
│   ├── contest/
│   │   └── [id]/page.tsx         ← 개별 콘테스트 상세
│   ├── submit/
│   │   └── page.tsx              ← 사진 출품
│   ├── vote/
│   │   └── page.tsx              ← 투표 화면
│   ├── leaderboard/
│   │   └── page.tsx              ← 순위표
│   ├── my/
│   │   └── page.tsx              ← 내 출품 내역 + 보상 현황
│   └── api/
│       ├── contest/route.ts      ← 현재 콘테스트 조회
│       ├── submit/route.ts       ← 출품 처리
│       ├── vote/route.ts         ← 투표 처리
│       ├── leaderboard/route.ts  ← 순위 조회
│       └── callback/
│           └── apps-in-toss/route.ts  ← 앱인토스 광고 콜백
├── components/
│   ├── PhotoCard.tsx
│   ├── ThemeBanner.tsx
│   ├── VoteButton.tsx
│   ├── AdGate.tsx               ← 광고 시청 후 출품권 획득 컴포넌트
│   └── RewardModal.tsx
├── lib/
│   ├── db.ts                    ← Prisma or Supabase 클라이언트
│   ├── appsInToss.ts            ← 앱인토스 SDK 헬퍼
│   └── contest.ts               ← 콘테스트 비즈니스 로직
├── prisma/
│   └── schema.prisma
├── public/
├── .env.local
├── next.config.ts
└── package.json
```

---

## 🗃️ Prisma 스키마 (`prisma/schema.prisma`)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Contest {
  id          String   @id @default(cuid())
  theme       String               // "오늘의 테마: 수영하는 강아지"
  themeEmoji  String   @default("🐶")
  startAt     DateTime
  endAt       DateTime
  isActive    Boolean  @default(true)
  type        ContestType @default(DAILY)
  
  entries     Entry[]
  createdAt   DateTime @default(now())
}

model Entry {
  id          String   @id @default(cuid())
  contestId   String
  contest     Contest  @relation(fields: [contestId], references: [id])
  
  userId      String               // 앱인토스 유저 ID
  photoUrl    String               // Vercel Blob or S3 URL
  caption     String?
  voteCount   Int      @default(0)
  rank        Int?                 // 마감 후 집계
  
  votes       Vote[]
  createdAt   DateTime @default(now())
  
  @@unique([contestId, userId])   // 콘테스트당 1인 1출품
}

model Vote {
  id        String   @id @default(cuid())
  entryId   String
  entry     Entry    @relation(fields: [entryId], references: [id])
  voterId   String               // 앱인토스 유저 ID
  
  createdAt DateTime @default(now())
  
  @@unique([entryId, voterId])    // 중복 투표 방지
}

model AdEvent {
  id        String   @id @default(cuid())
  userId    String
  eventType String               // AD_REWARD_GRANTED
  adSlot    String               // SUBMIT_TICKET
  createdAt DateTime @default(now())
}

enum ContestType {
  DAILY
  WEEKLY
}
```

---

## 🔑 환경변수 (`.env.local`)

```env
# DB
DATABASE_URL="postgresql://..."

# 앱인토스
AIT_CLIENT_ID="your_client_id"
AIT_CLIENT_SECRET="your_client_secret"
AIT_AD_REWARDED_ID="ait-rewarded-xxxx"        # 출품권 획득용
AIT_CALLBACK_SECRET="your_callback_secret"

# 스토리지 (사진 업로드)
BLOB_READ_WRITE_TOKEN="vercel_blob_..."

# 앱 URL
NEXT_PUBLIC_APP_URL="https://pupcon.vercel.app"
```

---

## 📄 핵심 파일 코드

### 1. `app/page.tsx` — 홈 화면

```tsx
import { getActiveContest } from '@/lib/contest'
import ThemeBanner from '@/components/ThemeBanner'
import PhotoCard from '@/components/PhotoCard'

export default async function Home() {
  const contest = await getActiveContest()

  return (
    <main className="min-h-screen bg-amber-50">
      {/* 오늘의 테마 배너 */}
      <ThemeBanner
        theme={contest?.theme ?? '오늘의 테마를 준비 중이에요'}
        emoji={contest?.themeEmoji ?? '🐶'}
        endAt={contest?.endAt}
      />

      {/* 출품 버튼 */}
      <div className="px-4 py-3">
        <a
          href="/submit"
          className="block w-full text-center bg-orange-400 hover:bg-orange-500 
                     text-white font-bold py-3 rounded-2xl text-lg shadow-md"
        >
          📸 우리 강아지 출품하기
        </a>
      </div>

      {/* 출품작 피드 */}
      <section className="px-4 pb-8">
        <h2 className="font-bold text-gray-700 mb-3 text-sm">
          참여 중인 강아지들 🐾
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {contest?.entries?.map((entry) => (
            <PhotoCard key={entry.id} entry={entry} />
          ))}
        </div>
      </section>
    </main>
  )
}
```

---

### 2. `app/submit/page.tsx` — 출품 화면

```tsx
'use client'
import { useState } from 'react'
import AdGate from '@/components/AdGate'

export default function SubmitPage() {
  const [adWatched, setAdWatched] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [caption, setCaption] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  async function handleSubmit() {
    if (!file || !adWatched) return
    setSubmitting(true)

    const form = new FormData()
    form.append('photo', file)
    form.append('caption', caption)

    const res = await fetch('/api/submit', { method: 'POST', body: form })
    if (res.ok) setDone(true)
    setSubmitting(false)
  }

  if (done) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 p-8 text-center">
        <span className="text-6xl">🎉</span>
        <h2 className="text-xl font-bold">출품 완료!</h2>
        <p className="text-gray-500 text-sm">투표 결과는 내일 발표돼요</p>
        <a href="/" className="text-orange-500 font-semibold">홈으로 돌아가기</a>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-amber-50 px-4 py-6">
      <h1 className="text-xl font-bold mb-6">📸 사진 출품</h1>

      {/* Step 1: 광고 시청 → 출품권 */}
      {!adWatched && (
        <AdGate
          onAdComplete={() => setAdWatched(true)}
          description="광고를 1번 보면 출품권이 생겨요!"
        />
      )}

      {/* Step 2: 사진 업로드 */}
      {adWatched && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-4 border border-orange-100">
            <p className="text-sm font-medium text-gray-600 mb-2">강아지 사진 선택</p>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="w-full text-sm"
            />
          </div>

          <div className="bg-white rounded-2xl p-4 border border-orange-100">
            <p className="text-sm font-medium text-gray-600 mb-2">한마디 (선택)</p>
            <input
              type="text"
              placeholder="우리 댕댕이 소개해줘요 🐾"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              maxLength={30}
              className="w-full text-sm outline-none"
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={!file || submitting}
            className="w-full bg-orange-400 disabled:bg-gray-300 text-white 
                       font-bold py-3 rounded-2xl text-lg"
          >
            {submitting ? '출품 중...' : '출품하기 🐶'}
          </button>
        </div>
      )}
    </main>
  )
}
```

---

### 3. `app/api/submit/route.ts`

```ts
import { NextRequest, NextResponse } from 'next/server'
import { put } from '@vercel/blob'
import { prisma } from '@/lib/db'
import { getActiveContest } from '@/lib/contest'

export async function POST(req: NextRequest) {
  const userId = req.headers.get('x-ait-user-id') // 앱인토스 유저 ID
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const form = await req.formData()
  const photo = form.get('photo') as File
  const caption = (form.get('caption') as string) ?? ''

  if (!photo) return NextResponse.json({ error: 'No photo' }, { status: 400 })

  // 1. 현재 활성 콘테스트 조회
  const contest = await getActiveContest()
  if (!contest) return NextResponse.json({ error: 'No active contest' }, { status: 404 })

  // 2. 중복 출품 확인
  const existing = await prisma.entry.findUnique({
    where: { contestId_userId: { contestId: contest.id, userId } }
  })
  if (existing) return NextResponse.json({ error: 'Already submitted' }, { status: 409 })

  // 3. Vercel Blob에 사진 업로드
  const blob = await put(`entries/${contest.id}/${userId}`, photo, { access: 'public' })

  // 4. DB에 출품 저장
  await prisma.entry.create({
    data: { contestId: contest.id, userId, photoUrl: blob.url, caption }
  })

  return NextResponse.json({ ok: true })
}
```

---

### 4. `app/api/vote/route.ts`

```ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function POST(req: NextRequest) {
  const voterId = req.headers.get('x-ait-user-id')
  if (!voterId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { entryId } = await req.json()

  // 중복 투표 방지
  const exists = await prisma.vote.findUnique({
    where: { entryId_voterId: { entryId, voterId } }
  })
  if (exists) return NextResponse.json({ error: 'Already voted' }, { status: 409 })

  // 투표 + voteCount 원자적 증가
  await prisma.$transaction([
    prisma.vote.create({ data: { entryId, voterId } }),
    prisma.entry.update({
      where: { id: entryId },
      data: { voteCount: { increment: 1 } }
    })
  ])

  return NextResponse.json({ ok: true })
}
```

---

### 5. `app/api/callback/apps-in-toss/route.ts`

```ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

// 앱인토스 → 서버 광고 콜백
export async function POST(req: NextRequest) {
  // Basic Auth 검증
  const auth = req.headers.get('authorization') ?? ''
  const expected = 'Basic ' + Buffer.from(
    `${process.env.AIT_CLIENT_ID}:${process.env.AIT_CLIENT_SECRET}`
  ).toString('base64')

  if (auth !== expected) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const { userId, eventType, adSlot } = body

  // 광고 이벤트 기록
  await prisma.adEvent.create({ data: { userId, eventType, adSlot } })

  // AD_REWARD_GRANTED + SUBMIT_TICKET → 출품권 지급 로직 (필요 시 확장)
  if (eventType === 'AD_REWARD_GRANTED' && adSlot === 'SUBMIT_TICKET') {
    // 여기서 DB에 출품권 +1 처리 가능
    // await prisma.ticket.upsert(...)
  }

  return NextResponse.json({ ok: true })
}
```

---

### 6. `components/AdGate.tsx`

```tsx
'use client'
interface AdGateProps {
  onAdComplete: () => void
  description: string
}

export default function AdGate({ onAdComplete, description }: AdGateProps) {
  function watchAd() {
    // 앱인토스 SDK 연동 시점에 교체
    // window.ATAds?.showRewardAd({
    //   adSlot: process.env.NEXT_PUBLIC_AIT_AD_REWARDED_ID,
    //   onSuccess: onAdComplete,
    //   onFail: () => alert('광고 로드 실패. 다시 시도해주세요.'),
    // })

    // TODO(SDK): 개발 중 임시 처리
    onAdComplete()
  }

  return (
    <div className="bg-white rounded-2xl p-6 border border-orange-100 text-center space-y-4">
      <span className="text-4xl">🎬</span>
      <p className="text-sm text-gray-600">{description}</p>
      <button
        onClick={watchAd}
        className="w-full bg-orange-400 text-white font-bold py-3 rounded-2xl"
      >
        광고 보고 출품권 받기
      </button>
    </div>
  )
}
```

---

### 7. `lib/contest.ts`

```ts
import { prisma } from './db'

export async function getActiveContest() {
  const now = new Date()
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
  })
}

// 콘테스트 마감 + 1등 선정 (Cron Job 또는 수동 호출)
export async function closeContest(contestId: string) {
  const entries = await prisma.entry.findMany({
    where: { contestId },
    orderBy: { voteCount: 'desc' },
  })

  // 순위 업데이트
  await Promise.all(
    entries.map((e, i) =>
      prisma.entry.update({ where: { id: e.id }, data: { rank: i + 1 } })
    )
  )

  await prisma.contest.update({
    where: { id: contestId },
    data: { isActive: false },
  })

  return entries[0] // 1등 entry 반환 → 보상 지급 처리
}
```

---

## 🚀 Claude Code 전달 메시지

```
다음 스펙으로 Next.js 15 앱인토스 미니앱 "댕콘(pupcon)"을 셋업해줘.

1. npx create-next-app@latest pupcon --typescript --tailwind --app
2. 패키지 설치: prisma @prisma/client @vercel/blob
3. 아래 파일들을 그대로 생성:
   - prisma/schema.prisma
   - .env.local (값은 플레이스홀더로)
   - app/page.tsx
   - app/submit/page.tsx
   - app/vote/page.tsx
   - app/leaderboard/page.tsx
   - app/api/submit/route.ts
   - app/api/vote/route.ts
   - app/api/leaderboard/route.ts
   - app/api/callback/apps-in-toss/route.ts
   - components/PhotoCard.tsx
   - components/ThemeBanner.tsx
   - components/AdGate.tsx
   - lib/db.ts
   - lib/contest.ts
4. npx prisma generate 실행
5. 개발 서버 실행 확인

코드는 이 문서의 스펙을 따르고, 사주 앱(smart-saju)과 동일한 Vercel 배포 패턴 사용.
AdGate.tsx의 window.ATAds 호출 부분은 TODO(SDK) 주석으로 마킹해줘.
```

---

## 📋 P0 체크리스트 (출시 전 필수)

- [ ] Vercel Blob 스토리지 연결 (사진 업로드)
- [ ] Supabase or Vercel Postgres 연결 (DB)
- [ ] 앱인토스 콘솔 광고 그룹 ID 발급 (출품권 보상형)
- [ ] 콜백 URL 등록: `/api/callback/apps-in-toss`
- [ ] 콘테스트 자동 생성 Cron Job (매일 자정)
- [ ] 마감 + 1등 선정 Cron Job (매일 23:59)
- [ ] 이미지 파일 크기 제한 (5MB 이하)
- [ ] GRAC 등급분류 (전체이용가)
