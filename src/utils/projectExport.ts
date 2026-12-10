import exportManifest from '../data/exportManifest.json';
import {
  EXPORT_PUBLIC_ASSET_FILES,
  EXPORT_ROOT_FILES,
  GENERATED_GITIGNORE,
  STATIC_ZIP_FILENAME,
  toArchivePath,
} from './projectExportManifest';
import { buildZipArchive, type ZipFileEntry } from './zip';

export interface ProjectZipResult {
  fileCount: number;
  totalBytes: number;
  filename: string;
  downloadUrl: string;
  skippedPaths: string[];
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function getExportableTextFilePaths(): string[] {
  return [...exportManifest.srcFiles, ...EXPORT_ROOT_FILES]
    .map((p) => `/${p.replace(/^\/+/, '')}`)
    .sort();
}

export function getExportableFilePaths(): string[] {
  return [
    ...exportManifest.srcFiles,
    ...EXPORT_ROOT_FILES,
    ...EXPORT_PUBLIC_ASSET_FILES,
  ]
    .map((p) => `/${p.replace(/^\/+/, '')}`)
    .sort();
}

async function collectEntries(): Promise<{
  entries: ZipFileEntry[];
  skippedPaths: string[];
}> {
  const encoder = new TextEncoder();
  const entries: ZipFileEntry[] = [];
  const skippedPaths: string[] = [];

  const res = await fetch('/api/project-export');
  if (!res.ok) {
    throw new Error(`Project export endpoint returned HTTP ${res.status}`);
  }

  const payload = (await res.json()) as {
    files?: Array<{ path: string; dataBase64: string }>;
    skippedPaths?: string[];
  };

  for (const file of payload.files ?? []) {
    entries.push({
      path: toArchivePath(file.path),
      data: base64ToUint8Array(file.dataBase64),
    });
  }

  for (const skipped of payload.skippedPaths ?? []) {
    skippedPaths.push(skipped);
  }

  entries.push({
    path: toArchivePath('.gitignore'),
    data: encoder.encode(GENERATED_GITIGNORE),
  });

  entries.sort((a, b) => a.path.localeCompare(b.path));
  return { entries, skippedPaths };
}

let activeDownloadObjectUrl: string | null = null;

export async function downloadProjectSourceZip(): Promise<ProjectZipResult> {
  const { entries, skippedPaths } = await collectEntries();
  if (entries.length === 0) {
    throw new Error('Could not collect any project source files.');
  }

  const archive = buildZipArchive(entries);
  const blob = new Blob([archive as Uint8Array<ArrayBuffer>], {
    type: 'application/zip',
  });

  if (activeDownloadObjectUrl) {
    URL.revokeObjectURL(activeDownloadObjectUrl);
  }
  const url = URL.createObjectURL(blob);
  activeDownloadObjectUrl = url;

  const filename = STATIC_ZIP_FILENAME;
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  window.setTimeout(() => {
    link.remove();
  }, 500);

  return {
    fileCount: entries.length,
    totalBytes: archive.byteLength,
    filename,
    downloadUrl: url,
    skippedPaths,
  };
}
