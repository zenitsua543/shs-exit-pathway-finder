import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';

const ROOT_DIR = process.cwd();

const ROOT_FILES = [
  'package.json',
  'next.config.ts',
  'postcss.config.mjs',
  'tsconfig.json',
  'metadata.json',
  'README.md',
  'vercel.json',
  'netlify.toml',
];

const PUBLIC_ASSET_FILES = [
  'public/assets/aistudio/Messenger_creation_8DDFCFCF-FE29-47BC-B3B7-0F899D8E2E2E_647714ad.jpeg',
  'public/assets/aistudio/received_4648486112095613_047fcebd.webp',
  'public/assets/aistudio/2yv5x9hto5f61_e489effe.png',
  'public/assets/aistudio/print-poster-qr_11ac49b3.png',
  'public/assets/fandom/element-pyro.png',
  'public/assets/fandom/element-hydro.png',
  'public/assets/fandom/element-anemo.png',
  'public/assets/fandom/element-electro.png',
  'public/assets/fandom/element-dendro.png',
  'public/assets/fandom/element-cryo.png',
  'public/assets/fandom/element-geo.png',
  'public/assets/fandom/zoltraak-outer.png',
];

const ALLOWED_SRC_EXTS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.css',
  '.json',
  '.md',
  '.svg',
]);

async function collectSrcFiles(dir: string, out: string[]): Promise<void> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await collectSrcFiles(fullPath, out);
      continue;
    }
    if (!entry.isFile()) continue;
    if (entry.name.endsWith('.test.ts') || entry.name.endsWith('.test.tsx')) {
      continue;
    }
    const ext = path.extname(entry.name).toLowerCase();
    if (!ALLOWED_SRC_EXTS.has(ext)) continue;
    const rel = path.relative(ROOT_DIR, fullPath).replace(/\\/g, '/');
    out.push(rel);
  }
}

export async function GET() {
  const relPaths: string[] = [];
  const srcDir = path.join(ROOT_DIR, 'src');

  try {
    await collectSrcFiles(srcDir, relPaths);
  } catch {
    // Ignore missing src directory
  }

  for (const rel of ROOT_FILES) {
    relPaths.push(rel);
  }
  for (const rel of PUBLIC_ASSET_FILES) {
    relPaths.push(rel);
  }

  const files: Array<{ path: string; dataBase64: string }> = [];
  const skippedPaths: string[] = [];

  for (const rel of relPaths) {
    const resolved = path.resolve(/*turbopackIgnore: true*/ ROOT_DIR, rel);
    if (!resolved.startsWith(`${ROOT_DIR}${path.sep}`)) {
      skippedPaths.push(rel);
      continue;
    }
    try {
      const buf = await fs.readFile(resolved);
      files.push({
        path: rel,
        dataBase64: buf.toString('base64'),
      });
    } catch {
      skippedPaths.push(rel);
    }
  }

  return NextResponse.json({ files, skippedPaths });
}
