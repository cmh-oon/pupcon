/**
 * 01번 라이트 시안(흰 배경 + 토스블루 paw + 노란 왕관)에서
 * 흰 배경만 토스 다크모드 배경색으로 치환 → 짝이 되는 다크 버전 생성.
 *
 * paw / 왕관 / 그라디언트 가장자리는 그대로 보존해서
 * 라이트와 다크가 시각적으로 완전한 페어가 되도록.
 */
import sharp from 'sharp';
import { resolve } from 'node:path';

const ROOT = resolve(process.cwd(), '..');
const OUT = resolve(process.cwd(), 'design');

const SRC = resolve(ROOT, 'Light-app-logo.png');
const DST = resolve(OUT, 'pupcon-icon-crowned-dark-paired-600.png');

const DARK_BG = { r: 0x15, g: 0x17, b: 0x1c }; // 토스 다크모드 배경
const WHITE_THRESHOLD = 235;

const { data, info } = await sharp(SRC)
  .raw()
  .ensureAlpha()
  .toBuffer({ resolveWithObject: true });

let swapped = 0;
for (let i = 0; i < data.length; i += 4) {
  const r = data[i];
  const g = data[i + 1];
  const b = data[i + 2];
  const a = data[i + 3];

  // 흰 배경 + 알파 투명 영역 모두 다크 배경으로
  const isWhite = r >= WHITE_THRESHOLD && g >= WHITE_THRESHOLD && b >= WHITE_THRESHOLD;
  const isTransparent = a < 16;

  if (isWhite || isTransparent) {
    data[i] = DARK_BG.r;
    data[i + 1] = DARK_BG.g;
    data[i + 2] = DARK_BG.b;
    data[i + 3] = 255;
    swapped++;
  }
}

await sharp(data, { raw: info })
  .resize(600, 600, { fit: 'cover' })
  .flatten({ background: '#15171C' })
  .png({ compressionLevel: 9, quality: 95 })
  .toFile(DST);

const meta = await sharp(DST).metadata();
console.log(`✓ ${DST}`);
console.log(`  ${meta.width}x${meta.height}, channels=${meta.channels}, hasAlpha=${meta.hasAlpha}`);
console.log(`  배경 치환 픽셀: ${swapped.toLocaleString()} / ${(data.length / 4).toLocaleString()}`);
