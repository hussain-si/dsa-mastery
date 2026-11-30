// Renders a snapshot of algorithm state: variables, an array (with pointers,
// highlighted and dimmed cells), a map, a set, or binary rows.

function fmt(v) {
  if (v === null) return 'null';
  if (typeof v === 'string') return v;
  if (Array.isArray(v)) return `[${v.join(', ')}]`;
  return String(v);
}

export function ArrayView({ values, labels, highlight = [], ok = [], bad = [], dim = [], pointers = {}, name }) {
  const hl = new Set(highlight);
  const okSet = new Set(ok);
  const badSet = new Set(bad);
  const dimSet = new Set(dim);
  const ptrAt = {};
  for (const [p, idx] of Object.entries(pointers || {})) {
    if (idx == null) continue;
    (ptrAt[idx] = ptrAt[idx] || []).push(p);
  }
  return (
    <div>
      {name && <div className="xsmall muted mb-2">{name}</div>}
      <div className="arr" role="list" aria-label={name || 'array'}>
        {values.map((v, i) => (
          <div className="arr-cell" role="listitem" key={i}>
            <div className="arr-ptr">{ptrAt[i] ? ptrAt[i].join(',') : ''}</div>
            <div className={`arr-box ${okSet.has(i) ? 'ok' : badSet.has(i) ? 'bad' : hl.has(i) ? 'hl' : ''} ${dimSet.has(i) ? 'dim' : ''}`}>
              {fmt(v)}
            </div>
            <div className="arr-idx">{labels ? labels[i] : i}</div>
          </div>
        ))}
        {values.length === 0 && <span className="xsmall muted">(empty)</span>}
      </div>
    </div>
  );
}

export function MapView({ entries = [], added, changed, keyLabel = 'key', valueLabel = 'value', name = 'map' }) {
  return (
    <div>
      <div className="xsmall muted mb-2">{name}</div>
      <div className="kv-table">
        <div className="kv-row head">
          <span>{keyLabel}</span>
          <span>{valueLabel}</span>
        </div>
        {entries.length === 0 && (
          <div className="kv-row">
            <span className="faint">{'{ }'}</span>
            <span className="faint">empty</span>
          </div>
        )}
        {entries.map(([k, v]) => (
          <div key={String(k)} className={`kv-row ${String(k) === String(added) ? 'added' : String(k) === String(changed) ? 'changed' : ''}`}>
            <span>{fmt(k)}</span>
            <span>{fmt(v)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SetView({ values = [], added, name = 'set' }) {
  return (
    <div>
      <div className="xsmall muted mb-2">{name}</div>
      <div className="chips">
        {values.length === 0 && <span className="xsmall faint">{'{ }'} empty</span>}
        {values.map((v) => (
          <span key={String(v)} className={`chip ${String(v) === String(added) ? 'added' : ''}`}>
            {fmt(v)}
          </span>
        ))}
      </div>
    </div>
  );
}

export function VarsView({ vars, prev }) {
  if (!vars || !Object.keys(vars).length) return null;
  return (
    <div className="vars" aria-label="variables">
      {Object.entries(vars).map(([k, v]) => (
        <span key={k} className={`var ${prev && prev[k] !== undefined && prev[k] !== v ? 'changed' : ''}`}>
          <b>{k} =</b> {fmt(v)}
        </span>
      ))}
    </div>
  );
}

export function BitRowsView({ rows = [], width = 8 }) {
  return (
    <div className="bits">
      {rows.map((r, i) => (
        <div className="bit-row" key={i}>
          <span className="bit-label">{r.label}</span>
          {toBits(r.value, width).map((b, j) => (
            <span key={j} className={`bit ${b ? 'one' : ''} ${r.hl?.includes(width - 1 - j) ? 'col-hl' : ''}`}>
              {b}
            </span>
          ))}
          <span className="bit-dec">= {r.value}</span>
        </div>
      ))}
    </div>
  );
}

export function toBits(value, width = 8) {
  const out = [];
  for (let i = width - 1; i >= 0; i--) out.push((value >>> i) & 1);
  return out;
}

export default function StateView({ state, prevVars }) {
  if (!state) return null;
  return (
    <div className="stack">
      {state.vars && <VarsView vars={state.vars} prev={prevVars} />}
      {state.array && <ArrayView {...state.array} />}
      {state.array2 && <ArrayView {...state.array2} />}
      {state.map && <MapView {...state.map} />}
      {state.set && <SetView {...state.set} />}
      {state.bits && <BitRowsView {...state.bits} />}
    </div>
  );
}
