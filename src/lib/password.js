// Salted password hashing with PBKDF2-SHA256 (Web Crypto API).
//
// Used by the browser sign-in and by scripts/hash-password.mjs, so both
// produce and accept the same format:
//
//   pbkdf2-sha256:<iterations>:<salt, base64url>:<hash, base64url>
//
// ':' is used as the separator because Vite expands '$' inside .env files.

export const HASH_PREFIX = 'pbkdf2-sha256';
export const DEFAULT_ITERATIONS = 600000; // OWASP (2023) recommendation for PBKDF2-HMAC-SHA256

function subtle() {
  const s = globalThis.crypto?.subtle;
  if (!s) throw new Error('Sign-in needs a secure connection. Open the app on https:// or http://localhost.');
  return s;
}

export function toB64url(bytes) {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function fromB64url(str) {
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}

async function derive(password, salt, iterations) {
  const s = subtle();
  const key = await s.importKey('raw', new TextEncoder().encode(String(password).normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
  const bits = await s.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256);
  return new Uint8Array(bits);
}

/** Returns a new salted hash string for `password`. */
export async function hashPassword(password, iterations = DEFAULT_ITERATIONS) {
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(password, salt, iterations);
  return `${HASH_PREFIX}:${iterations}:${toB64url(salt)}:${toB64url(hash)}`;
}

/** Parses a stored hash string; null if it is not in the expected format. */
export function parseHash(stored) {
  const parts = String(stored || '').trim().split(':');
  if (parts.length !== 4 || parts[0] !== HASH_PREFIX) return null;
  const iterations = Number(parts[1]);
  if (!Number.isInteger(iterations) || iterations < 10000 || iterations > 10000000) return null;
  try {
    const salt = fromB64url(parts[2]);
    const hash = fromB64url(parts[3]);
    return salt.length >= 8 && hash.length === 32 ? { iterations, salt, hash } : null;
  } catch {
    return null;
  }
}

/** True when `password` matches the stored hash string. */
export async function verifyPassword(password, stored) {
  const p = parseHash(stored);
  if (!p) return false;
  const got = await derive(password, p.salt, p.iterations);
  let diff = got.length ^ p.hash.length;
  for (let i = 0; i < got.length; i++) diff |= got[i] ^ p.hash[i];
  return diff === 0;
}
