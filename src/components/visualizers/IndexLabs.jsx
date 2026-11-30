import { useState } from 'react';
import { ArrayView } from '../lesson/StateView.jsx';
import CodeBlock from '../code/CodeBlock.jsx';

/** Array indexing: read, write, out-of-bounds, and a stepped traversal loop. */
export function ArrayIndexLab() {
  const [arr, setArr] = useState([5, 8, 2, 9, 4]);
  const [idx, setIdx] = useState('2');
  const [val, setVal] = useState('7');
  const [out, setOut] = useState(null);
  const [loopI, setLoopI] = useState(null);
  const [sum, setSum] = useState(0);

  const i = Number.parseInt(idx, 10);
  const valid = Number.isInteger(i) && i >= 0 && i < arr.length;

  const read = () =>
    setOut(
      valid
        ? { code: `int x = arr[${i}];  // x = ${arr[i]}`, text: `Index ${i} holds ${arr[i]}. Reading by index is O(1): Java computes the address directly.`, ok: true }
        : { code: `int x = arr[${idx}];`, text: `ArrayIndexOutOfBoundsException: Index ${idx} out of bounds for length ${arr.length}. Valid indexes are 0 to ${arr.length - 1}.`, ok: false },
    );

  const write = () => {
    const v = Number.parseInt(val, 10);
    if (!valid || Number.isNaN(v)) {
      setOut({ code: `arr[${idx}] = ${val};`, text: valid ? 'The value must be an int.' : `ArrayIndexOutOfBoundsException: Index ${idx} out of bounds for length ${arr.length}.`, ok: false });
      return;
    }
    const next = [...arr];
    next[i] = v;
    setArr(next);
    setOut({ code: `arr[${i}] = ${v};`, text: `Index ${i} now holds ${v}. The old value is overwritten; nothing shifts.`, ok: true });
  };

  const step = () => {
    if (loopI === null) {
      setLoopI(0);
      setSum(0);
      return;
    }
    if (loopI >= arr.length) {
      setLoopI(null);
      return;
    }
    setSum((s) => s + arr[loopI]);
    setLoopI(loopI + 1);
  };

  const loopCode = `int sum = 0;
for (int i = 0; i < arr.length; i++) {
    sum += arr[i];
}`;

  return (
    <div className="viz">
      <div className="viz-head">
        <span className="small bold">Array indexing lab · int[] arr (length {arr.length})</span>
        <button type="button" className="btn btn-sm" onClick={() => { setArr([5, 8, 2, 9, 4]); setOut(null); setLoopI(null); }}>
          Reset
        </button>
      </div>
      <div className="viz-body stack">
        <ArrayView values={arr} highlight={loopI !== null && loopI < arr.length ? [loopI] : valid && out ? [i] : []} pointers={loopI !== null && loopI < arr.length ? { i: loopI } : {}} />
        <div className="row">
          <label className="small bold" htmlFor="ai-i">
            index
          </label>
          <input id="ai-i" className="input input-code" style={{ width: 70 }} value={idx} onChange={(e) => setIdx(e.target.value)} />
          <button type="button" className="btn btn-sm" onClick={read}>
            Read arr[index]
          </button>
          <label className="small bold" htmlFor="ai-v">
            value
          </label>
          <input id="ai-v" className="input input-code" style={{ width: 70 }} value={val} onChange={(e) => setVal(e.target.value)} />
          <button type="button" className="btn btn-sm" onClick={write}>
            arr[index] = value
          </button>
        </div>
        {out && (
          <div className="stack-sm">
            <CodeBlock code={out.code} copyable={false} showLineNumbers={false} />
            <div className={`small ${out.ok ? '' : 'text-danger'}`}>{out.text}</div>
          </div>
        )}
        <div className="divider-label">Traversal, one iteration at a time</div>
        <CodeBlock code={loopCode} copyable={false} highlight={loopI === null ? [] : loopI < arr.length ? [3] : [2]} />
        <div className="row">
          <button type="button" className="btn btn-sm btn-primary" onClick={step}>
            {loopI === null ? 'Start loop' : loopI >= arr.length ? 'Finish' : 'Next iteration'}
          </button>
          <span className="small mono">
            {loopI === null
              ? 'not started'
              : loopI < arr.length
                ? `i = ${loopI}, i < ${arr.length} is true → sum += arr[${loopI}] (${arr[loopI]}); sum so far = ${sum}`
                : `i = ${loopI}, i < ${arr.length} is false → loop ends; sum = ${sum}`}
          </span>
        </div>
      </div>
    </div>
  );
}

