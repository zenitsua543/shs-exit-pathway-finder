import fs from 'node:fs';
import http, { type IncomingMessage, type ServerResponse } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, 'dist');
const INDEX_HTML_PATH = path.join(DIST_DIR, 'index.html');

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.zip': 'application/zip',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

const COMPRESSIBLE_EXTS = new Set([
  '.html',
  '.js',
  '.mjs',
  '.css',
  '.json',
  '.svg',
  '.txt',
  '.xml',
  '.webmanifest',
]);

export function resolveListenPort(env: NodeJS.ProcessEnv = process.env): number {
  const hasNginxProxy = Boolean(env.NGINX_PORT && env.DEFAULT_APP_PORT);
  const raw = hasNginxProxy
    ? env.DEFAULT_APP_PORT
    : env.PORT || env.DEFAULT_APP_PORT || '3000';
  const parsed = Number.parseInt(String(raw), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 3000;
}

function getSafeFilePath(requestUrlPath: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(requestUrlPath);
  } catch {
    return null;
  }

  const relativePath = decoded.replace(/^\/+/, '');
  const resolved = path.resolve(DIST_DIR, relativePath);
  if (resolved !== DIST_DIR && !resolved.startsWith(`${DIST_DIR}${path.sep}`)) {
    return null;
  }
  return resolved;
}

function setSecurityHeaders(res: ServerResponse): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
}

function sendFile(
  req: IncomingMessage,
  res: ServerResponse,
  filePath: string,
  cacheControl: string,
): void {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  const shouldGzip =
    COMPRESSIBLE_EXTS.has(ext) && acceptEncoding.includes('gzip');

  res.statusCode = 200;
  res.setHeader('Content-Type', contentType);
  res.setHeader('Cache-Control', cacheControl);
  setSecurityHeaders(res);

  if (req.method === 'HEAD') {
    res.end();
    return;
  }

  const stream = fs.createReadStream(filePath);
  stream.on('error', () => {
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    }
    res.end('Internal Server Error');
  });

  if (shouldGzip) {
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Vary', 'Accept-Encoding');
    const gzip = zlib.createGzip({ level: 6 });
    gzip.on('error', () => {
      if (!res.headersSent) {
        res.statusCode = 500;
      }
      res.end();
    });
    stream.pipe(gzip).pipe(res);
    return;
  }

  stream.pipe(res);
}

function handleRequest(req: IncomingMessage, res: ServerResponse): void {
  const method = req.method || 'GET';
  if (method !== 'GET' && method !== 'HEAD') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Method Not Allowed');
    return;
  }

  const url = new URL(req.url || '/', 'http://localhost');
  const pathname = url.pathname;

  if (pathname === '/health' || pathname === '/_ah/health') {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(method === 'HEAD' ? undefined : '{"ok":true}');
    return;
  }

  if (!fs.existsSync(INDEX_HTML_PATH)) {
    res.statusCode = 503;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Build output missing. Run "npm run build" first.');
    return;
  }

  const candidate =
    pathname === '/' ? INDEX_HTML_PATH : getSafeFilePath(pathname);

  if (!candidate) {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Bad Request');
    return;
  }

  try {
    const stat = fs.existsSync(candidate) ? fs.statSync(candidate) : null;
    if (stat && stat.isFile()) {
      const normalized = candidate.replace(/\\/g, '/');
      const isImmutableAsset =
        normalized.includes('/assets/') && path.extname(candidate) !== '.html';
      const cacheControl = isImmutableAsset
        ? 'public, max-age=31536000, immutable'
        : path.extname(candidate) === '.html'
          ? 'no-cache'
          : 'public, max-age=3600';
      sendFile(req, res, candidate, cacheControl);
      return;
    }

    if (stat && stat.isDirectory()) {
      const nestedIndex = path.join(candidate, 'index.html');
      if (fs.existsSync(nestedIndex)) {
        sendFile(req, res, nestedIndex, 'no-cache');
        return;
      }
    }
  } catch {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Internal Server Error');
    return;
  }

  const requestedExt = path.extname(pathname).toLowerCase();
  if (requestedExt && requestedExt !== '.html') {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Not Found');
    return;
  }

  sendFile(req, res, INDEX_HTML_PATH, 'no-cache');
}

export function startServer(): http.Server {
  const port = resolveListenPort();
  const host = '0.0.0.0';
  const server = http.createServer(handleRequest);

  server.listen(port, host, () => {
    console.log(`SHS Exit server listening on http://${host}:${port}`);
  });

  const shutdown = () => {
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 5000).unref();
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  return server;
}

const isEntrypoint =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isEntrypoint) {
  startServer();
}
