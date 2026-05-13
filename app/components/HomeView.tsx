'use client';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Border, Paragraph, Badge } from '@toss/tds-mobile';
import { adaptive } from '@toss/tds-colors';
import PhotoCard from './PhotoCard';
import ThemeBanner from './ThemeBanner';
import TitleScreen from './TitleScreen';
import MyView from './MyView';
import QuotaIndicator from './QuotaIndicator';
import QuotaExhaustedModal from './QuotaExhaustedModal';
import BannerAd from './BannerAd';
import PhotoLightbox from './PhotoLightbox';

interface EntryLite {
  id: string;
  photoUrl: string;
  caption: string | null;
  voteCount: number;
}

interface Props {
  theme: string;
  emoji: string;
  endAt: Date | string | null;
  entries: EntryLite[];
}

type Tab = 'cheer' | 'rank' | 'my';

const TABS: Array<{ key: Tab; label: string; emoji: string }> = [
  { key: 'cheer', label: '응원', emoji: '🐾' },
  { key: 'rank', label: '순위', emoji: '🏆' },
  { key: 'my', label: '내 사진', emoji: '📸' },
];

export default function HomeView({ theme, emoji, endAt, entries }: Props) {
  const router = useRouter();
  // SSR/hydration 호환 위해 첫 render는 'title' 강제. useEffect에서 sessionStorage/query로 분기.
  const [phase, setPhase] = useState<'title' | 'home'>('title');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    if (sp.get('skipTitle') === '1') {
      setPhase('home');
      return;
    }
    // 내부 페이지 뒤로가기로 / 진입한 경우만 title 스킵 (1회 소비 후 즉시 클리어)
    // 새로고침/외부 진입은 title 그대로 노출
    if (sessionStorage.getItem('pupcon-from-internal') === '1') {
      sessionStorage.removeItem('pupcon-from-internal');
      setPhase('home');
    }
  }, []);

  function handleStart() {
    setPhase('home');
  }
  const [tab, setTab] = useState<Tab>(() => {
    if (typeof window !== 'undefined') {
      const t = new URLSearchParams(window.location.search).get('tab');
      if (t === 'rank' || t === 'my' || t === 'cheer') return t;
    }
    return 'cheer';
  });
  const [quotaModalOpen, setQuotaModalOpen] = useState(false);
  const [lightboxEntry, setLightboxEntry] = useState<
    (EntryLite & { rank: number }) | null
  >(null);

  const ranked = useMemo(() => {
    const sorted = [...entries].sort((a, b) => b.voteCount - a.voteCount);
    return sorted.map((e, i) => ({ ...e, rank: i + 1 }));
  }, [entries]);
  const rankMap = useMemo(() => {
    const m = new Map<string, number>();
    ranked.forEach((e) => m.set(e.id, e.rank));
    return m;
  }, [ranked]);

  if (phase === 'title') {
    return <TitleScreen onStart={handleStart} />;
  }

  return (
    <main style={{ minHeight: '100vh', backgroundColor: adaptive.background, paddingBottom: 32 }}>
      {/* ─────── 상단 고정 영역 ─────── */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          backgroundColor: adaptive.background,
        }}
      >
        <ThemeBanner theme={theme} emoji={emoji} endAt={endAt} />

        {/* 출품권 + 응원권 잔여 표시 — 응원권 클릭 시 충전 모달, 출품권 클릭 시 출품 페이지 */}
        <QuotaIndicator
          onChargeClick={() => setQuotaModalOpen(true)}
          onTicketClick={() => router.push('/submit')}
        />

        <div style={{ padding: '8px 20px 12px' }}>
          <Button
            display="block"
            size="xlarge"
            color="primary"
            variant="fill"
            onClick={() => router.push('/submit')}
          >
            📸 우리 강아지 출품하기
          </Button>
        </div>

        <Border variant="full" />

        {/* 탭 메뉴 */}
        <nav
          role="tablist"
          aria-label="콘테스트 탭"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            background: adaptive.background,
          }}
        >
          {TABS.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.key)}
                style={{
                  padding: '14px 0 10px',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: active ? `3px solid #3182F6` : '3px solid transparent',
                  cursor: 'pointer',
                  fontSize: 14,
                  fontWeight: active ? 700 : 500,
                  color: active ? '#3182F6' : adaptive.grey600,
                  letterSpacing: '-0.01em',
                }}
              >
                <span style={{ marginRight: 4 }}>{t.emoji}</span>
                {t.label}
              </button>
            );
          })}
        </nav>

        <Border variant="full" />
      </div>

      {/* ─────── 하단 탭 콘텐츠 ─────── */}
      {tab === 'cheer' && (
        <CheerTab
          ranked={ranked}
          rankMap={rankMap}
          onQuotaExhausted={() => setQuotaModalOpen(true)}
          onPhotoClick={(entry) => setLightboxEntry(entry)}
        />
      )}
      {tab === 'rank' && (
        <RankTab ranked={ranked} onPhotoClick={(entry) => setLightboxEntry(entry)} />
      )}
      {tab === 'my' && <MyView />}

      <QuotaExhaustedModal
        open={quotaModalOpen}
        onClose={() => setQuotaModalOpen(false)}
      />
      <PhotoLightbox
        open={lightboxEntry !== null}
        photoUrl={lightboxEntry?.photoUrl ?? ''}
        caption={lightboxEntry?.caption ?? null}
        voteCount={lightboxEntry?.voteCount}
        rank={lightboxEntry?.rank ?? null}
        onClose={() => setLightboxEntry(null)}
      />
    </main>
  );
}

