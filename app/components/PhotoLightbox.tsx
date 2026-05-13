'use client';

import { useEffect } from 'react';

interface Props {
  open: boolean;
  photoUrl: string;
  caption?: string | null;
  voteCount?: number;
  rank?: number | null;
  onClose: () => void;
}

/**
 * 사진 라이트박스 — 그리드/리스트 사진 탭 시 풀스크린 팝업.
 * - 배경 탭 / X 버튼 / ESC 키로 닫기
 * - 캡션·응원수·순위 함께 노출
 */
export default function PhotoLightbox({
  open,
  photoUrl,
  caption,
  voteCount,
  rank,
  onClose,
}: Props) {
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const medalEmoji = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : null;

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="사진 크게 보기"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.92)',
        zIndex: 200,
        display: 'flex',
        flexDirection: 'column',
        animation: 'pupcon-lightbox-fade 0.18s ease-out',
      }}
    >
      <style>{`
        @keyframes pupcon-lightbox-fade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>

      {/* 상단 X 닫기 */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          padding: 'calc(env(safe-area-inset-top, 0px) + 12px) 16px 12px',
        }}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          aria-label="닫기"
          style={{
            width: 44,
            height: 44,
            padding: 0,
            border: 'none',
            background: 'rgba(255,255,255,0.12)',
            cursor: 'pointer',
            borderRadius: 22,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
          }}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      {/* 사진 — 가운데 정렬, 최대 viewport 내 */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 16px',
          minHeight: 0,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoUrl}
          alt={caption ?? '강아지 사진'}
          style={{
            maxWidth: '100%',
            maxHeight: '100%',
            width: 'auto',
            height: 'auto',
            objectFit: 'contain',
            borderRadius: 18,
            boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
          }}
        />
      </div>

      {/* 하단 캡션/응원수/순위 */}
      {(caption || typeof voteCount === 'number' || rank) && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            padding: '20px 24px calc(env(safe-area-inset-bottom, 0px) + 28px)',
            color: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          {(rank || typeof voteCount === 'number') && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
              {medalEmoji && <span style={{ fontSize: 18 }}>{medalEmoji}</span>}
              {rank && !medalEmoji && (
                <span
                  style={{
                    padding: '2px 8px',
                    borderRadius: 8,
                    background: 'rgba(255,255,255,0.18)',
                    fontWeight: 700,
                  }}
                >
                  {rank}위
                </span>
              )}
              {typeof voteCount === 'number' && (
                <span style={{ color: 'rgba(255,255,255,0.85)', fontWeight: 600 }}>
                  🐾 {voteCount}
                </span>
              )}
            </div>
          )}
          {caption && (
            <div
              style={{
                fontSize: 17,
                fontWeight: 700,
                letterSpacing: '-0.02em',
                lineHeight: 1.35,
              }}
            >
              {caption}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
