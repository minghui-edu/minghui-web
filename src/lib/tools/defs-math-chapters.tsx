import type { ReactNode } from 'react';
import type { ToolDef, Values } from './types';
import { C } from './types';

/* 數學各章補齊的第一批：每冊每章至少一支，老師上課可以直接操作展示 */

const minus = (s: string) => s.replace(/-/g, '−');
const fx = (n: number, d = 2) => {
  const r = Number(n.toFixed(d));
  return minus(String(Object.is(r, -0) ? 0 : r));
};
const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
/** 很小或很大的數用科學記號 */
const sci = (n: number) => {
  if (n === 0 || (Math.abs(n) >= 0.001 && Math.abs(n) < 1e6)) return fx(n, 4);
  const e = Math.floor(Math.log10(Math.abs(n)));
  const m = n / 10 ** e;
  return `${minus(m.toFixed(2))} × 10${String(e).split('').map((c) => SUP[c]).join('')}`;
};
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/* ───────── 坐標平面小工具 ───────── */

type Frame = { l: number; r: number; t: number; b: number; x0: number; x1: number; y0: number; y1: number };
const X = (F: Frame, x: number) => F.l + ((x - F.x0) / (F.x1 - F.x0)) * (F.r - F.l);
const Y = (F: Frame, y: number) => F.b - ((y - F.y0) / (F.y1 - F.y0)) * (F.b - F.t);
const invX = (F: Frame, px: number) => F.x0 + ((px - F.l) / (F.r - F.l)) * (F.x1 - F.x0);
const invY = (F: Frame, py: number) => F.y0 + ((F.b - py) / (F.b - F.t)) * (F.y1 - F.y0);

/** 方格、x 軸、y 軸與刻度數字 */
function Plane({ F, step = 1, label = 1, xName = 'x', yName = 'y', xFmt, yFmt }: { F: Frame; step?: number; label?: number; xName?: string; yName?: string; xFmt?: (n: number) => string; yFmt?: (n: number) => string }) {
  const xs: number[] = [];
  const ys: number[] = [];
  for (let x = Math.ceil(F.x0 / step) * step; x <= F.x1 + 1e-9; x += step) xs.push(Number(x.toFixed(6)));
  for (let y = Math.ceil(F.y0 / step) * step; y <= F.y1 + 1e-9; y += step) ys.push(Number(y.toFixed(6)));
  const ax = clamp(Y(F, 0), F.t, F.b);
  const ay = clamp(X(F, 0), F.l, F.r);
  const on = (n: number) => Math.abs(n / label - Math.round(n / label)) < 1e-6 && Math.abs(n) > 1e-9;
  return (
    <g>
      {xs.map((x) => <line key={`gx${x}`} x1={X(F, x)} y1={F.t} x2={X(F, x)} y2={F.b} stroke={C.grid} strokeWidth={1} />)}
      {ys.map((y) => <line key={`gy${y}`} x1={F.l} y1={Y(F, y)} x2={F.r} y2={Y(F, y)} stroke={C.grid} strokeWidth={1} />)}
      <line x1={F.l} y1={ax} x2={F.r} y2={ax} stroke={C.axis} strokeWidth={1.3} />
      <line x1={ay} y1={F.t} x2={ay} y2={F.b} stroke={C.axis} strokeWidth={1.3} />
      <text x={F.r + 4} y={ax + 4} fontSize={13} fill={C.axis}>{xName}</text>
      <text x={ay + 5} y={F.t - 4} fontSize={13} fill={C.axis}>{yName}</text>
      {xs.filter(on).map((x) => (
        <text key={`lx${x}`} x={X(F, x)} y={ax + 14} fontSize={11} fill={C.muted} textAnchor="middle">{xFmt ? xFmt(x) : minus(String(x))}</text>
      ))}
      {ys.filter(on).map((y) => (
        <text key={`ly${y}`} x={ay - 5} y={Y(F, y) + 4} fontSize={11} fill={C.muted} textAnchor="end">{yFmt ? yFmt(y) : minus(String(y))}</text>
      ))}
      {F.x0 <= 0 && F.x1 >= 0 && F.y0 <= 0 && F.y1 >= 0 && <text x={ay - 5} y={ax + 14} fontSize={11} fill={C.muted} textAnchor="end">O</text>}
    </g>
  );
}

/** 可以拖的橘色點 */
function Handle({ x, y, label, dx = 10, dy = -10 }: { x: number; y: number; label?: ReactNode; dx?: number; dy?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={15} fill={C.accent} opacity={0.2} />
      <circle cx={x} cy={y} r={8} fill={C.accent} stroke="#fff" strokeWidth={2} style={{ cursor: 'grab' }} />
      {label && (
        <text x={x + dx} y={y + dy} fontSize={13} fill={C.navy} fontWeight={700} textAnchor={dx < 0 ? 'end' : 'start'}>
          {label}
        </text>
      )}
    </g>
  );
}

/** 按下時挑最近的點，回傳它的編號 */
function nearest(x: number, y: number, pts: [number, number][]) {
  let best = 0;
  let bd = Infinity;
  pts.forEach(([px, py], i) => {
    const d = (px - x) ** 2 + (py - y) ** 2;
    if (d < bd) {
      bd = d;
      best = i;
    }
  });
  return best;
}

const polyline = (pts: [number, number][]) => pts.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ');

/* ═════════ 第一冊 第1章 數與式：絕對值不等式 ═════════ */

const AB: Frame = { l: 30, r: 490, t: 0, b: 0, x0: -10, x1: 10, y0: 0, y1: 1 };
const NL = 150; // 數線的 y

