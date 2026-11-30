import { useMemo, useState } from 'react';
import { Segmented } from '../ui/index.jsx';

// All arithmetic uses JavaScript's 32-bit integer operators, which behave
// exactly like Java's int operators (&, |, ^, ~, <<, >>, >>>).

const bitsOf = (v, w) => {
  const out = [];
  for (let i = w - 1; i >= 0; i--) out.push((v >>> i) & 1);
  return out;
};

const fromBits = (bits) => bits.reduce((acc, b) => ((acc << 1) | b) | 0, 0);

const toSigned = (v, w) => (w === 32 ? v | 0 : v & ((1 << w) - 1));

function BitRow({ label, value, width, onToggle, hlCol, onHover, result, marks }) {
  const bits = bitsOf(value, width);
  return (
    <div className="bit-row">
      <span className="bit-label">{label}</span>
      {bits.map((b, j) => {
        const pos = width - 1 - j;
        const cls = `bit ${b ? 'one' : ''} ${hlCol === pos ? 'col-hl' : ''} ${marks ? (marks[j] ? 'correct' : 'wrong') : ''}`;
        const gap = width === 32 && j > 0 && j % 8 === 0 ? <span className="bit-gap" /> : null;
        if (onToggle)
          return (
            <span key={j} style={{ display: 'contents' }}>
              {gap}
              <button
                type="button"
                className={cls}
                onClick={() => onToggle(pos)}
                onMouseEnter={() => onHover?.(pos)}
                onFocus={() => onHover?.(pos)}
                aria-label={`${label} bit ${pos} is ${b}`}
              >
                {b}
              </button>
            </span>
          );
        return (
          <span key={j} style={{ display: 'contents' }}>
            {gap}
            <span className={cls} onMouseEnter={() => onHover?.(pos)}>
              {b}
            </span>
          </span>
        );
      })}
      <span className="bit-dec">= {result != null ? result : value}</span>
    </div>
  );
}

function Positions({ width }) {
  return (
    <div className="bit-row">
      <span className="bit-label xsmall">bit position</span>
      {Array.from({ length: width }, (_, j) => (
        <span key={j} style={{ display: 'contents' }}>
          {width === 32 && j > 0 && j % 8 === 0 ? <span className="bit-gap" /> : null}
          <span className="bit-pos">{width - 1 - j}</span>
        </span>
      ))}
    </div>
  );
}

