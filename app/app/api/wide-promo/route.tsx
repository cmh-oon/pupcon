import { ImageResponse } from 'next/og';

export const runtime = 'edge';

/**
 * 가로형 프로모 이미지 — 1504×741 (비율 약 2:1).
 * 콘솔 등록 시 와이드 슬롯 또는 마케팅 키비주얼 용도.
 * 좌측: 카피 + 칩, 우측: 큰 paw 아이콘 박스.
 */

const TOKENS = {
  blue500: '#3182F6',
  blue400: '#4593FB',
  white: '#FFFFFF',
} as const;

const W = 1504;
const H = 741;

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

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: W,
          height: H,
          background: `linear-gradient(135deg, ${TOKENS.blue500} 0%, ${TOKENS.blue400} 100%)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingLeft: 96,
          paddingRight: 96,
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, width: 760 }}>
          <div
            style={{
              display: 'flex',
              padding: '8px 20px',
              background: 'rgba(255,255,255,0.18)',
              borderRadius: 999,
              alignSelf: 'flex-start',
              fontSize: 28,
              color: TOKENS.white,
              fontWeight: 600,
            }}
          >
            오늘의 강아지 콘테스트
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span
              style={{
                fontSize: 144,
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
                fontSize: 42,
                color: 'rgba(255,255,255,0.95)',
                marginTop: 16,
                lineHeight: 1.3,
              }}
            >
              우리 댕댕이 자랑하고
            </span>
            <span
              style={{
                display: 'flex',
                fontSize: 42,
                color: 'rgba(255,255,255,0.95)',
                lineHeight: 1.3,
              }}
            >
              매일 1등 상품까지!
            </span>
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
            {['사진 출품', '응원하기', '1등 상품'].map((t) => (
              <div
                key={t}
                style={{
                  display: 'flex',
                  padding: '12px 22px',
                  background: 'rgba(255,255,255,0.95)',
                  color: TOKENS.blue500,
                  borderRadius: 16,
                  fontSize: 26,
                  fontWeight: 700,
                }}
              >
                {t}
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            width: 460,
            height: 460,
            borderRadius: 104,
            background: TOKENS.white,
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 32px 80px rgba(0,0,0,0.18)',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          <img src={pawDataUri(TOKENS.blue500)} width={340} height={340} />
        </div>
      </div>
    ),
    { width: W, height: H }
  );
}
