import { parse } from 'node:url';

/** Minimal pattern router: GET/POST, `:param` segments, JSON in/out. */
export function createRouter() {
  const routes = [];

  const add = (method, pattern, handler) =>
    routes.push({ method, parts: pattern.split('/').filter(Boolean), handler });

  const serve = async (req, res) => {
    const { pathname, query } = parse(req.url, true);
    const segments = pathname.split('/').filter(Boolean);

    for (const route of routes) {
      if (route.method !== req.method || route.parts.length !== segments.length) continue;

      const params = {};
      let matched = true;
      for (let i = 0; i < route.parts.length; i++) {
        const part = route.parts[i];
        if (part.startsWith(':')) params[part.slice(1)] = decodeURIComponent(segments[i]);
        else if (part !== segments[i]) {
          matched = false;
          break;
        }
      }
      if (!matched) continue;

      try {
        const result = await route.handler({
          params,
          query,
          body: await readBody(req),
        });
        respond(res, 200, result);
      } catch (err) {
        respond(res, err.status || 500, { error: err.message });
      }
      return;
    }

    respond(res, 404, { error: 'Not found' });
  };

  return {
    get: (pattern, handler) => add('GET', pattern, handler),
    post: (pattern, handler) => add('POST', pattern, handler),
    serve,
  };
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(Object.assign(new Error('Invalid JSON body'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function respond(res, status, payload) {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body),
  });
  res.end(body);
}
