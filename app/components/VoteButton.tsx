'use client';
import { useState } from 'react';
import { BottomCTA, Button } from '@toss/tds-mobile';
import { aitFetch } from '@/lib/api';

interface Props {
  entryId: string;
  initialVoted?: boolean;
  onVoted?: () => void;
}

/**
 * 콘테스트 상세 등 큰 영역의 응원 버튼.
 * BottomCTA.Single 로 화면 하단 고정.
 */
export default function VoteButton({ entryId, initialVoted = false, onVoted }: Props) {
  const [voted, setVoted] = useState(initialVoted);
  const [pending, setPending] = useState(false);

  async function handleVote() {
    if (voted || pending) return;
    setPending(true);
    try {
      const res = await aitFetch('/api/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entryId }),
      });
      if (res.ok) {
        setVoted(true);
        onVoted?.();
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <BottomCTA.Single hasSafeAreaPadding>
      <Button
        display="block"
        size="xlarge"
        color="primary"
        variant={voted ? 'weak' : 'fill'}
        loading={pending}
        disabled={voted || pending}
        onClick={handleVote}
      >
        {voted ? '응원 완료 🐾' : '🐾 응원하기'}
      </Button>
    </BottomCTA.Single>
  );
}
