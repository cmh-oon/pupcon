'use client';

import { useEffect, useState } from 'react';
import { isInTossApp, AD_IDS } from '@/lib/appsInToss';

/**
 * 인라인 배너 광고 (mock 시각화).
 *
 * - type='list': 리스트형 — `ait-ad-test-banner-id`
 * - type='feed': 피드형 (native image) — `ait-ad-test-native-image-id`
 *
 * 광고 ID/slot/모드를 박스 안에 명시해서 운영자가 어느 광고가 어디서 노출되는지 즉시 확인 가능.
 * 토스앱에서는 SDK BannerAd로 교체 예정.
 */
interface Props {
  slot: string;
  type?: 'list' | 'feed';
  height?: number;
  inset?: boolean;
}

export default function BannerAd({ slot, type = 'list', height, inset = true }: Props) {
  const [inToss, setInToss] = useState<boolean | null>(null);

  useEffect(() => {
    setInToss(isInTossApp());
  }, []);

  const isFeed = type === 'feed';
  const adId = isFeed ? AD_IDS.BANNER_FEED : AD_IDS.BANNER_LIST;
  const resolvedHeight = height ?? (isFeed ? 110 : 90);

  const bg = isFeed ? '#FFF0F5' : '#EEF4FF';
  const border = isFeed ? '#FFB5D0' : '#A8C5FF';
  const accent = isFeed ? '#C2185B' : '#1565C0';

  return (
    <div
      style={{
        margin: inset ? '14px 20px' : '14px 0',
        minHeight: resolvedHeight,
        background: bg,
        border: `2px dashed ${border}`,
        borderRadius: 14,
        padding: '14px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 16 }}>📢</span>
          <span style={{ fontSize: 13, fontWeight: 800, color: accent, letterSpacing: '-0.01em' }}>
            {isFeed ? '피드형 광고' : '리스트형 광고'}
          </span>
        </div>
        <span
          style={{
            fontSize: 10,
            fontWeight: 700,
            color: '#FFFFFF',
            background: accent,
            padding: '2px 8px',
            borderRadius: 999,
            letterSpacing: '-0.01em',
          }}
        >
          {inToss === null ? '...' : inToss ? 'TOSS SDK' : 'MOCK'}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <KeyVal k="adId" v={adId} accent={accent} />
        <KeyVal k="slot" v={slot} accent={accent} />
      </div>
    </div>
  );
}

function KeyVal({ k, v, accent }: { k: string; v: string; accent: string }) {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', fontSize: 11 }}>
      <span style={{ color: '#666', fontWeight: 600, minWidth: 36, letterSpacing: '-0.01em' }}>
        {k}
      </span>
      <span style={{ color: accent, fontWeight: 700, wordBreak: 'break-all' }}>{v}</span>
    </div>
  );
}
