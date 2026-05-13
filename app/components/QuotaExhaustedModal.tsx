'use client';

import { useEffect, useState } from 'react';
import { Button } from '@toss/tds-mobile';
import { adaptive } from '@toss/tds-colors';
import {
  chargeViaAd,
  chargeViaShare,
  getQuotaSnapshot,
  VOTE_LIMITS,
} from '@/lib/voteQuota';
import { shareLink, showRewardedAd } from '@/lib/appsInToss';

interface Props {
  open: boolean;
  onClose: () => void;
  onCharged?: (newRemaining: number) => void;
}

const SHARE_MESSAGE =
  '댕콘에서 우리 강아지 자랑해봐요 🐾 매일 1등 뽑아요! https://pupcon.vercel.app';

export default function QuotaExhaustedModal({ open, onClose, onCharged }: Props) {
  const [pending, setPending] = useState<'ad' | 'share' | null>(null);
  const [snap, setSnap] = useState(() => getQuotaSnapshot());
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (open) setSnap(getQuotaSnapshot());
  }, [open]);

  async function handleAd() {
    if (pending || snap.adLimitReached) return;
    setPending('ad');
    setToast(null);
    try {
      const result = await showRewardedAd();
      if (!result.rewarded) {
        setToast('광고 시청이 완료되지 않았어요. 다시 시도해주세요.');
        return;
      }
      const charge = chargeViaAd();
      if (!charge.ok) {
        setToast('오늘 광고 시청 한도(3회)를 모두 사용했어요.');
        setSnap(getQuotaSnapshot());
        return;
      }
      onCharged?.(charge.remaining);
      onClose();
    } finally {
      setPending(null);
    }
  }

  async function handleShare() {
    if (pending) return;
    setPending('share');
    setToast(null);
    try {
      const result = await shareLink(SHARE_MESSAGE);
      if (!result.shared) {
        setToast('공유에 실패했어요. 다시 시도해주세요.');
        return;
      }
      const charge = chargeViaShare();
      onCharged?.(charge.remaining);
      if (result.reason === 'mock-clipboard') {
        setToast('링크가 클립보드에 복사됐어요. 친구에게 보내주세요!');
        // mock clipboard 모드는 토스트만 짧게 보여주고 닫지 않음 (사용자가 실제 공유 동작 OK일 때 명시적 닫기)
        setTimeout(() => onClose(), 1200);
      } else {
        onClose();
      }
    } finally {
      setPending(null);
    }
  }

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.55)',
        zIndex: 100,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 480,
          background: '#FFFFFF',
          borderRadius: 24,
          padding: '24px 20px calc(20px + env(safe-area-inset-bottom, 0px))',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          animation: 'pupcon-slide-up 0.22s ease-out',
        }}
      >
        <style>{`
          @keyframes pupcon-slide-up {
            from { transform: translateY(40px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
          }
        `}</style>

        {/* 헤더 */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 44 }}>🐾</span>
          <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, letterSpacing: '-0.02em' }}>
            응원권이 모두 떨어졌어요
          </h2>
          <p
            style={{
              margin: 0,
              fontSize: 13,
              color: adaptive.grey600,
              textAlign: 'center',
              lineHeight: 1.5,
            }}
          >
            {snap.adLimitReached ? (
              <>
                <strong style={{ color: '#FF6B35' }}>오늘 광고 시청 한도({VOTE_LIMITS.MAX_AD_PER_DAY}회)를 모두 사용했어요.</strong>
                <br />
                친구에게 공유하면 응원권을 받을 수 있어요.
              </>
            ) : (
              <>
                광고 보거나 친구에게 공유하면
                <br />
                <strong style={{ color: '#3182F6' }}>응원권 +{VOTE_LIMITS.BONUS_PER_AD}회</strong>가 충전돼요.
              </>
            )}
          </p>
          {!snap.adLimitReached && (
            <p
              style={{
                margin: 0,
                fontSize: 11,
                color: adaptive.grey500,
              }}
            >
              남은 광고 시청 기회 · {snap.adsLeftToday}회
            </p>
          )}
        </div>

        {/* 액션 버튼 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Button
            display="block"
            size="xlarge"
            color="primary"
            variant="fill"
            disabled={snap.adLimitReached || !!pending}
            loading={pending === 'ad'}
            onClick={handleAd}
          >
            🎬 광고 보고 +{VOTE_LIMITS.BONUS_PER_AD}회 충전
          </Button>
          <Button
            display="block"
            size="xlarge"
            color="primary"
            variant="weak"
            disabled={!!pending}
            loading={pending === 'share'}
            onClick={handleShare}
          >
            🐾 친구에게 공유하고 +{VOTE_LIMITS.BONUS_PER_SHARE}회
          </Button>
          <Button display="block" size="large" color="dark" variant="weak" onClick={onClose}>
            나중에
          </Button>
        </div>

        {toast && (
          <div
            style={{
              padding: 10,
              background: '#FFF8E1',
              borderRadius: 10,
              fontSize: 12,
              color: '#7A5300',
              textAlign: 'center',
            }}
          >
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}
