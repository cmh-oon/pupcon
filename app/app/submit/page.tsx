'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@toss/tds-mobile';
import { adaptive } from '@toss/tds-colors';
import AdGate from '@/components/AdGate';
import PageTop from '@/components/PageTop';
import { aitFetch } from '@/lib/api';
import { addTickets, consumeTicket, getTicketCount } from '@/lib/tickets';
import { compressImage, formatBytes } from '@/lib/imageCompression';

const MAX_INPUT_BYTES = 20 * 1024 * 1024; // 20MB — 사전 거부 한계 (말 안 되는 사이즈만 컷)

export default function SubmitPage() {
  const router = useRouter();
  const [adWatched, setAdWatched] = useState(false);

  // 이미 출품권이 있으면 광고 단계 스킵
  useEffect(() => {
    if (getTicketCount() > 0) setAdWatched(true);
  }, []);


  const [file, setFile] = useState<File | null>(null);
  const [originalSize, setOriginalSize] = useState<number | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [caption, setCaption] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.files?.[0];
    if (!raw) {
      setFile(null);
      setOriginalSize(null);
      return;
    }
    setError(null);

    if (!raw.type.startsWith('image/')) {
      setError('이미지 파일만 올릴 수 있어요.');
      e.target.value = '';
      return;
    }
    if (raw.size > MAX_INPUT_BYTES) {
      setError(`너무 큰 파일이에요 (${formatBytes(raw.size)}). 20MB 이하로 올려주세요.`);
      e.target.value = '';
      return;
    }

    setOriginalSize(raw.size);
    setCompressing(true);
    try {
      const result = await compressImage(raw);
      setFile(result.file);
    } catch (err) {
      // 압축 실패 시 원본 폴백 — 단, 서버 4MB 초과면 reject
      console.warn('[compress] failed, fallback to original', err);
      setFile(raw);
    } finally {
      setCompressing(false);
    }
  }

  async function handleSubmit() {
    console.log('[submit] click', { hasFile: !!file, fileName: file?.name, adWatched, submitting, compressing });
    if (!file) {
      setError('사진을 먼저 선택해주세요.');
      return;
    }
    if (!adWatched) {
      setError('광고 시청 후 출품 가능해요.');
      return;
    }
    if (submitting) return;

    setSubmitting(true);
    setError(null);

    const form = new FormData();
    form.append('photo', file);
    form.append('caption', caption);

    try {
      console.log('[submit] sending POST /api/submit');
      const res = await aitFetch('/api/submit', { method: 'POST', body: form });
      console.log('[submit] response', res.status, res.ok);
      if (res.ok) {
        consumeTicket();
        setDone(true);
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? `출품에 실패했어요 (HTTP ${res.status})`);
      }
    } catch (err) {
      console.error('[submit] network error', err);
      setError(`네트워크 오류: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <main
        style={{
          minHeight: '100vh',
          backgroundColor: adaptive.background,
        }}
      >
        <PageTop title="📸 출품 완료" />
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            padding: 32,
            textAlign: 'center',
            minHeight: 'calc(100vh - 80px)',
          }}
        >
        <span style={{ fontSize: 64 }}>🎉</span>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em' }}>
          출품 완료!
        </h2>
        <p style={{ margin: 0, marginBottom: 24, fontSize: 14, color: adaptive.grey600 }}>
          투표 결과는 내일 발표돼요
        </p>
        <div style={{ width: '100%', maxWidth: 320 }}>
          <Button
            display="block"
            size="xlarge"
            color="primary"
            variant="fill"
            onClick={() => router.push('/')}
          >
            홈으로 돌아가기
          </Button>
        </div>
        </div>
      </main>
    );
  }

  return (
    <main style={{ minHeight: '100vh', backgroundColor: adaptive.background, paddingBottom: 120 }}>
      <PageTop title="📸 사진 출품" />

      <div style={{ padding: '12px 20px 24px' }}>
        {!adWatched && (
          <AdGate
            onAdComplete={() => {
              addTickets(1);
              setAdWatched(true);
            }}
            description="광고를 1번 보면 출품권이 생겨요"
          />
        )}

        {adWatched && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div
              style={{
                backgroundColor: adaptive.layeredBackground,
                borderRadius: 16,
                padding: 16,
              }}
            >
              <div style={{ marginBottom: 4, fontSize: 14, fontWeight: 700, color: adaptive.grey700, letterSpacing: '-0.01em' }}>
                강아지 사진 선택
              </div>
              <div style={{ fontSize: 11, color: adaptive.grey500, marginBottom: 8 }}>
                자동 압축돼서 빠르게 업로드돼요 · 20MB 이하
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                disabled={compressing}
                style={{ width: '100%', fontSize: 14 }}
              />
              {compressing && (
                <div style={{ marginTop: 8, fontSize: 12, color: '#3182F6' }}>
                  ⏳ 사진 압축 중...
                </div>
              )}
              {file && !compressing && (
                <div style={{ marginTop: 8, fontSize: 12, color: adaptive.grey600 }}>
                  ✅ {file.name}
                  <br />
                  <span style={{ color: adaptive.grey500 }}>
                    {originalSize && originalSize !== file.size ? (
                      <>
                        {formatBytes(originalSize)} → <strong style={{ color: '#3182F6' }}>{formatBytes(file.size)}</strong>{' '}
                        ({Math.round((1 - file.size / originalSize) * 100)}% 압축)
                      </>
                    ) : (
                      formatBytes(file.size)
                    )}
                  </span>
                </div>
              )}
            </div>

            <div
              style={{
                backgroundColor: adaptive.layeredBackground,
                borderRadius: 16,
                padding: 16,
              }}
            >
              <div style={{ marginBottom: 8, fontSize: 14, color: adaptive.grey700, letterSpacing: '-0.01em' }}>
                <strong>한마디</strong> (선택, 30자 이내)
              </div>
              <input
                type="text"
                placeholder="우리 댕댕이 소개해줘요 🐾"
                value={caption}
                onChange={(e) => setCaption(e.target.value.slice(0, 30))}
                maxLength={30}
                style={{
                  width: '100%',
                  border: `1px solid ${adaptive.grey200}`,
                  borderRadius: 10,
                  padding: '10px 12px',
                  fontSize: 14,
                  background: '#FFFFFF',
                  outline: 'none',
                  color: adaptive.grey900,
                  letterSpacing: '-0.01em',
                }}
              />
              <div style={{ marginTop: 6, fontSize: 11, color: adaptive.grey500, textAlign: 'right' }}>
                {caption.length} / 30
              </div>
            </div>

            {error && (
              <div
                style={{
                  backgroundColor: '#FEE',
                  color: '#C00',
                  borderRadius: 12,
                  padding: 12,
                }}
              >
                <div style={{ fontSize: 13, color: '#C00', fontWeight: 600 }}>{error}</div>
              </div>
            )}
          </div>
        )}
      </div>

      {adWatched && (
        // BottomCTA.Single 우회 — onClick 캡처 이슈 회피
        <div
          style={{
            position: 'fixed',
            left: 0,
            right: 0,
            bottom: 0,
            padding: '12px 20px calc(12px + env(safe-area-inset-bottom, 0px))',
            background: '#FFFFFF',
            borderTop: '1px solid rgba(0,0,0,0.06)',
            zIndex: 50,
            maxWidth: 480,
            margin: '0 auto',
          }}
        >
          <Button
            display="block"
            size="xlarge"
            color="primary"
            variant="fill"
            loading={submitting}
            disabled={!file || submitting || compressing}
            onClick={handleSubmit}
          >
            {compressing ? '사진 처리 중...' : !file ? '사진을 선택해주세요' : '출품하기 🐶'}
          </Button>
        </div>
      )}
    </main>
  );
}
