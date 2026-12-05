import { buildZipArchive, type ZipFileEntry } from './zip';

const ARCHIVE_ROOT = 'shs-exit-project-source';

const textFiles = import.meta.glob(
  [
    '/src/**/*.{ts,tsx,js,jsx,css,json,md,svg}',
    '/app/**/*.css',
    '/index.html',
    '/package.json',
    '/tsconfig.json',
    '/vite.config.ts',
    '/postcss.config.mjs',
    '/vercel.json',
    '/netlify.toml',
    '/metadata.json',
    '/README.md',
  ],
  { query: '?raw', import: 'default' },
) as Record<string, () => Promise<string>>;

const binaryFileUrls = import.meta.glob(
  '/src/assets/**/*.{png,jpg,jpeg,gif,webp,svg,ico}',
  { query: '?url', import: 'default' },
) as Record<string, () => Promise<string>>;

// Static files inside /public are served at root URLs and must be fetched explicitly
// so hosting deployments (Vercel, Netlify, Cloudflare Pages) include the school seal & assets.
const PUBLIC_STATIC_FILES: ReadonlyArray<{
  zipPath: string;
  fetchUrl: string;
  isText?: boolean;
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
    zipPath: 'public/assets/aistudio/Item_Primogem_35004b4d.webp',
    fetchUrl: '/assets/aistudio/Item_Primogem_35004b4d.webp',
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
    zipPath: 'public/assets/fandom/zoltraak-gold.png',
    fetchUrl: '/assets/fandom/zoltraak-gold.png',
  },
  {
    zipPath: 'public/assets/fandom/zoltraak-outer.png',
    fetchUrl: '/assets/fandom/zoltraak-outer.png',
  },
  {
    zipPath: 'public/assets/fandom/zoltraak-inner.png',
    fetchUrl: '/assets/fandom/zoltraak-inner.png',
  },
  {
    zipPath: 'public/assets/fandom/zoltraak-core.png',
    fetchUrl: '/assets/fandom/zoltraak-core.png',
  },
  {
    zipPath: 'public/assets/aistudio/PEAC_Philippines_Website_Research_1706d5cf.txt',
    fetchUrl: '/assets/aistudio/PEAC_Philippines_Website_Research_1706d5cf.txt',
    isText: true,
  },
];

const GENERATED_GITIGNORE = `node_modules
dist
.DS_Store
*.local
.env
.env.*
`;

const GENERATED_CLOUDFLARE_REDIRECTS = `/* /index.html 200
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

function decodeDataUrl(dataUrl: string): Uint8Array | null {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return null;
  const header = dataUrl.slice(0, commaIdx);
  const payload = dataUrl.slice(commaIdx + 1);
  if (header.includes(';base64')) {
    const binary = atob(payload);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }
  return new TextEncoder().encode(decodeURIComponent(payload));
}

export function getExportableTextFilePaths(): string[] {
  return Object.keys(textFiles).sort();
}

export function getExportableFilePaths(): string[] {
  return [
    ...Object.keys(textFiles),
    ...Object.keys(binaryFileUrls),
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

  const textResults = await Promise.allSettled(
    Object.entries(textFiles).map(async ([path, load]) => {
      const content = await load();
      return {
        path: toArchivePath(path),
        data: encoder.encode(content),
      };
    }),
  );

  Object.keys(textFiles).forEach((path, index) => {
    const result = textResults[index];
    if (result.status === 'fulfilled') {
      entries.push(result.value);
    } else {
      skippedPaths.push(path);
    }
  });

  const binaryResults = await Promise.allSettled(
    Object.entries(binaryFileUrls).map(async ([path, loadUrl]) => {
      const assetUrl = await loadUrl();
      if (assetUrl.startsWith('data:')) {
        const bytes = decodeDataUrl(assetUrl);
        if (!bytes) throw new Error(`Invalid data URI for ${path}`);
        return { path: toArchivePath(path), data: bytes };
      }
      const response = await fetch(assetUrl);
      if (!response.ok) throw new Error(`HTTP ${response.status} for ${path}`);
      const buffer = await response.arrayBuffer();
      return { path: toArchivePath(path), data: new Uint8Array(buffer) };
    }),
  );

  Object.keys(binaryFileUrls).forEach((path, index) => {
    const result = binaryResults[index];
    if (result.status === 'fulfilled') {
      entries.push(result.value);
    } else {
      skippedPaths.push(path);
    }
  });

  const publicResults = await Promise.allSettled(
    PUBLIC_STATIC_FILES.map(async (item) => {
      const response = await fetch(item.fetchUrl);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} for ${item.fetchUrl}`);
      }
      const contentType = response.headers.get('content-type') ?? '';
      if (!item.isText && contentType.includes('text/html')) {
        throw new Error(`Received HTML fallback instead of ${item.fetchUrl}`);
      }
      const buffer = await response.arrayBuffer();
      return {
        path: toArchivePath(item.zipPath),
        data: new Uint8Array(buffer),
      };
    }),
  );

  PUBLIC_STATIC_FILES.forEach((item, index) => {
    const result = publicResults[index];
    if (result.status === 'fulfilled') {
      entries.push(result.value);
    } else {
      skippedPaths.push(item.zipPath);
    }
  });

  // Always include deploy-ready helper files for GitHub / Netlify / Cloudflare / Vercel
  entries.push({
    path: toArchivePath('.gitignore'),
    data: encoder.encode(GENERATED_GITIGNORE),
  });
  entries.push({
    path: toArchivePath('public/_redirects'),
    data: encoder.encode(GENERATED_CLOUDFLARE_REDIRECTS),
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