const absIneq: ToolDef = {
  slug: 'absolute-value-inequality',
  title: '絕對值不等式：到 a 的距離',
  short: '拖數線上的點，|x − a| < r 的解就是離 a 不到 r 的那一段。',
  book: '第一冊',
  chapter: '數與式',
  track: '高一上',
  seoTitle: '絕對值不等式互動圖解｜|x − 2| < 3 的解為什麼是 −1 < x < 5',
  seoDescription:
    '把 |x − a| 看成數線上 x 到 a 的距離，拖動中心 a、半徑 r 和測試點 x，|x − a| < r 與 |x − a| > r 的解區間馬上畫出來。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '解不等式 |x − 2| < 3，以及 |x − 2| > 3。',
  params: [
    { key: 'a', label: '中心 a', min: -6, max: 6, step: 0.5 },
    { key: 'r', label: '距離 r', min: 0, max: 5, step: 0.5 },
    { key: 'x', label: '測試點 x', min: -10, max: 10, step: 0.5 },
    { key: 'gt', label: '改看 |x − a| > r', min: 0, max: 1, step: 1, kind: 'toggle' },
  ],
  steps: [
    { title: '|x − 2| 就是 x 到 2 的距離', text: '把 x 放在 6，x 到 2 的距離是 4，所以 |6 − 2| = 4。絕對值不等式全部可以用「距離」來想。', values: { a: 2, r: 3, x: 6, gt: 0 } },
    { title: '|x − 2| < 3：離 2 不到 3', text: '從 2 往左走 3 到 −1，往右走 3 到 5，中間這一段的點離 2 都不到 3，所以解是 −1 < x < 5。', values: { a: 2, r: 3, x: 0, gt: 0 } },
    { title: '端點要不要算進去', text: 'x = 5 時距離剛好等於 3，3 < 3 不成立，所以端點畫空心圈。題目若是 ≤，端點才算進去。', values: { a: 2, r: 3, x: 5, gt: 0 } },
    { title: '|x − 2| > 3：離 2 超過 3', text: '解是兩邊往外的兩段：x < −1 或 x > 5。這兩段不會連在一起，答案要用「或」。', values: { a: 2, r: 3, x: 7, gt: 1 } },
    { title: '|x + 1| < 2 的中心在 −1', text: 'x + 1 = x − (−1)，中心是 −1。解是 −3 < x < 1，常見錯誤是把中心看成 1。', values: { a: -1, r: 2, x: 0, gt: 0 } },
  ],
  viewBox: [520, 240],
  render: (v) => {
    const { a, r, x, gt } = v;
    const L = a - r;
    const R = a + r;
    const ticks = Array.from({ length: 21 }, (_, i) => i - 10);
    const inside = Math.abs(x - a) < r - 1e-9;
    const ok = gt ? Math.abs(x - a) > r + 1e-9 : inside;
    const seg = C.accent;
    return (
      <g>
        {/* 解的範圍 */}
        {gt ? (
          <g>
            <line x1={AB.l} y1={NL} x2={X(AB, L)} y2={NL} stroke={seg} strokeWidth={8} strokeLinecap="round" opacity={0.85} />
            <line x1={X(AB, R)} y1={NL} x2={AB.r} y2={NL} stroke={seg} strokeWidth={8} strokeLinecap="round" opacity={0.85} />
          </g>
        ) : (
          <line x1={X(AB, L)} y1={NL} x2={X(AB, R)} y2={NL} stroke={seg} strokeWidth={8} opacity={0.85} />
        )}
        <line x1={AB.l - 10} y1={NL} x2={AB.r + 10} y2={NL} stroke={C.axis} strokeWidth={1.5} />
        <polygon points={`${AB.r + 16},${NL} ${AB.r + 6},${NL - 5} ${AB.r + 6},${NL + 5}`} fill={C.axis} />
        {ticks.map((t) => (
          <g key={t}>
            <line x1={X(AB, t)} y1={NL - (t === 0 ? 8 : 5)} x2={X(AB, t)} y2={NL + (t === 0 ? 8 : 5)} stroke={t === 0 ? C.navy : C.axis} strokeWidth={t === 0 ? 2 : 1} />
            <text x={X(AB, t)} y={NL + 24} fontSize={t === 0 ? 13 : 11} fontWeight={t === 0 ? 700 : 400} fill={t === 0 ? C.navy : C.muted} textAnchor="middle">{minus(String(t))}</text>
          </g>
        ))}
        {/* 兩個端點：空心 */}
        {[L, R].map((e, i) => (
          <g key={i}>
            <circle cx={X(AB, e)} cy={NL} r={6} fill="#fff" stroke={C.accent} strokeWidth={2.5} />
            <text x={X(AB, e) + (i === 0 ? -9 : 9)} y={NL - 11} fontSize={13} fill={C.accent} fontWeight={700} textAnchor={i === 0 ? 'end' : 'start'}>{fx(e, 1)}</text>
          </g>
        ))}
        {/* 距離 r 的箭頭 */}
        <line x1={X(AB, a)} y1={NL - 34} x2={X(AB, R)} y2={NL - 34} stroke={C.blue} strokeWidth={1.5} markerEnd="url(#abs-arr)" />
        <line x1={X(AB, a)} y1={NL - 34} x2={X(AB, L)} y2={NL - 34} stroke={C.blue} strokeWidth={1.5} markerEnd="url(#abs-arr)" />
        <defs>
          <marker id="abs-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill={C.blue} />
          </marker>
        </defs>
        <text x={(X(AB, a) + X(AB, R)) / 2} y={NL - 39} fontSize={12} fill={C.blue} textAnchor="middle">r = {fx(r, 1)}</text>
        {/* 中心 a */}
        <rect x={X(AB, a) - 7} y={NL - 7} width={14} height={14} fill={C.navy} transform={`rotate(45 ${X(AB, a)} ${NL})`} style={{ cursor: 'grab' }} />
        <text x={X(AB, a)} y={NL + 44} fontSize={13} fill={C.navy} fontWeight={700} textAnchor="middle">a = {fx(a, 1)}</text>
        {/* 測試點 x 與它到 a 的距離 */}
        <line x1={X(AB, a)} y1={NL + 62} x2={X(AB, x)} y2={NL + 62} stroke={ok ? C.green : C.red} strokeWidth={2} />
        <line x1={X(AB, a)} y1={NL + 56} x2={X(AB, a)} y2={NL + 68} stroke={ok ? C.green : C.red} strokeWidth={2} />
        <text x={(X(AB, a) + X(AB, x)) / 2} y={NL + 80} fontSize={12} fill={ok ? C.green : C.red} textAnchor="middle">距離 {fx(Math.abs(x - a), 1)}</text>
        <line x1={X(AB, x)} y1={NL} x2={X(AB, x)} y2={NL + 68} stroke={ok ? C.green : C.red} strokeWidth={1.2} strokeDasharray="3 3" />
        <Handle x={X(AB, x)} y={NL} label={`x = ${fx(x, 1)}`} dx={-8} dy={-64} />
        <text x={AB.l} y={24} fontSize={15} fill={C.navy} fontWeight={700}>
          {`|x ${a < 0 ? '+' : '−'} ${fx(Math.abs(a), 1)}| ${gt ? '>' : '<'} ${fx(r, 1)}`}
        </text>
        <text x={AB.l} y={46} fontSize={13} fill={C.muted}>拖橘點測試 x，拖深藍菱形移動中心 a，拖空心圈改距離 r</text>
      </g>
    );
  },
  readout: (v) => {
    const { a, r, x, gt } = v;
    const d = Math.abs(x - a);
    const ok = gt ? d > r + 1e-9 : d < r - 1e-9;
    const sol = r === 0 ? (gt ? `x ≠ ${fx(a, 1)}` : '無解') : gt ? `x < ${fx(a - r, 1)} 或 x > ${fx(a + r, 1)}` : `${fx(a - r, 1)} < x < ${fx(a + r, 1)}`;
    return [
      { label: '解', value: sol, strong: true },
      { label: `x = ${fx(x, 1)} 到 a 的距離`, value: `|${fx(x, 1)} − ${a < 0 ? `(${fx(a, 1)})` : fx(a, 1)}| = ${fx(d, 1)}` },
      { label: '這個 x 是不是解', value: ok ? '是' : '不是', strong: true },
    ];
  },
  onDrag: (px, py, v, start) => {
    const pts: [number, number][] = [
      [X(AB, v.x), NL],
      [X(AB, v.a), NL],
      [X(AB, v.a - v.r), NL],
      [X(AB, v.a + v.r), NL],
    ];
    const g = start ? nearest(px, py, pts) : (v._g ?? 0);
    const val = invX(AB, px);
    const out: Values = { _g: g };
    if (g === 0) out.x = val;
    else if (g === 1) out.a = val;
    else out.r = Math.abs(val - v.a);
    return out;
  },
  dragHint: '拖橘點（x）、深藍菱形（中心 a）或空心圈（端點）',
  mistakes: [
    '|x + 1| < 2 的中心看成 1。x + 1 = x − (−1)，中心是 −1。',
    '|x − 2| > 3 寫成 −1 > x > 5。這兩段分開，要寫「x < −1 或 x > 5」。',
    '端點空心、實心搞混。< 和 > 不含端點，≤ 和 ≥ 才包含。',
  ],
  faq: [
    { q: '|x − a| < r 的公式是什麼？', a: '當 r > 0，|x − a| < r 等價於 a − r < x < a + r；|x − a| > r 等價於 x < a − r 或 x > a + r。用數線上的距離來想就不必背。' },
    { q: '|x − a| < 0 有解嗎？', a: '沒有。距離不會是負數，所以 |x − a| < 0 無解；|x − a| ≤ 0 只有 x = a 一個解。' },
  ],
};

