import { useMemo, useState } from 'react';
import { ArrayView } from '../lesson/StateView.jsx';

const PRESETS = [
  [2, 5, 8, 12, 16, 23, 38, 56, 72, 91],
  [1, 3, 4, 7, 9, 11, 15, 20],
  [-8, -3, 0, 4, 6, 10, 14, 19, 25, 31, 40],
];

/**
 * Binary search, decided by the learner: at each step they choose where the
 * target must be. Wrong choices get an explanation instead of a red X.
 */
export function BinarySearchLab() {
  const [preset, setPreset] = useState(0);
  const arr = PRESETS[preset];
  const [target, setTarget] = useState(23);
  const [lo, setLo] = useState(0);
  const [hi, setHi] = useState(arr.length - 1);
  const [log, setLog] = useState([]);
  const [done, setDone] = useState(null);
  const [msg, setMsg] = useState(null);

  const mid = lo + Math.floor((hi - lo) / 2);
  const reset = (p = preset, t = target) => {
    setLo(0);
    setHi(PRESETS[p].length - 1);
    setLog([]);
    setDone(null);
    setMsg(null);
    setTarget(t);
  };

  const decide = (choice) => {
    if (done) return;
    if (lo > hi) return;
    const v = arr[mid];
    const correct = v === target ? 'found' : v < target ? 'right' : 'left';
    if (choice !== correct) {
      const why =
        correct === 'found'
          ? `arr[mid] = ${v} equals the target. Stop here.`
          : correct === 'right'
            ? `arr[mid] = ${v} is less than ${target}. Because the array is sorted, everything at or left of mid is also smaller, so the target can only be to the right.`
            : `arr[mid] = ${v} is greater than ${target}. Everything at or right of mid is also larger, so the target can only be to the left.`;
      setMsg({ ok: false, text: `Not that way. ${why}` });
      return;
    }
    setMsg({ ok: true, text: correct === 'found' ? `Found ${target} at index ${mid}.` : `Correct: discard ${correct === 'right' ? `indexes ${lo}..${mid}` : `indexes ${mid}..${hi}`}.` });
    const entry = { lo, hi, mid, v, action: correct };
    setLog((l) => [...l, entry]);
    if (correct === 'found') {
      setDone({ found: true, index: mid, steps: log.length + 1 });
      return;
    }
    const nlo = correct === 'right' ? mid + 1 : lo;
    const nhi = correct === 'left' ? mid - 1 : hi;
    setLo(nlo);
    setHi(nhi);
    if (nlo > nhi) setDone({ found: false, steps: log.length + 1 });
  };

  const dim = arr.map((_, i) => i).filter((i) => i < lo || i > hi);
  const finished = Boolean(done);

  return (
    <div className="viz">
      <div className="viz-head">
        <span className="small bold">Binary search: you decide each step</span>
        <span className="row">
          <select
            className="select"
            style={{ width: 'auto' }}
            value={preset}
            aria-label="Array preset"
            onChange={(e) => {
              const p = Number(e.target.value);
              setPreset(p);
              reset(p, PRESETS[p][Math.floor(PRESETS[p].length * 0.6)]);
            }}
          >
            {PRESETS.map((p, i) => (
              <option key={i} value={i}>
                Array {i + 1}
              </option>
            ))}
          </select>
          <label className="small" htmlFor="bs-t">
            target
          </label>
          <input id="bs-t" type="number" className="input input-code" style={{ width: 80 }} value={target} onChange={(e) => reset(preset, Number(e.target.value))} />
          <button type="button" className="btn btn-sm" onClick={() => reset()}>
            Restart
          </button>
        </span>
      </div>
      <div className="viz-body stack">
        <ArrayView
          values={arr}
          dim={dim}
          highlight={!finished && lo <= hi ? [mid] : []}
          ok={done?.found ? [done.index] : []}
          pointers={finished ? {} : { lo, hi, mid }}
        />
        {!finished && lo <= hi && (
          <>
            <div className="small mono">
              lo = {lo}, hi = {hi}, mid = lo + (hi - lo) / 2 = {mid}, arr[mid] = {arr[mid]}
            </div>
            <div className="row">
              <button type="button" className="btn btn-sm" onClick={() => decide('left')}>
                Target is left: hi = mid - 1
              </button>
              <button type="button" className="btn btn-sm" onClick={() => decide('found')}>
                Found: return mid
              </button>
              <button type="button" className="btn btn-sm" onClick={() => decide('right')}>
                Target is right: lo = mid + 1
              </button>
            </div>
          </>
        )}
        {msg && <div className={`feedback ${msg.ok ? 'correct' : 'wrong'}`}>{msg.text}</div>}
        {done && (
          <div className="callout tip">
            {done.found
              ? `Found in ${done.steps} step${done.steps === 1 ? '' : 's'}. A linear scan would need ${done.index + 1} comparison${done.index ? 's' : ''}. For n elements binary search needs at most ⌊log₂ n⌋ + 1 = ${Math.floor(Math.log2(arr.length)) + 1} steps.`
              : `lo (${lo}) > hi (${hi}): the search space is empty, so ${target} is not in the array. Return -1. Note that lo = ${lo} is exactly where ${target} would be inserted.`}
          </div>
        )}
        {log.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>step</th>
                  <th>lo</th>
                  <th>hi</th>
                  <th>mid</th>
                  <th>arr[mid]</th>
                  <th>decision</th>
                </tr>
              </thead>
              <tbody>
                {log.map((l, i) => (
                  <tr key={i}>
                    <td className="mono">{i + 1}</td>
                    <td className="mono">{l.lo}</td>
                    <td className="mono">{l.hi}</td>
                    <td className="mono">{l.mid}</td>
                    <td className="mono">{l.v}</td>
                    <td className="small">{l.action === 'found' ? 'found' : l.action === 'right' ? 'go right' : 'go left'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

const TP_PRESETS = [
  { arr: [1, 3, 4, 6, 8, 11, 14], target: 14 },
  { arr: [2, 4, 7, 9, 13, 15, 20], target: 22 },
  { arr: [-4, -1, 0, 3, 5, 9], target: 4 },
];

/** Two pointers on a sorted array: the learner moves the pointers. */
export function TwoPointersLab() {
  const [preset, setPreset] = useState(0);
  const { arr, target } = TP_PRESETS[preset];
  const [l, setL] = useState(0);
  const [r, setR] = useState(arr.length - 1);
  const [msg, setMsg] = useState(null);
  const [steps, setSteps] = useState(0);
  const [done, setDone] = useState(null);

  const sum = arr[l] + arr[r];
  const restart = (p = preset) => {
    setPreset(p);
    setL(0);
    setR(TP_PRESETS[p].arr.length - 1);
    setMsg(null);
    setSteps(0);
    setDone(null);
  };

  const pairs = useMemo(() => (arr.length * (arr.length - 1)) / 2, [arr]);

  const act = (choice) => {
    if (done || l >= r) return;
    const correct = sum === target ? 'found' : sum < target ? 'left' : 'right';
    if (choice !== correct) {
      const why =
        correct === 'found'
          ? `${arr[l]} + ${arr[r]} = ${target}. That is the answer.`
          : correct === 'left'
            ? `The sum ${sum} is too small. Moving right inward would make it even smaller (arr[right] only decreases). Only moving left forward can increase it.`
            : `The sum ${sum} is too big. Moving left forward would make it bigger. Only moving right backward can decrease it.`;
      setMsg({ ok: false, text: why });
      return;
    }
    setSteps((s) => s + 1);
    if (correct === 'found') {
      setDone({ found: true });
      setMsg({ ok: true, text: `Found: indexes ${l} and ${r} (${arr[l]} + ${arr[r]} = ${target}).` });
      return;
    }
    const nl = correct === 'left' ? l + 1 : l;
    const nr = correct === 'right' ? r - 1 : r;
    setMsg({
      ok: true,
      text:
        correct === 'left'
          ? `Right. ${arr[l]} cannot pair with anything: even its largest partner (${arr[r]}) is too small, so drop it.`
          : `Right. ${arr[r]} cannot pair with anything: even its smallest partner (${arr[l]}) is too big, so drop it.`,
    });
    setL(nl);
    setR(nr);
    if (nl >= nr) setDone({ found: false });
  };

  const dim = arr.map((_, i) => i).filter((i) => i < l || i > r);

  return (
    <div className="viz">
      <div className="viz-head">
        <span className="small bold">Two pointers: pair with sum = {target}</span>
        <span className="row">
          <select className="select" style={{ width: 'auto' }} value={preset} aria-label="Preset" onChange={(e) => restart(Number(e.target.value))}>
            {TP_PRESETS.map((p, i) => (
              <option key={i} value={i}>
                Example {i + 1} (target {p.target})
              </option>
            ))}
          </select>
          <button type="button" className="btn btn-sm" onClick={() => restart()}>
            Restart
          </button>
        </span>
      </div>
      <div className="viz-body stack">
        <ArrayView values={arr} dim={dim} highlight={done ? [] : [l, r]} ok={done?.found ? [l, r] : []} pointers={done && !done.found ? {} : { left: l, right: r }} />
        {!done && (
          <>
            <div className="small mono">
              arr[left] + arr[right] = {arr[l]} + {arr[r]} = {sum} {sum === target ? '==' : sum < target ? '<' : '>'} {target}
            </div>
            <div className="row">
              <button type="button" className="btn btn-sm" onClick={() => act('left')}>
                left++
              </button>
              <button type="button" className="btn btn-sm" onClick={() => act('found')}>
                Found the pair
              </button>
              <button type="button" className="btn btn-sm" onClick={() => act('right')}>
                right--
              </button>
            </div>
          </>
        )}
        {msg && <div className={`feedback ${msg.ok ? 'correct' : 'wrong'}`}>{msg.text}</div>}
        {done && (
          <div className="callout tip">
            {done.found ? `Found after ${steps} decisions.` : `The pointers met: no pair sums to ${target}.`} Brute force would check up to {pairs} pairs; two pointers needs at most {arr.length - 1} moves.
          </div>
        )}
      </div>
    </div>
  );
}
