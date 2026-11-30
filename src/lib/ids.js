export function uuid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  // RFC4122 v4 fallback for very old browsers.
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// Fixed id of the single demo profile used until real authentication is added.
// It is a valid UUID so it can later be replaced by auth.users.id without
// changing any column types.
export const DEMO_PROFILE_ID = '00000000-0000-4000-8000-000000000001';
