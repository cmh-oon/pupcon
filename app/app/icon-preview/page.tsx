export const dynamic = 'force-dynamic';

const VARIANTS: Array<{
  key: 'light' | 'dark' | 'mono';
  label: string;
  context: { bg: string; tossLabel: string };
}> = [
  {
    key: 'light',
    label: '시안 A · 라이트 (블루 배경 + 흰 발바닥)',
    context: { bg: '#FFFFFF', tossLabel: '토스앱 라이트 홈' },
  },
  {
    key: 'dark',
    label: '시안 B · 다크 (검정 배경 + 토스블루 발바닥)',
    context: { bg: '#15171C', tossLabel: '토스앱 다크 홈' },
  },
  {
    key: 'mono',
    label: '시안 C · 모노 (흰 배경 + 토스블루 발바닥, 문서/썸네일용)',
    context: { bg: '#F5F6F8', tossLabel: '문서/리포트' },
  },
];

export default function IconPreview() {
  return (
    <main
      style={{
        padding: '32px 20px 80px',
        background: '#FAFAFB',
        minHeight: '100vh',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Pretendard", "Apple SD Gothic Neo", system-ui, sans-serif',
      }}
    >
      <header style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0 }}>
          🐾 댕콘 (pupcon) 앱 아이콘 미리보기
        </h1>
        <p style={{ fontSize: 14, color: '#666', marginTop: 8 }}>
          토스 콘솔 등록용 600×600 PNG · 정책 자가검사용 컨텍스트 시뮬레이션
        </p>
        <ul style={{ fontSize: 13, color: '#777', marginTop: 12, lineHeight: 1.7 }}>
          <li>모든 시안은 알파 채널 없는 단색 배경 (투명 PNG 정책 위반 방지)</li>
          <li>발톱(claw)을 toe pad 끝에 배치 → 고양이 paw와 시각적 차별화</li>
          <li>강아지 정석: 메인 패드 1개 + toe pad 4개 + claw 4개</li>
        </ul>
      </header>

      {VARIANTS.map((v) => (
        <section
          key={v.key}
          style={{
            background: '#FFFFFF',
            borderRadius: 20,
            padding: 24,
            marginBottom: 20,
            boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
          }}
        >
          <h2 style={{ fontSize: 16, fontWeight: 600, margin: '0 0 16px' }}>
            {v.label}
          </h2>

          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <Tile
              label="600×600 (콘솔 업로드 원본)"
              size={300}
              src={`/api/app-icon?theme=${v.key}`}
              radius={64}
              wrapperBg={v.context.bg}
            />
            <Tile
              label="148×148 (토스 홈 그리드 시뮬레이션)"
              size={148}
              src={`/api/app-icon?theme=${v.key}`}
              radius={32}
              wrapperBg={v.context.bg}
            />
            <Tile
              label={`72×72 — ${v.context.tossLabel}`}
              size={72}
              src={`/api/app-icon?theme=${v.key}`}
              radius={16}
              wrapperBg={v.context.bg}
            />
          </div>

          <div style={{ marginTop: 16, fontSize: 12, color: '#888' }}>
            다운로드 →{' '}
            <a href={`/api/app-icon?theme=${v.key}`} download={`pupcon-${v.key}-600.png`}>
              /api/app-icon?theme={v.key}
            </a>
          </div>
        </section>
      ))}

      <footer style={{ marginTop: 32, fontSize: 12, color: '#999' }}>
        <p>
          정책 출처:{' '}
          <a
            href="https://developers-apps-in-toss.toss.im/prepare/console-workspace.md"
            target="_blank"
            rel="noreferrer"
          >
            developers-apps-in-toss.toss.im/prepare/console-workspace
          </a>
        </p>
      </footer>
    </main>
  );
}

function Tile({
  label,
  size,
  src,
  radius,
  wrapperBg,
}: {
  label: string;
  size: number;
  src: string;
  radius: number;
  wrapperBg: string;
}) {
  return (
    <figure style={{ margin: 0, textAlign: 'center' }}>
      <div
        style={{
          background: wrapperBg,
          padding: 16,
          borderRadius: 24,
          border: '1px solid #EEE',
          display: 'inline-block',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={label}
          width={size}
          height={size}
          style={{ borderRadius: radius, display: 'block' }}
        />
      </div>
      <figcaption style={{ marginTop: 8, fontSize: 11, color: '#666' }}>{label}</figcaption>
    </figure>
  );
}
