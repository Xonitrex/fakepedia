import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

function localPersistencePlugin(): Plugin {
  const dataPath = path.resolve(__dirname, 'src/data/fakemons.json');
  const seedPath = path.resolve(__dirname, 'src/data/fakemons.seed.json');
  const imagesDir = path.resolve(__dirname, 'public/images');

  return {
    name: 'fakepedia-local-persistence',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url?.split('?')[0];

        // GET /api/fakemons
        if (url === '/api/fakemons' && req.method === 'GET') {
          try {
            const raw = fs.readFileSync(dataPath, 'utf-8');
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(raw);
          } catch (err) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: String(err) }));
          }
          return;
        }

        // PUT /api/fakemons — save full array to disk
        if (url === '/api/fakemons' && req.method === 'PUT') {
          const chunks: Buffer[] = [];
          req.on('data', (chunk: Buffer) => chunks.push(chunk));
          req.on('end', () => {
            try {
              const body = Buffer.concat(chunks).toString('utf-8');
              const parsed = JSON.parse(body);
              if (!Array.isArray(parsed)) {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: 'Expected array' }));
                return;
              }
              fs.writeFileSync(dataPath, JSON.stringify(parsed, null, 2), 'utf-8');
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({ ok: true, count: parsed.length }));
            } catch (err) {
              res.statusCode = 500;
              res.end(JSON.stringify({ error: String(err) }));
            }
          });
          return;
        }

        // POST /api/reset — restore initial seed data
        if (url === '/api/reset' && req.method === 'POST') {
          try {
            const seed = fs.readFileSync(seedPath, 'utf-8');
            fs.writeFileSync(dataPath, seed, 'utf-8');
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(seed);
          } catch (err) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: String(err) }));
          }
          return;
        }

        // POST /api/upload-image — save base64 data URL image to public/images/
        if (url === '/api/upload-image' && req.method === 'POST') {
          const chunks: Buffer[] = [];
          req.on('data', (chunk: Buffer) => chunks.push(chunk));
          req.on('end', () => {
            try {
              const body = Buffer.concat(chunks).toString('utf-8');
              const { filename, dataUrl } = JSON.parse(body) as { filename?: string; dataUrl?: string };
              if (!dataUrl || typeof dataUrl !== 'string') {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: 'Missing dataUrl' }));
                return;
              }
              const match = dataUrl.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
              if (!match) {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: 'Invalid image data URL' }));
                return;
              }
              let ext = match[1].toLowerCase();
              if (ext === 'jpeg') ext = 'jpg';
              if (ext === 'svg+xml') ext = 'svg';
              const base = (filename || 'artwork')
                .replace(/\.[^.]+$/, '')
                .replace(/[^a-zA-Z0-9_-]/g, '_')
                .slice(0, 48);
              const uniqueName = `${base}_${Date.now()}.${ext}`;
              fs.mkdirSync(imagesDir, { recursive: true });
              const outFile = path.join(imagesDir, uniqueName);
              fs.writeFileSync(outFile, Buffer.from(match[2], 'base64'));
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({ ok: true, url: `/images/${uniqueName}` }));
            } catch (err) {
              res.statusCode = 500;
              res.end(JSON.stringify({ error: String(err) }));
            }
          });
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), localPersistencePlugin()],
  server: {
    port: 5173,
    open: false,
  },
});
