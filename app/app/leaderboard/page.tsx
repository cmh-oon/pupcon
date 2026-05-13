import { getActiveContest } from '@/lib/contest';
import LeaderboardView from '@/components/LeaderboardView';

export const dynamic = 'force-dynamic';

export default async function LeaderboardPage() {
  const contest = await getActiveContest();
  return (
    <LeaderboardView
      theme={contest?.theme ?? '진행 중인 콘테스트가 없어요'}
      entries={contest?.entries ?? []}
    />
  );
}
