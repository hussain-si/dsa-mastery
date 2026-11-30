import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageTitle } from '../components/layout/AppShell.jsx';
import { useData } from '../data/store.jsx';
import { MODULES, PROBLEMS, PROBLEM_BY_ID, TOPIC_BY_ID } from '../content/index.js';
import { ConfirmButton, EmptyState, Rich, Tabs } from '../components/ui/index.jsx';
import { formatRelative } from '../lib/dates.js';

const blank = { id: null, title: '', body: '', topicId: '', problemId: '' };

function Editor({ note, onDone }) {
  const { actions } = useData();
  const [n, setN] = useState(note);
  const save = () => {
    actions.saveNote({ ...n, id: n.id || undefined, title: n.title.trim() || 'Untitled note', topicId: n.topicId || null, problemId: n.problemId || null });
    onDone();
  };
  return (
    <div className="card stack-sm">
      <input className="input" placeholder="Title" value={n.title} onChange={(e) => setN({ ...n, title: e.target.value })} aria-label="Note title" />
      <div className="row">
        <select className="select" style={{ width: 'auto' }} value={n.topicId || ''} onChange={(e) => setN({ ...n, topicId: e.target.value })} aria-label="Topic">
          <option value="">No topic</option>
          {MODULES.map((m) => (
            <option key={m.topicId} value={m.topicId}>
              {m.title}
            </option>
          ))}
        </select>
        <select className="select" style={{ width: 'auto' }} value={n.problemId || ''} onChange={(e) => setN({ ...n, problemId: e.target.value })} aria-label="Problem">
          <option value="">No problem</option>
          {PROBLEMS.filter((p) => !p.assessmentOnly).map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      </div>
      <textarea
        className="textarea"
        rows={10}
        placeholder={'Write in plain text. Supports **bold**, `code` and "- " lists.'}
        value={n.body}
        onChange={(e) => setN({ ...n, body: e.target.value })}
        aria-label="Note body"
      />
      <div className="row">
        <button type="button" className="btn btn-primary btn-sm" onClick={save} disabled={!n.body.trim() && !n.title.trim()}>
          Save note
        </button>
        <button type="button" className="btn btn-sm" onClick={onDone}>
          Cancel
        </button>
      </div>
    </div>
  );
}

export default function NotesPage() {
  usePageTitle('My Notes');
  const { data, actions } = useData();
  const [tab, setTab] = useState('notes');
  const [editing, setEditing] = useState(null);
  const [q, setQ] = useState('');
  const [topic, setTopic] = useState('all');

  const notes = useMemo(
    () =>
      data.notes.filter(
        (n) => (topic === 'all' || n.topicId === topic) && (!q || `${n.title} ${n.body}`.toLowerCase().includes(q.toLowerCase())),
      ),
    [data.notes, q, topic],
  );

  return (
    <div className="page" style={{ maxWidth: 1000 }}>
      <div className="page-head">
        <div>
          <h1>My Notes</h1>
          <p>Your own explanations, mistakes to remember and bookmarked material.</p>
        </div>
        {tab === 'notes' && !editing && (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setEditing(blank)}>
            New note
          </button>
        )}
      </div>
      <Tabs
        active={tab}
        onChange={setTab}
        ariaLabel="Notes sections"
        tabs={[
          { id: 'notes', label: 'Notes', count: data.notes.length },
          { id: 'bookmarks', label: 'Bookmarks', count: data.bookmarks.length },
        ]}
      />
      {tab === 'notes' && (
        <div className="stack">
          {editing && <Editor note={editing} onDone={() => setEditing(null)} />}
          {!editing && (
            <div className="row">
              <input className="input grow" placeholder="Search notes" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search notes" />
              <select className="select" style={{ width: 'auto' }} value={topic} onChange={(e) => setTopic(e.target.value)} aria-label="Filter by topic">
                <option value="all">All topics</option>
                {MODULES.map((m) => (
                  <option key={m.topicId} value={m.topicId}>
                    {m.title}
                  </option>
                ))}
              </select>
            </div>
          )}
          {!editing && notes.length === 0 && (
            <EmptyState title={data.notes.length ? 'No notes match' : 'No notes yet'}>
              {data.notes.length ? 'Try another search.' : 'Write notes here or use “Quick note” on any lesson page.'}
            </EmptyState>
          )}
          {!editing &&
            notes.map((n) => (
              <div key={n.id} className="card">
                <div className="row-between">
                  <h3>{n.title}</h3>
                  <div className="row">
                    <span className="xsmall faint">{formatRelative(n.updatedAt)}</span>
                    <button type="button" className="btn btn-sm" onClick={() => setEditing({ ...blank, ...n, topicId: n.topicId || '', problemId: n.problemId || '' })}>
                      Edit
                    </button>
                    <ConfirmButton
                      className="btn btn-sm btn-danger"
                      confirmTitle="Delete note?"
                      confirmText={`“${n.title}” will be deleted permanently.`}
                      confirmLabel="Delete"
                      onConfirm={() => actions.deleteNote(n.id)}
                    >
                      Delete
                    </ConfirmButton>
                  </div>
                </div>
                <div className="row xsmall mt-1">
                  {n.topicId && <Link to={`/learn/${n.topicId}`}>{TOPIC_BY_ID[n.topicId]?.title}</Link>}
                  {n.problemId && <Link to={`/practice/${n.problemId}`}>{PROBLEM_BY_ID[n.problemId]?.title}</Link>}
                </div>
                <Rich md={n.body} className="mt-2 small" />
              </div>
            ))}
        </div>
      )}
      {tab === 'bookmarks' && (
        <div>
          {data.bookmarks.length === 0 ? (
            <EmptyState title="No bookmarks">Use the ☆ Bookmark button on a lesson or problem.</EmptyState>
          ) : (
            <ul className="list card">
              {data.bookmarks.map((b) => {
                const isProblem = b.itemType === 'problem';
                const title = isProblem ? PROBLEM_BY_ID[b.itemId]?.title : TOPIC_BY_ID[b.itemId]?.title;
                return (
                  <li key={`${b.itemType}:${b.itemId}`}>
                    <span className="badge">{isProblem ? 'problem' : 'lesson'}</span>
                    <Link className="grow" to={isProblem ? `/practice/${b.itemId}` : `/learn/${b.itemId}`}>
                      {title || b.itemId}
                    </Link>
                    <span className="xsmall faint">{formatRelative(b.createdAt)}</span>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => actions.toggleBookmark(b.itemType, b.itemId)}>
                      Remove
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