/** Decimal ↔ binary with place values, clickable bits and the divide-by-2 method. */
export function BinaryConverter() {
  const [n, setN] = useState(13);
  const width = 8;
  const bits = bitsOf(n, width);
  const terms = bits.map((b, j) => (b ? 2 ** (width - 1 - j) : 0)).filter(Boolean);
  const divSteps = useMemo(() => {
    const steps = [];
    let x = n;
    while (x > 0) {
      steps.push({ x, q: Math.floor(x / 2), r: x % 2 });
      x = Math.floor(x / 2);
    }
    return steps;
  }, [n]);

  return (
    <div className="viz">
      <div className="viz-head">
        <span className="small bold">Binary representation (8 bits)</span>
        <span className="row">
          <label className="small" htmlFor="bc-n">
            Decimal
          </label>
          <input
            id="bc-n"
            type="number"
            min={0}
            max={255}
            className="input input-code"
            style={{ width: 80 }}
            value={n}
            onChange={(e) => setN(Math.max(0, Math.min(255, Number(e.target.value) || 0)))}
          />
        </span>
      </div>
      <div className="viz-body stack">
        <div className="bits">
          <div className="bit-row">
            <span className="bit-label xsmall">place value</span>
            {bits.map((_, j) => (
              <span key={j} className="bit-pos" style={{ width: 24 }}>
                {2 ** (width - 1 - j)}
              </span>
            ))}
          </div>
          <BitRow label="binary" value={n} width={width} onToggle={(pos) => setN(n ^ (1 << pos))} />
          <Positions width={width} />
        </div>
        <div className="small">
          <span className="bold">Binary → decimal:</span> add the place values of the 1-bits:{' '}
          <span className="mono">{terms.length ? `${terms.join(' + ')} = ${n}` : '0'}</span>
        </div>
        <div className="small">
          <span className="bold">Decimal → binary:</span> divide by 2 repeatedly and read the remainders from bottom to top.
          {divSteps.length > 0 && (
            <div className="table-wrap mt-2" style={{ maxWidth: 320 }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>n</th>
                    <th>n / 2</th>
                    <th>remainder</th>
                  </tr>
                </thead>
                <tbody>
                  {divSteps.map((s, i) => (
                    <tr key={i}>
                      <td className="mono">{s.x}</td>
                      <td className="mono">{s.q}</td>
                      <td className="mono bold">{s.r}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="mt-1 mono">
            {n} = {n.toString(2)}₂ {'  '}
            <span className="faint">(Integer.toBinaryString({n}) → "{n.toString(2)}")</span>
          </div>
        </div>
        <div className="xsmall faint">Click any bit to flip it.</div>
      </div>
    </div>
  );
}

const OPS = {
  '&': { name: 'AND', fn: (a, b) => a & b, rule: 'Result bit is 1 only when **both** bits are 1.', binary: true },
  '|': { name: 'OR', fn: (a, b) => a | b, rule: 'Result bit is 1 when **at least one** bit is 1.', binary: true },
  '^': { name: 'XOR', fn: (a, b) => a ^ b, rule: 'Result bit is 1 when the bits are **different**.', binary: true },
  '~': { name: 'NOT', fn: (a) => ~a, rule: 'Every bit is **flipped**. In Java, ~x equals -x - 1 because of two’s complement.', binary: false },
  '<<': { name: 'Left shift', fn: (a, b) => a << b, rule: 'Bits move **left** by b places; zeros enter on the right. Each shift multiplies by 2 (until bits fall off).', shift: true },
  '>>': { name: 'Right shift (signed)', fn: (a, b) => a >> b, rule: 'Bits move **right**; the **sign bit is copied** in on the left. Like dividing by 2^b, rounding down.', shift: true },
  '>>>': { name: 'Unsigned right shift', fn: (a, b) => a >>> b, rule: 'Bits move right; **zeros** always enter on the left, even for negative numbers.', shift: true },
};

function explainColumn(op, a, b, pos) {
  const ba = (a >>> pos) & 1;
  const bb = (b >>> pos) & 1;
  if (op === '&') return `bit ${pos}: ${ba} & ${bb} = ${ba & bb}`;
  if (op === '|') return `bit ${pos}: ${ba} | ${bb} = ${ba | bb}`;
  if (op === '^') return `bit ${pos}: ${ba} ^ ${bb} = ${ba ^ bb}${ba === bb ? ' (same → 0)' : ' (different → 1)'}`;
  if (op === '~') return `bit ${pos}: ~${ba} = ${ba ^ 1}`;
  return '';
}

/** Operator explorer with optional "predict the result" mode. */
export function BitOperators({ initialOp = '&', initialA = 5, initialB = 3 }) {
  const [op, setOp] = useState(initialOp);
  const [a, setA] = useState(initialA);
  const [b, setB] = useState(initialB);
  const [width, setWidth] = useState(8);
  const [hover, setHover] = useState(null);
  const [predict, setPredict] = useState(false);
  const [guess, setGuess] = useState(() => Array(8).fill(0));
  const [marks, setMarks] = useState(null);

  const def = OPS[op];
  const shiftAmt = Math.max(0, Math.min(width === 8 ? 7 : 31, b));
  const raw = def.shift ? def.fn(a, shiftAmt) : def.fn(a, b);
  const result = toSigned(raw, width);
  const resultBits = bitsOf(raw, width);
  const shownDec = width === 8 && !def.shift && op !== '~' ? result : raw | 0;

  const setWidthSafe = (w) => {
    setWidth(w);
    setGuess(Array(w).fill(0));
    setMarks(null);
  };

  const javaExpr = def.binary ? `${a} ${op} ${b}` : def.shift ? `${a} ${op} ${shiftAmt}` : `~${a}`;

  return (
    <div className="viz">
      <div className="viz-head">
        <span className="small bold">Bitwise operators</span>
        <span className="row">
          <Segmented
            ariaLabel="Width"
            value={width}
            onChange={setWidthSafe}
            options={[
              { value: 8, label: '8 bits' },
              { value: 32, label: '32 bits (Java int)' },
            ]}
          />
        </span>
      </div>
      <div className="viz-body stack">
        <div className="row">
          {Object.keys(OPS).map((k) => (
            <button
              key={k}
              type="button"
              className={`btn btn-sm ${op === k ? 'btn-primary' : ''}`}
              onClick={() => {
                setOp(k);
                setMarks(null);
              }}
            >
              <span className="mono">{k}</span>&nbsp;{OPS[k].name}
            </button>
          ))}
        </div>
        <div className="row">
          <label className="small bold" htmlFor="bo-a">
            a
          </label>
          <input id="bo-a" type="number" className="input input-code" style={{ width: 90 }} value={a} onChange={(e) => { setA(Number(e.target.value) | 0); setMarks(null); }} />
          {op !== '~' && (
            <>
              <label className="small bold" htmlFor="bo-b">
                {def.shift ? 'shift by' : 'b'}
              </label>
              <input id="bo-b" type="number" className="input input-code" style={{ width: 90 }} value={b} onChange={(e) => { setB(Number(e.target.value) | 0); setMarks(null); }} />
            </>
          )}
          <label className="check small" style={{ marginLeft: 'auto' }}>
            <input
              type="checkbox"
              checked={predict}
              onChange={(e) => {
                setPredict(e.target.checked);
                setGuess(Array(width).fill(0));
                setMarks(null);
              }}
            />
            Predict mode
          </label>
        </div>
        <div className="small">{renderRule(def.rule)}</div>
        <div style={{ overflowX: 'auto' }}>
          <div className="bits">
            <Positions width={width} />
            <BitRow label="a" value={a} width={width} hlCol={hover} onHover={setHover} onToggle={(pos) => { setA((a ^ (1 << pos)) | 0); setMarks(null); }} result={a} />
            {def.binary && <BitRow label="b" value={b} width={width} hlCol={hover} onHover={setHover} onToggle={(pos) => { setB((b ^ (1 << pos)) | 0); setMarks(null); }} result={b} />}
            <div className="bit-sep" style={{ width: width * 24 + (width === 32 ? 18 : 0) }} />
            {predict && !marks ? (
              <BitRow
                label="your guess"
                value={fromBits(guess)}
                width={width}
                hlCol={hover}
                onHover={setHover}
                onToggle={(pos) => {
                  const g = [...guess];
                  g[width - 1 - pos] ^= 1;
                  setGuess(g);
                }}
                result="?"
              />
            ) : (
              <BitRow
                label={javaExpr}
                value={raw}
                width={width}
                hlCol={hover}
                onHover={setHover}
                result={shownDec}
                marks={marks}
              />
            )}
          </div>
        </div>
        {predict && (
          <div className="row">
            {!marks ? (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setMarks(resultBits.map((bit, j) => bit === guess[j]))}
              >
                Check my bits
              </button>
            ) : (
              <>
                <span className={`small bold ${marks.every(Boolean) ? 'text-success' : 'text-danger'}`}>
                  {marks.every(Boolean)
                    ? 'All bits correct.'
                    : `${marks.filter((m) => !m).length} bit(s) wrong (shown in red). Apply the rule column by column.`}
                </span>
                <button type="button" className="btn btn-sm" onClick={() => { setMarks(null); setGuess(Array(width).fill(0)); }}>
                  Try another
                </button>
              </>
            )}
          </div>
        )}
        <div className="small mono muted" style={{ minHeight: 20 }}>
          {hover != null && !def.shift ? explainColumn(op, a, b, hover) : def.shift ? `${javaExpr} = ${raw | 0}` : 'Hover a column to see how that bit is computed.'}
        </div>
        {width === 8 && (a < 0 || b < 0 || a > 255 || b > 255 || (op !== '~' && (raw | 0) !== (raw & 255))) && (
          <div className="xsmall text-warning">Only the lowest 8 bits are shown. Switch to 32 bits to see the full Java int.</div>
        )}
      </div>
    </div>
  );
}

function renderRule(md) {
  const parts = md.split(/(\*\*[^*]+\*\*)/);
  return parts.map((p, i) => (p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : <span key={i}>{p}</span>));
}