function CheerTab({
  ranked,
  rankMap,
  onQuotaExhausted,
  onPhotoClick,
}: {
  ranked: Array<EntryLite & { rank: number }>;
  rankMap: Map<string, number>;
  onQuotaExhausted: () => void;
  onPhotoClick: (entry: EntryLite & { rank: number }) => void;
}) {
  // 사진 4개마다 피드 배너 삽입 — 22개 → 4·8·12·16·20 위치에 배너 5회
  const chunks: Array<typeof ranked> = [];
  for (let i = 0; i < ranked.length; i += 4) {
    chunks.push(ranked.slice(i, i + 4));
  }

  return (
    <section style={{ padding: '16px 20px 24px' }}>
      <Paragraph typography="t7" style={{ marginBottom: 12 }}>
        <Paragraph.Text color={adaptive.grey800}>
          <strong>참여 중인 강아지들 🐾</strong>
        </Paragraph.Text>
      </Paragraph>

      {ranked.length === 0 ? (
        <EmptyState text="아직 출품작이 없어요." sub="첫 번째 댕댕이가 되어주세요!" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {chunks.map((chunk, idx) => {
            const positionAfter = (idx + 1) * 4;
            const isLastChunk = idx === chunks.length - 1;
            return (
              <div key={`chunk-${idx}`}>
                <Grid>
                  {chunk.map((entry) => (
                    <PhotoCard
                      key={entry.id}
                      entry={entry}
                      rank={rankMap.get(entry.id) ?? null}
                      onQuotaExhausted={onQuotaExhausted}
                      onPhotoClick={() => onPhotoClick(entry)}
                    />
                  ))}
                </Grid>
                {/* 마지막 청크 후엔 배너 노출 X (남은 카드가 4개 미만이면 자연스러움) */}
                {!isLastChunk && (
                  <BannerAd
                    slot={`home-cheer-after-${positionAfter}`}
                    type="feed"
                    inset={false}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function Grid({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: 12,
      }}
    >
      {children}
    </div>
  );
}

function RankTab({
  ranked,
  onPhotoClick,
}: {
  ranked: Array<EntryLite & { rank: number }>;
  onPhotoClick: (entry: EntryLite & { rank: number }) => void;
}) {
  if (ranked.length === 0) {
    return (
      <section style={{ padding: 20 }}>
        <EmptyState text="아직 순위가 없어요." />
      </section>
    );
  }

  // 1·5·10위 하단 배너 — 마지막 위가 그 자리이면 배너 생략
  const BANNER_AFTER = new Set([1, 5, 10]);
  const rows: React.ReactNode[] = [];
  ranked.forEach((entry, idx) => {
    const rank = idx + 1;
    rows.push(
      <RankRow
        key={entry.id}
        entry={entry}
        isLast={idx === ranked.length - 1}
        onClick={() => onPhotoClick(entry)}
      />
    );
    if (BANNER_AFTER.has(rank) && idx !== ranked.length - 1) {
      rows.push(
        <BannerAd
          key={`bn-after-${rank}`}
          slot={`home-rank-after-${rank}`}
          type="list"
          inset
        />
      );
    }
  });

  return <section style={{ padding: '12px 0' }}>{rows}</section>;
}

function RankRow({
  entry,
  isLast,
  onClick,
}: {
  entry: EntryLite & { rank: number };
  isLast: boolean;
  onClick: () => void;
}) {
  const meta =
    entry.rank <= 3
      ? ({ 1: { emoji: '🥇' }, 2: { emoji: '🥈' }, 3: { emoji: '🥉' } } as const)[
          entry.rank as 1 | 2 | 3
        ]
      : null;

  return (
    <>
      <div
        onClick={onClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onClick();
        }}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '12px 20px',
          cursor: 'pointer',
        }}
      >
        <div
          style={{
            width: 36,
            textAlign: 'center',
            fontSize: meta ? 22 : 16,
            fontWeight: 700,
            color: meta ? undefined : adaptive.grey600,
          }}
        >
          {meta ? meta.emoji : entry.rank}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={entry.photoUrl}
          alt={entry.caption ?? ''}
          style={{
            width: 56,
            height: 56,
            borderRadius: 12,
            objectFit: 'cover',
            backgroundColor: adaptive.grey100,
          }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            title={entry.caption ?? '(소개 없음)'}
            style={{
              marginBottom: 6,
              fontSize: 14,
              fontWeight: 700,
              color: adaptive.grey900,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              letterSpacing: '-0.01em',
            }}
          >
            {entry.caption ?? '(소개 없음)'}
          </div>
          <Badge size="xsmall" color="blue" variant="weakFill">
            🐾 {entry.voteCount}
          </Badge>
        </div>
      </div>
      {!isLast && <div style={{ height: 1, background: adaptive.grey100, margin: '0 20px' }} />}
    </>
  );
}

function EmptyState({ text, sub }: { text: string; sub?: string }) {
  return (
    <div
      style={{
        backgroundColor: adaptive.layeredBackground,
        borderRadius: 16,
        padding: 32,
        textAlign: 'center',
      }}
    >
      <Paragraph typography="t9">
        <Paragraph.Text color={adaptive.grey600}>{text}</Paragraph.Text>
      </Paragraph>
      {sub && (
        <Paragraph typography="t10" style={{ marginTop: 4 }}>
          <Paragraph.Text color={adaptive.grey500}>{sub}</Paragraph.Text>
        </Paragraph>
      )}
    </div>
  );
}
