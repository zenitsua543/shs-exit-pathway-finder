import { buildZipArchive, type ZipFileEntry } from './zip';

const ARCHIVE_ROOT = 'shs-exit-project-source';

const textFiles = import.meta.glob(
  [
    '/src/**/*.{ts,tsx,css,json,md}',
    '/index.html',
    '/package.json',
    '/tsconfig.json',
    '/vite.config.ts',
    '/netlify.toml',
    '/metadata.json',
    '/README.md',
    '/.gitignore',
  ],
  { query: '?raw', import: 'default' },
) as Record<string, () => Promise<string>>;

const binaryFileUrls = import.meta.glob(
  '/src/assets/**/*.{png,jpg,jpeg,gif,webp,svg,ico}',
  { query: '?url', import: 'default' },
) as Record<string, () => Promise<string>>;

function toArchivePath(sourcePath: string): string {
  return `${ARCHIVE_ROOT}/${sourcePath.replace(/^\/+/, '')}`;
}

export function getExportableTextFilePaths(): string[] {
  return Object.keys(textFiles).sort();
}

export function getExportableFilePaths(): string[] {
  return [...Object.keys(textFiles), ...Object.keys(binaryFileUrls)].sort();
}

async function collectEntries(): Promise<ZipFileEntry[]> {
  const encoder = new TextEncoder();
  const entries: ZipFileEntry[] = await Promise.all(
    Object.entries(textFiles).map(async ([path, load]) => ({
      path: toArchivePath(path),
      data: encoder.encode(await load()),
    })),
  );

  const binaryEntries = await Promise.all(
    Object.entries(binaryFileUrls).map(async ([path, loadUrl]) => {
      try {
        const response = await fetch(await loadUrl());
        if (!response.ok) return null;
        const buffer = await response.arrayBuffer();
        return { path: toArchivePath(path), data: new Uint8Array(buffer) };
      } catch {
        return null;
      }
    }),
  );

  for (const entry of binaryEntries) {
    if (entry) entries.push(entry);
  }

  return entries.sort((a, b) => a.path.localeCompare(b.path));
}

export async function downloadProjectSourceZip(): Promise<number> {
  const entries = await collectEntries();
  const archive = buildZipArchive(entries);
  const blob = new Blob([archive as Uint8Array<ArrayBuffer>], {
    type: 'application/zip',
  });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `${ARCHIVE_ROOT}.zip`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return entries.length;
}
