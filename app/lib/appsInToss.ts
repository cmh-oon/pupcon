/**
 * 앱인토스 SDK 래퍼.
 *
 * 동작 환경 감지:
 * - 토스앱 안 (UA에 "TossApp" 포함, SDK isSupported=true): 실 SDK 호출
 * - 그 외 (localhost dev / 일반 브라우저): mock 폴백
 *
 * dynamic import로 SSR/빌드 시 SDK 모듈을 안 끌어오게 함 (SDK는 client-only).
 */

type SdkModule = typeof import('@apps-in-toss/web-framework');

let sdkPromise: Promise<SdkModule | null> | null = null;

async function getSdk(): Promise<SdkModule | null> {
  if (typeof window === 'undefined') return null;
  // 토스앱 외 환경(prod browser 포함)에서는 SDK 모듈 평가 자체를 skip.
  // SDK 내부의 일부 의존성(gsap, @react-native-*)이 일반 브라우저에서
  // 평가 시점에 throw 가능 → mock fallback만 사용.
  if (!isInTossApp()) return null;
  if (!sdkPromise) {
    sdkPromise = import('@apps-in-toss/web-framework').catch(() => null);
  }
  return sdkPromise;
}

export function isInTossApp(): boolean {
  if (typeof window === 'undefined') return false;
  return /TossApp/i.test(navigator.userAgent);
}

// ─── 유저 식별 ──────────────────────────────────────────
// 비게임 카테고리 전용 getAnonymousKey (SDK 2.4.5+).
// 게임 카테고리에서는 INVALID_CATEGORY 반환됨.

export async function getAnonymousKey(): Promise<string | null> {
  const sdk = await getSdk();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const fn = (sdk as any)?.getAnonymousKey;
  if (typeof fn !== 'function') return mockUserId();

  try {
    const supported = fn.isSupported?.() ?? true;
    if (!supported) return mockUserId();

    const result = await fn();
    if (typeof result === 'string') return result;
    if (result?.anonymousKey) return result.anonymousKey;
    return mockUserId();
  } catch {
    return mockUserId();
  }
}

function mockUserId(): string {
  if (typeof window === 'undefined') return 'mock-server';
  let id = window.localStorage.getItem('pupcon-mock-user-id');
  if (!id) {
    id = 'mock-' + Math.random().toString(36).slice(2, 10);
    window.localStorage.setItem('pupcon-mock-user-id', id);
  }
  return id;
}

// ─── 보상형 광고 ────────────────────────────────────────
// 정책: userEarnedReward 이벤트에서만 보상 지급 (dismissed만으로는 X).

export interface ShowRewardedAdResult {
  rewarded: boolean;
  reason?: string;
  reward?: { unitType: string; unitAmount: number };
}

/**
 * 앱인토스 광고 그룹 ID (4종).
 * 환경변수 미설정 시 테스트 ID 사용. 운영 시 콘솔 발급 ID로 교체.
 */
export const AD_IDS = {
  REWARDED:
    process.env.NEXT_PUBLIC_AIT_AD_REWARDED_ID || 'ait-ad-test-rewarded-id',
  INTERSTITIAL:
    process.env.NEXT_PUBLIC_AIT_AD_INTERSTITIAL_ID || 'ait-ad-test-interstitial-id',
  BANNER_LIST:
    process.env.NEXT_PUBLIC_AIT_AD_BANNER_LIST_ID || 'ait-ad-test-banner-id',
  BANNER_FEED:
    process.env.NEXT_PUBLIC_AIT_AD_BANNER_FEED_ID || 'ait-ad-test-native-image-id',
} as const;

const AD_GROUP_ID = AD_IDS.REWARDED;

export async function showRewardedAd(): Promise<ShowRewardedAdResult> {
  const sdk = await getSdk();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const loadFn = (sdk as any)?.loadFullScreenAd;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const showFn = (sdk as any)?.showFullScreenAd;

  if (typeof loadFn !== 'function' || typeof showFn !== 'function') {
    return mockAd();
  }
  if (!loadFn.isSupported?.() || !showFn.isSupported?.()) {
    return mockAd();
  }

  return new Promise<ShowRewardedAdResult>((resolve) => {
    let earnedReward: { unitType: string; unitAmount: number } | null = null;
    let resolved = false;
    const safeResolve = (v: ShowRewardedAdResult) => {
      if (!resolved) {
        resolved = true;
        resolve(v);
      }
    };

    let unregisterShow: (() => void) | null = null;
    const unregisterLoad: () => void = loadFn({
      options: { adGroupId: AD_GROUP_ID },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onEvent: (event: any) => {
        if (event?.type === 'loaded') {
          unregisterShow = showFn({
            options: { adGroupId: AD_GROUP_ID },
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            onEvent: (e: any) => {
              if (e?.type === 'userEarnedReward') {
                earnedReward = e.data;
              }
              if (e?.type === 'dismissed') {
                safeResolve({
                  rewarded: !!earnedReward,
                  reward: earnedReward ?? undefined,
                  reason: earnedReward
                    ? undefined
                    : 'dismissed-without-reward',
                });
                unregisterShow?.();
                unregisterLoad?.();
              }
              if (e?.type === 'failedToShow') {
                safeResolve({ rewarded: false, reason: 'failedToShow' });
                unregisterShow?.();
                unregisterLoad?.();
              }
            },
            onError: (err: unknown) => {
              safeResolve({ rewarded: false, reason: `show-error: ${String(err)}` });
              unregisterShow?.();
              unregisterLoad?.();
            },
          });
        }
      },
      onError: (err: unknown) => {
        safeResolve({ rewarded: false, reason: `load-error: ${String(err)}` });
        unregisterLoad?.();
      },
    });
  });
}

