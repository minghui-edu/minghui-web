import type { ReactNode } from 'react';

/*
 * 數學文字的簡單標記，讓分數、根號、矩陣照課本的樣子排：
 *   ⟦分子|分母⟧   上下分數
 *   √⟨內容⟩       根號（上方有橫線蓋住整段）
 *   ⟪a,b;c,d⟫     矩陣（逗號分欄、分號換列）
 *   ⟬a,b;c,d⟭     行列式（兩側直線）
 */

type Node =
  | { k: 't'; s: string }
  | { k: 'frac'; num: Node[]; den: Node[] }
  | { k: 'sqrt'; body: Node[] }
  | { k: 'mat'; rows: Node[][][]; det: boolean };

function parse(s: string, i: number, stops: string): [Node[], number] {
  const out: Node[] = [];
  let buf = '';
  const flush = () => {
    if (buf) out.push({ k: 't', s: buf });
    buf = '';
  };
  while (i < s.length) {
    const ch = s[i];
    if (stops.includes(ch)) break;
    if (ch === '⟦') {
      flush();
      const [num, j] = parse(s, i + 1, '|');
      const [den, k] = parse(s, j + 1, '⟧');
      out.push({ k: 'frac', num, den });
      i = k + 1;
    } else if (ch === '√' && s[i + 1] === '⟨') {
      flush();
      const [body, j] = parse(s, i + 2, '⟩');
      out.push({ k: 'sqrt', body });
      i = j + 1;
    } else if (ch === '⟪' || ch === '⟬') {
      flush();
      const det = ch === '⟬';
      const close = det ? '⟭' : '⟫';
      const rows: Node[][][] = [[]];
      let j = i + 1;
      for (;;) {
        const [cell, k] = parse(s, j, ',;' + close);
        rows[rows.length - 1].push(cell);
        if (k >= s.length || s[k] === close) {
          j = k + 1;
          break;
        }
        if (s[k] === ';') rows.push([]);
        j = k + 1;
      }
      out.push({ k: 'mat', rows, det });
      i = j;
    } else {
      buf += ch;
      i++;
    }
  }
  flush();
  return [out, i];
}

function toPlain(nodes: Node[]): string {
  const wrap = (x: string) => (/[\s+−×\-]/.test(x.trim()) ? `(${x})` : x);
  return nodes
    .map((n) => {
      if (n.k === 't') return n.s;
      if (n.k === 'frac') return `${wrap(toPlain(n.num))}/${wrap(toPlain(n.den))}`;
      if (n.k === 'sqrt') return `√(${toPlain(n.body)})`;
      const inner = n.rows.map((r) => r.map(toPlain).join(' ')).join('; ');
      return n.det ? `det[${inner}]` : `[${inner}]`;
    })
    .join('');
}

/** 給 JSON-LD、aria-label 這類只能放純文字的地方 */
export function plainMath(s: string) {
  return toPlain(parse(s, 0, '')[0]);
}

function render(nodes: Node[], key = ''): ReactNode[] {
  return nodes.map((n, i) => {
    const k = `${key}${i}`;
    if (n.k === 't') return <span key={k}>{n.s}</span>;
    if (n.k === 'frac') {
      return (
        <span key={k} className="inline-flex flex-col items-center mx-[0.15em] leading-[1.2] text-center" style={{ verticalAlign: 'middle', fontSize: '0.92em' }}>
          <span className="px-[0.2em] pb-[0.1em]">{render(n.num, `${k}n`)}</span>
          <span className="px-[0.2em] pt-[0.1em] border-t border-current self-stretch">{render(n.den, `${k}d`)}</span>
        </span>
      );
    }
    if (n.k === 'sqrt') {
      return (
        // 根號用畫的：勾的高度跟著內容伸縮，最上端和橫線接在一起，粗細和文字一致
        <span key={k} className="inline-flex items-stretch whitespace-nowrap" style={{ verticalAlign: '-0.2em', lineHeight: 1.15 }}>
          <svg viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true" style={{ width: '0.68em', flexShrink: 0, overflow: 'visible' }}>
            <path d="M0.5 13.5 L2.8 12 L5.6 23.2 L9.6 0.6 L10 0.6" fill="none" stroke="currentColor" strokeWidth="0.1em" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <span style={{ borderTop: '0.1em solid currentColor', paddingTop: '0.22em', paddingLeft: '0.12em', paddingRight: '0.1em', marginTop: '-0.01em' }}>
            {render(n.body, `${k}s`)}
          </span>
        </span>
      );
    }
    const cols = Math.max(...n.rows.map((r) => r.length));
    return (
      <span key={k} className="relative inline-block mx-[0.2em] px-[0.6em] py-[0.1em]" style={{ verticalAlign: 'middle' }}>
        <span className={`absolute left-0 top-0 bottom-0 w-[0.3em] border-l-2 border-current ${n.det ? '' : 'border-t-2 border-b-2'}`} aria-hidden="true" />
        <span className={`absolute right-0 top-0 bottom-0 w-[0.3em] border-r-2 border-current ${n.det ? '' : 'border-t-2 border-b-2'}`} aria-hidden="true" />
        <span className="grid gap-x-[1em] text-center leading-[1.25]" style={{ gridTemplateColumns: `repeat(${cols}, auto)` }}>
          {n.rows.flatMap((r, ri) => r.map((c, ci) => <span key={`${ri}-${ci}`}>{render(c, `${k}m${ri}${ci}`)}</span>))}
        </span>
      </span>
    );
  });
}

export default function MathText({ children }: { children: string }) {
  return <>{render(parse(children, 0, '')[0])}</>;
}
