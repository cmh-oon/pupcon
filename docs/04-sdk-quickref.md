# 앱인토스 SDK 빠른 참조

자주 쓸 API의 사용 패턴만 빠르게 정리. 자세한 내용은 `docs/refs/` 의 원본 또는 공식 문서 참고.

## 설정 (`granite.config.ts`)

```ts
import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  appName: 'pupcon',                        // 콘솔에 등록한 ID (2026-05-04 확정)
  brand: {
    displayName: '댕콘',                    // 사용자 노출 이름
    primaryColor: '#3182F6',
    icon: 'https://...',                   // 콘솔 업로드 이미지 URL
  },
  web: {
    host: 'localhost',
    port: 5173,
    commands: { dev: 'vite', build: 'tsc -b && vite build' },
  },
  permissions: [
    { name: 'camera', access: 'access' },
    { name: 'photos', access: 'read' },
  ],
  outdir: 'dist',
  webViewProps: {
    type: 'partner',                        // 'game' | 'partner' | 'extenral'
  },
});
```

## 빌드

```sh
ait build           # 콘솔 업로드용 번들 (1.x의 granite build 대체)
```

---

## 보상형/전면형 광고 (인앱 광고 2.0 ver2)

토스앱 5.247.0+ 에서 지원. 보상형/전면형이 **동일 API** 사용, `adGroupId`로 자동 결정.

```tsx
import { loadFullScreenAd, showFullScreenAd } from '@apps-in-toss/web-framework';

// 1. 화면 진입 시 미리 로드
useEffect(() => {
  if (!loadFullScreenAd.isSupported()) return;
  const unregister = loadFullScreenAd({
    options: { adGroupId: 'ait-ad-test-rewarded-id' },
    onEvent: (e) => { if (e.type === 'loaded') setReady(true); },
    onError: console.error,
  });
  return () => unregister();
}, []);

// 2. 사용자 자발적 액션 시 표시
showFullScreenAd({
  options: { adGroupId },
  onEvent: (e) => {
    switch (e.type) {
      case 'userEarnedReward':           // ✅ 여기서만 보상 지급
        grantPawCoin(e.data.unitAmount);
        break;
      case 'dismissed':                   // ❌ 보상 지급 X, 다음 광고 로드
        loadNext();
        break;
    }
  },
  onError: console.error,
});
```

## 배너 광고

토스앱 5.241.0+ 에서 지원. 리스트형(`96px`) / 피드형(`410px`) 구분.

```tsx
import { TossAds } from '@apps-in-toss/web-framework';

// 1. 앱 최상위에서 한 번만 초기화
useEffect(() => {
  if (!TossAds.initialize.isSupported()) return;
  TossAds.initialize({
    callbacks: { onInitialized: () => setReady(true) },
  });
}, []);

// 2. DOM 요소에 부착
useEffect(() => {
  if (!ready || !ref.current) return;
  const attached = TossAds.attachBanner('ait-ad-test-banner-id', ref.current, {
    theme: 'auto', tone: 'blackAndWhite', variant: 'expanded',
    callbacks: { onAdImpression: ..., onNoFill: ... },
  });
  return () => attached?.destroy();
}, [ready]);

return <div ref={ref} style={{ width: '100%', height: 96 }} />;
```

가이드:
- `width`는 항상 `100%`
- 고정형 리스트형: `height: 96px`
- 고정형 피드형: `height: 410px`
- 인라인은 `height` 미지정

---

## 토스 포인트 직접 지급 (게임 카테고리만)

토스앱 5.232.0+. 콘솔에서 프로모션 등록 + 비즈월렛 충전 필요.

```tsx
import { grantPromotionRewardForGame } from '@apps-in-toss/web-framework';

const result = await grantPromotionRewardForGame({
  params: { promotionCode: 'EVENT_2026', amount: 1000 },
});

if (!result) /* undefined: 미지원 버전 */;
else if (result === 'ERROR') /* 알 수 없는 오류 */;
else if ('key' in result) /* 성공: result.key */;
else /* 실패: result.errorCode, result.message */;
```

주요 에러: `40000`(비게임에서 호출), `4109`(예산 소진), `4112`(예산 부족).

---

## 게임 리더보드 (게임 카테고리만)

토스앱 5.221.0+.

```tsx
import { submitGameCenterLeaderBoardScore, openGameCenterLeaderboard } from '@apps-in-toss/web-framework';

await submitGameCenterLeaderBoardScore({ score: '123.45' });  // 점수 제출
openGameCenterLeaderboard();                                   // 리더보드 웹뷰 열기
```

---

## 토스 로그인

```tsx
import { appLogin } from '@apps-in-toss/web-framework';

const { authorizationCode } = await appLogin();
// → 서버로 보내서 토큰 교환 (서버에서만 토큰 처리)
```

⚠️ `authorizationCode`는 클라이언트에 장기간 저장 금지 (10분 유효).

---

## 인앱결제

```tsx
import { createOneTimePurchaseOrder, getProductItemList, getPendingOrders, completeProductGrant } from '@apps-in-toss/web-framework';

// 상품 목록
const items = await getProductItemList();

// 결제 흐름
createOneTimePurchaseOrder({
  options: { sku, ... },
  onEvent: async (e) => {
    if (e.type === 'success') {
      await grantToUserOnServer(e.data.orderId);
      await completeProductGrant({ orderId: e.data.orderId });
    }
  },
});

// 미결 주문 복원 (앱 시작 시)
const pending = await getPendingOrders();
for (const o of pending) {
  await grantToUserOnServer(o.orderId);
  await completeProductGrant({ orderId: o.orderId });
}
```

---

## 토스페이 (실물 결제)

```tsx
import { checkoutPayment } from '@apps-in-toss/web-framework';

// 1. 서버에서 결제 생성 → payToken 받기
// 2. 클라이언트에서 인증
const result = await checkoutPayment({ payToken });
// 3. 서버에서 결제 승인 (/execute-payment)
```

---

## 환경 확인

```tsx
import { getOperationalEnvironment, getTossAppVersion, isMinVersionSupported } from '@apps-in-toss/web-framework';

getOperationalEnvironment();              // 'sandbox' | 'toss'
getTossAppVersion();                       // 예: '5.250.0'
isMinVersionSupported({ android: '5.241.0', ios: '5.241.0' });  // boolean
```

---

## 개발 서버 연결 (RN의 경우)

WebView는 그냥 `vite` 띄우면 됨. RN은 Metro + adb reverse 필요:

```sh
adb reverse tcp:8081 tcp:8081
adb reverse tcp:5173 tcp:5173
adb reverse --list   # 확인
```

샌드박스 앱에서 `intoss://pupcon` 입력해서 진입.