/* ═════════ 第一冊 第3章 指數與對數：y = aˣ 與 y = logₐx ═════════ */

const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', '.': '.' };
const sub = (s: string) => s.split('').map((c) => SUB[c] ?? c).join('');

const EL: Frame = { l: 40, r: 400, t: 20, b: 380, x0: -3, x1: 6, y0: -3, y1: 6 };

const expLog: ToolDef = {
  slug: 'exponential-log-inverse',
  title: '指數與對數圖形：對稱於 y = x',
  short: '拖指數曲線上的點，它對 y = x 的鏡像剛好落在對數曲線上。',
  book: '第一冊',
  chapter: '指數與對數',
  track: '高一上',
  seoTitle: '指數函數與對數函數圖形互動圖解｜y = 2ˣ 與 y = log₂x 為什麼對稱',
  seoDescription:
    '拖動 y = aˣ 上的點 P，看它對直線 y = x 的對稱點 Q 落在 y = logₐx 上，底數 a 大於 1 與介於 0、1 之間的圖形差別一次看清楚。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '在同一個坐標平面畫出 y = 2ˣ 與 y = log₂x，說明兩個圖形的關係。',
  params: [
    { key: 'a', label: '底數 a', min: 0.2, max: 4, step: 0.1, ticks: [0.5, 1, 2, 3, 4] },
    { key: 't', label: '點 P 的 x 坐標', min: -3, max: 2.5, step: 0.1 },
  ],
  steps: [
    { title: 'P(1, 2) 在 y = 2ˣ 上', text: '2¹ = 2，所以 P = (1, 2)。把 x、y 對調得到 Q = (2, 1)，而 log₂2 = 1，Q 剛好在 y = log₂x 上。', values: { a: 2, t: 1 } },
    { title: '每一點都這樣對調', text: 'P = (−1, ⟦1|2⟧) 對調成 Q = (⟦1|2⟧, −1)，log₂⟦1|2⟧ = −1。兩條曲線上的點一一對調，所以兩個圖形對稱於 y = x。', values: { a: 2, t: -1 } },
    { title: '必過的兩個點', text: 'a⁰ = 1，所以 y = aˣ 一定過 (0, 1)；對調之後，y = logₐx 一定過 (1, 0)。', values: { a: 2, t: 0 } },
    { title: '底數小於 1：兩條都往下走', text: 'a = 0.5 時 y = 0.5ˣ 遞減，y = log₀.₅x 也遞減，仍然對稱於 y = x。', values: { a: 0.5, t: -1.5 } },
    { title: '底數越大，指數曲線越陡', text: 'a = 3 時 y = 3ˣ 上升得更快，對數曲線就變得更平。', values: { a: 3, t: 1 } },
  ],
  viewBox: [420, 400],
  render: (v) => {
    const a = Math.abs(v.a - 1) < 0.05 ? 1.0001 : v.a;
    const ex: [number, number][] = [];
    const lg: [number, number][] = [];
    for (let x = EL.x0; x <= EL.x1 + 1e-9; x += 0.05) {
      const y = a ** x;
      if (y >= EL.y0 - 1 && y <= EL.y1 + 1) ex.push([X(EL, x), Y(EL, y)]);
      // 對數曲線：用指數曲線對調 x、y 畫，比較平滑
      if (y >= EL.x0 - 1 && y <= EL.x1 + 1 && x >= EL.y0 - 1 && x <= EL.y1 + 1) lg.push([X(EL, y), Y(EL, x)]);
    }
    const py = a ** v.t;
    const P: [number, number] = [X(EL, v.t), Y(EL, py)];
    const Q: [number, number] = [X(EL, py), Y(EL, v.t)];
    const bad = Math.abs(v.a - 1) < 0.05;
    return (
      <g>
        <defs>
          <clipPath id="el-clip"><rect x={EL.l} y={EL.t} width={EL.r - EL.l} height={EL.b - EL.t} /></clipPath>
        </defs>
        <Plane F={EL} />
        <g clipPath="url(#el-clip)">
          <line x1={X(EL, -3)} y1={Y(EL, -3)} x2={X(EL, 6)} y2={Y(EL, 6)} stroke={C.muted} strokeWidth={1.3} strokeDasharray="6 5" />
          <polyline points={polyline(ex)} fill="none" stroke={C.accent} strokeWidth={2.6} />
          {!bad && <polyline points={polyline(lg)} fill="none" stroke={C.blue} strokeWidth={2.6} />}
          <line x1={P[0]} y1={P[1]} x2={Q[0]} y2={Q[1]} stroke={C.navy} strokeWidth={1.2} strokeDasharray="4 4" />
        </g>
        <text x={X(EL, 5.2)} y={Y(EL, 5.6)} fontSize={12} fill={C.muted}>y = x</text>
        <text x={EL.l + 8} y={EL.t + 16} fontSize={14} fill={C.accent} fontWeight={700}>y = {fx(v.a, 1)}ˣ</text>
        {!bad && <text x={EL.l + 8} y={EL.t + 36} fontSize={14} fill={C.blue} fontWeight={700}>y = log{sub(fx(v.a, 1))}x</text>}
        {bad && <text x={EL.l + 8} y={EL.t + 36} fontSize={13} fill={C.red}>底數 a = 1 時 y = 1ˣ 是水平線，沒有對數函數</text>}
        {Q[0] >= EL.l && Q[0] <= EL.r && Q[1] >= EL.t && Q[1] <= EL.b && !bad && (
          <g>
            <circle cx={Q[0]} cy={Q[1]} r={7} fill={C.blue} stroke="#fff" strokeWidth={2} />
            <text x={Q[0] + 10} y={Q[1] + 18} fontSize={13} fill={C.blue} fontWeight={700}>Q</text>
          </g>
        )}
        {P[1] >= EL.t && <Handle x={P[0]} y={P[1]} label="P" dx={-12} dy={-10} />}
      </g>
    );
  },
  readout: (v) => {
    const py = v.a ** v.t;
    return [
      { label: 'P（在 y = aˣ 上）', value: `(${fx(v.t)}, ${fx(py, 3)})`, strong: true },
      { label: 'Q（x、y 對調）', value: `(${fx(py, 3)}, ${fx(v.t)})`, strong: true },
      { label: 'Q 代進 y = logₐx', value: Math.abs(v.a - 1) < 0.05 ? '底數不能是 1' : `log${sub(fx(v.a, 1))}${fx(py, 3)} = ${fx(v.t)}，成立` },
      { label: '函數是', value: v.a > 1 ? '遞增（a > 1）' : v.a < 1 ? '遞減（0 < a < 1）' : '常數函數' },
    ];
  },
  onDrag: (px) => ({ t: clamp(invX(EL, px), -3, 2.5) }),
  dragHint: '左右拖橘色的點 P，藍色的 Q 會跟著對調',
  mistakes: [
    '以為 y = log₂x 的圖形可以畫到 x ≤ 0。真數一定要大於 0，對數曲線只在 y 軸右邊。',
    '把 y = 2ˣ 和 y = x² 搞混。2ˣ 的 x 在指數，x = 10 時已經是 1024。',
    '以為底數小於 1 的對數會是負的就不存在。log₀.₅4 = −2 是存在的，只是函數遞減。',
  ],
  faq: [
    { q: '為什麼 y = aˣ 和 y = logₐx 對稱於 y = x？', a: '若 (p, q) 在 y = aˣ 上，代表 q = aᵖ，也就是 p = logₐq，所以 (q, p) 在 y = logₐx 上。x、y 對調的兩點正好對稱於直線 y = x，這兩個函數互為反函數。' },
    { q: '底數 a 為什麼不能是 1 或負數？', a: 'a = 1 時 1ˣ 永遠是 1，沒辦法反過來找指數；a 是負數時像 (−2)^⟦1|2⟧ 不是實數，所以規定 a > 0 且 a ≠ 1。' },
  ],
};

