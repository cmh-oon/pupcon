/**
 * 모든 fetch에 토스앱 유저 식별 헤더(x-ait-user-id)를 자동 첨부.
 * 토스앱 환경: getAnonymousKey() 결과
 * dev/외부 브라우저: localStorage에 저장된 mock id
 */
import { getAnonymousKey } from './appsInToss';

export async function aitFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const userId = await getAnonymousKey();
  const headers = new Headers(init?.headers);
  if (userId) headers.set('x-ait-user-id', userId);
  return fetch(input, { ...init, headers });
}
