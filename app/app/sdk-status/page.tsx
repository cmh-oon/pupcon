'use client';

import { useEffect, useState } from 'react';
import { Button, Paragraph, Border, Badge } from '@toss/tds-mobile';
import { adaptive } from '@toss/tds-colors';
import { useAitUser } from '@/lib/useAitUser';
import {
  getSdkStatus,
  showRewardedAd,
  showInterstitialAd,
  AD_IDS,
  type SdkStatus,
  type ShowRewardedAdResult,
  type ShowInterstitialResult,
} from '@/lib/appsInToss';
import { aitFetch } from '@/lib/api';
import { addTickets, getTicketCount } from '@/lib/tickets';
import { getQuotaSnapshot } from '@/lib/voteQuota';

export default function SdkStatusPage() {
  const { userId, loading, isMock } = useAitUser();
  const [status, setStatus] = useState<SdkStatus | null>(null);
  const [adResult, setAdResult] = useState<ShowRewardedAdResult | null>(null);
  const [adPending, setAdPending] = useState(false);
  const [intResult, setIntResult] = useState<ShowInterstitialResult | null>(null);
  const [intPending, setIntPending] = useState(false);
  const [echoResult, setEchoResult] = useState<unknown>(null);

  useEffect(() => {
    getSdkStatus().then(setStatus);
  }, []);

  async function handleAd() {
    setAdPending(true);
    setAdResult(null);
    try {
      const r = await showRewardedAd();
      setAdResult(r);
    } finally {
      setAdPending(false);
    }
  }

  async function handleInterstitial() {
    setIntPending(true);
    setIntResult(null);
    try {
      const r = await showInterstitialAd();
      setIntResult(r);
    } finally {
      setIntPending(false);
    }
  }

  async function handleEcho() {
    const res = await aitFetch('/api/sdk-echo');
    const json = await res.json();
    setEchoResult(json);
  }

  return (
    <main style={{ padding: 20, paddingBottom: 80, background: adaptive.background, minHeight: '100vh' }}>
      <Paragraph typography="t3" style={{ marginBottom: 4 }}>
        <Paragraph.Text color={adaptive.grey900}>
          <strong>🔧 SDK Status</strong>
        </Paragraph.Text>
      </Paragraph>
      <p style={{
        fontSize: 13,
        color: adaptive.grey600,
        marginTop: 0,
        marginBottom: 20,
        letterSpacing: '-0.01em',
      }}>
        토스앱 SDK 연동 상태 진단 + mock fallback 검증용 페이지
      </p>

      <Section title="유저 식별 (getAnonymousKey)">
        <Row label="loading" value={String(loading)} />
        <Row label="userId" value={userId ?? '(none)'} />
        <Row label="isMock" value={isMock ? 'true (localhost)' : 'false'} highlight={isMock} />
      </Section>

      <Section title="SDK 환경">
        {!status ? (
          <Row label="로딩 중..." value="" />
        ) : (
          <>
            <Row label="inTossApp" value={String(status.inTossApp)} highlight={!status.inTossApp} />
            <Row label="sdkLoaded" value={String(status.sdkLoaded)} />
            <Row
              label="loadFullScreenAd.isSupported()"
              value={status.loadFullScreenAdSupported === null ? '(N/A)' : String(status.loadFullScreenAdSupported)}
            />
            <Row
              label="showFullScreenAd.isSupported()"
              value={status.showFullScreenAdSupported === null ? '(N/A)' : String(status.showFullScreenAdSupported)}
            />
            <Row label="getAnonymousKeyAvailable" value={String(status.getAnonymousKeyAvailable)} />
            <Row label="userAgent" value={status.userAgent} small />
          </>
        )}
      </Section>

      <Section title="광고 ID 4종 (테스트값)">
        <Row label="REWARDED" value={AD_IDS.REWARDED} small />
        <Row label="INTERSTITIAL" value={AD_IDS.INTERSTITIAL} small />
        <Row label="BANNER_LIST" value={AD_IDS.BANNER_LIST} small />
        <Row label="BANNER_FEED" value={AD_IDS.BANNER_FEED} small />
      </Section>

      <Section title="보상형 광고 (rewarded) 시청 테스트">
        <Button display="block" size="large" color="primary" variant="fill" loading={adPending} disabled={adPending} onClick={handleAd}>
          🎬 광고 시청 (rewarded)
        </Button>
        {adResult && (
          <div style={{ marginTop: 12, padding: 12, background: adaptive.layeredBackground, borderRadius: 12 }}>
            <Row label="rewarded" value={String(adResult.rewarded)} highlight={adResult.rewarded} />
            <Row label="reason" value={adResult.reason ?? '(none)'} />
            <Row label="reward" value={adResult.reward ? JSON.stringify(adResult.reward) : '(none)'} />
          </div>
        )}
      </Section>

      <Section title="전면형 광고 (interstitial) 시청 테스트">
        <Button display="block" size="large" color="dark" variant="weak" loading={intPending} disabled={intPending} onClick={handleInterstitial}>
          📺 전면 광고 시청 (interstitial)
        </Button>
        {intResult && (
          <div style={{ marginTop: 12, padding: 12, background: adaptive.layeredBackground, borderRadius: 12 }}>
            <Row label="shown" value={String(intResult.shown)} highlight={intResult.shown} />
            <Row label="reason" value={intResult.reason ?? '(none)'} />
          </div>
        )}
      </Section>

      <Section title="🧪 시뮬레이션 디버그 (출품권/응원권)">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Button
            display="block"
            size="large"
            color="primary"
            variant="fill"
            onClick={() => {
              addTickets(1);
              alert(`출품권 1장 부여됨. 현재: ${getTicketCount()}장. /submit 진입 시 광고 단계 스킵돼요.`);
            }}
          >
            🎟️ 출품권 +1 부여 (테스트)
          </Button>
          <Button
            display="block"
            size="large"
            color="dark"
            variant="weak"
            onClick={() => {
              window.localStorage.removeItem('pupcon-tickets');
              window.localStorage.removeItem('pupcon-vote-quota');
              window.dispatchEvent(new CustomEvent('pupcon:tickets-changed', { detail: 0 }));
              window.dispatchEvent(new CustomEvent('pupcon:quota-changed', { detail: null }));
              const snap = getQuotaSnapshot();
              alert(`초기화 완료. 출품권 ${getTicketCount()}장 / 응원권 잔여 ${snap.remaining}회`);
            }}
          >
            ♻️ 출품권/응원권 초기화
          </Button>
        </div>
      </Section>

      <Section title="API 헤더 전달 테스트 (aitFetch → /api/sdk-echo)">
        <Button display="block" size="large" color="dark" variant="weak" onClick={handleEcho}>
          /api/sdk-echo 호출
        </Button>
        {echoResult ? (
          <pre
            style={{
              marginTop: 12,
              padding: 12,
              background: adaptive.layeredBackground,
              borderRadius: 12,
              fontSize: 11,
              overflow: 'auto',
            }}
          >
            {JSON.stringify(echoResult, null, 2)}
          </pre>
        ) : null}
      </Section>

      <div style={{ marginTop: 24 }}>
        <Badge size="xsmall" color="elephant" variant="weak">
          {isMock ? 'MOCK 모드 (localhost)' : '토스앱 SDK 모드'}
        </Badge>
      </div>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: 24 }}>
      <Paragraph typography="t7" style={{ marginBottom: 8 }}>
        <Paragraph.Text color={adaptive.grey800}>
          <strong>{title}</strong>
        </Paragraph.Text>
      </Paragraph>
      <Border variant="full" />
      <div style={{ paddingTop: 8 }}>{children}</div>
    </section>
  );
}

function Row({ label, value, highlight, small }: { label: string; value: string; highlight?: boolean; small?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, padding: '6px 0' }}>
      <span style={{ fontSize: small ? 10 : 12, color: adaptive.grey700, fontWeight: 600 }}>{label}</span>
      <span
        style={{
          fontSize: small ? 9 : 12,
          color: highlight ? '#3182F6' : adaptive.grey900,
          textAlign: 'right',
          maxWidth: '60%',
          wordBreak: 'break-all',
        }}
      >
        {value}
      </span>
    </div>
  );
}
