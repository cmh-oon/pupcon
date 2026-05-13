'use client';

import { useEffect, useState } from 'react';

// 모두 HTTP 200 검증 완료 (2026-05-11). broken 시 onError로 paw SVG 폴백 적용됨.
const DOG_PHOTOS = [
  'https://images.unsplash.com/photo-1552053831-71594a27632d?w=400&q=80', // golden retriever (1번 자리, 이전 broken 교체)
  'https://images.unsplash.com/photo-1560807707-8cc77767d783?w=400&q=80',
  'https://images.unsplash.com/photo-1517849845537-4d257902454a?w=400&q=80',
  'https://images.unsplash.com/photo-1561037404-61cd46aa615b?w=400&q=80',
  'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&q=80',
  'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=400&q=80',
];

const FLOATING_POSITIONS: Array<{
  top?: string;
  bottom?: string;
  left?: string;
  right?: string;
  size: number;
  rotate: number;
  delay: number;
  duration: number;
  z: number;
}> = [
  { top: '6%', left: '6%', size: 92, rotate: -8, delay: 0, duration: 4.5, z: 1 },
  { top: '10%', right: '4%', size: 78, rotate: 6, delay: 0.4, duration: 5.2, z: 1 },
  { top: '36%', left: '-8%', size: 96, rotate: -12, delay: 0.8, duration: 4.8, z: 0 },
  { top: '40%', right: '-6%', size: 84, rotate: 10, delay: 1.2, duration: 5.6, z: 0 },
  { bottom: '22%', left: '6%', size: 70, rotate: -4, delay: 0.2, duration: 5.0, z: 1 },
  { bottom: '24%', right: '4%', size: 88, rotate: 8, delay: 0.6, duration: 4.4, z: 1 },
];

interface Props {
  onStart: () => void;
}

export default function TitleScreen({ onStart }: Props) {
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShowHint(true), 900);
    return () => clearTimeout(t);
  }, []);

  return (
    <main
      onClick={onStart}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onStart();
      }}
      style={{
        cursor: 'pointer',
        position: 'relative',
        minHeight: '100vh',
        background:
          'radial-gradient(ellipse at top, #4593FB 0%, #3182F6 35%, #1565C0 75%, #0D47A1 100%)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
        color: 'white',
        userSelect: 'none',
      }}
    >
      {/* keyframes 정의 (인라인) */}
      <style>{`
        @keyframes pupcon-float {
          0%, 100% { transform: translateY(0) rotate(var(--r, 0deg)); }
          50% { transform: translateY(-14px) rotate(var(--r, 0deg)); }
        }
        @keyframes pupcon-pulse {
          0%, 100% { opacity: 0.65; transform: translateY(0); }
          50% { opacity: 1; transform: translateY(-3px); }
        }
        @keyframes pupcon-glow {
          0%, 100% { filter: drop-shadow(0 8px 32px rgba(0,0,0,0.3)); }
          50% { filter: drop-shadow(0 12px 40px rgba(255,212,59,0.4)); }
        }
        @keyframes pupcon-fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* 배경 강아지 사진 콜라주 (floating) */}
      {DOG_PHOTOS.map((src, i) => (
        <FloatingDog key={src} src={src} pos={FLOATING_POSITIONS[i]} />
      ))}

      {/* 가운데 콘텐츠 */}
      <div
        style={{
          position: 'relative',
          zIndex: 3,
          textAlign: 'center',
          padding: '0 24px',
          animation: 'pupcon-fade-in 0.6s ease-out',
        }}
      >
        <PawCrownLogo />

        <h1
          style={{
            fontSize: 72,
            fontWeight: 900,
            margin: '8px 0 6px',
            letterSpacing: '-0.05em',
            color: 'white',
            textShadow: '0 6px 24px rgba(0,0,0,0.35)',
            lineHeight: 1,
          }}
        >
          댕콘
        </h1>
        <p
          style={{
            fontSize: 16,
            color: 'rgba(255,255,255,0.92)',
            margin: 0,
            letterSpacing: '-0.01em',
            fontWeight: 600,
          }}
        >
          오늘의 강아지 콘테스트
        </p>
        <p
          style={{
            fontSize: 13,
            color: 'rgba(255,255,255,0.72)',
            marginTop: 6,
            letterSpacing: '-0.01em',
          }}
        >
          매일 오후 8시, 1등 결정! 🏆
        </p>
      </div>

      {/* "탭해서 시작" 힌트 */}
      <div
        style={{
          position: 'absolute',
          bottom: 'calc(72px + env(safe-area-inset-bottom, 0px))',
          left: 0,
          right: 0,
          textAlign: 'center',
          zIndex: 3,
          pointerEvents: 'none',
        }}
      >
        {showHint && (
          <p
            style={{
              color: 'rgba(255,255,255,0.85)',
              fontSize: 14,
              fontWeight: 600,
              margin: 0,
              animation: 'pupcon-pulse 1.6s ease-in-out infinite',
              letterSpacing: '-0.01em',
            }}
          >
            🐾  화면을 탭해서 시작
          </p>
        )}
      </div>

      {/* 하단 안전영역 footer */}
      <div
        style={{
          position: 'absolute',
          bottom: 'calc(20px + env(safe-area-inset-bottom, 0px))',
          left: 0,
          right: 0,
          textAlign: 'center',
          fontSize: 11,
          color: 'rgba(255,255,255,0.5)',
          zIndex: 3,
          pointerEvents: 'none',
        }}
      >
        powered by Apps in Toss
      </div>
    </main>
  );
}

function FloatingDog({
  src,
  pos,
}: {
  src: string;
  pos: (typeof FLOATING_POSITIONS)[number];
}) {
  const [errored, setErrored] = useState(false);

  return (
    <div
      style={
        {
          position: 'absolute',
          top: pos.top,
          bottom: pos.bottom,
          left: pos.left,
          right: pos.right,
          width: pos.size,
          height: pos.size,
          borderRadius: '50%',
          overflow: 'hidden',
          boxShadow: '0 12px 32px rgba(0,0,0,0.35)',
          border: '4px solid rgba(255,255,255,0.55)',
          background: errored ? '#3182F6' : '#E5F0FF', // 폴백 시 토스블루
          animation: `pupcon-float ${pos.duration}s ease-in-out infinite`,
          animationDelay: `${pos.delay}s`,
          zIndex: pos.z,
          ['--r' as string]: `${pos.rotate}deg`,
          transform: `rotate(${pos.rotate}deg)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        } as React.CSSProperties
      }
    >
      {errored ? (
        // 이미지 로드 실패 시 paw SVG 폴백 (빈 원 방지)
        <svg viewBox="0 0 600 600" width="60%" height="60%">
          <g fill="white">
            <ellipse cx="300" cy="420" rx="142" ry="118" />
            <ellipse cx="150" cy="275" rx="60" ry="78" transform="rotate(-18 150 275)" />
            <ellipse cx="235" cy="158" rx="55" ry="72" transform="rotate(-7 235 158)" />
            <ellipse cx="365" cy="158" rx="55" ry="72" transform="rotate(7 365 158)" />
            <ellipse cx="450" cy="275" rx="60" ry="78" transform="rotate(18 450 275)" />
          </g>
        </svg>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          onError={() => setErrored(true)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
          loading="eager"
        />
      )}
    </div>
  );
}

