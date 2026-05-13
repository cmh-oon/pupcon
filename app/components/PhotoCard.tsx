'use client';
import { useState } from 'react';
import { Button, Paragraph } from '@toss/tds-mobile';
import { adaptive } from '@toss/tds-colors';
import { aitFetch } from '@/lib/api';
import { consumeVote, getRemaining } from '@/lib/voteQuota';

interface EntryLite {
  id: string;
  photoUrl: string;
  caption: string | null;
  voteCount: number;
}

interface Props {
  entry: EntryLite;
  initialVoted?: boolean;
  /** 실시간 응원 순위 (1, 2, 3만 왕관 뱃지 표시). 4위 이하는 미표시. */
  rank?: number | null;
  /** 응원권이 0일 때 호출 — 부모(HomeView)가 충전 모달 노출 */
  onQuotaExhausted?: () => void;
  /** 사진 영역 클릭 시 호출 — 라이트박스 팝업 */
  onPhotoClick?: () => void;
}

const CROWN: Record<
  number,
  { bg: string; emoji: string; label: string; labelColor: string }
> = {
  1: { bg: '#FFE066', emoji: '👑', label: '1', labelColor: '#5C3E00' }, // gold
  2: { bg: '#E9ECEF', emoji: '👑', label: '2', labelColor: '#495057' }, // silver
  3: { bg: '#FFD8B5', emoji: '👑', label: '3', labelColor: '#7C2D12' }, // bronze
};

// 1·2·3등 카드 외곽 — 메달 톤 굵은 테두리 + glow
const RANK_RIM: Record<number, { border: string; shadow: string; bgTint: string }> = {
  1: {
    border: '3px solid #FFC107',
    shadow:
      '0 0 0 2px rgba(255, 193, 7, 0.25), 0 8px 24px rgba(255, 193, 7, 0.45)',
    bgTint: 'linear-gradient(180deg, #FFFCEB 0%, #FFFFFF 30%)',
  },
  2: {
    border: '3px solid #B0BEC5',
    shadow:
      '0 0 0 2px rgba(176, 190, 197, 0.25), 0 8px 24px rgba(176, 190, 197, 0.4)',
    bgTint: 'linear-gradient(180deg, #F5F7F8 0%, #FFFFFF 30%)',
  },
  3: {
    border: '3px solid #E07B4B',
    shadow:
      '0 0 0 2px rgba(224, 123, 75, 0.22), 0 8px 24px rgba(224, 123, 75, 0.4)',
    bgTint: 'linear-gradient(180deg, #FFF1E8 0%, #FFFFFF 30%)',
  },
};

export default function PhotoCard({ entry, initialVoted = false, rank, onQuotaExhausted, onPhotoClick }: Props) {
  const [voted, setVoted] = useState(initialVoted);
  const [count, setCount] = useState(entry.voteCount);
  const [pending, setPending] = useState(false);

  async function handleVote() {
    if (voted || pending) return;

    // 응원권 잔여 체크 — 0이면 부모에게 모달 띄우라고 위임
    if (getRemaining() <= 0) {
      onQuotaExhausted?.();
      return;
    }

    setPending(true);
    try {
      const res = await aitFetch('/api/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entryId: entry.id }),
      });
      if (res.ok) {
        consumeVote();
        setVoted(true);
        setCount((n) => n + 1);
      } else {
        const data = await res.json().catch(() => ({}));
        if (data.error === 'Already voted') setVoted(true);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <article
      style={{
        background:
          rank && rank <= 3 ? RANK_RIM[rank].bgTint : adaptive.layeredBackground,
        borderRadius: 16,
        overflow: 'hidden',
        border: rank && rank <= 3 ? RANK_RIM[rank].border : '1px solid transparent',
        boxShadow:
          rank && rank <= 3 ? RANK_RIM[rank].shadow : '0 1px 2px rgba(0, 0, 0, 0.04)',
      }}
    >
      <div
        onClick={onPhotoClick}
        role={onPhotoClick ? 'button' : undefined}
        tabIndex={onPhotoClick ? 0 : undefined}
        onKeyDown={(e) => {
          if (onPhotoClick && (e.key === 'Enter' || e.key === ' ')) onPhotoClick();
        }}
        style={{
          position: 'relative',
          aspectRatio: '1 / 1',
          backgroundColor: adaptive.grey100,
          cursor: onPhotoClick ? 'pointer' : 'default',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={entry.photoUrl}
          alt={entry.caption ?? '강아지 사진'}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
          loading="lazy"
        />
        {/* 좌상단 실시간 순위 왕관 뱃지 (1/2/3위만) */}
        {rank && rank >= 1 && rank <= 3 && (
          <div
            style={{
              position: 'absolute',
              top: 6,
              left: 6,
              display: 'flex',
              alignItems: 'center',
              gap: 3,
              padding: '4px 9px 4px 7px',
              borderRadius: 999,
              background: CROWN[rank].bg,
              boxShadow: '0 2px 6px rgba(0,0,0,0.22)',
              fontSize: 12,
              fontWeight: 800,
              color: CROWN[rank].labelColor,
              lineHeight: 1,
            }}
          >
            <span style={{ fontSize: 13 }}>{CROWN[rank].emoji}</span>
            <span>{CROWN[rank].label}</span>
          </div>
        )}
      </div>
      <div style={{ padding: 12 }}>
        {entry.caption && (
          <div
            title={entry.caption}
            style={{
              marginBottom: 8,
              fontSize: 13,
              fontWeight: 500,
              color: adaptive.grey800,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              lineHeight: '1.4em',
              letterSpacing: '-0.01em',
            }}
          >
            {entry.caption}
          </div>
        )}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <Paragraph typography="t10">
            <Paragraph.Text color={adaptive.grey600}>🐾 {count}</Paragraph.Text>
          </Paragraph>
          <Button
            size="small"
            color="primary"
            variant={voted ? 'weak' : 'fill'}
            disabled={voted || pending}
            onClick={handleVote}
          >
            {voted ? '응원완료' : '응원하기'}
          </Button>
        </div>
      </div>
    </article>
  );
}
