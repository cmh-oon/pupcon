'use client';
import { useRouter } from 'next/navigation';

interface Props {
  title: string;
  showBack?: boolean;
}

/**
 * 내부 페이지 상단 — 뒤로가기 화살표 + 타이틀.
 * 뒤로가기 시 sessionStorage 'pupcon-from-internal'='1' 저장 후 / 로 이동.
 * HomeView가 이 flag를 보고 title 스킵 → 응원 탭 즉시 노출.
 */
export default function PageTop({ title, showBack = true }: Props) {
  const router = useRouter();

  function handleBack() {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('pupcon-from-internal', '1');
    }
    // history가 있으면 back(), 없으면 / 로 fallback
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  }

  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '4px 12px 4px 8px',
        minHeight: 56,
        gap: 4,
        background: '#FFFFFF',
        position: 'relative',
        zIndex: 5,
      }}
    >
      {showBack ? (
        <button
          type="button"
          onClick={handleBack}
          aria-label="뒤로가기"
          style={{
            width: 44,
            height: 44,
            padding: 0,
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#191F28',
            flexShrink: 0,
            borderRadius: 22,
          }}
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
      ) : (
        <div style={{ width: 44, flexShrink: 0 }} />
      )}
      <h1
        style={{
          margin: 0,
          fontSize: 18,
          fontWeight: 700,
          color: '#191F28',
          letterSpacing: '-0.02em',
          flex: 1,
          minWidth: 0,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {title}
      </h1>
    </header>
  );
}