function PawCrownLogo() {
  return (
    <svg
      viewBox="0 0 600 600"
      width="180"
      height="180"
      style={{
        animation: 'pupcon-glow 3s ease-in-out infinite',
      }}
    >
      <g fill="white">
        <ellipse cx="300" cy="420" rx="142" ry="118" />
        <ellipse cx="150" cy="275" rx="60" ry="78" transform="rotate(-18 150 275)" />
        <ellipse cx="235" cy="158" rx="55" ry="72" transform="rotate(-7 235 158)" />
        <ellipse cx="365" cy="158" rx="55" ry="72" transform="rotate(7 365 158)" />
        <ellipse cx="450" cy="275" rx="60" ry="78" transform="rotate(18 450 275)" />
        <ellipse cx="108" cy="208" rx="10" ry="16" transform="rotate(-32 108 208)" />
        <ellipse cx="220" cy="82" rx="9" ry="14" transform="rotate(-9 220 82)" />
        <ellipse cx="380" cy="82" rx="9" ry="14" transform="rotate(9 380 82)" />
        <ellipse cx="492" cy="208" rx="10" ry="16" transform="rotate(32 492 208)" />
      </g>
      {/* 노란 왕관 — 왼쪽 toe pad 위에 살짝 비스듬히 */}
      <g transform="translate(82, 30) rotate(-15 90 50)">
        <path
          d="M 20 80 L 40 30 L 65 65 L 90 20 L 115 65 L 140 30 L 160 80 Z"
          fill="#FFD43B"
          stroke="#F59F00"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <circle cx="40" cy="30" r="7" fill="#FFE066" stroke="#F59F00" strokeWidth="2" />
        <circle cx="90" cy="20" r="9" fill="#FFE066" stroke="#F59F00" strokeWidth="2" />
        <circle cx="140" cy="30" r="7" fill="#FFE066" stroke="#F59F00" strokeWidth="2" />
        <rect x="20" y="78" width="140" height="10" fill="#F59F00" rx="3" />
      </g>
    </svg>
  );
}