/* ═════════ 第一冊 第4章 直線與圓：圓與直線的位置 ═════════ */

const CL: Frame = { l: 30, r: 390, t: 20, b: 380, x0: -7, x1: 7, y0: -7, y1: 7 };

const circleLine: ToolDef = {
  slug: 'circle-line-position',
  title: '圓與直線：相交、相切、相離',
  short: '拖直線，比較圓心到直線的距離 d 和半徑 r，三種情況一眼分出來。',
  book: '第一冊',
  chapter: '直線與圓',
  track: '高一上',
  seoTitle: '圓與直線的位置關係互動圖解｜圓心到直線距離 d 與半徑 r 比大小',
  seoDescription:
    '拖動直線，圓心到直線的距離 d 和半徑 r 即時比較：d < r 相交兩點並算出弦長，d = r 相切，d > r 相離。附點到直線距離公式與常見錯誤，老師可投影或嵌入上課使用。',
  question: '圓 x² + y² = 25 與直線 3x + 4y = k 相切，求 k；k = 15 時求弦長。',
  params: [
    { key: 'hx', label: '垂足 H 的 x 坐標', min: -6, max: 6, step: 0.1 },
    { key: 'hy', label: '垂足 H 的 y 坐標', min: -6, max: 6, step: 0.1 },
    { key: 'r', label: '半徑 r', min: 1, max: 6, step: 0.5 },
  ],
  steps: [
    { title: '先看圓心到直線的距離', text: '圓心 O 到直線畫一條垂線，垂足是 H，OH 的長度就是距離 d。直線 3x + 4y = 15 到原點的距離是 ⟦15|√⟨3² + 4²⟩⟧ = 3。', values: { hx: 1.8, hy: 2.4, r: 5 } },
    { title: 'd < r：相交兩點，算弦長', text: 'd = 3、r = 5，弦被 OH 平分，半弦長 = √⟨5² − 3²⟩ = 4，弦長 = 8。', values: { hx: 1.8, hy: 2.4, r: 5 } },
    { title: 'd = r：相切', text: '把直線往外推到 3x + 4y = 25，距離 ⟦25|5⟧ = 5 = r，直線只碰到圓一點，就是相切。另一邊 3x + 4y = −25 也相切，所以 k = ±25。', values: { hx: 3, hy: 4, r: 5 } },
    { title: 'd > r：相離', text: '再往外推，d > r，直線和圓沒有交點。', values: { hx: 3.9, hy: 5.2, r: 5 } },
    { title: '換個方向也一樣', text: '直線轉到任何方向，判斷方法都一樣：只看 d 和 r 誰大。', values: { hx: -4, hy: 1, r: 4 } },
  ],
  viewBox: [420, 400],
  render: (v) => {
    const { hx, hy, r } = v;
    const d = Math.hypot(hx, hy);
    // 直線方向：和 OH 垂直
    const ux = d < 1e-6 ? 1 : -hy / d;
    const uy = d < 1e-6 ? 0 : hx / d;
    const L = 20;
    const A: [number, number] = [X(CL, hx - ux * L), Y(CL, hy - uy * L)];
    const B: [number, number] = [X(CL, hx + ux * L), Y(CL, hy + uy * L)];
    const state = Math.abs(d - r) < 0.05 ? 'tan' : d < r ? 'cut' : 'off';
    const half = state === 'cut' ? Math.sqrt(r * r - d * d) : 0;
    const col = state === 'tan' ? C.green : state === 'cut' ? C.accent : C.red;
    const s = (CL.r - CL.l) / (CL.x1 - CL.x0);
    return (
      <g>
        <defs>
          <clipPath id="cl-clip"><rect x={CL.l} y={CL.t} width={CL.r - CL.l} height={CL.b - CL.t} /></clipPath>
        </defs>
        <Plane F={CL} step={1} label={2} />
        <g clipPath="url(#cl-clip)">
          <circle cx={X(CL, 0)} cy={Y(CL, 0)} r={r * s} fill={C.blueSoft} stroke={C.blue} strokeWidth={2} />
          <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={col} strokeWidth={2.6} />
          {state === 'cut' && (
            <g>
              <line x1={X(CL, hx - ux * half)} y1={Y(CL, hy - uy * half)} x2={X(CL, hx + ux * half)} y2={Y(CL, hy + uy * half)} stroke={C.accent} strokeWidth={6} strokeLinecap="round" opacity={0.6} />
              {[-1, 1].map((k) => (
                <circle key={k} cx={X(CL, hx + k * ux * half)} cy={Y(CL, hy + k * uy * half)} r={5} fill={C.navy} />
              ))}
              <line x1={X(CL, 0)} y1={Y(CL, 0)} x2={X(CL, hx + ux * half)} y2={Y(CL, hy + uy * half)} stroke={C.blue} strokeWidth={1.2} strokeDasharray="4 3" />
            </g>
          )}
        </g>
        <line x1={X(CL, 0)} y1={Y(CL, 0)} x2={X(CL, hx)} y2={Y(CL, hy)} stroke={C.navy} strokeWidth={2} />
        <text x={X(CL, hx / 2) + 8} y={Y(CL, hy / 2) - 6} fontSize={13} fill={C.navy} fontWeight={700}>d</text>
        <circle cx={X(CL, 0)} cy={Y(CL, 0)} r={4} fill={C.navy} />
        <Handle x={X(CL, hx)} y={Y(CL, hy)} label="H" dx={hx >= 0 ? 12 : -12} dy={hy >= 0 ? -10 : 20} />
        <rect x={CL.l + 2} y={CL.t + 2} width={150} height={24} rx={4} fill="#fff" opacity={0.9} />
        <text x={CL.l + 6} y={CL.t + 19} fontSize={15} fill={col} fontWeight={700}>
          {state === 'tan' ? 'd = r：相切' : state === 'cut' ? 'd < r：相交兩點' : 'd > r：相離'}
        </text>
      </g>
    );
  },
  readout: (v) => {
    const { hx, hy, r } = v;
    const d = Math.hypot(hx, hy);
    const c = hx * hx + hy * hy;
    const state = Math.abs(d - r) < 0.05 ? 'tan' : d < r ? 'cut' : 'off';
    return [
      { label: '直線', value: `${fx(hx, 1)}x ${hy < 0 ? '−' : '+'} ${fx(Math.abs(hy), 1)}y = ${fx(c, 2)}` },
      { label: '圓', value: `x² + y² = ${fx(r * r, 2)}` },
      { label: '圓心到直線距離 d', value: fx(d, 2), strong: true },
      { label: '半徑 r', value: fx(r, 1) },
      { label: '位置關係', value: state === 'tan' ? '相切（1 個交點）' : state === 'cut' ? '相交（2 個交點）' : '相離（沒有交點）', strong: true },
      { label: '弦長', value: state === 'cut' ? `2√⟨r² − d²⟩ ≈ ${fx(2 * Math.sqrt(r * r - d * d), 2)}` : '沒有弦' },
    ];
  },
  onDrag: (px, py) => ({ hx: clamp(invX(CL, px), -6, 6), hy: clamp(invY(CL, py), -6, 6) }),
  dragHint: '拖橘色的垂足 H，直線會跟著平移、旋轉',
  mistakes: [
    '把直線代進圓的方程式解聯立，算到一半出錯。只問位置關係時，比較 d 和 r 最快。',
    '點到直線距離公式忘了取絕對值。距離 d = ⟦∣ax₀ + by₀ − c∣|√⟨a² + b²⟩⟧，分子一定要加絕對值。',
    '相切只算一邊。圓的兩側各有一條平行的切線，k 有正負兩個答案。',
  ],
  faq: [
    { q: '判斷圓與直線位置關係的方法？', a: '算圓心到直線的距離 d，和半徑 r 比較：d < r 相交兩點，d = r 相切，d > r 相離。也可以把直線代入圓的方程式，用判別式大於、等於、小於 0 判斷。' },
    { q: '弦長怎麼算？', a: '圓心到弦的垂線會平分弦，半弦、d、r 形成直角三角形，弦長 = 2√⟨r² − d²⟩。' },
  ],
};

