import { useState } from 'react';
import { usePageTitle } from '../components/layout/AppShell.jsx';
import { useData } from '../data/store.jsx';
import { useSettings } from '../data/settings.jsx';
import { supabase, supabaseConfigured, supabaseKeyRejected, supabaseUrlHost } from '../data/supabaseClient.js';
import { Callout, ConfirmButton, Segmented, useToast } from '../components/ui/index.jsx';

function Row({ label, help, children }) {
  return (
    <div className="row-between" style={{ padding: '10px 0', borderBottom: '1px solid var(--border)', alignItems: 'flex-start' }}>
      <div style={{ maxWidth: 420 }}>
        <div className="small bold">{label}</div>
        {help && <div className="xsmall muted">{help}</div>}
      </div>
      <div>{children}</div>
    </div>
  );
}

function NumberInput({ value, onChange, min = 0, max = 20 }) {
  return (
    <input
      type="number"
      className="input"
      style={{ width: 80 }}
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange(Math.max(min, Math.min(max, Number(e.target.value) || 0)))}
    />
  );
}

export default function SettingsPage() {
  usePageTitle('Settings');
  const { settings, update } = useSettings();
  const { data, backend, actions, session, forceLocal } = useData();
  const { notify } = useToast();
  const [test, setTest] = useState(null);

  const testConnection = async () => {
    setTest({ state: 'running' });
    try {
      const [t, p] = await Promise.all([
        supabase.from('topics').select('id', { count: 'exact', head: true }),
        supabase.from('profiles').select('id').eq('id', session.profileId).maybeSingle(),
      ]);
      if (t.error) throw t.error;
      if (p.error) throw p.error;
      setTest({ state: 'ok', text: `Connected. ${t.count} topics in the catalogue; demo profile ${p.data ? 'exists' : 'not created yet'}.` });
    } catch (e) {
      setTest({ state: 'error', text: e.message || String(e) });
    }
  };

  const exportData = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), profile: session, backend, data }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dsa-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page" style={{ maxWidth: 860 }}>
      <div className="page-head">
        <div>
          <h1>Settings</h1>
          <p>Display and learning preferences are saved on this device. Learning progress is saved to {backend === 'supabase' ? 'Supabase' : 'this browser'}.</p>
        </div>
      </div>

      <div className="card mb-3">
        <h3 className="mb-2">Display</h3>
        <Row label="Theme">
          <Segmented
            ariaLabel="Theme"
            value={settings.theme}
            onChange={(v) => update({ theme: v })}
            options={[
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
              { value: 'system', label: 'System' },
            ]}
          />
        </Row>
        <Row label="Code editor" help="Monaco loads from a CDN. Use the plain editor when offline or on slow devices.">
          <Segmented
            ariaLabel="Editor"
            value={settings.editor}
            onChange={(v) => update({ editor: v })}
            options={[
              { value: 'monaco', label: 'Monaco' },
              { value: 'plain', label: 'Plain' },
            ]}
          />
        </Row>
        <Row label="Editor font size">
          <NumberInput value={settings.editorFontSize} min={11} max={20} onChange={(v) => update({ editorFontSize: v })} />
        </Row>
        <Row label="Default workspace language" help="Which editor tab opens first on problems.">
          <Segmented
            ariaLabel="Default language"
            value={settings.preferredLanguage}
            onChange={(v) => update({ preferredLanguage: v })}
            options={[
              { value: 'java', label: 'Java' },
              { value: 'javascript', label: 'JavaScript' },
            ]}
          />
        </Row>
      </div>

      <div className="card mb-3">
        <h3 className="mb-2">Learning</h3>
        <Row
          label="Hints in exercises"
          help="Adaptive: hints are available normally, hidden until a mistake when you are doing well, and offered sooner when you struggle. Always: hints always available. Minimal: hints only after a wrong attempt."
        >
          <Segmented
            ariaLabel="Hint mode"
            value={settings.hintMode}
            onChange={(v) => update({ hintMode: v })}
            options={[
              { value: 'adaptive', label: 'Adaptive' },
              { value: 'always', label: 'Always' },
              { value: 'minimal', label: 'Minimal' },
            ]}
          />
        </Row>
        <Row label="Daily target: lesson sections">
          <NumberInput value={settings.dailySections} min={1} onChange={(v) => update({ dailySections: v })} />
        </Row>
        <Row label="Daily target: problems">
          <NumberInput value={settings.dailyProblems} min={1} onChange={(v) => update({ dailyProblems: v })} />
        </Row>
        <Row label="Daily target: revision reviews">
          <NumberInput value={settings.dailyReviews} min={1} onChange={(v) => update({ dailyReviews: v })} />
        </Row>
      </div>

      <div className="card mb-3">
        <h3 className="mb-2">Data and storage</h3>
        <Row
          label="Progress storage"
          help={
            backend === 'supabase'
              ? `Supabase project ${supabaseUrlHost}, demo profile ${session.profileId}.`
              : forceLocal
                ? 'Supabase is configured but failed to load, so this session uses browser storage.'
                : 'No Supabase environment variables are set, so progress stays in this browser.'
          }
        >
          <span className="badge badge-info">{backend === 'supabase' ? 'Supabase' : 'Browser'}</span>
        </Row>
        {supabaseConfigured && (
          <Row label="Test Supabase connection" help="Reads the topic catalogue and the demo profile.">
            <button type="button" className="btn btn-sm" onClick={testConnection} disabled={test?.state === 'running'}>
              {test?.state === 'running' ? 'Testing…' : 'Run test'}
            </button>
          </Row>
        )}
        {test && test.state !== 'running' && (
          <div className="mt-2">
            <Callout tone={test.state === 'ok' ? 'tip' : 'danger'}>
              <span className="small">{test.text}</span>
            </Callout>
          </div>
        )}
        {supabaseKeyRejected && (
          <div className="mt-2">
            <Callout tone="danger" title="Privileged key rejected">
              <span className="small">VITE_SUPABASE_ANON_KEY contains a service_role/secret key. Replace it with the anon key and rotate the secret key in Supabase.</span>
            </Callout>
          </div>
        )}
        <Row label="Export progress" help="Download all of your progress as JSON (a personal backup).">
          <button type="button" className="btn btn-sm" onClick={exportData}>
            Export JSON
          </button>
        </Row>
        <Row label="Reset all progress" help="Deletes lesson progress, attempts, notes, bookmarks, revision schedule and assessments for this profile.">
          <ConfirmButton
            className="btn btn-sm btn-danger"
            confirmTitle="Reset all progress?"
            confirmText="This permanently deletes **all** of your recorded progress for this profile. Export a backup first if you might want it."
            confirmLabel="Delete everything"
            onConfirm={() => {
              actions.resetAll();
              notify('All progress was reset.', 'success');
            }}
          >
            Reset progress
          </ConfirmButton>
        </Row>
      </div>

      <Callout tone="warning" title="About the sign-in screen">
        <span className="small">
          The sign-in screen is a convenience, not security. With Supabase configured, Row Level Security limits the anon key to the single demo profile, but
          anyone who has the deployed URL (and therefore the public anon key) can read and modify that profile. Keep the deployment private, or add Supabase
          Auth as described in docs/SECURITY.md; the schema already uses UUID profile ids so auth.uid() can replace the demo id.
        </span>
      </Callout>
    </div>
  );
}
