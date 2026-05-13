# 앱인토스 정책 핵심 요약

원본은 `docs/refs/` 폴더에 있어요. 이 문서는 의사결정에 직결되는 항목만 추렸습니다.

---

## 1. 카테고리가 보상 모델을 결정함

### 게임 카테고리만 가능한 것
- `grantPromotionRewardForGame` → 토스 포인트 직접 지급. 비게임에서 호출 시 `40000` 에러
- `submitGameCenterLeaderBoardScore` / `openGameCenterLeaderboard` → 게임 리더보드

### 비게임에서 보상 주는 방법
- 보상형 광고 + 자체 포인트
- 인앱결제 (디지털 굿즈)
- 토스페이 (실물 굿즈/후원)

`webViewProps.type`이 `'game'` / `'partner'` / `'extenral'` 중 하나로 결정됨.

---

## 2. 광고 정책 (위반 시 노출 차단/정산 보류)

### 6대 금지 행위
| 유형 | 금지 |
| --- | --- |
| UI 조작 | 광고/콘텐츠 구분 불명확하게 만들기, "ad" 표기 제거, CTA 임의 변경 |
| 광고 로직 변조 | SDK 기본 클릭/노출 로직 수정, 자동 리프레시·리디렉션 추가 |
| 자동화 트래픽 | 자동 클릭, 자동 새로고침으로 노출 유도 |
| 광고 디자인 임의 수정 | 색상/배치/CTA/크기 임의 변경 — web-base 표준 컴포넌트 필수 |
| **보상·참여형 클릭** | **"광고 클릭 시 포인트 지급" 같은 문구·이벤트 연동 금지** |
| 광고 은닉 / 겹침 | 다른 UI 위에 덮거나 숨기기 |

### UX 원칙
- 결제/계좌 개설 흐름 중 광고 삽입 금지
- 서비스 진입 직후 전면 배너 금지
- 게임 카테고리: 광고는 상단 / 하단만 (중앙 X)
- 비게임: 상/중/하 모두 가능

### 보상형 광고
- **`userEarnedReward` 이벤트에서만** 보상 지급
- `dismissed`만으로 지급하면 정책 위반

### 테스트 ID
- 보상형: `ait-ad-test-rewarded-id`
- 전면형: `ait-ad-test-interstitial-id`
- 배너 리스트형: `ait-ad-test-banner-id`
- 배너 피드형: `ait-ad-test-native-image-id`

---

## 3. SDK 2.x 강제

- **2026-03-23부터 SDK 1.x 빌드는 콘솔 업로드 차단**
- 새 출품은 무조건 SDK 2.x
- 빌드 커맨드: `granite build` → **`ait build`**
- WebView: `@apps-in-toss/web-framework@^2.4.1` (React 18 유지 가능)
- React Native: `@apps-in-toss/framework@^2.4.1` (React 19 + RN 0.84 강제)
  - 자동 마이그레이션: `npx ait migrate react-native-0-84-0`

---

## 4. 버전 가드 (모두 `isSupported()` 필수)

| 기능 | 최소 토스앱 버전 |
| --- | --- |
| 통합 광고 (`loadFullScreenAd`) | 5.247.0 |
| 배너 광고 (`TossAds.attachBanner`) | 5.241.0 |
| 게임 프로모션 (`grantPromotionRewardForGame`) | 5.232.0 |
| 게임 리더보드 (`submitGameCenterLeaderBoardScore`) | 5.221.0 |

---

## 5. 인프라/심사

- **iframe 사용 금지** (YouTube 임베드만 예외) → 보안 심사 반려
- 서버 API 호출 시 **mTLS 인증서 필수**
- 분당 **3,000 QPM** 한도 (필요 시 채널톡 상향)
- 가맹점 Outbound IP 허용: `117.52.3.192`, `211.115.96.192`, `106.249.5.192:443`

---

## 6. 결제

### 인앱결제
- 환불 권한은 앱마켓 (테스트는 소액으로)
- 미결 주문 복원 (`getPendingOrders` → `completeProductGrant`) 반드시 구현
- SDK 1.1.3+ 필수, 1.2.2+에서 구매 복원 추가

### 토스페이
- 가맹점 주문번호 유니크 (영문/숫자/`_-:.^@'`만 허용, 50자 이내, 2년 후 재사용 가능)
- `cashReceipt`은 결제 생성 시점에만 설정 가능
- `x-toss-user-key` 헤더에 토스 로그인 userKey 필수

---

## 7. 비게임 미니앱은 TDS 사용 필수

- WebView: `@toss/tds-mobile` + `@toss/tds-mobile-ait`
- React Native: `@toss/tds-react-native`
- Provider 필수 (`TDSMobileAITProvider`)
- 컬러는 `@toss/tds-colors` 토큰 사용 (하드코딩 지양)

---

## 8. 기타 UI/운영

- 게임 카테고리: X 버튼 종료 모달 텍스트 `$서비스명$을 종료할까요?`, 버튼 "닫기"/"종료하기"
- 권한: `granite.config.ts` / `defineConfig`의 `permissions` 배열에 명시 (camera, photos, clipboard 등)
- 핀치줌 비활성화 권장: `<meta name="viewport" content="..., maximum-scale=1, user-scalable=no">`
