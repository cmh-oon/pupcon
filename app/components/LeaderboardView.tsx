'use client';
import { Paragraph, Badge, Border } from '@toss/tds-mobile';
import { adaptive } from '@toss/tds-colors';
import PageTop from './PageTop';

interface EntryLite {
  id: string;
  photoUrl: string;
  caption: string | null;
  voteCount: number;
}

interface Props {
  theme: string;
  entries: EntryLite[];
}

const RANK_LABEL: Record<number, { emoji: string; color: 'yellow' | 'orange' | 'grey' }> = {
  1: { emoji: '🥇', color: 'yellow' },
  2: { emoji: '🥈', color: 'grey' },
  3: { emoji: '🥉', color: 'orange' },
};

export default function LeaderboardView({ theme, entries }: Props) {
  return (
    <main style={{ minHeight: '100vh', backgroundColor: adaptive.background, paddingBottom: 32 }}>
      <PageTop title="🏆 순위" />

      <div style={{ padding: '4px 20px 12px' }}>
        <Paragraph typography="t10">
          <Paragraph.Text color={adaptive.grey600}>{theme}</Paragraph.Text>
        </Paragraph>
      </div>

      <section>
        {entries.length === 0 ? (
          <div style={{ padding: 20 }}>
            <div
              style={{
                backgroundColor: adaptive.layeredBackground,
                borderRadius: 16,
                padding: 32,
                textAlign: 'center',
              }}
            >
              <Paragraph typography="t9">
                <Paragraph.Text color={adaptive.grey600}>아직 순위가 없어요.</Paragraph.Text>
              </Paragraph>
            </div>
          </div>
        ) : (
          <div style={{ backgroundColor: adaptive.layeredBackground }}>
            {entries.map((entry, idx) => {
              const rank = idx + 1;
              const meta = RANK_LABEL[rank];
              return (
                <div key={entry.id}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '14px 20px',
                    }}
                  >
                    <div style={{ width: 40, textAlign: 'center', fontSize: 22 }}>
                      {meta?.emoji ?? <strong style={{ color: adaptive.grey700 }}>{rank}</strong>}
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
                      <Paragraph typography="t8">
                        <Paragraph.Text color={adaptive.grey900}>
                          <strong>{entry.caption ?? '(소개 없음)'}</strong>
                        </Paragraph.Text>
                      </Paragraph>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                        <Badge size="xsmall" color="blue" variant="weakFill">
                          🐾 {entry.voteCount}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  {idx !== entries.length - 1 && <Border variant="padding24" />}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
