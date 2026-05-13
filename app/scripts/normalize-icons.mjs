import sharp from 'sharp';
import { mkdir, copyFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(process.cwd(), '..');
const OUT = resolve(process.cwd(), 'design');
if (!existsSync(OUT)) await mkdir(OUT, { recursive: true });

const TASKS = [
  {
    name: 'icon-crowned-light-600 (사용자 시안 정규화)',
    src: resolve(ROOT, 'Light-app-logo.png'),
    dst: resolve(OUT, 'pupcon-icon-crowned-light-600.png'),
    bg: '#FFFFFF',
  },
  {
    name: 'icon-crowned-dark-600 (사용자 시안 정규화)',
    src: resolve(ROOT, 'Dark-app-logo.png'),
    dst: resolve(OUT, 'pupcon-icon-crowned-dark-600.png'),
    bg: '#000000',
  },
  {
    name: 'icon-paw-light-600 (alpha strip)',
    src: resolve(OUT, 'pupcon-light-600.png'),
    dst: resolve(OUT, 'pupcon-icon-paw-light-600.png'),
    bg: '#3182F6',
  },
  {
    name: 'icon-paw-dark-600 (alpha strip)',
    src: resolve(OUT, 'pupcon-dark-600.png'),
    dst: resolve(OUT, 'pupcon-icon-paw-dark-600.png'),
    bg: '#15171C',
  },
  {
    name: 'icon-paw-mono-600 (alpha strip)',
    src: resolve(OUT, 'pupcon-mono-600.png'),
    dst: resolve(OUT, 'pupcon-icon-paw-mono-600.png'),
    bg: '#FFFFFF',
  },
];

console.log(`→ source root: ${ROOT}`);
console.log(`→ output: ${OUT}\n`);

for (const t of TASKS) {
  if (!existsSync(t.src)) {
    console.log(`  skip ${t.name} (no source: ${t.src})`);
    continue;
  }
  await sharp(t.src)
    .resize(600, 600, { fit: 'cover' })
    .flatten({ background: t.bg })
    .png({ compressionLevel: 9, quality: 95 })
    .toFile(t.dst);

  const meta = await sharp(t.dst).metadata();
  console.log(`  ✓ ${t.name}`);
  console.log(`      ${t.dst}`);
  console.log(`      ${meta.width}x${meta.height}, channels=${meta.channels}, hasAlpha=${meta.hasAlpha}`);
}

console.log('\n완료. 콘솔 등록은 알파 없는 (channels=3, hasAlpha=false) PNG 사용.');
