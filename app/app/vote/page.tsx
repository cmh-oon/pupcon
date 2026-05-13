import { getActiveContest } from '@/lib/contest';
import VoteListView from '@/components/VoteListView';

export const dynamic = 'force-dynamic';

export default async function VotePage() {
  const contest = await getActiveContest();
  return (
    <VoteListView
      theme={contest?.theme ?? '진행 중인 콘테스트가 없어요'}
      entries={contest?.entries ?? []}
    />
  );
}
