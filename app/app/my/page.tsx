import MyView from '@/components/MyView';
import PageTop from '@/components/PageTop';

export const dynamic = 'force-dynamic';

/**
 * Deep-link 진입용 standalone 페이지 (/my).
 * 홈 탭 안에서는 PageTop 없이 MyView만 사용됨.
 */
export default function MyPage() {
  return (
    <main style={{ minHeight: '100vh', background: 'transparent' }}>
      <PageTop title="📸 내 사진" />
      <MyView />
    </main>
  );
}
