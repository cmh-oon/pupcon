/**
 * 클라이언트 이미지 압축 wrapper.
 *
 * - 최대 변 1280px (모바일 미니앱 viewport 고려, 고화질이지만 4G에도 빠름)
 * - JPEG 품질 82% (시각 차이 미미, 사이즈 ~5분의 1)
 * - WebWorker 사용 → UI 블록 X
 * - 결과 파일은 원본 이름 유지 + 확장자 .jpg
 *
 * dynamic import로 SSR/build 안전.
 */

export interface CompressOptions {
  maxSizeMB?: number;
  maxWidthOrHeight?: number;
  initialQuality?: number;
}

export interface CompressResult {
  file: File;
  originalSize: number;
  compressedSize: number;
  ratio: number; // 0.0 ~ 1.0 (작을수록 잘 줄여짐)
}

const DEFAULT_OPTIONS: Required<CompressOptions> = {
  maxSizeMB: 4,
  maxWidthOrHeight: 1280,
  initialQuality: 0.82,
};

export async function compressImage(
  file: File,
  options?: CompressOptions
): Promise<CompressResult> {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  // 이미 충분히 작으면 그대로 반환
  if (file.size <= 300 * 1024) {
    return {
      file,
      originalSize: file.size,
      compressedSize: file.size,
      ratio: 1,
    };
  }

  const { default: imageCompression } = await import('browser-image-compression');
  const compressed = await imageCompression(file, {
    maxSizeMB: opts.maxSizeMB,
    maxWidthOrHeight: opts.maxWidthOrHeight,
    initialQuality: opts.initialQuality,
    useWebWorker: true,
    fileType: 'image/jpeg',
  });

  return {
    file: compressed,
    originalSize: file.size,
    compressedSize: compressed.size,
    ratio: compressed.size / file.size,
  };
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}
