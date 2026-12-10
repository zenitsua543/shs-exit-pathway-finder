import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vite';
import { STATIC_ZIP_FILENAME } from './src/utils/projectExportManifest.ts';
import {
  buildProjectZipBuffer,
  readProjectExportFiles,
} from './src/utils/projectExportServer.ts';

function projectExportMiddleware(): Plugin {
  const attachExportRoute = (
    middlewares: {
      use: (
        route: string,
        handler: (
          req: { url?: string },
          res: {
            statusCode: number;
            setHeader: (name: string, value: string) => void;
            end: (body?: Uint8Array | string) => void;
          },
        ) => void,
      ) => void;
    },
    rootDir: string,
  ) => {
    middlewares.use('/api/project-export', async (req, res) => {
      try {
        const reqUrl = new URL(req.url ?? '/', 'http://localhost');
        const format = reqUrl.searchParams.get('format');
        if (format === 'zip') {
          const { archive } = await buildProjectZipBuffer(rootDir);
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/zip');
          res.setHeader(
            'Content-Disposition',
            `attachment; filename="${STATIC_ZIP_FILENAME}"`,
          );
          res.setHeader('Cache-Control', 'no-store');
          res.end(archive);
          return;
        }
        const { files, skippedPaths } = await readProjectExportFiles(rootDir);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.end(JSON.stringify({ files, skippedPaths }));
      } catch (err) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(
          JSON.stringify({
            error:
              err instanceof Error ? err.message : 'Failed to build export',
          }),
        );
      }
    });
  };

  return {
    name: 'shs-exit-project-export',
    configureServer(server) {
      attachExportRoute(server.middlewares, process.cwd());
    },
    configurePreviewServer(server) {
      attachExportRoute(server.middlewares, process.cwd());
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), projectExportMiddleware()],
  server: {
    port: 3000,
    host: '0.0.0.0',
  },
  preview: {
    port: 3000,
    host: '0.0.0.0',
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/firebase')) {
            return 'firebase';
          }
          if (
            id.includes('node_modules/react') ||
            id.includes('node_modules/react-dom') ||
            id.includes('node_modules/motion') ||
            id.includes('node_modules/lucide-react')
          ) {
            return 'vendor';
          }
          return undefined;
        },
      },
    },
  },
});
