// Email + password sign-in for this personal app, without Supabase Auth or any
// other authentication provider.
//
// IMPORTANT: this is NOT real authentication. The check runs in the browser:
//   - the password hash lives in the public JavaScript bundle (VITE_LOGIN_*)
//     or in this browser's localStorage, so someone determined can skip the
//     screen or try to guess a weak password offline;
//   - the Supabase anon key in the bundle works without signing in.
// It keeps casual visitors out of the screens. It does not protect data.
//
// Passwords are never stored in Supabase and never in plain text: only a
// salted PBKDF2-SHA256 hash (src/lib/password.js). See docs/SECURITY.md.

import { DEMO_PROFILE_ID } from '../lib/ids.js';
import { hashPassword, parseHash, verifyPassword } from '../lib/password.js';
import { supabaseConfigured } from './supabaseClient.js';

const CRED_KEY = 'dsa.login.v1';
const SESSION_KEY = 'dsa.session.v2';
const ATTEMPTS_KEY = 'dsa.login.attempts';
const OLD_SESSION_KEY = 'dsa.session.v1';
const REMEMBER_DAYS = 30;
const SESSION_HOURS = 12;
const MAX_FAILS = 5;
const LOCK_SECONDS = 30;

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const normEmail = (e) => String(e || '').trim().toLowerCase();
const nameFromEmail = (email) => email.split('@')[0];

const env = import.meta.env || {};
const ENV_EMAIL = normEmail(env.VITE_LOGIN_EMAIL);
const ENV_HASH = String(env.VITE_LOGIN_PASSWORD_HASH || '').trim();
const ENV_NAME = String(env.VITE_LOGIN_NAME || '').trim();

/**
 * 'configured': the login comes from VITE_LOGIN_EMAIL / VITE_LOGIN_PASSWORD_HASH,
 *               so it is the same wherever this build runs.
 * 'browser':    the login is created on first use and kept in this browser.
 */
export const LOGIN_MODE = ENV_EMAIL || ENV_HASH ? 'configured' : 'browser';

export const configError =
  LOGIN_MODE === 'configured' && (!EMAIL_RE.test(ENV_EMAIL) || !parseHash(ENV_HASH))
    ? 'VITE_LOGIN_EMAIL must be an email address and VITE_LOGIN_PASSWORD_HASH must be a hash printed by `npm run hash-password`.'
    : null;

/**
 * A deployed build that keeps progress in Supabase must not let every new
 * visitor create their own login, so it requires the VITE_LOGIN_* variables.
 */
export const browserSetupBlocked = LOGIN_MODE === 'browser' && Boolean(env.PROD) && supabaseConfigured;

function readJSON(storage, key) {
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
function writeJSON(storage, key, value) {
  storage.setItem(key, JSON.stringify(value));
}

function browserCredential() {
  const c = readJSON(localStorage, CRED_KEY);
  return c && EMAIL_RE.test(c.email || '') && parseHash(c.hash) ? c : null;
}

/** The login the sign-in screen checks against, or null when none exists yet. */
export function getCredential() {
  if (LOGIN_MODE === 'configured') {
    return configError ? null : { email: ENV_EMAIL, hash: ENV_HASH, name: ENV_NAME, source: 'configured' };
  }
  const c = browserCredential();
  return c ? { ...c, source: 'browser' } : null;
}

// A session is tied to the credential it was created with, so changing the
// password (or the configured hash) signs out existing sessions.
const fingerprint = (hash) => hash.slice(-16);

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* storage unavailable */
  }
}
export const endSession = clearSession;

/** The current session, or null if signed out, expired, or the login changed. */
export function getSession() {
  try {
    localStorage.removeItem(OLD_SESSION_KEY); // name-only sessions from earlier versions
  } catch {
    /* storage unavailable */
  }
  const s = readJSON(localStorage, SESSION_KEY) || readJSON(sessionStorage, SESSION_KEY);
  if (!s) return null;
  const cred = getCredential();
  if (!cred || s.email !== cred.email || s.fp !== fingerprint(cred.hash) || !(Date.parse(s.expiresAt) > Date.now())) {
    clearSession();
    return null;
  }
  return s;
}

