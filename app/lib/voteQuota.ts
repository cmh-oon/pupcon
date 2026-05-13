/**
 * 응원권 일일 한도 카운터 — localStorage 기반.
 *
 * 룰:
 * - 기본: 매일 00:00 KST 5회 리셋
 * - 광고 시청 시 +3회 (1일 최대 3회 광고 = +9회)
 * - 친구 공유 시 +3회 (1일 한도 별도, 광고와 무관)
 * - 1일 최대 응원: 5 + 9(광고) + N(공유) — 공유는 친구 수 제한 없음
 *
 * 추후 prod에서는 서버 VoteQuota 모델 + DB 검증으로 전환 권장.
 */

const KEY = 'pupcon-vote-quota';
const KST_OFFSET = 9 * 60 * 60 * 1000;

export const VOTE_LIMITS = {
  BASE_DAILY: 5,
  BONUS_PER_AD: 3,
  BONUS_PER_SHARE: 3,
  MAX_AD_PER_DAY: 3,
} as const;

interface Quota {
  dateKey: string;
  baseUsed: number;
  bonusEarned: number;
  bonusUsed: number;
  adWatchesToday: number;
  shareEarnsToday: number;
}

function todayKstKey(): string {
  return new Date(Date.now() + KST_OFFSET).toISOString().slice(0, 10);
}

function fresh(today: string): Quota {
  return {
    dateKey: today,
    baseUsed: 0,
    bonusEarned: 0,
    bonusUsed: 0,
    adWatchesToday: 0,
    shareEarnsToday: 0,
  };
}

function loadQuota(): Quota {
  if (typeof window === 'undefined') return fresh('');
  const today = todayKstKey();
  const raw = window.localStorage.getItem(KEY);
  if (!raw) return fresh(today);
  try {
    const parsed = JSON.parse(raw) as Quota;
    if (parsed.dateKey !== today) return fresh(today);
    return parsed;
  } catch {
    return fresh(today);
  }
}

function persist(q: Quota): void {
  window.localStorage.setItem(KEY, JSON.stringify(q));
  window.dispatchEvent(new CustomEvent('pupcon:quota-changed', { detail: q }));
}

export function getRemaining(): number {
  const q = loadQuota();
  return Math.max(0, VOTE_LIMITS.BASE_DAILY + q.bonusEarned - q.baseUsed - q.bonusUsed);
}

export function getQuotaSnapshot() {
  const q = loadQuota();
  const remaining = Math.max(
    0,
    VOTE_LIMITS.BASE_DAILY + q.bonusEarned - q.baseUsed - q.bonusUsed
  );
  return {
    remaining,
    baseUsed: q.baseUsed,
    bonusEarned: q.bonusEarned,
    bonusUsed: q.bonusUsed,
    adWatchesToday: q.adWatchesToday,
    shareEarnsToday: q.shareEarnsToday,
    adsLeftToday: Math.max(0, VOTE_LIMITS.MAX_AD_PER_DAY - q.adWatchesToday),
    adLimitReached: q.adWatchesToday >= VOTE_LIMITS.MAX_AD_PER_DAY,
  };
}

export function consumeVote(): boolean {
  const q = loadQuota();
  const remaining = VOTE_LIMITS.BASE_DAILY + q.bonusEarned - q.baseUsed - q.bonusUsed;
  if (remaining <= 0) return false;

  // base 먼저, 그 다음 bonus 소비
  if (q.baseUsed < VOTE_LIMITS.BASE_DAILY) {
    q.baseUsed++;
  } else {
    q.bonusUsed++;
  }
  persist(q);
  return true;
}

export function chargeViaAd(): {
  ok: boolean;
  reason?: 'daily_ad_limit';
  remaining: number;
  adsLeftToday: number;
} {
  const q = loadQuota();
  if (q.adWatchesToday >= VOTE_LIMITS.MAX_AD_PER_DAY) {
    const remaining = VOTE_LIMITS.BASE_DAILY + q.bonusEarned - q.baseUsed - q.bonusUsed;
    return {
      ok: false,
      reason: 'daily_ad_limit',
      remaining: Math.max(0, remaining),
      adsLeftToday: 0,
    };
  }
  q.adWatchesToday++;
  q.bonusEarned += VOTE_LIMITS.BONUS_PER_AD;
  persist(q);
  return {
    ok: true,
    remaining: VOTE_LIMITS.BASE_DAILY + q.bonusEarned - q.baseUsed - q.bonusUsed,
    adsLeftToday: VOTE_LIMITS.MAX_AD_PER_DAY - q.adWatchesToday,
  };
}

export function chargeViaShare(): { ok: boolean; remaining: number } {
  const q = loadQuota();
  q.shareEarnsToday++;
  q.bonusEarned += VOTE_LIMITS.BONUS_PER_SHARE;
  persist(q);
  return {
    ok: true,
    remaining: VOTE_LIMITS.BASE_DAILY + q.bonusEarned - q.baseUsed - q.bonusUsed,
  };
}
