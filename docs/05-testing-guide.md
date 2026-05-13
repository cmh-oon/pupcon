# 테스트 가이드

## 결정: **웹 URL (Vercel Preview) 기반 테스트** 가 메인

스택이 **Next.js 웹앱**이므로 안드로이드 스튜디오는 거의 무관해요. 결정 근거와 테스트 채널 3단계를 정리합니다.

---

## 왜 웹 URL 방식인가

| 비교 | 안드로이드 스튜디오 + RN | **웹 URL (Vercel)** ✅ |
| --- | --- | --- |
| 우리 스택 일치 | ❌ Next.js는 RN이 아님 | ✅ Next.js 그 자체 |
| 셋업 시간 | 30분~수 시간 (SDK, JDK, 에뮬) | 5분 (vercel link) |
| 변경 후 확인 | RN 번들 빌드 필요 | git push → preview URL 자동 갱신 |
| 실기기 공유 | adb USB 연결 필요 | URL 카톡으로 보내면 끝 |
| 토스앱 광고 SDK 검증 | 샌드박스 앱에서 가능 | **샌드박스 앱에서 가능** (동일) |

→ **개발 90% 는 웹 URL 로 충분**. 광고/결제 SDK 검증할 때만 토스 샌드박스 앱 사용.

---

## 3단계 테스트 채널

### 1. **로컬 개발 서버** (DB 없이 즉시 시작)

가장 빠른 피드백 루프. UI/흐름 검증용.

```sh
cd app
npm install
npm run prisma:generate
npm run dev
# → http://localhost:3000
```

- `DATABASE_URL` 이 비어있으면 **자동으로 mock 모드** 로 동작 (`lib/mock.ts`)
- 홈/응원/순위/상세/마이/출품 흐름 전부 클릭으로 확인 가능
- AdGate 의 광고 시청은 즉시 콜백되도록 placeholder 설정 (실 SDK 연동 전까지)

#### 모바일 화면 미리보기 (PC 브라우저)

- Chrome DevTools → 모바일 디바이스 모드 (iPhone 14 Pro 등)
- 또는 같은 와이파이의 휴대폰에서 `http://<PC IP>:3000` 접속

### 2. **Vercel Preview URL** (실기기 공유 + 모바일 브라우저)

매 push 마다 자동 생성되는 미리보기 URL.

```sh
# 최초 1회
npm i -g vercel
cd app
vercel link              # 프로젝트 연결
vercel env pull .env.local  # 환경변수 동기화

# 이후
git push                 # → preview URL 자동 발급
# 또는
vercel                   # 즉시 preview 배포
```

- 받은 URL을 카카오톡/슬랙으로 보내서 친구·동료가 **자기 휴대폰 브라우저로 직접 확인** 가능
- DB 연결 (Vercel Postgres + Blob) 후에는 **실제 사진 업로드/투표 흐름**까지 검증
- 광고 SDK 만 mock — 광고 외 모든 기능 실측 가능

#### Vercel 마켓플레이스로 DB 연결

```sh
# Vercel 대시보드 → Storage 탭에서 클릭 한 번으로:
# - Vercel Postgres (Neon) 연결 → DATABASE_URL 자동 주입
# - Vercel Blob 연결 → BLOB_READ_WRITE_TOKEN 자동 주입
```

DB 연결 후:
```sh
npm run prisma:migrate    # 스키마 적용
```

### 3. **앱인토스 샌드박스 앱** (광고 SDK 실측 단계)

광고 시청, `userEarnedReward` 이벤트, 콜백 흐름을 **토스앱 환경**에서 검증할 때만 사용.

#### 사전 준비
1. 앱인토스 콘솔에서 **워크스페이스 + 미니앱 등록**
2. 미니앱 타입: **WebView (External 또는 Partner)**
3. **앱 URL** 필드에 Vercel preview/production URL 입력
4. 광고 그룹 생성 → `adGroupId` 발급
5. 콜백 URL 등록: `https://<vercel-url>/api/callback/apps-in-toss`

