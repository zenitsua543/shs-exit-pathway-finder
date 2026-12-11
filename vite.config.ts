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
    minify: 'oxc',
    cssCodeSplit: true,
    sourcemap: false,
    chunkSizeWarningLimit: 650,
    rolldownOptions: {
      output: {
        minify: {
          compress: {
            dropConsole: true,
            dropDebugger: true,
          },
        },
        manualChunks(id) {
          const normalizedId = id.replace(/\\/g, '/');
          if (
            normalizedId.includes('node_modules/firebase') ||
            normalizedId.includes('node_modules/@firebase')
          ) {
            return 'firebase';
          }
          if (normalizedId.includes('node_modules/@vis.gl/react-google-maps')) {
            return 'google-maps';
          }
          if (
            normalizedId.includes('node_modules/motion') ||
            normalizedId.includes('node_modules/framer-motion')
          ) {
            return 'motion';
          }
          if (normalizedId.includes('node_modules/lucide-react')) {
            return 'lucide-icons';
          }
          if (
            normalizedId.includes('node_modules/react/') ||
            normalizedId.includes('node_modules/react-dom/') ||
            normalizedId.includes('node_modules/scheduler/')
          ) {
            return 'react-vendor';
          }
          if (normalizedId.endsWith('/src/data/institutions.ts')) {
            return 'data-institutions';
          }
          if (normalizedId.endsWith('/src/data/tesda.ts')) {
            return 'data-tesda';
          }
          if (normalizedId.endsWith('/src/data/workAndBusiness.ts')) {
            return 'data-work-business';
          }
          if (normalizedId.endsWith('/src/data/directory.ts')) {
            return 'data-directory';
          }
          if (normalizedId.endsWith('/src/utils/pathwaysExtras.ts')) {
            return 'data-pathways';
          }
          return undefined;
        },
      },
    },
  },
});
