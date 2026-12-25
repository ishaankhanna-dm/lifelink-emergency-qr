import { timingSafeEqual } from 'node:crypto';
import handleRequest from '../dist/app.mjs';

// Gate this Vercel deployment for private demo/testing only.
// The password is configured in Vercel, never in this repository.
function isAuthorized(req, password) {
  const authorization = req.headers.authorization;
  if (typeof authorization !== 'string') return false;
  const expected = Buffer.from('Basic ' + Buffer.from('demo:' + password).toString('base64'));
  const received = Buffer.from(authorization);
  return received.length === expected.length && timingSafeEqual(received, expected);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  const password = process.env.LIFELINK_DEMO_PASSWORD;

  if (!password) {
    res.statusCode = 503;
    return res.end('Private LIFE-LINK demo is not configured.');
  }
  if (!isAuthorized(req, password)) {
    res.setHeader('WWW-Authenticate', 'Basic realm="LIFE-LINK private demo", charset="UTF-8"');
    res.statusCode = 401;
    return res.end('Private demo: sign in to continue. Do not use real customer data.');
  }

  delete req.headers.authorization;
  return handleRequest(req, res);
}
