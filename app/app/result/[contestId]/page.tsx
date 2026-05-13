import { getContestById } from '@/lib/contest';
import { isMockMode, getMockContest, getMockReward } from '@/lib/mock';
import { notFound } from 'next/navigation';
import ResultView from '@/components/ResultView';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ contestId: string }>;
}

export default async function ResultPage({ params }: Props) {
  const { contestId } = await params;

  if (isMockMode()) {
    const m = getMockContest();
    if (m.id !== contestId) notFound();
    const reward = getMockReward(contestId);
    return (
      <ResultView
        theme={m.theme}
        emoji={m.themeEmoji}
        entries={m.entries.map((e) => ({
          id: e.id,
          photoUrl: e.photoUrl,
          caption: e.caption,
          voteCount: e.voteCount,
          rank: e.rank,
          userId: e.userId,
        }))}
        reward={
          reward
            ? {
                prize: reward.prize,
                status: reward.status,
                winnerId: reward.winnerId,
                voteCount: reward.voteCount,
              }
            : null
        }
        isAnnouncementWindow={m.isAnnouncementWindow}
      />
    );
  }

  const contest = await getContestById(contestId);
  if (!contest) notFound();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const entries: any[] = 'entries' in contest && Array.isArray(contest.entries) ? contest.entries : [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const reward: any = 'reward' in contest ? contest.reward : null;

  return (
    <ResultView
      theme={contest.theme}
      emoji={contest.themeEmoji}
      entries={entries.map((e) => ({
        id: e.id,
        photoUrl: e.photoUrl,
        caption: e.caption,
        voteCount: e.voteCount,
        rank: e.rank,
        userId: e.userId,
      }))}
      reward={
        reward
          ? {
              prize: reward.prize,
              status: reward.status,
              winnerId: reward.winnerId,
              voteCount: reward.voteCount,
            }
          : null
      }
      isAnnouncementWindow={!contest.isActive}
    />
  );
}
