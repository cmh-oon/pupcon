'use client';
import { Paragraph } from '@toss/tds-mobile';
import { adaptive } from '@toss/tds-colors';
import PhotoCard from './PhotoCard';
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

export default function VoteListView({ theme, entries }: Props) {
  return (
    <main style={{ minHeight: '100vh', backgroundColor: adaptive.background, paddingBottom: 32 }}>
      <PageTop title="🐾 응원하기" />

      <div style={{ padding: '4px 20px 12px' }}>
        <Paragraph typography="t10">
          <Paragraph.Text color={adaptive.grey600}>
            {theme} · 마음에 드는 강아지에게 응원을 보내주세요. 1인 1회만 가능해요.
          </Paragraph.Text>
        </Paragraph>
      </div>

      <section style={{ padding: '12px 20px 24px' }}>
        {entries.length === 0 ? (
          <div
            style={{
              backgroundColor: adaptive.layeredBackground,
              borderRadius: 16,
              padding: 32,
              textAlign: 'center',
            }}
          >
            <Paragraph typography="t9">
              <Paragraph.Text color={adaptive.grey600}>아직 출품작이 없어요.</Paragraph.Text>
            </Paragraph>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: 12,
            }}
          >
            {entries.map((entry) => (
              <PhotoCard key={entry.id} entry={entry} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
