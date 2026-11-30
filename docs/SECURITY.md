# Security notes

## What the current version protects (and what it does not)

| Concern | Current behaviour |
| --- | --- |
| Sign-in screen | Email + password, checked **in the browser** (`src/data/auth.js`) against a salted hash. No Supabase Auth or other provider. It keeps casual visitors out of the screens; it is **not authentication**: the check can be bypassed with developer tools, and it does not protect the Supabase data. |
| Passwords | Never sent anywhere and never stored in plain text or in Supabase. Only a PBKDF2-SHA256 hash (600,000 iterations, random 16-byte salt) is kept: in `VITE_LOGIN_PASSWORD_HASH` (which ends up in the public bundle) or in this browser's `localStorage`. A weak password can be guessed offline from that hash, so use a long one. Five wrong attempts pause sign-in for 30 seconds (a nuisance only, since it runs client-side). |
| Sessions | Kept in `localStorage` (30 days, "Keep me signed in") or `sessionStorage` (12 hours). A session is tied to the current hash, so changing the password signs out other sessions. |
| Deployed builds | A production build that uses Supabase requires `VITE_LOGIN_EMAIL` / `VITE_LOGIN_PASSWORD_HASH`; it will not let each visitor create their own login. |
| Supabase keys | Only the anon (public) key is used in the browser. The app refuses `service_role` / `sb_secret_` keys (see `src/data/supabaseClient.js`). |
| Content tables | Readable by anyone with the anon key; not writable through the API (no insert/update/delete grants or policies). |
| User-data tables | RLS restricts the anon key to rows whose `profile_id = public.app_profile_id()`, which today is the demo profile. Other profiles' rows cannot be read or written. |
| Remaining risk | Anyone who opens the deployed site has the anon key and can therefore read and modify the **demo profile's** progress, notes and attempts. |

For a personal app this is acceptable if the deployment is kept private (an unlisted URL is not private), for example:
- Vercel **Deployment Protection** (password or Vercel Authentication), or
- run it locally / only in browser-storage mode (no Supabase variables).

## Moving to real authentication (Supabase Auth)

The schema was designed so this needs no table changes.

1. In Supabase, enable an auth provider (email magic link is simplest).
2. Make profile ids equal auth user ids, and stop the anon fallback:

   ```sql
   create or replace function public.app_profile_id()
   returns uuid language sql stable as $$ select auth.uid() $$;

   -- optional: remove anon access to user data entirely
   revoke select, insert, update, delete on
     public.profiles, public.lesson_progress, public.exercise_attempts, public.problem_attempts,
     public.saved_solutions, public.playground_snippets, public.notes, public.bookmarks,
     public.revision_items, public.revision_reviews, public.topic_progress,
     public.mastery_assessments, public.activity_events
   from anon;
   ```

3. (Optional) migrate demo data to your user id:

   ```sql
   -- replace <uid> with your auth.users id; run once, as an admin, in the SQL editor
   insert into public.profiles (id, display_name) values ('<uid>', 'Me') on conflict do nothing;
   update public.lesson_progress    set profile_id = '<uid>' where profile_id = '00000000-0000-4000-8000-000000000001';
   -- …repeat for each user-data table…
   ```

4. In the app, replace the browser-side sign-in (`src/data/auth.js`) with `supabase.auth` (`signInWithPassword` or `signInWithOtp`, `onAuthStateChange`) and use `session.user.id` as `profileId`. Enable `persistSession: true` in `src/data/supabaseClient.js`. `DataProvider` already takes the profile id from the session, so nothing else changes.

## Code execution

- JavaScript written by the learner runs in a dedicated Web Worker: no DOM access, `fetch`/`XMLHttpRequest`/`WebSocket`/`importScripts` removed, and the worker is terminated after the time limit.
- It runs with the learner's own privileges in their own browser. It is a convenience sandbox, not a security boundary for untrusted third-party code.
- Java is compiled in the browser and runs in the same sandboxed worker, under the same time limit.
