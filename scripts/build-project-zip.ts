import fs from 'node:fs/promises';
import path from 'node:path';
import { STATIC_ZIP_FILENAME } from '../src/utils/projectExportManifest';
import {
  buildProjectZipBuffer,
  collectSrcRelativePaths,
} from '../src/utils/projectExportServer';

const ROOT_DIR = process.cwd();
const MANIFEST_PATH = path.join(ROOT_DIR, 'src', 'data', 'exportManifest.json');
const OUTPUT_ZIP_PATH = path.join(
  ROOT_DIR,
  'public',
  'downloads',
  STATIC_ZIP_FILENAME,
);

async function main() {
  const srcFiles = await collectSrcRelativePaths(ROOT_DIR);
  const manifestPayload = `${JSON.stringify({ srcFiles }, null, 2)}\n`;
  await fs.writeFile(MANIFEST_PATH, manifestPayload, 'utf8');

  const { archive, fileCount, skippedPaths } =
    await buildProjectZipBuffer(ROOT_DIR);

  await fs.mkdir(path.dirname(OUTPUT_ZIP_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_ZIP_PATH, archive);

  console.log(
    `Generated ${path.relative(ROOT_DIR, OUTPUT_ZIP_PATH)} (${fileCount} files, ${(
      archive.byteLength / 1024
    ).toFixed(1)} KB)`,
  );
  if (skippedPaths.length > 0) {
    console.warn('Skipped optional paths:', skippedPaths);
  }
}

main().catch((error) => {
  console.error('Failed to build project ZIP:', error);
  process.exit(1);
});
