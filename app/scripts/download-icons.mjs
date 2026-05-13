import { writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const BASE = process.env.ICON_BASE_URL ?? 'http://localhost:3000';
const OUT_DIR = resolve(process.cwd(), 'design');
const VARIANTS = ['light', 'dark', 'mono'];

if (!existsSync(OUT_DIR)) {
  await mkdir(OUT_DIR, { recursive: true });
}

console.log(`→ source: ${BASE}/api/app-icon`);
console.log(`→ output: ${OUT_DIR}\n`);

for (const v of VARIANTS) {
  const url = `${BASE}/api/app-icon?theme=${v}`;
  const res = await fetch(url);
  if (!res.ok) {
    console.error(`✗ ${v}: HTTP ${res.status}`);
    process.exit(1);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  const path = resolve(OUT_DIR, `pupcon-${v}-600.png`);
  await writeFile(path, buf);
  console.log(`✓ ${v} → ${path} (${buf.length.toLocaleString()} bytes)`);
}

console.log('\n완료. 콘솔에 업로드할 파일은 design/pupcon-{light|dark|mono}-600.png');
