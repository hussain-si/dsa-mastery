// Local "sign-in" session.
//
// IMPORTANT: this is NOT authentication. It only remembers, in this browser,
// which profile the app should load. It does not verify identity and does not
// protect data. Anyone who can open the deployed site can do the same. Real
// protection requires Supabase Auth (see docs/SECURITY.md).

import { DEMO_PROFILE_ID } from '../lib/ids.js';

const KEY = 'dsa.session.v1';

export function getSession() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    return s && s.profileId ? s : null;
  } catch {
    return null;
  }
}

export function startSession(displayName) {
  const session = {
    profileId: DEMO_PROFILE_ID,
    displayName: (displayName || '').trim() || 'Learner',
    startedAt: new Date().toISOString(),
  };
  localStorage.setItem(KEY, JSON.stringify(session));
  return session;
}

export function endSession() {
  localStorage.removeItem(KEY);
}
