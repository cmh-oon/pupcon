import { prisma } from '@/lib/db';
import { isMockMode, getMockContest } from '@/lib/mock';
import ContestDetailView from '@/components/ContestDetailView';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ContestDetailPage({ params }: Props) {
  const { id } = await params;

  let contest:
    | Awaited<ReturnType<typeof getMockContest>>
    | Awaited<ReturnType<typeof prisma.contest.findUnique>>
    | null = null;

  if (isMockMode()) {
    const mock = getMockContest();
    if (mock.id === id) contest = mock;
  } else {
    contest = await prisma.contest.findUnique({
      where: { id },
      include: { entries: { orderBy: { voteCount: 'desc' } } },
    });
  }

  if (!contest) notFound();

  const entries =
    'entries' in contest && Array.isArray(contest.entries) ? contest.entries : [];

  return (
    <ContestDetailView
      theme={contest.theme}
      emoji={contest.themeEmoji}
      entries={entries}
    />
  );
}
