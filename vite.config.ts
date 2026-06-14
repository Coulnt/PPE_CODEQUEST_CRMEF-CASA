import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'node:fs';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { defineConfig, loadEnv } from 'vite';

const DB_PATH = path.resolve(__dirname, 'src/data/database.json');

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'python-runner',
        configureServer(server) {
          server.middlewares.use('/api/python', (req, res) => {
            if (req.method !== 'POST') { res.statusCode = 405; res.end(); return; }
            let body = '';
            req.on('data', (chunk: Buffer) => { body += chunk.toString(); });
            req.on('end', () => {
              const { code, stdin } = JSON.parse(body) as { code: string; stdin?: string };
              const tmpFile = path.join(os.tmpdir(), `cq_${Date.now()}.py`);
              fs.writeFileSync(tmpFile, code, 'utf-8');

              const PYTHON = process.platform === 'win32' ? 'py' : 'python3';
              const proc = spawn(PYTHON, [tmpFile]);
              let stdout = '';
              let stderr = '';

              proc.stdout.on('data', (chunk: Buffer) => { stdout += chunk.toString(); });
              proc.stderr.on('data', (chunk: Buffer) => { stderr += chunk.toString(); });

              if (stdin?.trim()) {
                const lines = stdin.trimEnd();
                proc.stdin.write(lines.endsWith('\n') ? lines : lines + '\n');
              }
              proc.stdin.end();

              const timer = setTimeout(() => {
                proc.kill();
                stderr += '\nErreur : temps d\'exécution dépassé (10s).';
              }, 10000);

              proc.on('close', () => {
                clearTimeout(timer);
                try { fs.unlinkSync(tmpFile); } catch { /* ignore */ }
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ stdout: stdout.trimEnd(), stderr: stderr.trimEnd() }));
              });

              proc.on('error', (err: Error) => {
                clearTimeout(timer);
                try { fs.unlinkSync(tmpFile); } catch { /* ignore */ }
                res.statusCode = 500;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ stdout: '', stderr: `Impossible de lancer Python (commande : ${PYTHON}) : ${err.message}\nVérifiez que Python est installé depuis python.org (pas le Microsoft Store).` }));
              });
            });
          });
        },
      },
      {
        name: 'database-api',
        configureServer(server) {
          server.middlewares.use('/api/db', (req, res, next) => {
            res.setHeader('Content-Type', 'application/json');
            if (req.method === 'GET') {
              try {
                res.end(fs.readFileSync(DB_PATH, 'utf-8'));
              } catch {
                res.statusCode = 500;
                res.end(JSON.stringify({ error: 'Cannot read database' }));
              }
            } else if (req.method === 'POST') {
              let body = '';
              req.on('data', (chunk: Buffer) => { body += chunk.toString(); });
              req.on('end', () => {
                try {
                  fs.writeFileSync(DB_PATH, JSON.stringify(JSON.parse(body), null, 2), 'utf-8');
                  res.end(JSON.stringify({ ok: true }));
                } catch {
                  res.statusCode = 500;
                  res.end(JSON.stringify({ error: 'Cannot write database' }));
                }
              });
            } else {
              next();
            }
          });
        },
      },
    ],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: {
        ignored: ['**/src/data/database.json'],
      },
    },
  };
});