#### 샌드박스 앱 다운로드
- iOS: 앱인토스 콘솔의 샌드박스 페이지에서 TestFlight 링크
- Android: APK 다운로드 (콘솔 → 개발 → 샌드박스)

#### 테스트 흐름
1. 샌드박스 앱 실행 → 콘솔에 등록한 미니앱 진입
2. 출품 페이지 → 광고 시청 → `userEarnedReward` 이벤트 확인
3. 사진 업로드 → DB 저장 확인
4. 다른 계정으로 응원 → 카운트 증가 확인
5. **콜백 로그**: Vercel Functions 로그에서 `/api/callback/apps-in-toss` 호출 확인

#### 실토스앱 QR 테스트 (출시 직전)
- 샌드박스 통과 후, 콘솔에서 **검토 요청** → 승인 시 실토스앱 QR 발급
- 실기기로 QR 스캔 → 실제 토스앱에서 미니앱 진입 → 광고 노출 확인

> ⚠️ **샌드박스에서 인앱 광고 기능은 일부 제한**될 수 있어요. 콘솔 가이드의 QR 코드로 실토스앱 테스트하는 게 가장 정확합니다.

---

## 단계별 권장 흐름

```
[1] 로컬 (mock)        ←  UI/라우팅/카피 다듬기 (대부분 시간 여기)
       ↓
[2] Vercel Preview     ←  실기기 공유, DB 연결 후 출품/투표 실측
       ↓
[3] 앱인토스 샌드박스   ←  광고 SDK 통합 후 검증
       ↓
[4] 실토스앱 QR        ←  출시 직전 최종 검수
```

각 단계 권장 시간 분배 (마감 5/24 기준):
- [1] 로컬: **5/2 ~ 5/12** (10일) — 핵심 흐름 + UI 다듬기
- [2] Preview: **5/13 ~ 5/18** (6일) — DB 연결, 콘테스트 Cron 셋업
- [3] 샌드박스: **5/19 ~ 5/22** (4일) — SDK 통합 + 광고 흐름
- [4] 실토스앱 QR: **5/23** (1일) — 최종 검수 후 5/24 출품

---

## 자주 막히는 곳

### "DATABASE_URL 이 없어서 빌드 에러나요"
- `.env.example` 을 `.env.local` 로 복사하고 비워두면 mock 모드로 동작
- 또는 `DATABASE_URL=postgresql://...placeholder` 같이 두면 mock 모드 트리거

### "광고가 안 떠요"
- 토스앱 5.247.0+ 인지 확인 (`isSupported()` 체크)
- iOS 는 ATT (앱 추적 투명성) 허용 상태인지 확인
- 샌드박스에서 광고 미지원이면 콘솔 QR 로 실토스앱 테스트

### "콜백이 안 와요"
- Vercel Functions 로그 (`vercel logs`) 확인
- Basic Auth 가 정확한지 (`AIT_CLIENT_ID:AIT_CLIENT_SECRET` base64)
- 콘솔에 등록한 콜백 URL 의 도메인이 production 인지 preview 인지 확인

### "사진 업로드가 실패해요"
- 5MB 제한 확인 (`/api/submit` 의 `MAX_PHOTO_BYTES`)
- `BLOB_READ_WRITE_TOKEN` 이 환경변수에 있는지

---

## 안드로이드 스튜디오는 언제 필요한가

**거의 없음.** 다음 두 케이스에만 필요:

1. **로컬 안드로이드 에뮬레이터에서 토스 샌드박스 앱을 직접 띄우고 디버깅**할 때 — 보통 토스 측 이슈 재현용
2. **나중에 React Native 미니앱**으로 갈아탈 경우 — 현재 스택은 웹이므로 무관

→ **현 시점 안드로이드 스튜디오 셋업은 스킵**해도 됩니다. 시간 낭비.
