'use client';

import { useRouter } from 'next/navigation';
import { Button, Border, Badge } from '@toss/tds-mobile';
import { adaptive } from '@toss/tds-colors';
import PageTop from './PageTop';
import BannerAd from './BannerAd';

interface EntryLite {
  id: string;
  photoUrl: string;
  caption: string | null;
  voteCount: number;
  rank: number | null;
  userId: string;
}

interface RewardLite {
  prize: string;
  status: 'PENDING' | 'SENT' | 'CLAIMED';
  winnerId: string;
  voteCount: number;
}

interface Props {
  theme: string;
  emoji: string;
  entries: EntryLite[];
  reward: RewardLite | null;
  isAnnouncementWindow: boolean;
  myUserId?: string | null;
}

export default function ResultView({
  theme,
  emoji,
  entries,
  reward,
  isAnnouncementWindow,
  myUserId,
}: Props) {
  const router = useRouter();
  const winner = entries[0];
  const iAmWinner = !!winner && myUserId === winner.userId;

  return (
    <main
      style={{
        minHeight: '100vh',
        background: adaptive.background,
        paddingBottom: 32,
      }}
    >
      <PageTop title="🏆 결과 발표" />
      <header style={{ padding: '20px 20px 16px' }}>
        <Badge size="small" color="blue" variant="fill">
          {isAnnouncementWindow ? '🏆 오늘의 결과' : '🏁 마감된 콘테스트'}
        </Badge>
        <h1
          style={{
            margin: '14px 0 0',
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: '-0.02em',
            color: adaptive.grey900,
          }}
        >
          <span style={{ marginRight: 6 }}>{emoji}</span>
          {theme}
        </h1>
      </header>

      <Border variant="full" />

      {!winner ? (
        <div style={{ padding: 32, textAlign: 'center' }}>
          <p style={{ margin: 0, fontSize: 14, color: adaptive.grey600 }}>
            참가자가 없어 1등을 뽑지 못했어요.
          </p>
        </div>
      ) : (
        <>
          {/* 1등 카드 */}
          <section style={{ padding: '20px' }}>
            <div
              style={{
                borderRadius: 20,
                overflow: 'hidden',
                background: '#FFFCEB',
                border: '2px solid #FFD43B',
              }}
            >
              <div
                style={{
                  padding: '12px 16px',
                  background: '#FFE066',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span style={{ fontSize: 22 }}>🏆</span>
                <span
                  style={{
                    fontSize: 14,
                    fontWeight: 800,
                    color: '#5C3E00',
                    letterSpacing: '-0.01em',
                  }}
                >
                  1등 · {winner.voteCount} 응원
                </span>
              </div>
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: '1 / 1',
                  background: adaptive.grey100,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={winner.photoUrl}
                  alt={winner.caption ?? '1등 강아지'}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />
              </div>
              <div style={{ padding: 16 }}>
                {winner.caption && (
                  <div
                    style={{
                      marginBottom: 8,
                      fontSize: 16,
                      fontWeight: 800,
                      color: adaptive.grey900,
                      letterSpacing: '-0.02em',
                      lineHeight: 1.35,
                    }}
                  >
                    {winner.caption}
                  </div>
                )}
                {reward && (
                  <div style={{ fontSize: 13, color: adaptive.grey700, letterSpacing: '-0.01em' }}>
                    🎁 상품: <strong>{reward.prize}</strong>
                  </div>
                )}
                {iAmWinner && (
                  <div
                    style={{
                      marginTop: 12,
                      padding: 12,
                      background: '#3182F6',
                      borderRadius: 12,
                      fontSize: 13,
                      fontWeight: 700,
                      color: '#FFFFFF',
                      letterSpacing: '-0.01em',
                    }}
                  >
                    축하해요! 24시간 안에 기프티콘이 발송돼요 🎉
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 1등 카드 아래 배너 */}
          <BannerAd slot="result-after-winner" type="feed" inset />

          {/* 나머지 순위 — 헤더 라벨 없이 카드 리스트만 */}
          {entries.length > 1 && (
            <section style={{ padding: '0 20px 20px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {entries.slice(1).map((e, idx) => (
                  <article
                    key={e.id}
                    style={{
                      display: 'flex',
                      gap: 12,
                      alignItems: 'center',
                      padding: 10,
                      borderRadius: 12,
                      background: adaptive.layeredBackground,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 22,
                        width: 30,
                        textAlign: 'center',
                        color: adaptive.grey700,
                      }}
                    >
                      {idx === 0 ? '🥈' : idx === 1 ? '🥉' : idx + 2}
                    </div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={e.photoUrl}
                      alt={e.caption ?? ''}
                      style={{
                        width: 56,
                        height: 56,
                        objectFit: 'cover',
                        borderRadius: 12,
                        flexShrink: 0,
                      }}
                    />
                    <div
                      style={{
                        flex: 1,
                        minWidth: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                      }}
                    >
                      <div
                        title={e.caption ?? '강아지 사진'}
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
                        {e.caption ?? '강아지 사진'}
                      </div>
                      <div style={{ fontSize: 12, color: adaptive.grey600 }}>
                        🐾 {e.voteCount}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <div style={{ padding: '8px 20px 0' }}>
        <Button
          display="block"
          size="large"
          color="dark"
          variant="weak"
          onClick={() => router.push('/')}
        >
          홈으로
        </Button>
      </div>
    </main>
  );
}
