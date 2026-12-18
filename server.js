const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const suggest = require('./api/suggest');

const root = __dirname;
const publicDir = path.join(root, 'public');
const port = Number(process.env.PORT) || 3000;
const ownerEmail = process.env.OWNER_EMAIL || 'ansh22107.singh@gmail.com';
const ownerPassword = process.env.OWNER_PASSWORD || 'Chai@47Tiger#92';
const sessions = new Map();
const cookieName = 'ra_owner_session';
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    let settled = false;
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 1024 * 1024) {
        if (settled) return;
        settled = true;
        const error = new Error('Request too large');
        error.status = 413;
        reject(error);
        req.destroy();
      }
    });
    req.on('end', () => {
      if (settled) return;
      settled = true;
      if (!body) return resolve({});
      try { resolve(JSON.parse(body)); } catch (error) { reject(error); }
    });
    req.on('aborted', () => {
      if (settled) return;
      settled = true;
      reject(new Error('Request aborted'));
    });
  });
}

function send(res, status, body, contentType) {
  const data = Buffer.isBuffer(body) ? body : Buffer.from(body);
  res.writeHead(status, {
    'Content-Type': contentType || 'application/json; charset=utf-8',
    'Content-Length': data.length
  });
  res.end(data);
}

function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function parseCookies(req) {
  const result = {};
  String(req.headers.cookie || '').split(';').forEach(function (part) {
    const index = part.indexOf('=');
    if (index < 0) return;
    result[part.slice(0, index).trim()] = decodeURIComponent(part.slice(index + 1).trim());
  });
  return result;
}

function isOwner(req) {
  const token = parseCookies(req)[cookieName];
  return !!token && sessions.has(token);
}

function redirect(res, location) {
  res.writeHead(302, { Location: location });
  res.end();
}

function clearExpiredSessions() {
  const now = Date.now();
  sessions.forEach(function (expiresAt, token) {
    if (expiresAt <= now) sessions.delete(token);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'POST') {
    send(res, 405, JSON.stringify({ error: 'Method not allowed' }));
    return;
  }
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (url.pathname === '/api/login') {
    if (req.method !== 'POST') {
      send(res, 405, JSON.stringify({ error: 'Sirf POST allowed hai' }));
      return;
    }
    try {
      const body = await readJson(req);
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      clearExpiredSessions();
      if (safeEqual(email, ownerEmail.toLowerCase()) && safeEqual(password, ownerPassword)) {
        const token = crypto.randomBytes(32).toString('hex');
        sessions.set(token, Date.now() + 8 * 60 * 60 * 1000);
        res.writeHead(200, {
          'Content-Type': 'application/json; charset=utf-8',
          'Set-Cookie': cookieName + '=' + token + '; HttpOnly; SameSite=Lax; Path=/; Max-Age=28800',
          'Cache-Control': 'no-store'
        });
        res.end(JSON.stringify({ ok: true }));
        return;
      }
      send(res, 401, JSON.stringify({ error: 'Email ya password galat hai.' }));
    } catch (error) {
      send(res, error.status || 400, JSON.stringify({ error: 'Invalid JSON request' }));
    }
    return;
  }
  if (url.pathname === '/api/logout') {
    const token = parseCookies(req)[cookieName];
    if (token) sessions.delete(token);
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Set-Cookie': cookieName + '=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0',
      'Cache-Control': 'no-store'
    });
    res.end(JSON.stringify({ ok: true }));
    return;
  }
  if (url.pathname === '/api/suggest') {
    if (req.method !== 'POST') {
      send(res, 405, JSON.stringify({ error: 'Sirf POST allowed hai' }));
      return;
    }
    try {
      const body = await readJson(req);
      await suggest({
        method: req.method,
        body,
        headers: req.headers
      }, {
        status(code) {
          this.code = code;
          return this;
        },
        json(value) {
          return send(res, this.code || 200, JSON.stringify(value));
        }
      });
    } catch (error) {
      send(res, error.status || 400, JSON.stringify({ error: error.status === 413 ? 'Request too large' : 'Invalid JSON request' }));
    }
    return;
  }

  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch (error) {
    send(res, 400, 'Bad request', 'text/plain; charset=utf-8');
    return;
  }
  if (pathname === '/') pathname = '/index.html';
  if ((pathname === '/index.html' || pathname === '/create.html') && !isOwner(req)) {
    redirect(res, '/login.html');
    return;
  }
  if (pathname === '/login.html' && isOwner(req)) {
    redirect(res, '/index.html');
    return;
  }
  const filePath = path.resolve(publicDir, '.' + pathname);
  if (filePath !== publicDir && !filePath.startsWith(publicDir + path.sep)) {
    send(res, 403, 'Forbidden', 'text/plain; charset=utf-8');
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      send(res, 404, 'Not found', 'text/plain; charset=utf-8');
      return;
    }
    send(res, 200, data, mimeTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream');
  });
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Review Assistant running at http://localhost:${port}`);
});
