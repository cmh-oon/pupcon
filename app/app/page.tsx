import { getActiveContest } from '@/lib/contest';
import HomeView from '@/components/HomeView';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const contest = await getActiveContest();

  return (
    <HomeView
      theme={contest?.theme ?? '오늘의 테마를 준비 중이에요'}
      emoji={contest?.themeEmoji ?? '🐶'}
      endAt={contest?.endAt ?? null}
      entries={contest?.entries ?? []}
    />
  );
}
