import { createClient } from '@supabase/supabase-js';

const url = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const key = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

/**
 * Refuse to run with a privileged key in the browser bundle. A service_role
 * (or "sb_secret_") key bypasses Row Level Security, so shipping it to the
 * frontend would expose every row to anyone who opens the site.
 */
function isPrivilegedKey(k) {
  if (!k) return false;
  if (k.startsWith('sb_secret_')) return true;
  const parts = k.split('.');
  if (parts.length !== 3) return false;
  try {
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.role === 'service_role';
  } catch {
    return false;
  }
}

export const supabaseKeyRejected = isPrivilegedKey(key);
export const supabaseConfigured = Boolean(url && key) && !supabaseKeyRejected;

export const supabase = supabaseConfigured
  ? createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    })
  : null;

export const supabaseUrlHost = (() => {
  try {
    return url ? new URL(url).host : '';
  } catch {
    return '';
  }
})();
