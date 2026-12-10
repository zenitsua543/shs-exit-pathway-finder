export const ARCHIVE_ROOT = 'shs-exit-project-source';

export const STATIC_ZIP_FILENAME = 'shs-exit-website-source.zip';

export const EXPORT_ROOT_FILES: ReadonlyArray<string> = [
  'package.json',
  'index.html',
  'vite.config.ts',
  'server.ts',
  'tsconfig.json',
  'eslint.config.mjs',
  'metadata.json',
  'README.md',
  'vercel.json',
  'netlify.toml',
  '.env.example',
  'firebase-applet-config.json',
  'firebase-blueprint.json',
  'firestore.rules',
  'scripts/build-project-zip.ts',
];

export const EXPORT_PUBLIC_ASSET_FILES: ReadonlyArray<string> = [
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
  'public/assets/hero-sky-backdrop.webp',
  'public/assets/hero-center-depth.webp',
];

export const ALLOWED_SRC_EXTS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.css',
  '.json',
  '.md',
  '.svg',
]);

export const GENERATED_GITIGNORE = `node_modules
dist
.DS_Store
*.local
.env
.env.*
`;

export function isExportableSrcFilename(filename: string): boolean {
  const dotIdx = filename.lastIndexOf('.');
  if (dotIdx < 0) return false;
  const ext = filename.slice(dotIdx).toLowerCase();
  return ALLOWED_SRC_EXTS.has(ext);
}

export function toArchivePath(sourcePath: string): string {
  return `${ARCHIVE_ROOT}/${sourcePath.replace(/^\/+/, '')}`;
}
