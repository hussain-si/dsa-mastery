import { useState } from 'react';
import CodeBlock from '../code/CodeBlock.jsx';
import { Segmented } from '../ui/index.jsx';

// Mirrors java.lang.String.hashCode() and java.util.HashMap.hash(), so bucket
// indexes match what a real HashMap<String, ?> would compute.
export function javaStringHash(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return h;
}
const spread = (h) => h ^ (h >>> 16);
const bucketOf = (key, cap) => spread(javaStringHash(key)) & (cap - 1);

function build(entries, cap) {
  const buckets = Array.from({ length: cap }, () => []);
  for (const e of entries) buckets[bucketOf(e.k, cap)].push(e);
  return buckets;
}

const START_MAP = [
  { k: 'apple', v: 3 },
  { k: 'banana', v: 5 },
];
const START_SET = [{ k: 'apple' }, { k: 'kiwi' }];

/**
 * Interactive HashMap / HashSet. Each operation shows the equivalent Java
 * call, its return value, the updated contents, and the hash/bucket steps.
 */
export default function MapLab({ mode: initialMode = 'map' }) {
  const [mode, setMode] = useState(initialMode);
  const isSet = mode === 'set';
  const [entries, setEntries] = useState(isSet ? START_SET : START_MAP);
  const [cap, setCap] = useState(16);
  const [key, setKey] = useState('cherry');
  const [val, setVal] = useState('7');
  const [log, setLog] = useState([]);
  const [focus, setFocus] = useState(null); // { bucket, key, kind }

  const switchMode = (m) => {
    setMode(m);
    setEntries(m === 'set' ? START_SET : START_MAP);
    setCap(16);
    setLog([]);
    setFocus(null);
  };

  const record = (java, ret, explain, b, kind) => {
    setLog((l) => [{ java, ret, explain }, ...l].slice(0, 8));
    setFocus({ bucket: b, key, kind });
  };

  const hashSteps = (k) => {
    const h = javaStringHash(k);
    const b = bucketOf(k, cap);
    return { h, b, text: `"${k}".hashCode() = ${h} → spread and mask with (${cap} - 1) → bucket ${b}` };
  };

  const find = (k) => entries.find((e) => e.k === k);
  const name = isSet ? 'set' : 'map';

  const run = (op) => {
    const k = key;
    if (!k) return;
    const v = Number.parseInt(val, 10);
    const { b, text } = hashSteps(k);
    const existing = find(k);
    const bucketMates = entries.filter((e) => e.k !== k && bucketOf(e.k, cap) === b);
    const collision = bucketMates.length ? ` The bucket already holds ${bucketMates.map((e) => `"${e.k}"`).join(', ')} (a collision); equals() tells the keys apart.` : '';
    switch (op) {
      case 'put': {
        if (Number.isNaN(v)) return record(`${name}.put("${k}", ${val})`, 'compile error', 'Value must be an integer for Map<String, Integer>.', null, 'err');
        let next;
        if (existing) {
          next = entries.map((e) => (e.k === k ? { k, v } : e));
          record(`${name}.put("${k}", ${v})`, String(existing.v), `${text}. Key found, so the value ${existing.v} is replaced by ${v}. put returns the old value.${collision}`, b, 'changed');
        } else {
          next = [...entries, { k, v }];
          record(`${name}.put("${k}", ${v})`, 'null', `${text}. Key not found, so a new entry is added. put returns null.${collision}`, b, 'added');
        }
        if (next.length > cap * 0.75) {
          const newCap = cap * 2;
          setCap(newCap);
          setLog((l) => [{ java: '// resize', ret: '', explain: `Size ${next.length} exceeds ${cap} × 0.75 = ${cap * 0.75}. The table doubles to ${newCap} buckets and every entry is placed again.` }, ...l]);
        }
        setEntries(next);
        return undefined;
      }
      case 'add': {
        if (existing) return record(`set.add("${k}")`, 'false', `${text}. "${k}" is already in the set, so nothing changes. add returns false.`, b, 'found');
        const next = [...entries, { k }];
        if (next.length > cap * 0.75) setCap(cap * 2);
        setEntries(next);
        return record(`set.add("${k}")`, 'true', `${text}. Not present, so it is added. add returns true.${collision}`, b, 'added');
      }
      case 'get':
        return record(`${name}.get("${k}")`, existing ? String(existing.v) : 'null', `${text}. ${existing ? `Found "${k}" in that bucket.` : 'No matching key in that bucket, so get returns null.'}`, b, existing ? 'found' : 'missing');
      case 'getOrDefault':
        return record(`${name}.getOrDefault("${k}", 0)`, existing ? String(existing.v) : '0', `${text}. ${existing ? 'Found, so its value is returned.' : 'Missing, so the default 0 is returned. The map is not changed.'}`, b, existing ? 'found' : 'missing');
      case 'containsKey':
      case 'contains':
        return record(`${name}.${op}("${k}")`, String(Boolean(existing)), `${text}. Only that bucket is checked: O(1) on average.`, b, existing ? 'found' : 'missing');
      case 'replace': {
        if (Number.isNaN(v)) return undefined;
        if (!existing) return record(`map.replace("${k}", ${v})`, 'null', `${text}. Key missing: replace does nothing (unlike put).`, b, 'missing');
        setEntries(entries.map((e) => (e.k === k ? { k, v } : e)));
        return record(`map.replace("${k}", ${v})`, String(existing.v), `${text}. Key exists, so its value is updated.`, b, 'changed');
      }
      case 'remove': {
        if (!existing) return record(`${name}.remove("${k}")`, isSet ? 'false' : 'null', `${text}. Nothing to remove.`, b, 'missing');
        setEntries(entries.filter((e) => e.k !== k));
        return record(`${name}.remove("${k}")`, isSet ? 'true' : String(existing.v), `${text}. Entry removed.`, b, 'removed');
      }
      default:
        return undefined;
    }
  };

  const reset = () => {
    setEntries(isSet ? START_SET : START_MAP);
    setCap(16);
    setLog([]);
    setFocus(null);
  };

  const buckets = build(entries, cap);
  const ops = isSet ? ['add', 'contains', 'remove'] : ['put', 'get', 'getOrDefault', 'containsKey', 'replace', 'remove'];

  return (
    <div className="viz">
      <div className="viz-head">
        <span className="small bold">{isSet ? 'HashSet<String>' : 'HashMap<String, Integer>'} lab</span>
        <span className="row">
          <Segmented
            ariaLabel="Structure"
            value={mode}
            onChange={switchMode}
            options={[
              { value: 'map', label: 'HashMap' },
              { value: 'set', label: 'HashSet' },
            ]}
          />
          <button type="button" className="btn btn-sm" onClick={reset}>
            Reset
          </button>
        </span>
      </div>
      <div className="viz-body stack">
        <div className="row">
          <label className="small bold" htmlFor="ml-key">
            {isSet ? 'Element' : 'Key'}
          </label>
          <input id="ml-key" className="input input-code" style={{ width: 130 }} value={key} onChange={(e) => setKey(e.target.value)} />
          {!isSet && (
            <>
              <label className="small bold" htmlFor="ml-val">
                Value
              </label>
              <input id="ml-val" className="input input-code" style={{ width: 80 }} value={val} onChange={(e) => setVal(e.target.value)} />
            </>
          )}
        </div>
        <div className="row">
          {ops.map((op) => (
            <button key={op} type="button" className="btn btn-sm" onClick={() => run(op)} disabled={!key}>
              {op}()
            </button>
          ))}
        </div>

        {log[0] && (
          <div className="stack-sm">
            <CodeBlock code={`${log[0].java};${log[0].ret !== '' ? `  // returns ${log[0].ret}` : ''}`} copyable={false} showLineNumbers={false} />
            <div className="small">{log[0].explain}</div>
          </div>
        )}

        <div className="grid grid-2" style={{ alignItems: 'start' }}>
          <div>
            <div className="xsmall muted mb-2">
              Contents · size() = {entries.length}
            </div>
            <div className="kv-table">
              <div className="kv-row head">
                <span>{isSet ? 'element' : 'key'}</span>
                <span>{isSet ? 'bucket' : 'value'}</span>
              </div>
              {entries.length === 0 && (
                <div className="kv-row">
                  <span className="faint">empty</span>
                  <span />
                </div>
              )}
              {entries.map((e) => (
                <div key={e.k} className={`kv-row ${focus?.key === e.k && focus.kind === 'added' ? 'added' : focus?.key === e.k && focus.kind === 'changed' ? 'changed' : ''}`}>
                  <span>"{e.k}"</span>
                  <span>{isSet ? bucketOf(e.k, cap) : e.v}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="xsmall muted mb-2">
              Buckets (capacity {cap}, resize above {cap * 0.75} entries)
            </div>
            <div className="buckets">
              {buckets.map((list, i) =>
                list.length || focus?.bucket === i ? (
                  <div key={i} className={`bucket ${focus?.bucket === i ? 'hl' : ''}`}>
                    <div className="bucket-idx">[{i}]</div>
                    {list.map((e) => (
                      <span key={e.k} className="bucket-node">
                        {isSet ? e.k : `${e.k}=${e.v}`}
                      </span>
                    ))}
                  </div>
                ) : null,
              )}
            </div>
            <div className="xsmall faint mt-2">Empty buckets are hidden. Highlighted: the bucket the last operation looked at.</div>
          </div>
        </div>

        {log.length > 1 && (
          <details>
            <summary className="small muted">Operation history</summary>
            <ul className="small mono" style={{ marginTop: 6 }}>
              {log.slice(1).map((l, i) => (
                <li key={i}>
                  {l.java}
                  {l.ret !== '' && ` → ${l.ret}`}
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </div>
  );
}
