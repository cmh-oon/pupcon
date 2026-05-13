/**
 * 출품권 (ticket) 카운터 — 클라이언트 localStorage 기반.
 *
 * MVP 단계에서는 클라이언트만 보유. 광고 시청 → +1, 출품 성공 → -1.
 * 서버는 광고 콜백(`/api/callback/apps-in-toss`)으로 별도 검증.
 *
 * 추후 prod에서는 서버 ticket 모델 추가 + DB 검증으로 전환 권장.
 */

const KEY = 'pupcon-tickets';

export function getTicketCount(): number {
  if (typeof window === 'undefined') return 0;
  return Number(window.localStorage.getItem(KEY) || '0');
}

export function addTickets(n = 1): number {
  const next = getTicketCount() + n;
  window.localStorage.setItem(KEY, String(next));
  window.dispatchEvent(new CustomEvent('pupcon:tickets-changed', { detail: next }));
  return next;
}

export function consumeTicket(): boolean {
  const cur = getTicketCount();
  if (cur <= 0) return false;
  window.localStorage.setItem(KEY, String(cur - 1));
  window.dispatchEvent(new CustomEvent('pupcon:tickets-changed', { detail: cur - 1 }));
  return true;
}
