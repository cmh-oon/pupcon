import { promises as fs } from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';

const LEGAL_CSS = `
  *, *::before, *::after { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "Apple SD Gothic Neo",
      system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    font-size: 14px;
    line-height: 1.7;
    color: #191F28;
    letter-spacing: -0.01em;
    background: #FFFFFF;
  }
  .container {
    max-width: 720px;
    margin: 0 auto;
    padding: 28px 20px 80px;
  }
  .back-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: #3182F6;
    text-decoration: none;
    font-size: 13px;
    font-weight: 600;
    margin-bottom: 16px;
  }
  .back-link::before { content: "←"; font-size: 16px; }
  .back-link:hover { text-decoration: underline; }
  article h1 {
    font-size: 26px;
    font-weight: 800;
    margin: 8px 0 6px;
    letter-spacing: -0.025em;
  }
  article h2 {
    font-size: 18px;
    font-weight: 700;
    margin: 32px 0 8px;
    padding-top: 16px;
    border-top: 1px solid #EEE;
    letter-spacing: -0.02em;
  }
  article h3 { font-size: 15px; font-weight: 700; margin: 20px 0 6px; }
  article p { margin: 8px 0; }
  article ul, article ol { margin: 8px 0; padding-left: 22px; }
  article li { margin: 4px 0; }
  article table { width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 13px; }
  article th, article td {
    border: 1px solid #E5E5E5;
    padding: 8px 10px;
    text-align: left;
    vertical-align: top;
  }
  article th { background: #F8F9FB; font-weight: 700; }
  article blockquote {
    margin: 12px 0;
    padding: 10px 14px;
    background: #F8F9FB;
    border-left: 4px solid #3182F6;
    border-radius: 0 8px 8px 0;
    color: #444;
    font-size: 13px;
  }
  article code {
    background: #F1F3F5;
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 12px;
    font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  }
  article hr { border: none; border-top: 1px solid #DDD; margin: 28px 0; }
  article a { color: #3182F6; text-decoration: underline; }
  article strong { font-weight: 700; color: #191F28; }
  @media (prefers-color-scheme: dark) {
    body { background: #15171C; color: #E5E7EB; }
    article h1, article h2, article h3, article strong { color: #F3F4F6; }
    article h2 { border-top-color: #2D2F36; }
    article table th, article table td { border-color: #2D2F36; }
    article th { background: #1F2128; }
    article blockquote { background: #1F2128; color: #B8BCC2; }
    article code { background: #2D2F36; }
    article hr { border-top-color: #2D2F36; }
  }
`;

export async function renderLegalHtml(
  filename: 'terms.md' | 'privacy.md',
  title: string
): Promise<Response> {
  const filePath = path.join(process.cwd(), 'legal-content', filename);
  const md = await fs.readFile(filePath, 'utf-8');
  const body = await marked.parse(md);

  const html = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<meta name="theme-color" content="#3182F6">
<title>${title}</title>
<style>${LEGAL_CSS}</style>
</head>
<body>
<div class="container">
<a class="back-link" href="/">홈으로</a>
<article>${body}</article>
</div>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