/* ═════════ 第二冊 第2章 數列與級數：等比級數 ═════════ */

const geoSeries: ToolDef = {
  slug: 'geometric-series-limit',
  title: '等比級數：越加越多，卻停在一個值',
  short: '按播放一項一項加上去，公比的絕對值小於 1 時，總和會停在一個值。',
  book: '第二冊',
  chapter: '數列與級數',
  track: '高一下',
  seoTitle: '無窮等比級數互動圖解｜1 + ½ + ¼ + … 為什麼等於 2',
  seoDescription:
    '按播放把等比數列一項一項加起來，看部分和 Sₙ 怎麼靠近首項除以 (1 − r)；公比 |r| ≥ 1 時總和不會停住。附等比級數公式與常見錯誤，老師可投影或嵌入上課使用。',
  question: '求 1 + ⟦1|2⟧ + ⟦1|4⟧ + ⟦1|8⟧ + … 的前 n 項和，n 越來越大時會怎樣？',
  params: [
    { key: 'r', label: '公比 r', min: -1.2, max: 1.2, step: 0.05, tickStep: 0.2, labelStep: 0.4 },
    { key: 'n', label: '加到第 n 項', min: 1, max: 30, step: 1, smooth: false, play: 6, tickStep: 1, labelStep: 5 },
  ],
  steps: [
    { title: '先加 5 項', text: '首項 1、公比 ⟦1|2⟧：S₅ = 1 + ⟦1|2⟧ + ⟦1|4⟧ + ⟦1|8⟧ + ⟦1|16⟧ = 1.9375。每一根長條是加到那一項為止的總和。', values: { r: 0.5, n: 5 } },
    { title: '按播放一直加下去', text: '每加一項，和 2 的差距就砍半，但永遠到不了 2 以上。n 很大時 Sₙ 趨近 ⟦1|1 − ⟦1|2⟧⟧ = 2。', values: { r: 0.5, n: 30 } },
    { title: '公比是負的：跳來跳去', text: 'r = −⟦1|2⟧ 時一項正、一項負，總和在上下跳，跳的幅度越來越小，最後停在 ⟦1|1 + ⟦1|2⟧⟧ = ⟦2|3⟧。', values: { r: -0.5, n: 30 } },
    { title: '公比接近 1：停得很慢', text: 'r = 0.9 時總和趨近 ⟦1|1 − 0.9⟧ = 10，但要加很多項才靠近。', values: { r: 0.9, n: 30 } },
    { title: '|r| ≥ 1：停不下來', text: 'r = 1.1 時每一項越來越大，總和一直往上衝，等比級數沒有和。', values: { r: 1.1, n: 30 } },
  ],
  viewBox: [500, 340],
  render: (v) => {
    const r = v.r;
    const n = Math.round(v.n);
    const S: number[] = [];
    let s = 0;
    for (let k = 0; k < 30; k++) {
      s += r ** k;
      S.push(s);
    }
    const conv = Math.abs(r) < 1 - 1e-9;
    const lim = conv ? 1 / (1 - r) : null;
    const top = conv ? Math.max(2, (lim as number) * 1.25) : 12;
    const bot = Math.min(0, ...S.slice(0, Math.max(n, 1)).map((x) => Math.max(x, -6)));
    const F: Frame = { l: 50, r: 480, t: 30, b: 300, x0: 0, x1: 31, y0: bot, y1: top };
    const w = (F.r - F.l) / 31 - 3;
    const yStep = top > 8 ? 2 : top > 4 ? 1 : 0.5;
    const ys: number[] = [];
    for (let y = Math.ceil(bot / yStep) * yStep; y <= top + 1e-9; y += yStep) ys.push(Number(y.toFixed(3)));
    return (
      <g>
        {ys.map((y) => (
          <g key={y}>
            <line x1={F.l} y1={Y(F, y)} x2={F.r} y2={Y(F, y)} stroke={C.grid} />
            <text x={F.l - 6} y={Y(F, y) + 4} fontSize={11} fill={Math.abs(y) < 1e-9 ? C.navy : C.muted} fontWeight={Math.abs(y) < 1e-9 ? 700 : 400} textAnchor="end">{minus(String(y))}</text>
          </g>
        ))}
        <line x1={F.l} y1={Y(F, 0)} x2={F.r} y2={Y(F, 0)} stroke={C.axis} strokeWidth={1.3} />
        {S.slice(0, n).map((val, i) => {
          const vv = clamp(val, bot, top);
          const y0 = Y(F, 0);
          const y1 = Y(F, vv);
          return <rect key={i} x={X(F, i + 1) - w / 2} y={Math.min(y0, y1)} width={w} height={Math.abs(y1 - y0)} fill={i === n - 1 ? C.accent : C.navyLight} opacity={i === n - 1 ? 1 : 0.55} />;
        })}
        {[1, 5, 10, 15, 20, 25, 30].map((k) => (
          <text key={k} x={X(F, k)} y={F.b + 16} fontSize={11} fill={C.muted} textAnchor="middle">{k}</text>
        ))}
        <text x={F.r} y={F.b + 32} fontSize={12} fill={C.axis} textAnchor="end">項數 n</text>
        <text x={F.l} y={F.t - 12} fontSize={12} fill={C.axis}>部分和 Sₙ</text>
        {lim !== null && (
          <g>
            <line x1={F.l} y1={Y(F, lim)} x2={F.r} y2={Y(F, lim)} stroke={C.green} strokeWidth={2} strokeDasharray="7 5" />
            <text x={F.r} y={Y(F, lim) - 6} fontSize={13} fill={C.green} fontWeight={700} textAnchor="end">極限 {fx(lim, 3)}</text>
          </g>
        )}
        {!conv && <text x={F.r} y={F.t + 4} fontSize={13} fill={C.red} fontWeight={700} textAnchor="end">|r| ≥ 1，總和停不下來</text>}
      </g>
    );
  },
  readout: (v) => {
    const r = v.r;
    const n = Math.round(v.n);
    let s = 0;
    for (let k = 0; k < n; k++) s += r ** k;
    const conv = Math.abs(r) < 1 - 1e-9;
    return [
      { label: '第 n 項', value: `${fx(r, 2)} 的 ${n - 1} 次方 = ${sci(r ** (n - 1))}` },
      { label: `前 ${n} 項和 Sₙ`, value: fx(s, 6), strong: true },
      { label: '公式', value: Math.abs(r - 1) < 1e-9 ? 'Sₙ = n' : 'Sₙ = ⟦1 − rⁿ|1 − r⟧' },
      { label: '無窮等比級數', value: conv ? `⟦1|1 − r⟧ = ${fx(1 / (1 - r), 4)}` : '沒有和（發散）', strong: true },
    ];
  },
  mistakes: [
    '以為加無限多項一定是無限大。|r| < 1 時每一項越來越小，總和會停在 ⟦a|1 − r⟧。',
    'r 是負數時忘了 1 − r 會變大。r = −⟦1|2⟧ 時 1 − r = ⟦3|2⟧，和是 ⟦2|3⟧。',
    'r = 1 或 r = −1 也套 ⟦a|1 − r⟧。公式只在 |r| < 1 時成立。',
  ],
  faq: [
    { q: '無窮等比級數公式是什麼？', a: '首項 a、公比 r，當 −1 < r < 1 時，a + ar + ar² + … = ⟦a|1 − r⟧。|r| ≥ 1 且 a ≠ 0 時級數發散，沒有和。' },
    { q: '0.999… 為什麼等於 1？', a: '0.999… = 0.9 + 0.09 + 0.009 + …，首項 0.9、公比 0.1，和 = ⟦0.9|1 − 0.1⟧ = 1。' },
  ],
};

