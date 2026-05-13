'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Badge, Border } from '@toss/tds-mobile';
import { adaptive } from '@toss/tds-colors';
import { useAitUser } from '@/lib/useAitUser';
import { aitFetch } from '@/lib/api';
import { getTicketCount } from '@/lib/tickets';
import BannerAd from './BannerAd';
import PhotoLightbox from './PhotoLightbox';

interface MyEntry {
  id: string;
  photoUrl: string;
  caption: string | null;
  voteCount: number;
  rank: number | null;
  contestId: string;
  contestTheme: string;
  contestEmoji: string;
  createdAt: string;
}

interface MyReward {
  id: string;
  contestId: string;
  voteCount: number;
  prize: string;
  status: 'PENDING' | 'SENT' | 'CLAIMED';
  sentAt: string | null;
  contestTheme: string;
  createdAt: string;
}

interface MyData {
  userId: string;
  entries: MyEntry[];
  rewards: MyReward[];
}

export default function MyView() {
  const router = useRouter();
  const { userId, loading: userLoading, isMock } = useAitUser();
  const [data, setData] = useState<MyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tickets, setTickets] = useState(0);
  const [lightboxEntry, setLightboxEntry] = useState<MyEntry | null>(null);

  // localStorage tickets 동기화
  useEffect(() => {
    setTickets(getTicketCount());
    const handler = (e: Event) => {
      const ce = e as CustomEvent<number>;
      setTickets(ce.detail ?? getTicketCount());
    };
    window.addEventListener('pupcon:tickets-changed', handler);
    window.addEventListener('storage', () => setTickets(getTicketCount()));
    return () => {
      window.removeEventListener('pupcon:tickets-changed', handler);
    };
  }, []);

  // /api/my fetch
  useEffect(() => {
    if (userLoading || !userId) return;
    setLoading(true);
    aitFetch('/api/my')
      .then((r) => r.json())
      .then((j) => setData(j))
      .finally(() => setLoading(false));
  }, [userLoading, userId]);

  return (
    <div style={{ paddingBottom: 32 }}>
      {/* 출품권 */}
      <section style={{ padding: '16px 20px 12px' }}>
        <div style={{ backgroundColor: adaptive.blue50, borderRadius: 20, padding: 24 }}>
          <Badge size="xsmall" color="blue" variant="weak">
            🎟️ 출품권
          </Badge>
          <div
            style={{
              marginTop: 8,
              fontSize: 32,
              fontWeight: 800,
              color: adaptive.grey900,
              letterSpacing: '-0.02em',
              lineHeight: 1.1,
            }}
          >
            {tickets}장
          </div>
          <div style={{ marginTop: 4, fontSize: 12, color: adaptive.grey600 }}>
            광고를 시청하면 출품권이 생겨요.
          </div>
        </div>
      </section>

      {/* 유저 정보 */}
      {userId && (
        <div style={{ padding: '0 20px 8px', fontSize: 11, color: adaptive.grey500 }}>
          ID: {userId.slice(0, 14)}{userId.length > 14 ? '…' : ''} {isMock && '(mock)'}
        </div>
      )}

      <Border variant="full" />

      {/* 내 출품 내역 */}
      <section style={{ padding: '20px' }}>
        <div
          style={{
            marginBottom: 12,
            fontSize: 15,
            fontWeight: 700,
            color: adaptive.grey800,
            letterSpacing: '-0.01em',
          }}
        >
          내 출품 내역{data && ` (${data.entries.length})`}
        </div>

        {loading || userLoading ? (
          <EmptyCard text="불러오는 중..." />
        ) : !data || data.entries.length === 0 ? (
          <EmptyCard
            text="아직 출품한 사진이 없어요."
            cta={
              <Button color="primary" variant="weak" size="medium" onClick={() => router.push('/submit')}>
                지금 출품하러 가기
              </Button>
            }
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {data.entries.map((e) => (
              <EntryCard
                key={e.id}
                entry={e}
                onPhotoClick={() => setLightboxEntry(e)}
                onResultClick={() => router.push(`/result/${e.contestId}`)}
              />
            ))}
            <div
              style={{
                marginTop: 4,
                padding: 10,
                background: '#F0F4FF',
                borderRadius: 10,
                fontSize: 11,
                color: adaptive.grey600,
                textAlign: 'center',
                letterSpacing: '-0.01em',
                lineHeight: 1.5,
              }}
            >
              💡 사진을 탭하면 크게 볼 수 있어요 · &quot;결과 보기&quot;로 콘테스트 결과 확인
            </div>
          </div>
        )}
      </section>

      <Border variant="full" />

      {/* 내 출품 ↔ 받은 보상 사이 배너 */}
      <BannerAd slot="my-tab-mid" type="list" inset />

      <Border variant="full" />

      {/* 받은 보상 */}
      <section style={{ padding: '20px' }}>
        <div
          style={{
            marginBottom: 12,
            fontSize: 15,
            fontWeight: 700,
            color: adaptive.grey800,
            letterSpacing: '-0.01em',
          }}
        >
          받은 보상{data && ` (${data.rewards.length})`}
        </div>

        {loading || userLoading ? (
          <EmptyCard text="불러오는 중..." />
        ) : !data || data.rewards.length === 0 ? (
          <EmptyCard text="아직 받은 보상이 없어요." />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {data.rewards.map((r) => (
              <RewardCard key={r.id} reward={r} />
            ))}
          </div>
        )}
      </section>

      {/* 사진 라이트박스 — 출품 내역 카드의 사진 클릭 시 노출 */}
      <PhotoLightbox
        open={lightboxEntry !== null}
        photoUrl={lightboxEntry?.photoUrl ?? ''}
        caption={lightboxEntry?.caption ?? null}
        voteCount={lightboxEntry?.voteCount}
        rank={lightboxEntry?.rank ?? null}
        onClose={() => setLightboxEntry(null)}
      />
    </div>
  );
}

