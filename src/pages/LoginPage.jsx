import { useState } from 'react';
import { startSession } from '../data/session.js';
import { supabaseConfigured, supabaseKeyRejected } from '../data/supabaseClient.js';
import { Callout } from '../components/ui/index.jsx';

export default function LoginPage({ onLogin }) {
  const [name, setName] = useState('');
  const submit = (e) => {
    e.preventDefault();
    onLogin(startSession(name));
  };
  return (
    <div className="login-wrap">
      <div className="login-card stack">
        <div className="row">
          <span className="brand-mark">{'{}'}</span>
          <span className="bold" style={{ fontSize: 'var(--fs-lg)' }}>
            DSA Mastery
          </span>
        </div>
        <div className="card stack">
          <div>
            <h1 style={{ fontSize: 'var(--fs-xl)' }}>Personal DSA tutor</h1>
            <p className="small muted mt-1">Learn each concept from the basics, practise in Java, and build the ability to solve unfamiliar problems.</p>
          </div>
          <form onSubmit={submit} className="stack-sm">
            <label className="label" htmlFor="name">
              Display name
            </label>
            <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Learner" autoComplete="nickname" maxLength={40} />
            <button type="submit" className="btn btn-primary btn-block mt-2">
              Continue with the demo profile
            </button>
          </form>
          <Callout tone="warning" title="This is not real authentication">
            <span className="small">
              This screen only chooses which local profile to load. It does not verify who you are and does not protect any data. Anyone who can open this
              site can do the same. {supabaseConfigured
                ? 'Progress is stored in Supabase under a single demo profile; anyone with the site URL can read and change it.'
                : 'Progress is stored in this browser only.'}{' '}
              Add Supabase Auth before sharing the URL (see docs/SECURITY.md).
            </span>
          </Callout>
          {supabaseKeyRejected && (
            <Callout tone="danger" title="Supabase disabled">
              <span className="small">
                The configured key is a service_role / secret key. It must never be used in a browser, so the app refuses to use it and stores progress locally instead. Use the anon (public) key.
              </span>
            </Callout>
          )}
        </div>
        <div className="xsmall faint" style={{ textAlign: 'center' }}>
          Storage: {supabaseConfigured ? 'Supabase' : 'this browser (localStorage)'}
        </div>
      </div>
    </div>
  );
}
