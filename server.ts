import express from 'express';
import fs from 'fs';
import path from 'path';
import JSZip from 'jszip';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname);

const EXCLUDED_DIRS = new Set(['node_modules', '.git', 'dist', '.next', '.vite', 'coverage']);
const EXCLUDED_FILES = new Set(['.env', '.env.local', '.env.production', '.env.development']);

function collectProjectFiles(baseDir: string, currentDir: string, zip: JSZip) {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  for (const entry of entries) {
    const resolvedPath = path.resolve(currentDir, entry.name);
    if (!resolvedPath.startsWith(baseDir + path.sep)) {
      continue;
    }
    const relPath = path.relative(baseDir, resolvedPath);

    if (entry.isDirectory()) {
      if (EXCLUDED_DIRS.has(entry.name)) continue;
      collectProjectFiles(baseDir, resolvedPath, zip);
    } else if (entry.isFile()) {
      if (EXCLUDED_FILES.has(entry.name)) continue;
      const content = fs.readFileSync(resolvedPath);
      zip.file(relPath, content);
    }
  }
}

async function createServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '1mb' }));

  // Minimal security headers without breaking AI Studio iframe embedding
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', app: 'Al-Bawab Furniture' });
  });

  // Real downloadable ZIP of the complete source code (excludes secrets & build artifacts)
  app.get('/api/export-zip', async (_req, res) => {
    try {
      const zip = new JSZip();
      collectProjectFiles(ROOT_DIR, ROOT_DIR, zip);
      const buffer = await zip.generateAsync({
        type: 'nodebuffer',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 },
      });
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="al-bawab-furniture-source.zip"');
      res.setHeader('Content-Length', String(buffer.length));
      res.send(buffer);
    } catch (error) {
      console.error('ZIP export failed:', error);
      res.status(500).json({ error: 'Failed to generate source archive' });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const PORT = Number(process.env.PORT) || 3000;

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Al-Bawab Furniture server running on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
