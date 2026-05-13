'use client';
import { useEffect, useState } from 'react';
import { Top, Paragraph, Badge } from '@toss/tds-mobile';
import { adaptive } from '@toss/tds-colors';

interface Props {
  theme: string;
  emoji: string;
  endAt?: Date | string | null;
}

function formatRemaining(endAt: Date) {
  const diff = endAt.getTime() - Date.now();
  if (diff <= 0) return '곧 마감';
  const h = Math.floor(diff / (1000 * 60 * 60));
  const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (h > 0) return `${h}시간 ${m}분 남음`;
  return `${m}분 남음`;
}

export default function ThemeBanner({ theme, emoji, endAt }: Props) {
  const endDate = endAt ? new Date(endAt) : null;
  const [remaining, setRemaining] = useState<string>('');

  useEffect(() => {
    if (!endDate) return;
    setRemaining(formatRemaining(endDate));
    const id = setInterval(() => setRemaining(formatRemaining(endDate)), 60_000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endAt]);

  return (
    <Top
      upperGap={16}
      lowerGap={20}
      upper={
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 8,
          }}
        >
          <Badge size="small" color="blue" variant="fill">
            오늘의 콘테스트
          </Badge>
          {remaining && (
            <Paragraph typography="t10">
              <Paragraph.Text color={adaptive.grey600}>⏰ {remaining}</Paragraph.Text>
            </Paragraph>
          )}
        </div>
      }
      title={
        <Top.TitleParagraph size={28}>
          <span style={{ marginRight: 6 }}>{emoji}</span>
          {theme}
        </Top.TitleParagraph>
      }
    />
  );
}