async function mockAd(): Promise<ShowRewardedAdResult> {
  await new Promise((r) => setTimeout(r, 800));
  return {
    rewarded: true,
    reason: 'mock',
    reward: { unitType: 'ticket', unitAmount: 1 },
  };
}

// ─── 전면형 광고 (Interstitial) ───────────────────────
export interface ShowInterstitialResult {
  shown: boolean;
  reason?: string;
}

export async function showInterstitialAd(): Promise<ShowInterstitialResult> {
  const sdk = await getSdk();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const loadFn = (sdk as any)?.loadFullScreenAd;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const showFn = (sdk as any)?.showFullScreenAd;

  if (typeof loadFn !== 'function' || typeof showFn !== 'function') {
    return mockInterstitial();
  }
  if (!loadFn.isSupported?.() || !showFn.isSupported?.()) {
    return mockInterstitial();
  }

  return new Promise<ShowInterstitialResult>((resolve) => {
    let resolved = false;
    const safeResolve = (v: ShowInterstitialResult) => {
      if (!resolved) {
        resolved = true;
        resolve(v);
      }
    };
    let unregisterShow: (() => void) | null = null;
    const unregisterLoad: () => void = loadFn({
      options: { adGroupId: AD_IDS.INTERSTITIAL },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onEvent: (event: any) => {
        if (event?.type === 'loaded') {
          unregisterShow = showFn({
            options: { adGroupId: AD_IDS.INTERSTITIAL },
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            onEvent: (e: any) => {
              if (e?.type === 'dismissed') {
                safeResolve({ shown: true });
                unregisterShow?.();
                unregisterLoad?.();
              }
              if (e?.type === 'failedToShow') {
                safeResolve({ shown: false, reason: 'failedToShow' });
                unregisterShow?.();
                unregisterLoad?.();
              }
            },
            onError: (err: unknown) => {
              safeResolve({ shown: false, reason: `show-error: ${String(err)}` });
              unregisterShow?.();
              unregisterLoad?.();
            },
          });
        }
      },
      onError: (err: unknown) => {
        safeResolve({ shown: false, reason: `load-error: ${String(err)}` });
        unregisterLoad?.();
      },
    });
  });
}

async function mockInterstitial(): Promise<ShowInterstitialResult> {
  await new Promise((r) => setTimeout(r, 600));
  return { shown: true, reason: 'mock' };
}

// ─── 친구에게 공유 (네이티브 share sheet) ──────────────
export interface ShareResult {
  shared: boolean;
  reason?: string;
}

export async function shareLink(message: string): Promise<ShareResult> {
  const sdk = await getSdk();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const fn = (sdk as any)?.share;

  if (typeof fn === 'function') {
    try {
      await fn({ message });
      return { shared: true };
    } catch (e) {
      return { shared: false, reason: String(e) };
    }
  }

  // localhost mock — clipboard 복사 (사용자가 직접 공유 가능)
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(message);
      return { shared: true, reason: 'mock-clipboard' };
    } catch {
      // ignore
    }
  }
  await new Promise((r) => setTimeout(r, 400));
  return { shared: true, reason: 'mock' };
}

// ─── 환경 진단 (디버그 페이지용) ──────────────────────────
export interface SdkStatus {
  inTossApp: boolean;
  userAgent: string;
  sdkLoaded: boolean;
  loadFullScreenAdSupported: boolean | null;
  showFullScreenAdSupported: boolean | null;
  getAnonymousKeyAvailable: boolean;
  resolvedUserId: string | null;
}

export async function getSdkStatus(): Promise<SdkStatus> {
  const sdk = await getSdk();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const loadFn = (sdk as any)?.loadFullScreenAd;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const showFn = (sdk as any)?.showFullScreenAd;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const anonFn = (sdk as any)?.getAnonymousKey;

  return {
    inTossApp: isInTossApp(),
    userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : '',
    sdkLoaded: !!sdk,
    loadFullScreenAdSupported:
      typeof loadFn === 'function' ? (loadFn.isSupported?.() ?? null) : null,
    showFullScreenAdSupported:
      typeof showFn === 'function' ? (showFn.isSupported?.() ?? null) : null,
    getAnonymousKeyAvailable: typeof anonFn === 'function',
    resolvedUserId: await getAnonymousKey(),
  };
}
