# 댕콘 (pupcon)

Next.js 15 + Vercel + Postgres + Vercel Blob 기반 강아지 사진 콘테스트 앱인토스 미니앱.

> 📌 워크스페이스 컨텍스트는 상위의 `CLAUDE.md` 와 `docs/` 를 먼저 보세요.\
> 원본 스펙: `pupcon_VSCode전달.md`

## 빠른 시작 (DB 없이도 동작)

```sh
cd app
npm install
npm run prisma:generate    # Prisma Client 생성
npm run dev                # http://localhost:3000
```

`DATABASE_URL` 이 비어있거나 placeholder 면 **mock 모드**로 자동 폴백돼요.\
실제 DB 없이도 홈/투표/순위/상세/마이 화면을 그대로 확인할 수 있어요.

## 프로젝트 구조

```
app/
├── app/                  ← App Router
│   ├── layout.tsx
│   ├── page.tsx          ← 홈 (오늘의 테마 + 출품작 그리드)
│   ├── submit/page.tsx   ← 출품 (광고 → 사진 업로드)
│   ├── vote/page.tsx     ← 응원 화면
│   ├── leaderboard/page.tsx
│   ├── my/page.tsx
│   ├── contest/[id]/page.tsx
│   ├── globals.css
│   └── api/
│       ├── contest/route.ts
│       ├── submit/route.ts
│       ├── vote/route.ts
│       ├── leaderboard/route.ts
│       └── callback/apps-in-toss/route.ts
├── components/
│   ├── PhotoCard.tsx
│   ├── ThemeBanner.tsx
│   ├── VoteButton.tsx
│   ├── AdGate.tsx        ← TODO(SDK) 마킹
│   └── RewardModal.tsx
├── lib/
│   ├── db.ts             ← Prisma 싱글턴
│   ├── contest.ts        ← getActiveContest / closeContest (+ mock 폴백)
│   ├── appsInToss.ts     ← TODO(SDK) — showRewardedAd placeholder
│   └── mock.ts           ← isMockMode + mock 데이터 빌더
├── prisma/schema.prisma
├── .env.example
├── next.config.ts
├── tailwind.config.ts
├── postcss.config.mjs
├── tsconfig.json
└── package.json
```

## 환경변수

`cp .env.example .env.local` 해서 채워주세요. 비워두면 mock 모드로 동작합니다.

## 정책 메모 (출시 전 처리)

- [ ] `lib/appsInToss.ts` 의 `showRewardedAd` placeholder → `@apps-in-toss/web-framework` 의 `loadFullScreenAd` / `showFullScreenAd` 로 교체
  - **`userEarnedReward` 이벤트에서만** 출품권 발급 (정책상 `dismissed` 만으로 지급 금지)
- [ ] 광고 클릭 보상 문구 점검 — "광고 보고 출품권 받기"는 보상형(rewarded) 모델이라 OK, 클릭 보상 문구는 X
- [ ] `loadFullScreenAd.isSupported()` 등 토스앱 버전 가드 분기 (5.247.0+)
- [ ] iframe 사용 금지 (현재 미사용)
- [ ] 비게임 카테고리 정책상 TDS 사용 권장 — 현재 Tailwind 사용 중. 검수 시 사유 노트 또는 TDS 일부 도입 검토
- [ ] 콜백 인증 Basic Auth → 출품 직전 mTLS 또는 서명 기반으로 강화

## 테스트 방법

`docs/05-testing-guide.md` 참고 (워크스페이스 루트의 docs 폴더).

## 다음 단계

1. **Vercel 프로젝트 연결** (`vercel link`) → preview URL 발급
2. **Vercel Postgres** + **Vercel Blob** 마켓플레이스 통합 → `DATABASE_URL`, `BLOB_READ_WRITE_TOKEN` 자동 주입
3. `npm run prisma:migrate` 로 스키마 적용
4. 콘테스트 자동 생성 Cron Job (매일 자정) — `app/api/cron/create-contest/route.ts` 추후 추가
5. 마감 + 1등 선정 Cron (매일 23:59)
6. 앱인토스 콘솔에 미니앱 등록 → 콘솔 광고 그룹 ID 발급 → 콜백 URL 등록
