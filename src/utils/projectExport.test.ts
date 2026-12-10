import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import exportManifest from '../data/exportManifest.json';
import { getExportableFilePaths } from './projectExport';
import {
  ARCHIVE_ROOT,
  STATIC_ZIP_FILENAME,
} from './projectExportManifest';
import {
  collectProjectExportRelativePaths,
  collectSrcRelativePaths,
  readProjectExportFiles,
} from './projectExportServer';

const ROOT_DIR = process.cwd();

test('exportManifest.json stays synced with current src/ files', async () => {
  const liveSrcFiles = await collectSrcRelativePaths(ROOT_DIR);
  assert.deepEqual(exportManifest.srcFiles, liveSrcFiles);
});

test('getExportableFilePaths matches server-side collector paths', async () => {
  const serverPaths = await collectProjectExportRelativePaths(ROOT_DIR);
  const clientPaths = getExportableFilePaths().map((p) =>
    p.replace(/^\/+/, ''),
  );
  assert.deepEqual(clientPaths, serverPaths);
});

test('readProjectExportFiles reads every expected file with zero skipped paths', async () => {
  const { files, skippedPaths } = await readProjectExportFiles(ROOT_DIR);
  assert.deepEqual(skippedPaths, []);
  const paths = new Set(files.map((f) => f.path));

  for (const required of [
    'package.json',
    'index.html',
    'vite.config.ts',
    'server.ts',
    'firebase-applet-config.json',
    'src/index.css',
    'src/main.tsx',
    'src/App.tsx',
    'src/components/HomePage.tsx',
    'scripts/build-project-zip.ts',
  ]) {
    assert.ok(paths.has(required), `Missing required export file: ${required}`);
  }

  for (const forbidden of [
    'next.config.ts',
    'next-env.d.ts',
    'postcss.config.mjs',
    'scripts/dev.mjs',
    'src/app/layout.tsx',
    'src/app/page.tsx',
    'src/components/SiteShell.tsx',
    '.env',
    '.env.local',
  ]) {
    assert.ok(!paths.has(forbidden), `Stale or secret file present: ${forbidden}`);
  }
});

test('static downloadable ZIP exists, is valid, and contains latest Vite CSR files', async () => {
  const zipPath = path.join(ROOT_DIR, 'public', 'downloads', STATIC_ZIP_FILENAME);
  const buf = await fs.readFile(zipPath);
  assert.ok(buf.byteLength > 100_000, 'ZIP should be non-trivial size');
  // Local file header signature PK\x03\x04
  assert.equal(buf[0], 0x50);
  assert.equal(buf[1], 0x4b);
  assert.equal(buf[2], 0x03);
  assert.equal(buf[3], 0x04);

  const utf8View = buf.toString('latin1');
  assert.ok(utf8View.includes(`${ARCHIVE_ROOT}/src/index.css`));
  assert.ok(utf8View.includes(`${ARCHIVE_ROOT}/src/App.tsx`));
  assert.ok(utf8View.includes(`${ARCHIVE_ROOT}/vite.config.ts`));
  assert.ok(utf8View.includes(`${ARCHIVE_ROOT}/index.html`));
  assert.ok(utf8View.includes(`${ARCHIVE_ROOT}/.gitignore`));
  assert.ok(!utf8View.includes(`${ARCHIVE_ROOT}/next.config.ts`));
  assert.ok(!utf8View.includes(`${ARCHIVE_ROOT}/src/components/SiteShell.tsx`));
  assert.ok(!utf8View.includes(`${ARCHIVE_ROOT}/public/downloads/`));
});
