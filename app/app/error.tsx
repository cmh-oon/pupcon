'use client';

import { useEffect } from 'react';

/**
 * Next.js error boundary — 클라이언트 에러를 화면에 직접 표시.
 * Vercel의 "Application error" fallback 대신 정확한 메시지/스택 노출.
 *
 * 디버그 단계용. 안정 후 일반 사용자용 친화 UI로 교체.
 */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // 콘솔에도 기록 (DevTools 보는 사용자용)
    console.error('[pupcon error.tsx]', error);
  }, [error]);

  return (
    <html lang="ko">
      <body
        style={{
          margin: 0,
          padding: 24,
          fontFamily: '-apple-system, BlinkMacSystemFont, system-ui, sans-serif',
          background: '#FFF',
          color: '#191F28',
          minHeight: '100vh',
        }}
      >
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#E03131', margin: '0 0 16px' }}>
            🐛 클라이언트 에러 발생 (디버그 모드)
          </h1>
          <div
            style={{
              padding: 16,
              background: '#FFF5F5',
              border: '1px solid #FFC9C9',
              borderRadius: 12,
              marginBottom: 16,
            }}
          >
            <div style={{ fontSize: 12, color: '#666', marginBottom: 6, fontWeight: 600 }}>
              error.name
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#C92A2A' }}>
              {error.name || '(unknown)'}
            </div>
            <div style={{ fontSize: 12, color: '#666', marginTop: 12, marginBottom: 6, fontWeight: 600 }}>
              error.message
            </div>
            <pre
              style={{
                fontSize: 13,
                fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all',
                margin: 0,
                color: '#191F28',
              }}
            >
              {error.message || '(no message)'}
            </pre>
            {error.digest && (
              <>
                <div style={{ fontSize: 12, color: '#666', marginTop: 12, marginBottom: 6, fontWeight: 600 }}>
                  digest (Vercel logs 조회용)
                </div>
                <div style={{ fontSize: 12, fontFamily: 'ui-monospace, monospace', color: '#1565C0' }}>
                  {error.digest}
                </div>
              </>
            )}
            {error.stack && (
              <>
                <div style={{ fontSize: 12, color: '#666', marginTop: 12, marginBottom: 6, fontWeight: 600 }}>
                  stack (앞 30줄)
                </div>
                <pre
                  style={{
                    fontSize: 11,
                    fontFamily: 'ui-monospace, monospace',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-all',
                    margin: 0,
                    maxHeight: 360,
                    overflow: 'auto',
                    color: '#444',
                    background: '#FFF',
                    padding: 8,
                    borderRadius: 6,
                    border: '1px solid #EEE',
                  }}
                >
                  {error.stack.split('\n').slice(0, 30).join('\n')}
                </pre>
              </>
            )}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              onClick={reset}
              style={{
                padding: '10px 16px',
                background: '#3182F6',
                color: '#FFF',
                border: 'none',
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              다시 시도
            </button>
            <a
              href="/"
              style={{
                padding: '10px 16px',
                background: '#F1F3F5',
                color: '#191F28',
                textDecoration: 'none',
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              홈으로
            </a>
          </div>

          <p style={{ fontSize: 11, color: '#888', marginTop: 24, lineHeight: 1.6 }}>
            이 화면은 디버그용입니다. 위 에러 메시지를 운영자에게 전달하면 빠른 fix가 가능해요.
          </p>
        </div>
      </body>
    </html>
  );
}
