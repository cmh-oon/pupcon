import type { Metadata, Viewport } from 'next';
import { TDSProvider } from '@/components/providers/TDSProvider';
import { AitUserProvider } from '@/lib/useAitUser';
import './globals.css';

export const metadata: Metadata = {
  title: '댕콘 — 오늘의 강아지 콘테스트',
  description:
    '매일 새로운 테마로 우리 강아지를 자랑해요. 광고 보고 출품권 받고, 응원 받으면 1등 상금까지!',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#3182F6',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>
        <TDSProvider>
          <AitUserProvider>
            <div className="mx-auto max-w-[480px] min-h-screen">{children}</div>
          </AitUserProvider>
        </TDSProvider>
      </body>
    </html>
  );
}