/** String indexing: charAt, substring (half-open), indexOf. */
export function StringIndexLab() {
  const [s, setS] = useState('hello world');
  const [a, setA] = useState('0');
  const [b, setB] = useState('5');
  const [ch, setCh] = useState('o');
  const [res, setRes] = useState(null);
  const chars = [...s];
  const ia = Number.parseInt(a, 10);
  const ib = Number.parseInt(b, 10);

  const charAt = () => {
    if (ia >= 0 && ia < s.length) setRes({ code: `s.charAt(${ia})  // '${s[ia]}'`, hl: [ia], ok: true, text: `Character at index ${ia}.` });
    else setRes({ code: `s.charAt(${a})`, hl: [], ok: false, text: `StringIndexOutOfBoundsException: index ${a}, length ${s.length}.` });
  };
  const substring = () => {
    if (ia >= 0 && ib <= s.length && ia <= ib) {
      const range = Array.from({ length: ib - ia }, (_, k) => ia + k);
      setRes({ code: `s.substring(${ia}, ${ib})  // "${s.slice(ia, ib)}"`, hl: range, ok: true, text: `Includes index ${ia}, excludes index ${ib}. Length = ${ib} - ${ia} = ${ib - ia}.` });
    } else setRes({ code: `s.substring(${a}, ${b})`, hl: [], ok: false, text: `StringIndexOutOfBoundsException: begin ${a}, end ${b}, length ${s.length}. Need 0 ≤ begin ≤ end ≤ length.` });
  };
  const indexOf = () => {
    const c = ch.slice(0, 1);
    const k = s.indexOf(c);
    setRes({ code: `s.indexOf('${c}')  // ${k}`, hl: k >= 0 ? [k] : [], ok: true, text: k >= 0 ? `First occurrence of '${c}' is at index ${k}. indexOf scans from the left: O(n).` : `'${c}' does not occur, so indexOf returns -1.` });
  };

  return (
    <div className="viz">
      <div className="viz-head">
        <span className="small bold">String indexing lab</span>
        <span className="row">
          <label className="small" htmlFor="si-s">
            s =
          </label>
          <input id="si-s" className="input input-code" style={{ width: 170 }} value={s} onChange={(e) => { setS(e.target.value.slice(0, 18)); setRes(null); }} />
        </span>
      </div>
      <div className="viz-body stack">
        <ArrayView values={chars.map((c) => (c === ' ' ? '␣' : c))} highlight={res?.hl || []} />
        <div className="row">
          <input className="input input-code" style={{ width: 60 }} aria-label="begin index" value={a} onChange={(e) => setA(e.target.value)} />
          <button type="button" className="btn btn-sm" onClick={charAt}>
            charAt(i)
          </button>
          <input className="input input-code" style={{ width: 60 }} aria-label="end index" value={b} onChange={(e) => setB(e.target.value)} />
          <button type="button" className="btn btn-sm" onClick={substring}>
            substring(begin, end)
          </button>
          <input className="input input-code" style={{ width: 50 }} aria-label="character" value={ch} onChange={(e) => setCh(e.target.value)} />
          <button type="button" className="btn btn-sm" onClick={indexOf}>
            indexOf(c)
          </button>
        </div>
        {res && (
          <div className="stack-sm">
            <CodeBlock code={res.code} copyable={false} showLineNumbers={false} />
            <div className={`small ${res.ok ? '' : 'text-danger'}`}>{res.text}</div>
          </div>
        )}
        <div className="xsmall faint">s.length() = {s.length}. The first box is used as i / begin, the second as end.</div>
      </div>
    </div>
  );
}
