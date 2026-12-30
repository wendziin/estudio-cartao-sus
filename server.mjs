/**
 * Servidor HTTP estatico sem dependencias para o Estudio do Cartao SUS.
 * Serve public/ e expoe /healthz para o Render.
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'public');
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', ...headers });
  res.end(body);
}

function resolveSafe(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const target = path.normalize(path.join(ROOT, decoded));
  if (target !== ROOT && !target.startsWith(ROOT + path.sep)) return null;
  return target;
}

async function tryFile(filePath) {
  try {
    const info = await stat(filePath);
    if (!info.isFile()) return null;
    return info;
  } catch {
    return null;
  }
}

const server = createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    send(res, 405, 'Method Not Allowed', { Allow: 'GET, HEAD' });
    return;
  }

  const url = new URL(req.url || '/', 'http://localhost');

  if (url.pathname === '/healthz') {
    send(res, 200, JSON.stringify({ ok: true, uptime: process.uptime() }), {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    return;
  }

  const target = resolveSafe(url.pathname);
  if (!target) {
    send(res, 400, 'Bad Request');
    return;
  }

  let filePath = null;
  if (url.pathname !== '/' && url.pathname.endsWith('/')) {
    const candidate = path.join(target, 'index.html');
    if (await tryFile(candidate)) filePath = candidate;
  } else if (url.pathname !== '/') {
    if (await tryFile(target)) {
      filePath = target;
    } else if (!path.extname(url.pathname)) {
      // Rota SPA sem extensao: devolve o app shell.
      filePath = path.join(ROOT, 'index.html');
    } else {
      send(res, 404, 'Not Found');
      return;
    }
  } else {
    filePath = path.join(ROOT, 'index.html');
  }

  const info = await tryFile(filePath);
  if (!info) {
    send(res, 404, 'Not Found');
    return;
  }

  let body;
  try {
    body = await readFile(filePath);
  } catch {
    send(res, 500, 'Internal Server Error');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const name = path.basename(filePath);
  const headers = {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Content-Length': info.size,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  };

  if (name === 'sw.js') {
    headers['Cache-Control'] = 'no-cache';
    headers['Service-Worker-Allowed'] = '/';
  } else if (name === 'index.html' || name === 'manifest.webmanifest' || name === 'sw.js') {
    headers['Cache-Control'] = 'no-cache';
  } else {
    headers['Cache-Control'] = 'public, max-age=604800';
  }

  res.writeHead(200, headers);
  if (req.method === 'HEAD') res.end();
  else res.end(body);
});

server.listen(PORT, HOST, () => {
  console.log(`Estudio do Cartao SUS rodando em http://${HOST}:${PORT}`);
});

function shutdown() {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 3000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
