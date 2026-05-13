'use client';

import { useEffect, useState } from 'react';
import { Button, Paragraph, Badge, Border, TextField } from '@toss/tds-mobile';
import { adaptive } from '@toss/tds-colors';

interface AdminReward {
  id: string;
  contestId: string;
  contestTheme: string;
  winnerId: string;
  voteCount: number;
  prize: string;
  status: 'PENDING' | 'SENT' | 'CLAIMED';
  sentAt: string | null;
  notes: string | null;
  createdAt: string;
}

const TOKEN_STORAGE = 'pupcon-admin-token';

export default function AdminRewardsView() {
  const [token, setToken] = useState('');
  const [rewards, setRewards] = useState<AdminReward[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isMock, setIsMock] = useState(false);

  // localStorage에서 토큰 복원
  useEffect(() => {
    const saved = localStorage.getItem(TOKEN_STORAGE);
    if (saved) setToken(saved);
  }, []);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const headers: Record<string, string> = {};
      if (token) headers['x-admin-token'] = token;
      const res = await fetch('/api/admin/rewards', { headers });
      if (res.status === 401) {
        setError('인증 실패 — ADMIN_TOKEN 확인');
        return;
      }
      const json = await res.json();
      setRewards(json.rewards);
      setIsMock(!!json.mock);
      if (token) localStorage.setItem(TOKEN_STORAGE, token);
    } catch (e) {
      setError(`로드 실패: ${e}`);
    } finally {
      setLoading(false);
    }
  }

  async function markSent(id: string) {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers['x-admin-token'] = token;
    const res = await fetch('/api/admin/rewards', {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ id, status: 'SENT' }),
    });
    if (res.ok) await load();
  }

  async function markClaimed(id: string) {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers['x-admin-token'] = token;
    const res = await fetch('/api/admin/rewards', {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ id, status: 'CLAIMED' }),
    });
    if (res.ok) await load();
  }

  return (
    <main style={{ padding: 20, paddingBottom: 80, background: adaptive.background, minHeight: '100vh' }}>
      <Paragraph typography="t3" style={{ marginBottom: 4 }}>
        <Paragraph.Text color={adaptive.grey900}>
          <strong>🛠 어드민 · 보상 발송 관리</strong>
        </Paragraph.Text>
      </Paragraph>
      <Paragraph typography="t10" style={{ marginBottom: 20 }}>
        <Paragraph.Text color={adaptive.grey600}>
          매일 20:00 KST 마감 시 자동 생성된 1등 보상 목록. 발송 후 SENT, 수령 확인 후 CLAIMED로 마킹.
        </Paragraph.Text>
      </Paragraph>

      {/* 토큰 입력 */}
      <section style={{ marginBottom: 16 }}>
        <Paragraph typography="t10" style={{ marginBottom: 6 }}>
          <Paragraph.Text color={adaptive.grey700}>
            <strong>ADMIN_TOKEN</strong> (환경변수 미설정 시 무시됨)
          </Paragraph.Text>
        </Paragraph>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ flex: 1 }}>
            <TextField
              placeholder="ADMIN_TOKEN"
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
          </div>
          <Button color="primary" variant="fill" size="medium" onClick={load} loading={loading}>
            불러오기
          </Button>
        </div>
        {error && (
          <Paragraph typography="t10" style={{ marginTop: 8 }}>
            <Paragraph.Text color="#C00">{error}</Paragraph.Text>
          </Paragraph>
        )}
      </section>

      <Border variant="full" />

      {isMock && (
        <div style={{ padding: '12px 0' }}>
          <Badge size="xsmall" color="yellow" variant="weakFill">
            MOCK 모드 — PATCH는 영구 저장 안 됨
          </Badge>
        </div>
      )}

      {/* 보상 목록 */}
      <section style={{ paddingTop: 16 }}>
        {!rewards ? (
          <Paragraph typography="t9">
            <Paragraph.Text color={adaptive.grey600}>
              {loading ? '불러오는 중...' : '"불러오기"를 눌러 목록을 조회하세요.'}
            </Paragraph.Text>
          </Paragraph>
        ) : rewards.length === 0 ? (
          <Paragraph typography="t9">
            <Paragraph.Text color={adaptive.grey600}>아직 생성된 보상이 없어요.</Paragraph.Text>
          </Paragraph>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {rewards.map((r) => (
              <RewardRow key={r.id} reward={r} onMarkSent={markSent} onMarkClaimed={markClaimed} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

function RewardRow({
  reward,
  onMarkSent,
  onMarkClaimed,
}: {
  reward: AdminReward;
  onMarkSent: (id: string) => void;
  onMarkClaimed: (id: string) => void;
}) {
  const statusColor: Record<AdminReward['status'], 'yellow' | 'blue' | 'green'> = {
    PENDING: 'yellow',
    SENT: 'blue',
    CLAIMED: 'green',
  };
  const statusText: Record<AdminReward['status'], string> = {
    PENDING: '발송 대기',
    SENT: '발송 완료',
    CLAIMED: '수령 완료',
  };

  return (
    <article
      style={{
        padding: 14,
        background: adaptive.layeredBackground,
        borderRadius: 14,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <Badge size="xsmall" color={statusColor[reward.status]} variant="weakFill">
          {statusText[reward.status]}
        </Badge>
        <Paragraph typography="t10">
          <Paragraph.Text color={adaptive.grey600}>
            {new Date(reward.createdAt).toLocaleString('ko-KR')}
          </Paragraph.Text>
        </Paragraph>
      </div>

      <Paragraph typography="t8" style={{ marginBottom: 4 }}>
        <Paragraph.Text color={adaptive.grey900}>
          🏆 <strong>{reward.contestTheme}</strong>
        </Paragraph.Text>
      </Paragraph>
      <Paragraph typography="t9" style={{ marginBottom: 4 }}>
        <Paragraph.Text color={adaptive.grey700}>
          🎁 {reward.prize} · 🐾 {reward.voteCount}
        </Paragraph.Text>
      </Paragraph>
      <Paragraph typography="t10" style={{ marginBottom: 12 }}>
        <Paragraph.Text color={adaptive.grey500}>
          winner: {reward.winnerId}
        </Paragraph.Text>
      </Paragraph>

      <div style={{ display: 'flex', gap: 8 }}>
        {reward.status === 'PENDING' && (
          <Button color="primary" variant="fill" size="small" onClick={() => onMarkSent(reward.id)}>
            발송 완료
          </Button>
        )}
        {reward.status === 'SENT' && (
          <Button color="dark" variant="weak" size="small" onClick={() => onMarkClaimed(reward.id)}>
            수령 확인
          </Button>
        )}
      </div>
    </article>
  );
}