function startSession(cred, remember) {
  const now = Date.now();
  const session = {
    profileId: DEMO_PROFILE_ID,
    email: cred.email,
    displayName: cred.name || nameFromEmail(cred.email),
    fp: fingerprint(cred.hash),
    remember: Boolean(remember),
    startedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + (remember ? REMEMBER_DAYS * 864e5 : SESSION_HOURS * 36e5)).toISOString(),
  };
  clearSession();
  writeJSON(remember ? localStorage : sessionStorage, SESSION_KEY, session);
  return session;
}

function attempts() {
  return readJSON(localStorage, ATTEMPTS_KEY) || { fails: 0, until: 0 };
}

/** Seconds left before another attempt is allowed (after repeated failures). */
export function lockedForSeconds() {
  return Math.max(0, Math.ceil((attempts().until - Date.now()) / 1000));
}

export function passwordProblem(pw) {
  if (pw.length < 8) return 'Use at least 8 characters.';
  if (pw.length > 200) return 'Use at most 200 characters.';
  return null;
}

/** Checks email and password; returns { ok, session } or { ok: false, error }. */
export async function signIn(email, password, remember) {
  const wait = lockedForSeconds();
  if (wait > 0) return { ok: false, error: `Too many attempts. Try again in ${wait} s.` };
  const cred = getCredential();
  if (!cred) return { ok: false, error: 'No login has been set up yet.' };
  const passOk = await verifyPassword(password, cred.hash); // always hashed, so timing does not reveal the email
  if (passOk && normEmail(email) === cred.email) {
    localStorage.removeItem(ATTEMPTS_KEY);
    return { ok: true, session: startSession(cred, remember) };
  }
  const a = attempts();
  a.fails += 1;
  if (a.fails >= MAX_FAILS) {
    a.fails = 0;
    a.until = Date.now() + LOCK_SECONDS * 1000;
  }
  writeJSON(localStorage, ATTEMPTS_KEY, a);
  return { ok: false, error: a.until > Date.now() ? `Email or password is incorrect. Too many attempts: wait ${LOCK_SECONDS} s.` : 'Email or password is incorrect.' };
}

/** First run in 'browser' mode: stores a salted hash in this browser and signs in. */
export async function createBrowserLogin({ name, email, password, remember }) {
  if (LOGIN_MODE !== 'browser' || browserSetupBlocked) throw new Error('Creating a login is not available here.');
  if (browserCredential()) throw new Error('A login already exists in this browser.');
  const e = normEmail(email);
  if (!EMAIL_RE.test(e)) throw new Error('Enter a valid email address.');
  const problem = passwordProblem(password);
  if (problem) throw new Error(problem);
  const cred = { email: e, name: String(name || '').trim().slice(0, 40) || nameFromEmail(e), hash: await hashPassword(password), createdAt: new Date().toISOString() };
  writeJSON(localStorage, CRED_KEY, cred);
  return startSession(cred, remember);
}

/** Changes the password of a login stored in this browser. Keeps the current session. */
export async function changeBrowserPassword(current, next) {
  const cred = browserCredential();
  if (LOGIN_MODE !== 'browser' || !cred) throw new Error('This login is set by the deployment, not stored in this browser.');
  if (!(await verifyPassword(current, cred.hash))) throw new Error('The current password is incorrect.');
  const problem = passwordProblem(next);
  if (problem) throw new Error(problem);
  const updated = { ...cred, hash: await hashPassword(next), updatedAt: new Date().toISOString() };
  writeJSON(localStorage, CRED_KEY, updated);
  // Re-tie the open session to the new hash so it stays signed in.
  for (const storage of [localStorage, sessionStorage]) {
    const s = readJSON(storage, SESSION_KEY);
    if (s) writeJSON(storage, SESSION_KEY, { ...s, fp: fingerprint(updated.hash) });
  }
}

/** The .env lines that make this browser's login the configured login of a build. */
export function envLinesFor(cred) {
  const lines = [`VITE_LOGIN_EMAIL=${cred.email}`, `VITE_LOGIN_PASSWORD_HASH=${cred.hash}`];
  if (cred.name) lines.push(`VITE_LOGIN_NAME=${cred.name}`);
  return lines.join('\n');
}
