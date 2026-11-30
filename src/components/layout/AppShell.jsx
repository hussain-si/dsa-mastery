import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useData } from '../../data/store.jsx';
import { useSettings } from '../../data/settings.jsx';
import { sortedDue } from '../../data/selectors/revision.js';
import { searchContent } from '../../content/index.js';
import { supabaseUrlHost } from '../../data/supabaseClient.js';

const NAV = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/roadmap', label: 'DSA Roadmap' },
  { to: '/learn', label: 'Learn Concepts' },
  { to: '/practice', label: 'Practice Problems' },
  { to: '/solutions', label: 'Solution Explorer' },
  { to: '/playground', label: 'Code Playground' },
  { to: '/revision', label: 'Revision Center', badge: 'due' },
  { to: '/notes', label: 'My Notes' },
  { to: '/analytics', label: 'Progress Analytics' },
  { to: '/settings', label: 'Settings' },
];

const TitleContext = createContext({ setTitle: () => {} });

export function usePageTitle(title) {
  const { setTitle } = useContext(TitleContext);
  useEffect(() => {
    setTitle(title);
    document.title = title ? `${title} · DSA Mastery` : 'DSA Mastery';
  }, [title, setTitle]);
}

function Search() {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const results = useMemo(() => searchContent(q), [q]);
  const box = useRef(null);

  useEffect(() => {
    const onDoc = (e) => !box.current?.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const go = (to) => {
    navigate(to);
    setQ('');
    setOpen(false);
  };

  return (
    <div ref={box} style={{ position: 'relative', width: 'min(280px, 40vw)' }}>
      <input
        className="input"
        type="search"
        placeholder="Search lessons and problems"
        aria-label="Search lessons and problems"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && results[0]) go(results[0].to);
          if (e.key === 'Escape') setOpen(false);
        }}
        style={{ height: 30, fontSize: 13 }}
      />
      {open && q.trim() && (
        <div
          className="card card-flush"
          style={{ position: 'absolute', top: 34, left: 0, right: 0, zIndex: 50, boxShadow: 'var(--shadow-md)', maxHeight: 360, overflowY: 'auto' }}
        >
          {results.length === 0 ? (
            <div className="small muted" style={{ padding: 10 }}>
              No matches.
            </div>
          ) : (
            results.map((r) => (
              <button
                key={r.kind + r.id}
                type="button"
                className="outline-item"
                style={{ borderRadius: 0, padding: '7px 10px' }}
                onClick={() => go(r.to)}
              >
                <span className="badge" style={{ minWidth: 58, justifyContent: 'center' }}>
                  {r.kind}
                </span>
                <span className="grow" style={{ color: 'var(--text)' }}>
                  {r.title}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default function AppShell({ children, onSignOut }) {
  const [title, setTitle] = useState('');
  const [open, setOpen] = useState(false);
  const { data, backend, session, forceLocal } = useData();
  const { settings, update, resolvedTheme } = useSettings();
  const location = useLocation();
  const due = data ? sortedDue(data.revisionItems).length : 0;
  const ctx = useMemo(() => ({ setTitle }), []);

  useEffect(() => setOpen(false), [location.pathname]);

  const toggleTheme = () => update({ theme: resolvedTheme === 'dark' ? 'light' : 'dark' });

  return (
    <TitleContext.Provider value={ctx}>
      <div className="shell">
        <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Main navigation">
          <NavLink to="/" className="sidebar-brand">
            <span className="brand-mark">{'{}'}</span>
            DSA Mastery
          </NavLink>
          <nav className="sidebar-nav">
            {NAV.map((item, i) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <span className="nav-index">{String(i + 1).padStart(2, '0')}</span>
                <span>{item.label}</span>
                {item.badge === 'due' && due > 0 && <span className="nav-count">{due}</span>}
              </NavLink>
            ))}
          </nav>
          <div className="sidebar-footer">
            <div className="bold" style={{ color: 'var(--text)' }} title={session.email}>
              {session.displayName}
            </div>
            <div title={backend === 'supabase' ? supabaseUrlHost : 'Progress is saved in this browser only'}>
              Storage: {backend === 'supabase' ? 'Supabase' : forceLocal ? 'This browser (fallback)' : 'This browser'}
            </div>
            <button type="button" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0 }} onClick={onSignOut}>
              Sign out
            </button>
          </div>
        </aside>
        <div className={`backdrop ${open ? 'show' : ''}`} onClick={() => setOpen(false)} />
        <div className="app-main">
          <header className="topbar">
            <button type="button" className="btn btn-icon menu-btn" aria-label="Open navigation" onClick={() => setOpen(true)}>
              ☰
            </button>
            <div className="topbar-title">{title}</div>
            <div className="topbar-spacer" />
            <Search />
            <button
              type="button"
              className="btn btn-sm"
              onClick={toggleTheme}
              aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
              title={settings.theme === 'system' ? 'Following system theme' : ''}
            >
              {resolvedTheme === 'dark' ? 'Light' : 'Dark'}
            </button>
          </header>
          {children}
        </div>
      </div>
    </TitleContext.Provider>
  );
}
