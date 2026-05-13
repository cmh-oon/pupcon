'use client';

import { useEffect, useState } from 'react';
import { adaptive } from '@toss/tds-colors';
import { getTicketCount } from '@/lib/tickets';
import { getRemaining, VOTE_LIMITS } from '@/lib/voteQuota';

/**
 * 출품권 + 응원권 잔여 표시 — 상단 고정 영역 안에 배치.
 * localStorage 이벤트 구독으로 실시간 동기화.
 *
 * - 출품권 칩 클릭 → /submit (광고 보고 출품권 받기)
 * - 응원권 칩 클릭 → onChargeClick() (광고/공유 충전 모달)
 */
interface Props {
  onChargeClick?: () => void;
  onTicketClick?: () => void;
}

export default function QuotaIndicator({ onChargeClick, onTicketClick }: Props) {
  const [tickets, setTickets] = useState(0);
  const [voteRemaining, setVoteRemaining] = useState(VOTE_LIMITS.BASE_DAILY);

  useEffect(() => {
    function sync() {
      setTickets(getTicketCount());
      setVoteRemaining(getRemaining());
    }
    sync();
    window.addEventListener('pupcon:tickets-changed', sync);
    window.addEventListener('pupcon:quota-changed', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('pupcon:tickets-changed', sync);
      window.removeEventListener('pupcon:quota-changed', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return (
    <div
      style={{
        display: 'flex',
        gap: 8,
        padding: '8px 20px 0',
      }}
    >
      <Chip
        icon="🎟️"
        label="출품권"
        value={tickets}
        fg="#1565C0"
        bg="#E5F0FF"
        onClick={onTicketClick}
      />
      <Chip
        icon="🐾"
        label="응원권"
        value={voteRemaining}
        fg="#C2185B"
        bg="#FFE9F0"
        onClick={onChargeClick}
      />
    </div>
  );
}

function Chip({
  icon,
  label,
  value,
  fg,
  bg,
  onClick,
}: {
  icon: string;
  label: string;
  value: number;
  fg: string;
  bg: string;
  onClick?: () => void;
}) {
  const clickable = !!onClick;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!clickable}
      style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        padding: '7px 12px',
        borderRadius: 14,
        backgroundColor: bg,
        fontSize: 13,
        fontWeight: 700,
        letterSpacing: '-0.01em',
        border: 'none',
        cursor: clickable ? 'pointer' : 'default',
        transition: 'transform 0.1s, opacity 0.15s',
      }}
    >
      <span style={{ fontSize: 14 }}>{icon}</span>
      <span style={{ color: adaptive.grey700 }}>{label}</span>
      <span style={{ color: fg, fontSize: 15, marginLeft: 2 }}>{value}</span>
      {clickable && (
        <span style={{ marginLeft: 2, fontSize: 12, opacity: 0.6, color: fg }}>+</span>
      )}
    </button>
  );
}
