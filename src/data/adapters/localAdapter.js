import { emptyData } from './emptyData.js';

// Offline persistence: the full data object is serialised to localStorage.
// Used automatically when Supabase environment variables are not set.

const keyFor = (profileId) => `dsa.data.v1.${profileId}`;

export function createLocalAdapter() {
  return {
    kind: 'local',
    label: 'This browser (localStorage)',
    async ensureProfile() {
      /* nothing to do locally */
    },
    async load(profileId) {
      try {
        const raw = localStorage.getItem(keyFor(profileId));
        if (!raw) return emptyData();
        return { ...emptyData(), ...JSON.parse(raw) };
      } catch {
        return emptyData();
      }
    },
    async write(_op, _payload, profileId, nextData) {
      try {
        localStorage.setItem(keyFor(profileId), JSON.stringify(nextData));
      } catch (e) {
        throw new Error('Browser storage is full or unavailable: ' + e.message);
      }
    },
  };
}
