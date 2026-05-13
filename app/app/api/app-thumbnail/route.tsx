import { ImageResponse } from 'next/og';
import type { NextRequest } from 'next/server';

export const runtime = 'edge';

/**
 * 토스 콘솔 썸네일 — 1932×828 (와이드 카드).
 * 좌우가 디바이스/카드 마스크에 잘릴 수 있어 핵심 컨텐츠는 가운데 3/5 영역(=1160px)에 한정.
 * 좌우 386px씩은 안전 여백 (그라디언트만, 잘려도 무관).
 */

const TOKENS = {
  blue500: '#3182F6',
  blue400: '#4593FB',
  white: '#FFFFFF',
} as const;

const FULL_W = 1932;
const FULL_H = 828;
const SAFE_W = Math.round(FULL_W * (3 / 5)); // = 1159 ≈ 1160
const PAD = 40;

function buildPawSvg(fill: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
    <g fill="${fill}">
      <ellipse cx="300" cy="420" rx="142" ry="118"/>
      <ellipse cx="150" cy="275" rx="60" ry="78" transform="rotate(-18 150 275)"/>
      <ellipse cx="235" cy="158" rx="55" ry="72" transform="rotate(-7 235 158)"/>
      <ellipse cx="365" cy="158" rx="55" ry="72" transform="rotate(7 365 158)"/>
      <ellipse cx="450" cy="275" rx="60" ry="78" transform="rotate(18 450 275)"/>
      <ellipse cx="108" cy="208" rx="10" ry="16" transform="rotate(-32 108 208)"/>
      <ellipse cx="220" cy="82" rx="9" ry="14" transform="rotate(-9 220 82)"/>
      <ellipse cx="380" cy="82" rx="9" ry="14" transform="rotate(9 380 82)"/>
      <ellipse cx="492" cy="208" rx="10" ry="16" transform="rotate(32 492 208)"/>
    </g>
  </svg>`;
}

const pawDataUri = (fill: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(buildPawSvg(fill))}`;

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const showGuide = searchParams.get('guide') === '1';

  return new ImageResponse(
    (
      <div
        style={{
          width: FULL_W,
          height: FULL_H,
          background: `linear-gradient(135deg, ${TOKENS.blue500} 0%, ${TOKENS.blue400} 100%)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        {/* 핵심 컨텐츠 — 가운데 3/5 안전 영역 */}
        <div
          style={{
            width: SAFE_W,
            height: FULL_H,
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingLeft: PAD,
            paddingRight: PAD,
            ...(showGuide
              ? { outline: '4px dashed rgba(255,80,80,0.85)', outlineOffset: -2 }
              : {}),
          }}
        >
          {/* 텍스트 영역 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22, width: 600 }}>
            <div
              style={{
                display: 'flex',
                padding: '8px 18px',
                background: 'rgba(255,255,255,0.18)',
                borderRadius: 999,
                alignSelf: 'flex-start',
                fontSize: 26,
                color: TOKENS.white,
                fontWeight: 600,
              }}
            >
              오늘의 강아지 콘테스트
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span
                style={{
                  fontSize: 132,
                  color: TOKENS.white,
                  fontWeight: 800,
                  lineHeight: 1.0,
                  letterSpacing: '-0.02em',
                }}
              >
                댕콘
              </span>
              <span
                style={{
                  display: 'flex',
                  fontSize: 40,
                  color: 'rgba(255,255,255,0.95)',
                  marginTop: 18,
                  lineHeight: 1.3,
                }}
              >
                우리 댕댕이 자랑하고
              </span>
              <span
                style={{
                  display: 'flex',
                  fontSize: 40,
                  color: 'rgba(255,255,255,0.95)',
                  lineHeight: 1.3,
                }}
              >
                매일 1등 상품까지!
              </span>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
              {['사진 출품', '응원하기', '1등 상품'].map((t) => (
                <div
                  key={t}
                  style={{
                    display: 'flex',
                    padding: '12px 22px',
                    background: 'rgba(255,255,255,0.95)',
                    color: TOKENS.blue500,
                    borderRadius: 16,
                    fontSize: 24,
                    fontWeight: 700,
                  }}
                >
                  {t}
                </div>
              ))}
            </div>
          </div>

          {/* paw 아이콘 */}
          <div
            style={{
              display: 'flex',
              width: 440,
              height: 440,
              borderRadius: 100,
              background: TOKENS.white,
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 32px 80px rgba(0,0,0,0.18)',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
            <img src={pawDataUri(TOKENS.blue500)} width={320} height={320} />
          </div>
        </div>
      </div>
    ),
    { width: FULL_W, height: FULL_H }
  );
}
