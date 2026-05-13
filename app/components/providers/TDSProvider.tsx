'use client';

import { type ReactNode, useEffect, useState } from 'react';
import { Global, css } from '@emotion/react';
import { TDSMobileProvider } from '@toss/tds-mobile';
import { lightCSS, lightTDSVariablesCSS } from '@toss/tds-colors';
import { EmotionRegistry } from './EmotionRegistry';

/**
 * TDS Mobile Provider 직접 사용.
 *
 * 이전에 사용한 `TDSMobileAITProvider` 는 토스앱 WebView 안에서만 사용하도록
 * 설계되어 있어서, 외부 환경(localhost, dev preview)에서는
 * `getSafeAreaInsets is not a constant handler` 같은 콘솔 에러를 띄움.
 *
 * 이 Provider 는:
 * - 토스앱이 아닌 환경(브라우저 dev)에서도 깨끗하게 동작
 * - SafeArea 는 CSS env() 로 처리 (네이티브 브릿지 호출 없음)
 * - 토스앱 안에서 동작할 때도 그대로 호환 (TDSMobileProvider 가 동일 역할)
 * - 색상 토큰은 light 모드로 고정 (다크모드 미지원 단계)
 */

const globalStyles = css`
  :root {
    ${lightCSS}
    ${lightTDSVariablesCSS}
  }
  body {
    --toss-safe-area-top: env(safe-area-inset-top, 0px);
    --toss-safe-area-bottom: env(safe-area-inset-bottom, 0px);
  }
`;

interface UAFlags {
  isAndroid: boolean;
  isIOS: boolean;
  isTossApp: boolean;
  fontScale: number;
  fontA11y: undefined;
  colorPreference: 'light';
  locale: string;
}

const DEFAULT_UA: UAFlags = {
  isAndroid: false,
  isIOS: false,
  isTossApp: false,
  fontScale: 100,
  fontA11y: undefined,
  colorPreference: 'light',
  locale: 'ko-KR',
};

function parseClientUA(): UAFlags {
  if (typeof window === 'undefined') return DEFAULT_UA;
  const ua = window.navigator.userAgent;
  return {
    isAndroid: ua.includes('Android'),
    isIOS: ua.includes('iPhone'),
    isTossApp: /TossApp\//.test(ua),
    fontScale: 100,
    fontA11y: undefined,
    colorPreference: 'light',
    locale: navigator.language || 'ko-KR',
  };
}

export function TDSProvider({ children }: { children: ReactNode }) {
  // SSR/hydration mismatch 회피 — 첫 render는 DEFAULT_UA로 통일 (SSR + client 동일)
  // useEffect에서 client-only로 실제 UA 반영. TDSMobileProvider는 SSR에서도 그대로 렌더.
  const [userAgent, setUserAgent] = useState<UAFlags>(DEFAULT_UA);

  useEffect(() => {
    setUserAgent(parseClientUA());
  }, []);

  return (
    <EmotionRegistry>
      <Global styles={globalStyles} />
      <TDSMobileProvider
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        userAgent={userAgent as any}
        token={{ color: { primary: '#3182f6' } }}
      >
        {children}
      </TDSMobileProvider>
    </EmotionRegistry>
  );
}
