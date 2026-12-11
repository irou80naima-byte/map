import { createHash } from 'node:crypto';

export const SESSION_COOKIE = 'flowlite_session';
export const hashSessionToken = (token) => createHash('sha256').update(token).digest('hex');

export const readSessionToken = (req) => {
  const cookieHeader = req.headers.cookie || '';
  for (const part of cookieHeader.split(';')) {
    const separator = part.indexOf('=');
    if (separator < 0) continue;
    if (part.slice(0, separator).trim() === SESSION_COOKIE) {
      try { return decodeURIComponent(part.slice(separator + 1).trim()); } catch { return null; }
    }
  }
  return null;
};
