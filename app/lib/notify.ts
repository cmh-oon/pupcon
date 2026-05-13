/**
 * 운영자 알림 — Resend(이메일) 기반.
 *
 * - RESEND_API_KEY + NOTIFY_TO_EMAIL 둘 다 있으면 실제 발송
 * - 없으면 dry-run (console.log만)
 *
 * cron/close-contest에서 1등 결정 직후 호출.
 */

interface WinnerNoticeArgs {
  contestId: string;
  contestTheme: string;
  winnerId: string;
  voteCount: number;
  prize: string;
}

export async function notifyWinner(args: WinnerNoticeArgs): Promise<{
  sent: boolean;
  dryRun: boolean;
  error?: string;
  id?: string;
}> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_TO_EMAIL;
  const from = process.env.NOTIFY_FROM_EMAIL || 'Pupcon <noreply@pupcon.app>';
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  const subject = `🏆 [댕콘] 1등 결정 — ${args.contestTheme}`;
  const text = `
오늘의 1등이 결정됐어요. 기프티콘 발송 부탁드려요.

콘테스트: ${args.contestTheme}  (id: ${args.contestId})
1등 유저: ${args.winnerId}
응원 수: ${args.voteCount}
상품: ${args.prize}

발송 처리:
${baseUrl}/admin/rewards
  `.trim();

  if (!apiKey || !to) {
    console.log('[notify:dry-run]', subject);
    console.log(text);
    return { sent: false, dryRun: true };
  }

  try {
    // dynamic import — Resend 미설치/빌드 환경 안전
    const { Resend } = await import('resend');
    const resend = new Resend(apiKey);
    const result = await resend.emails.send({ from, to, subject, text });
    return { sent: true, dryRun: false, id: result.data?.id };
  } catch (e) {
    return { sent: false, dryRun: false, error: String(e) };
  }
}
