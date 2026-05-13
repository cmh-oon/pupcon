'use client';
import { useState } from 'react';
import { Button, Paragraph } from '@toss/tds-mobile';
import { adaptive } from '@toss/tds-colors';
import { showRewardedAd } from '@/lib/appsInToss';

interface AdGateProps {
  onAdComplete: () => void;
  description: string;
}

export default function AdGate({ onAdComplete, description }: AdGateProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function watchAd() {
    if (pending) return;
    setPending(true);
    setError(null);

    try {
      // 정책: userEarnedReward 이벤트가 있을 때만 rewarded=true → onAdComplete 호출
      const result = await showRewardedAd();
      if (result.rewarded) {
        onAdComplete();
      } else {
        setError(`광고 시청이 완료되지 않았어요 (${result.reason ?? '사유 미상'})`);
      }
    } catch (e) {
      setError(`광고 오류: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setPending(false);
    }
  }

  return (
    <div
      style={{
        backgroundColor: adaptive.layeredBackground,
        borderRadius: 16,
        padding: 24,
        textAlign: 'center',
      }}
    >
      <div style={{ fontSize: 40, marginBottom: 12 }}>🎬</div>
      <Paragraph typography="t7" style={{ marginBottom: 20 }}>
        <Paragraph.Text color={adaptive.grey700}>{description}</Paragraph.Text>
      </Paragraph>
      <Button
        display="block"
        size="xlarge"
        color="primary"
        variant="fill"
        loading={pending}
        disabled={pending}
        onClick={watchAd}
      >
        광고 보고 출품권 받기
      </Button>
      {error && (
        <Paragraph typography="t10" style={{ marginTop: 12 }}>
          <Paragraph.Text color="#C00">{error}</Paragraph.Text>
        </Paragraph>
      )}
    </div>
  );
}