/* ═════════ 第三冊 第1章 三角函數：單位圓畫出正弦曲線 ═════════ */

const SW = { cx: 95, cy: 170, R: 70, gx: 200, gw: 290 }; // 圖形區：θ 從 0 到 720° 對應 gx 到 gx + gw
const radText = (deg: number) => {
  const d = Math.round(deg);
  if (d === 0) return '0';
  // 化成 ⟦kπ|m⟧ 的最簡分數
  const g = (a: number, b: number): number => (b ? g(b, a % b) : a);
  const k = g(d, 180);
  const num = d / k;
  const den = 180 / k;
  if (den > 12) return `≈ ${(deg * Math.PI / 180).toFixed(2)}`;
  const top = num === 1 ? 'π' : `${num}π`;
  return den === 1 ? top : `⟦${top}|${den}⟧`;
};

const sineWave: ToolDef = {
  slug: 'unit-circle-sine-wave',
  title: '正弦曲線：單位圓轉一圈畫出來',
  short: '按播放讓點繞單位圓轉，它的高度一路畫成 y = sin θ 的波形。',
  book: '第三冊',
  chapter: '三角函數',
  track: '高二上・數A／數B',
  seoTitle: '正弦函數圖形互動圖解｜單位圓怎麼畫出 y = sin x',
  seoDescription:
    '按播放讓點沿單位圓轉兩圈，點的高度同步畫成 y = sin θ，週期 2π、最大值 1、最小值 −1 的來源一眼看懂；可切換顯示 cos θ。附弧度換算與常見錯誤，老師可投影或嵌入上課使用。',
  question: '說明 y = sin θ 的週期為什麼是 2π，最大值、最小值各是多少，出現在哪裡。',
  params: [
    { key: 't', label: '角度 θ', min: 0, max: 720, step: 1, play: 10, tickStep: 90, labelStep: 180, fmt: (n) => `${Math.round(n)}°` },
    { key: 'cos', label: '同時畫 cos θ', min: 0, max: 1, step: 1, kind: 'toggle' },
  ],
  steps: [
    { title: '點在單位圓上，高度就是 sin θ', text: 'θ = 30° 時點的高度是 ⟦1|2⟧，右邊在 θ = ⟦π|6⟧ 的位置畫一個高度 ⟦1|2⟧ 的點。', values: { t: 30, cos: 0 } },
    { title: '轉到 90°：最高點', text: 'θ = ⟦π|2⟧ 時點在圓的最上面，sin θ = 1 是最大值。', values: { t: 90, cos: 0 } },
    { title: '轉到 270°：最低點', text: 'θ = ⟦3π|2⟧ 時點在最下面，sin θ = −1 是最小值。', values: { t: 270, cos: 0 } },
    { title: '轉完一圈，形狀重複', text: '轉滿 360°（2π）回到起點，之後畫出來的波形完全重複，所以週期是 2π。按播放看第二圈。', values: { t: 720, cos: 0 } },
    { title: 'cos θ 是左右的位置', text: '打開 cos θ：同一個點的 x 坐標畫出來，形狀和 sin θ 一樣，只是往左移了 ⟦π|2⟧。', values: { t: 450, cos: 1 } },
  ],
  viewBox: [510, 320],
  render: (v) => {
    const { cx, cy, R, gx, gw } = SW;
    const t = v.t;
    const rad = (t * Math.PI) / 180;
    const px = cx + R * Math.cos(rad);
    const py = cy - R * Math.sin(rad);
    const gX = (deg: number) => gx + (deg / 720) * gw;
    const sinPts: [number, number][] = [];
    const cosPts: [number, number][] = [];
    for (let d = 0; d <= t + 1e-9; d += 3) {
      const r2 = (d * Math.PI) / 180;
      sinPts.push([gX(d), cy - R * Math.sin(r2)]);
      cosPts.push([gX(d), cy - R * Math.cos(r2)]);
    }
    sinPts.push([gX(t), py]);
    cosPts.push([gX(t), cy - R * Math.cos(rad)]);
    const ghost: [number, number][] = [];
    for (let d = 0; d <= 720; d += 4) ghost.push([gX(d), cy - R * Math.sin((d * Math.PI) / 180)]);
    const marks = [0, 90, 180, 270, 360, 450, 540, 630, 720];
    return (
      <g>
        {/* 單位圓 */}
        <line x1={cx - R - 16} y1={cy} x2={cx + R + 16} y2={cy} stroke={C.axis} />
        <line x1={cx} y1={cy - R - 16} x2={cx} y2={cy + R + 16} stroke={C.axis} />
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.navy} strokeWidth={1.5} />
        <line x1={cx} y1={cy} x2={px} y2={py} stroke={C.navy} strokeWidth={2} />
        <line x1={px} y1={py} x2={px} y2={cy} stroke={C.accent} strokeWidth={4} strokeLinecap="round" />
        {v.cos === 1 && <line x1={cx} y1={cy} x2={px} y2={cy} stroke={C.blue} strokeWidth={4} strokeLinecap="round" />}
        <text x={cx} y={cy + R + 34} fontSize={12} fill={C.muted} textAnchor="middle">單位圓</text>
        {/* 圖形 */}
        <line x1={gx} y1={cy} x2={gx + gw + 8} y2={cy} stroke={C.axis} />
        <line x1={gx} y1={cy - R - 16} x2={gx} y2={cy + R + 16} stroke={C.axis} />
        {[1, -1].map((k) => (
          <g key={k}>
            <line x1={gx} y1={cy - k * R} x2={gx + gw} y2={cy - k * R} stroke={C.grid} strokeDasharray="3 4" />
            <text x={gx - 5} y={cy - k * R + 4} fontSize={11} fill={C.muted} textAnchor="end">{k === 1 ? '1' : '−1'}</text>
          </g>
        ))}
        <text x={gx - 5} y={cy + 4} fontSize={11} fill={C.navy} fontWeight={700} textAnchor="end">0</text>
        {marks.map((d) => (
          <g key={d}>
            <line x1={gX(d)} y1={cy - 4} x2={gX(d)} y2={cy + 4} stroke={C.axis} />
            {d > 0 && d % 180 === 0 && <text x={gX(d)} y={cy + 18} fontSize={11} fill={C.muted} textAnchor="middle">{d / 180 === 1 ? 'π' : `${d / 180}π`}</text>}
          </g>
        ))}
        <line x1={gX(360)} y1={cy - R - 12} x2={gX(360)} y2={cy + R + 12} stroke={C.muted} strokeDasharray="5 4" />
        <text x={gX(180)} y={cy + R + 34} fontSize={12} fill={C.muted} textAnchor="middle">第一圈</text>
        <text x={gX(540)} y={cy + R + 34} fontSize={12} fill={C.muted} textAnchor="middle">第二圈（重複）</text>
        <polyline points={polyline(ghost)} fill="none" stroke={C.grid} strokeWidth={2} />
        {v.cos === 1 && <polyline points={polyline(cosPts)} fill="none" stroke={C.blue} strokeWidth={2.4} />}
        <polyline points={polyline(sinPts)} fill="none" stroke={C.accent} strokeWidth={2.8} />
        <line x1={px} y1={py} x2={gX(t)} y2={py} stroke={C.accent} strokeWidth={1} strokeDasharray="4 4" />
        <circle cx={gX(t)} cy={py} r={5} fill={C.accent} />
        <text x={gx + gw} y={cy - R - 24} fontSize={13} fill={C.accent} fontWeight={700} textAnchor="end">y = sin θ</text>
        {v.cos === 1 && <text x={gx + gw} y={cy + R + 52} fontSize={13} fill={C.blue} fontWeight={700} textAnchor="end">y = cos θ</text>}
        <Handle x={px} y={py} />
      </g>
    );
  },
  readout: (v) => {
    const rad = (v.t * Math.PI) / 180;
    const s = Math.sin(rad);
    const c = Math.cos(rad);
    return [
      { label: '角度', value: radText(v.t).startsWith('≈') ? `${Math.round(v.t)}°（${radText(v.t)} 弧度）` : `${Math.round(v.t)}° = ${radText(v.t)}` },
      { label: 'sin θ（點的高度）', value: fx(s, 3), strong: true },
      { label: 'cos θ（點的左右位置）', value: fx(c, 3) },
      { label: '目前在第幾圈', value: v.t <= 360 ? '第一圈' : '第二圈，和第一圈重複' },
    ];
  },
  onDrag: (px, py, v) => {
    const a = (Math.atan2(SW.cy - py, px - SW.cx) * 180) / Math.PI;
    const base = ((a % 360) + 360) % 360;
    const k = Math.round((v.t - base) / 360);
    return { t: clamp(base + 360 * k, 0, 720) };
  },
  dragHint: '按「播放」看點轉兩圈，也可以拖單位圓上的橘點',
  mistakes: [
    '以為 sin θ 的圖形像鋸齒或拋物線。它是圓周運動的高度，所以是平滑的波。',
    '週期寫成 360 而不寫單位。圖形的橫軸用弧度時，週期是 2π。',
    'sin 和 cos 的起點搞混。sin 0 = 0 從中間出發，cos 0 = 1 從最高點出發。',
  ],
  faq: [
    { q: 'y = sin x 的週期、最大值、最小值？', a: '週期 2π；最大值 1 出現在 x = ⟦π|2⟧ + 2kπ，最小值 −1 出現在 x = ⟦3π|2⟧ + 2kπ，k 是整數。' },
    { q: '弧度怎麼換算？', a: '180° = π 弧度，所以 1° = ⟦π|180⟧ 弧度。例如 60° = ⟦π|3⟧、270° = ⟦3π|2⟧。' },
  ],
};

