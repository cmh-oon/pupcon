import { renderLegalHtml } from '../_shared';

export const dynamic = 'force-static';
export const revalidate = 3600;

export async function GET() {
  return renderLegalHtml('privacy.md', '댕콘 개인정보처리방침');
}
