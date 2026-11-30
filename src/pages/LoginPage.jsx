import { useState } from 'react';
import {
  EMAIL_RE,
  LOGIN_MODE,
  browserSetupBlocked,
  configError,
  createBrowserLogin,
  getCredential,
  passwordProblem,
  signIn,
} from '../data/auth.js';
import { supabaseConfigured, supabaseKeyRejected } from '../data/supabaseClient.js';
import { Callout } from '../components/ui/index.jsx';

function PasswordInput({ id, value, onChange, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <div className="input-with-action">
      <input
        id={id}
        className="input"
        type={show ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        required
        maxLength={200}
      />
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}>
        {show ? 'Hide' : 'Show'}
      </button>
    </div>
  );
}

function SignInForm({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [forgot, setForgot] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const r = await signIn(email, password, remember);
      if (r.ok) onLogin(r.session);
      else {
        setError(r.error);
        setPassword('');
      }
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="stack-sm" noValidate>
      <h1 style={{ fontSize: 'var(--fs-xl)' }}>Sign in</h1>
      <label className="label" htmlFor="email">
        Email
      </label>
      <input id="email" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required autoFocus />
      <label className="label" htmlFor="password">
        Password
      </label>
      <PasswordInput id="password" value={password} onChange={setPassword} autoComplete="current-password" />
      <label className="row small" style={{ gap: 6 }}>
        <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Keep me signed in for 30 days
      </label>
      {error && (
        <div className="small" role="alert" style={{ color: 'var(--danger)' }}>
          {error}
        </div>
      )}
      <button type="submit" className="btn btn-primary btn-block mt-1" disabled={busy || !email || !password}>
        {busy ? 'Signing in…' : 'Sign in'}
      </button>
      <button type="button" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start', paddingLeft: 0 }} onClick={() => setForgot((f) => !f)} aria-expanded={forgot}>
        Forgot password?
      </button>
      {forgot && (
        <div className="small muted">
          {LOGIN_MODE === 'configured' ? (
            <>
              This login is set by the deployment. Run <code>npm run hash-password</code> to create a new hash, put it in <code>VITE_LOGIN_PASSWORD_HASH</code>{' '}
              (in <code>.env.local</code> and in Vercel&apos;s Environment Variables), then restart or redeploy.
            </>
          ) : (
            <>
              The login is stored only in this browser, as a salted hash, so it cannot be emailed to you. To reset it, delete the <code>dsa.login.v1</code> entry
              under this site&apos;s Local Storage (browser developer tools → Application) and reload. Your progress is kept.
            </>
          )}
        </div>
      )}
    </form>
  );
}

function CreateLoginForm({ onLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    const problem = !EMAIL_RE.test(email.trim()) ? 'Enter a valid email address.' : passwordProblem(password) || (password !== confirm ? 'The passwords do not match.' : null);
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    setError('');
    try {
      onLogin(await createBrowserLogin({ name, email, password, remember }));
    } catch (err) {
      setError(err.message || String(err));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="stack-sm" noValidate>
      <div>
        <h1 style={{ fontSize: 'var(--fs-xl)' }}>Create your login</h1>
        <p className="small muted mt-1">First time here. Choose the email and password you will sign in with on this browser.</p>
      </div>
      <label className="label" htmlFor="name">
        Your name <span className="faint">(optional)</span>
      </label>
      <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="nickname" maxLength={40} />
      <label className="label" htmlFor="email">
        Email
      </label>
      <input id="email" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required autoFocus />
      <label className="label" htmlFor="password">
        Password <span className="faint">(at least 8 characters)</span>
      </label>
      <PasswordInput id="password" value={password} onChange={setPassword} autoComplete="new-password" />
      <label className="label" htmlFor="confirm">
        Confirm password
      </label>
      <PasswordInput id="confirm" value={confirm} onChange={setConfirm} autoComplete="new-password" />
      <label className="row small" style={{ gap: 6 }}>
        <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Keep me signed in for 30 days
      </label>
      {error && (
        <div className="small" role="alert" style={{ color: 'var(--danger)' }}>
          {error}
        </div>
      )}
      <button type="submit" className="btn btn-primary btn-block mt-1" disabled={busy}>
        {busy ? 'Creating…' : 'Create login'}
      </button>
    </form>
  );
}

function SetupNeeded({ title, children }) {
  return (
    <div className="stack-sm">
      <h1 style={{ fontSize: 'var(--fs-xl)' }}>{title}</h1>
      <div className="small">{children}</div>
    </div>
  );
}

export default function LoginPage({ onLogin }) {
  const cred = getCredential();

  let body;
  if (configError) {
    body = (
      <SetupNeeded title="Sign-in is misconfigured">
        <p>{configError}</p>
      </SetupNeeded>
    );
  } else if (browserSetupBlocked) {
    body = (
      <SetupNeeded title="Sign-in is not set up for this deployment">
        <p>This site stores progress in Supabase, so it needs a fixed login instead of letting each visitor create one.</p>
        <ol className="mt-2">
          <li>
            On your computer, run <code>npm run hash-password -- you@example.com</code> and type a password (or copy the lines from{' '}
            <b>Settings → Account</b> in your local app).
          </li>
          <li>
            Add <code>VITE_LOGIN_EMAIL</code> and <code>VITE_LOGIN_PASSWORD_HASH</code> in Vercel → Project → Settings → Environment Variables.
          </li>
          <li>Redeploy.</li>
        </ol>
      </SetupNeeded>
    );
  } else if (cred) {
    body = <SignInForm onLogin={onLogin} />;
  } else {
    body = <CreateLoginForm onLogin={onLogin} />;
  }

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
          {body}
          <details className="login-note">
            <summary className="xsmall muted">This sign-in is not real security</summary>
            <p className="xsmall muted mt-1">
              The check runs in your browser and does not use Supabase Auth. It keeps casual visitors out of the screens, but someone with technical skill can
              bypass it, and {supabaseConfigured ? 'the Supabase data is reachable with the public key in the page' : 'progress stays in this browser'}. Your
              password is never sent anywhere and never stored in plain text, only as a salted hash. See docs/SECURITY.md for real protection options.
            </p>
          </details>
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
