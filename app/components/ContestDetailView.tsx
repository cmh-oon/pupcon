'use client';
import { Paragraph, Border } from '@toss/tds-mobile';
import { adaptive } from '@toss/tds-colors';
import VoteButton from './VoteButton';
import PageTop from './PageTop';

interface EntryLite {
  id: string;
  photoUrl: string;
  caption: string | null;
  voteCount: number;
}

interface Props {
  theme: string;
  emoji: string;
  entries: EntryLite[];
}

export default function ContestDetailView({ theme, emoji, entries }: Props) {
  const top = entries[0];

  return (
    <main style={{ minHeight: '100vh', backgroundColor: adaptive.background, paddingBottom: 120 }}>
      <PageTop title={`${emoji} ${theme}`} />

      <section style={{ padding: '12px 20px' }}>
        {entries.map((entry, idx) => (
          <div key={entry.id}>
            <article
              style={{
                backgroundColor: adaptive.layeredBackground,
                borderRadius: 16,
                overflow: 'hidden',
                marginBottom: 16,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={entry.photoUrl}
                alt={entry.caption ?? ''}
                style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', display: 'block' }}
              />
              <div style={{ padding: 16 }}>
                {entry.caption && (
                  <Paragraph typography="t7" style={{ marginBottom: 8 }}>
                    <Paragraph.Text color={adaptive.grey900}>{entry.caption}</Paragraph.Text>
                  </Paragraph>
                )}
                <Paragraph typography="t10">
                  <Paragraph.Text color={adaptive.grey600}>
                    🐾 응원 {entry.voteCount}
                  </Paragraph.Text>
                </Paragraph>
              </div>
            </article>
            {idx !== entries.length - 1 && <Border variant="full" />}
          </div>
        ))}
      </section>

      {top && <VoteButton entryId={top.id} />}
    </main>
  );
}
