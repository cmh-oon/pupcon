import { ImageResponse } from 'next/og';
import type { NextRequest } from 'next/server';

export const runtime = 'edge';

const TOKENS = {
  blue500: '#3182F6',
  blue50: '#E5F0FF',
  white: '#FFFFFF',
  darkBg: '#15171C',
  darkBgSoft: '#1F2230',
} as const;

type Theme = 'light' | 'dark' | 'mono';

const THEME_TABLE: Record<Theme, { bg: string; paw: string }> = {
  light: { bg: TOKENS.blue500, paw: TOKENS.white },
  dark: { bg: TOKENS.darkBg, paw: TOKENS.blue500 },
  mono: { bg: TOKENS.white, paw: TOKENS.blue500 },
};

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

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const themeParam = searchParams.get('theme');
  const theme: Theme =
    themeParam === 'dark' ? 'dark' : themeParam === 'mono' ? 'mono' : 'light';

  const { bg, paw } = THEME_TABLE[theme];
  const svg = buildPawSvg(paw);
  const dataUri = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: 600,
          height: 600,
          background: bg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={dataUri} width={460} height={460} />
      </div>
    ),
    { width: 600, height: 600 }
  );
}
