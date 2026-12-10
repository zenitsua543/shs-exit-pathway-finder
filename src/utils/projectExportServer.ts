import fs from 'node:fs/promises';
import path from 'node:path';
import {
  EXPORT_PUBLIC_ASSET_FILES,
  EXPORT_ROOT_FILES,
  GENERATED_GITIGNORE,
  isExportableSrcFilename,
  toArchivePath,
} from './projectExportManifest';
import { buildZipArchive, type ZipFileEntry } from './zip';

export interface ExportedFilePayload {
  path: string;
  dataBase64: string;
}

export interface CollectedExportResult {
  files: ExportedFilePayload[];
  skippedPaths: string[];
}

export async function collectSrcRelativePaths(
  rootDir: string,
): Promise<string[]> {
  const srcDir = path.resolve(/*turbopackIgnore: true*/ rootDir, 'src');
  const out: string[] = [];

  async function walk(dir: string): Promise<void> {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath);
        continue;
      }
      if (!entry.isFile()) continue;
      if (!isExportableSrcFilename(entry.name)) continue;
      const rel = path.relative(rootDir, fullPath).replace(/\\/g, '/');
      out.push(rel);
    }
  }

  try {
    await walk(srcDir);
  } catch {
    // Ignore missing src directory
  }

  out.sort();
  return out;
}

export async function collectProjectExportRelativePaths(
  rootDir: string,
): Promise<string[]> {
  const srcFiles = await collectSrcRelativePaths(rootDir);
  const all = new Set<string>([
    ...srcFiles,
    ...EXPORT_ROOT_FILES,
    ...EXPORT_PUBLIC_ASSET_FILES,
  ]);
  return Array.from(all).sort();
}

export async function readProjectExportFiles(
  rootDir: string,
): Promise<CollectedExportResult> {
  const relPaths = await collectProjectExportRelativePaths(rootDir);
  const files: ExportedFilePayload[] = [];
  const skippedPaths: string[] = [];

  for (const rel of relPaths) {
    const resolved = path.resolve(/*turbopackIgnore: true*/ rootDir, rel);
    if (!resolved.startsWith(`${rootDir}${path.sep}`)) {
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

  return { files, skippedPaths };
}

export async function buildProjectZipBuffer(rootDir: string): Promise<{
  archive: Uint8Array;
  fileCount: number;
  skippedPaths: string[];
}> {
  const encoder = new TextEncoder();
  const { files, skippedPaths } = await readProjectExportFiles(rootDir);

  const entries: ZipFileEntry[] = files.map((file) => ({
    path: toArchivePath(file.path),
    data: new Uint8Array(Buffer.from(file.dataBase64, 'base64')),
  }));

  entries.push({
    path: toArchivePath('.gitignore'),
    data: encoder.encode(GENERATED_GITIGNORE),
  });

  entries.sort((a, b) => a.path.localeCompare(b.path));
  const archive = buildZipArchive(entries);

  return {
    archive,
    fileCount: entries.length,
    skippedPaths,
  };
}
