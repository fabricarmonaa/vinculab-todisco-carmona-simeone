import { createHmac } from 'node:crypto';
import env from '../config/env.js';

const base64url = (input) => Buffer.from(input).toString('base64url');

const sign = (data, secret) => createHmac('sha256', secret).update(data).digest('base64url');

export const generateToken = (payload, expiresInSeconds = 60 * 60) => {
  const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const body = base64url(JSON.stringify({ ...payload, exp }));
  const signature = sign(`${header}.${body}`, env.jwtSecret);
  return `${header}.${body}.${signature}`;
};

export const verifyToken = (token) => {
  const [header, body, signature] = token.split('.');
  if (!header || !body || !signature) {
    throw new Error('Malformed token');
  }
  const expected = sign(`${header}.${body}`, env.jwtSecret);
  if (expected !== signature) {
    throw new Error('Invalid signature');
  }
  const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf-8'));
  if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
    throw new Error('Expired token');
  }
  return payload;
};
