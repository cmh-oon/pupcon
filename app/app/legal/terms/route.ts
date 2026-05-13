import { renderLegalHtml } from '../_shared';

export const dynamic = 'force-static';
export const revalidate = 3600;

/**
 * GET /legal/terms — 약관 페이지 (순수 HTML).
 * React/Next.js layout/provider 통과 안 함 → hydration 단계 자체 없음 → client-side 에러 불가능.
 */
export async function GET() {
  return renderLegalHtml('terms.md', '댕콘 이용약관');
}
