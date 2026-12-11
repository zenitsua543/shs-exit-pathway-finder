import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { STATIC_ZIP_FILENAME } from './src/utils/projectExportManifest.ts';
import {
  buildProjectZipBuffer,
  readProjectExportFiles,
} from './src/utils/projectExportServer.ts';

const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PORT = Number(process.env.PORT) || 3000;

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.zip': 'application/zip',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url ?? '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = decodeURIComponent(reqUrl.pathname);

    if (pathname === '/api/project-export') {
      const format = reqUrl.searchParams.get('format');
      if (format === 'zip') {
        const { archive } = await buildProjectZipBuffer(ROOT_DIR);
        res.writeHead(200, {
          'Content-Type': 'application/zip',
          'Content-Disposition': `attachment; filename="${STATIC_ZIP_FILENAME}"`,
          'Cache-Control': 'no-store',
        });
        res.end(Buffer.from(archive));
        return;
      }

      const { files, skippedPaths } = await readProjectExportFiles(ROOT_DIR);
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end(JSON.stringify({ files, skippedPaths }));
      return;
    }

    const cleanRel = pathname.replace(/^\/+/, '');
    const candidatePath = cleanRel
      ? path.resolve(DIST_DIR, cleanRel)
      : path.join(DIST_DIR, 'index.html');

    let targetFile = path.join(DIST_DIR, 'index.html');
    if (candidatePath.startsWith(`${DIST_DIR}${path.sep}`)) {
      try {
        const stat = await fs.stat(candidatePath);
        if (stat.isFile()) {
          targetFile = candidatePath;
        }
      } catch {
        // Fall through to CSR SPA index.html
      }
    }

    const data = await fs.readFile(targetFile);
    const ext = path.extname(targetFile).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const isImmutable = pathname.startsWith('/assets/');

    const headers: Record<string, string> = {
      'Content-Type': contentType,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': isImmutable
        ? 'public, max-age=31536000, immutable'
        : ext === '.html'
          ? 'no-cache'
          : 'public, max-age=3600',
    };
    if (ext === '.html') {
      headers['Cross-Origin-Opener-Policy'] = 'same-origin-allow-popups';
    }

    res.writeHead(200, headers);
    res.end(data);
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(err instanceof Error ? err.message : 'Internal server error');
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`SHS Exit CSR server running at http://0.0.0.0:${PORT}`);
});
