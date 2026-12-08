import { buildZipArchive, type ZipFileEntry } from './zip';

const ARCHIVE_ROOT = 'shs-exit-project-source';

const EXPORTABLE_CORE_PATHS: ReadonlyArray<string> = [
  '/src/app/layout.tsx',
  '/src/app/loading.tsx',
  '/src/app/page.tsx',
  '/src/app/globals.css',
  '/src/app/api/project-export/route.ts',
  '/src/components/SiteShell.tsx',
  '/src/components/RouteViews.tsx',
  '/src/firebase.ts',
  '/src/i18n/LanguageContext.tsx',
  '/src/i18n/translations.ts',
  '/src/types/directory.ts',
  '/src/data/curriculum.ts',
  '/src/data/directory.ts',
  '/src/data/institutions.ts',
  '/src/data/peac.ts',
  '/src/data/tesda.ts',
  '/src/data/workAndBusiness.ts',
  '/package.json',
  '/next.config.ts',
  '/postcss.config.mjs',
  '/tsconfig.json',
  '/metadata.json',
  '/README.md',
];

const PUBLIC_STATIC_FILES: ReadonlyArray<{
  zipPath: string;
  fetchUrl: string;
}> = [
  {
    zipPath: 'public/assets/aistudio/Messenger_creation_8DDFCFCF-FE29-47BC-B3B7-0F899D8E2E2E_647714ad.jpeg',
    fetchUrl: '/assets/aistudio/Messenger_creation_8DDFCFCF-FE29-47BC-B3B7-0F899D8E2E2E_647714ad.jpeg',
  },
  {
    zipPath: 'public/assets/aistudio/received_4648486112095613_047fcebd.webp',
    fetchUrl: '/assets/aistudio/received_4648486112095613_047fcebd.webp',
  },
  {
    zipPath: 'public/assets/aistudio/2yv5x9hto5f61_e489effe.png',
    fetchUrl: '/assets/aistudio/2yv5x9hto5f61_e489effe.png',
  },
  {
    zipPath: 'public/assets/aistudio/print-poster-qr_11ac49b3.png',
    fetchUrl: '/assets/aistudio/print-poster-qr_11ac49b3.png',
  },
  {
    zipPath: 'public/assets/fandom/element-pyro.png',
    fetchUrl: '/assets/fandom/element-pyro.png',
  },
  {
    zipPath: 'public/assets/fandom/element-hydro.png',
    fetchUrl: '/assets/fandom/element-hydro.png',
  },
  {
    zipPath: 'public/assets/fandom/element-anemo.png',
    fetchUrl: '/assets/fandom/element-anemo.png',
  },
  {
    zipPath: 'public/assets/fandom/element-electro.png',
    fetchUrl: '/assets/fandom/element-electro.png',
  },
  {
    zipPath: 'public/assets/fandom/element-dendro.png',
    fetchUrl: '/assets/fandom/element-dendro.png',
  },
  {
    zipPath: 'public/assets/fandom/element-cryo.png',
    fetchUrl: '/assets/fandom/element-cryo.png',
  },
  {
    zipPath: 'public/assets/fandom/element-geo.png',
    fetchUrl: '/assets/fandom/element-geo.png',
  },
  {
    zipPath: 'public/assets/fandom/zoltraak-outer.png',
    fetchUrl: '/assets/fandom/zoltraak-outer.png',
  },
];

const GENERATED_GITIGNORE = `node_modules
.next
dist
.DS_Store
*.local
.env
.env.*
`;

export interface ProjectZipResult {
  fileCount: number;
  totalBytes: number;
  filename: string;
  downloadUrl: string;
  skippedPaths: string[];
}

function toArchivePath(sourcePath: string): string {
  return `${ARCHIVE_ROOT}/${sourcePath.replace(/^\/+/, '')}`;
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
  return [...EXPORTABLE_CORE_PATHS].sort();
}

export function getExportableFilePaths(): string[] {
  return [
    ...EXPORTABLE_CORE_PATHS,
    ...PUBLIC_STATIC_FILES.map((item) => `/${item.zipPath}`),
  ].sort();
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

  const filename = `${ARCHIVE_ROOT}.zip`;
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