function EmptyCard({ text, cta }: { text: string; cta?: React.ReactNode }) {
  return (
    <div
      style={{
        backgroundColor: adaptive.layeredBackground,
        borderRadius: 16,
        padding: 32,
        textAlign: 'center',
      }}
    >
      <div style={{ marginBottom: cta ? 16 : 0, fontSize: 13, color: adaptive.grey600 }}>{text}</div>
      {cta}
    </div>
  );
}

function EntryCard({
  entry,
  onPhotoClick,
  onResultClick,
}: {
  entry: MyEntry;
  onPhotoClick: () => void;
  onResultClick: () => void;
}) {
  const isClosed = entry.rank !== null;
  return (
    <article
      style={{
        display: 'flex',
        gap: 12,
        padding: 12,
        background: adaptive.layeredBackground,
        borderRadius: 14,
      }}
    >
      {/* 사진 영역 클릭 → 라이트박스 (사진 크게 보기) */}
      <button
        type="button"
        onClick={onPhotoClick}
        aria-label="사진 크게 보기"
        style={{
          padding: 0,
          border: 'none',
          background: 'transparent',
          cursor: 'pointer',
          flexShrink: 0,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={entry.photoUrl}
          alt={entry.caption ?? ''}
          style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 12, display: 'block' }}
        />
      </button>
      {/* 가운데 — 콘테스트 정보 + 캡션 */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
        {/* contest theme */}
        <div
          style={{
            display: 'flex',
            gap: 6,
            alignItems: 'center',
            fontSize: 11,
            color: adaptive.grey600,
            fontWeight: 600,
            letterSpacing: '-0.01em',
          }}
        >
          <span style={{ fontSize: 13 }}>{entry.contestEmoji}</span>
          <span
            style={{
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {entry.contestTheme}
          </span>
        </div>
        {/* caption */}
        <div
          title={entry.caption ?? ''}
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: adaptive.grey900,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            letterSpacing: '-0.01em',
          }}
        >
          {entry.caption ?? '강아지 사진'}
        </div>
        {/* vote + rank */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 2 }}>
          <span style={{ fontSize: 12, color: adaptive.grey600, fontWeight: 600 }}>
            🐾 {entry.voteCount}
          </span>
          {isClosed && entry.rank === 1 && (
            <Badge size="xsmall" color="yellow" variant="fill">
              🏆 1등
            </Badge>
          )}
          {isClosed && entry.rank !== null && entry.rank > 1 && (
            <Badge size="xsmall" color="elephant" variant="weak">
              {entry.rank}위
            </Badge>
          )}
        </div>
      </div>
      {/* 우측 — 결과 보기 버튼 (콘테스트 결과 페이지로 이동) */}
      <button
        type="button"
        onClick={onResultClick}
        style={{
          alignSelf: 'center',
          padding: '8px 12px',
          fontSize: 12,
          fontWeight: 700,
          color: '#1565C0',
          background: '#E5F0FF',
          border: 'none',
          borderRadius: 10,
          cursor: 'pointer',
          flexShrink: 0,
          letterSpacing: '-0.01em',
        }}
      >
        결과
      </button>
    </article>
  );
}

function RewardCard({ reward }: { reward: MyReward }) {
  const statusLabel: Record<MyReward['status'], { text: string; color: 'blue' | 'green' | 'yellow' }> = {
    PENDING: { text: '발송 대기 중', color: 'yellow' },
    SENT: { text: '발송 완료', color: 'blue' },
    CLAIMED: { text: '수령 완료', color: 'green' },
  };
  const s = statusLabel[reward.status];

  return (
    <article
      style={{
        padding: 16,
        background: '#FFFCEB',
        border: '2px solid #FFD43B',
        borderRadius: 14,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
      }}
    >
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <span style={{ fontSize: 18 }}>🏆</span>
        <span
          style={{
            flex: 1,
            fontSize: 13,
            fontWeight: 700,
            color: '#5C3E00',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {reward.contestTheme}
        </span>
        <Badge size="xsmall" color={s.color} variant="weakFill">
          {s.text}
        </Badge>
      </div>
      <div
        style={{
          fontSize: 15,
          fontWeight: 700,
          color: adaptive.grey900,
          letterSpacing: '-0.01em',
        }}
      >
        🎁 {reward.prize}
      </div>
      <div style={{ fontSize: 12, color: adaptive.grey600 }}>
        🐾 {reward.voteCount} · {new Date(reward.createdAt).toLocaleDateString('ko-KR')}
      </div>
    </article>
  );
}