/* ═════════ 第三冊 第2章 指數與對數函數：複利逼近 e ═════════ */

const NS = [1, 2, 4, 12, 52, 365, 8760, 525600];
const NAMES = ['一年', '半年', '一季', '一月', '一週', '一天', '一小時', '一分鐘'];
const CE: Frame = { l: 60, r: 480, t: 30, b: 290, x0: -0.5, x1: 7.5, y0: 2, y1: 2.8 };

const compoundE: ToolDef = {
  slug: 'compound-interest-e',
  title: '複利越算越密，會逼近 e',
  short: '年利率 100%，從一年算一次到每分鐘算一次，本利和停在 2.718… 附近。',
  book: '第三冊',
  chapter: '指數與對數函數',
  track: '高二上・數A／數B',
  seoTitle: '自然對數的底數 e 互動圖解｜(1 + 1/n)ⁿ 為什麼趨近 2.718',
  seoDescription:
    '本金 1 元、年利率 100%，一年複利 n 次的本利和是 (1 + 1/n)ⁿ。按播放從一年一次算到每分鐘一次，看本利和越來越大卻停在 e ≈ 2.718。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '本金 1 萬元，年利率 100%，一年複利 n 次。n 越來越大時，一年後的本利和會無限增加嗎？',
  params: [
    { key: 'k', label: '多久計息一次', min: 0, max: 7, step: 1, smooth: false, play: 6, ticks: [0, 1, 2, 3, 4, 5, 6, 7], tickLabel: (n) => NAMES[Math.round(n)].replace('一', '') || '年' },
  ],
  steps: [
    { title: '一年算一次', text: '利息 100% 一次給，本利和 = 1 × (1 + 1) = 2 萬元。', values: { k: 0 } },
    { title: '半年算一次', text: '每半年利率 50%，算兩次：(1 + ⟦1|2⟧)² = 2.25 萬元，比一年一次多。', values: { k: 1 } },
    { title: '每月算一次', text: '(1 + ⟦1|12⟧)¹² ≈ 2.613 萬元。次數越多，本利和越大。', values: { k: 3 } },
    { title: '每天、每分鐘：增加得越來越少', text: '每天算 ≈ 2.7146，每分鐘算 ≈ 2.71828。按播放從頭看一次，點越來越靠近綠色虛線。', values: { k: 7 } },
    { title: '停住的那個數就是 e', text: 'n 趨近無限大時 (1 + ⟦1|n⟧)ⁿ 趨近 e ≈ 2.71828，這就是自然對數的底數。', values: { k: 7 } },
  ],
  viewBox: [500, 330],
  render: (v) => {
    const k = Math.round(v.k);
    const ys = [2, 2.2, 2.4, 2.6, 2.8];
    return (
      <g>
        {ys.map((y) => (
          <g key={y}>
            <line x1={CE.l} y1={Y(CE, y)} x2={CE.r} y2={Y(CE, y)} stroke={C.grid} />
            <text x={CE.l - 6} y={Y(CE, y) + 4} fontSize={11} fill={C.muted} textAnchor="end">{y.toFixed(1)}</text>
          </g>
        ))}
        <line x1={CE.l} y1={CE.b} x2={CE.r} y2={CE.b} stroke={C.axis} />
        <line x1={CE.l} y1={CE.t} x2={CE.l} y2={CE.b} stroke={C.axis} />
        <text x={CE.l} y={CE.t - 12} fontSize={12} fill={C.axis}>本利和（萬元）</text>
        <line x1={CE.l} y1={Y(CE, Math.E)} x2={CE.r} y2={Y(CE, Math.E)} stroke={C.green} strokeWidth={2} strokeDasharray="7 5" />
        <text x={CE.r} y={Y(CE, Math.E) - 7} fontSize={13} fill={C.green} fontWeight={700} textAnchor="end">e ≈ 2.71828</text>
        {NS.map((n, i) => {
          const val = (1 + 1 / n) ** n;
          const on = i <= k;
          return (
            <g key={n}>
              {i > 0 && i <= k && (
                <line x1={X(CE, i - 1)} y1={Y(CE, (1 + 1 / NS[i - 1]) ** NS[i - 1])} x2={X(CE, i)} y2={Y(CE, val)} stroke={C.accent} strokeWidth={2} />
              )}
              <circle cx={X(CE, i)} cy={Y(CE, val)} r={i === k ? 8 : 5} fill={on ? C.accent : '#fff'} stroke={on ? C.accent : C.grid} strokeWidth={2} />
              {on && <text x={X(CE, i)} y={Y(CE, val) + (i < 2 ? 22 : 24)} fontSize={11} fill={C.navy} textAnchor="middle">{val.toFixed(i < 3 ? 3 : 4)}</text>}
              <text x={X(CE, i)} y={CE.b + 16} fontSize={11} fill={i === k ? C.navy : C.muted} fontWeight={i === k ? 700 : 400} textAnchor="middle">{NAMES[i]}</text>
            </g>
          );
        })}
      </g>
    );
  },
  readout: (v) => {
    const k = Math.round(v.k);
    const n = NS[k];
    const val = (1 + 1 / n) ** n;
    return [
      { label: '每次計息', value: `${NAMES[k]}一次，一年 ${n.toLocaleString('en-US')} 次` },
      { label: '每次的利率', value: n === 1 ? '100%' : `⟦1|${n.toLocaleString('en-US')}⟧` },
      { label: '一年後本利和', value: `(1 + ⟦1|n⟧)ⁿ ≈ ${val.toFixed(5)} 萬元`, strong: true },
      { label: '和 e 還差', value: (Math.E - val).toFixed(5) },
    ];
  },
  mistakes: [
    '以為計息次數無限多，錢就無限多。次數越多，每次的利率也越小，本利和停在 e 倍。',
    '把 (1 + ⟦1|n⟧)ⁿ 看成 1ⁿ = 1。括號裡的 ⟦1|n⟧ 變小，但次方 n 同時變大，兩者互相拉扯。',
    '把 e 記成 2.7 就停。e ≈ 2.71828，是無理數。',
  ],
  faq: [
    { q: 'e 是怎麼定義的？', a: 'e 是 n 趨近無限大時 (1 + ⟦1|n⟧)ⁿ 的極限，約等於 2.71828，以 e 為底的對數叫自然對數，寫成 ln x。' },
    { q: '連續複利的公式？', a: '本金 P、年利率 r、t 年，連續複利的本利和是 P × e 的 rt 次方。' },
  ],
};

export const MATH_CHAPTER_TOOLS: ToolDef[] = [absIneq, expLog, circleLine, geoSeries, sineWave, compoundE];

export type { Frame };
export { minus, fx, sci, clamp, X, Y, invX, invY, Plane, Handle, nearest, polyline };
