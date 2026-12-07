import type { ToolDef, Values } from './types';
import { C } from './types';
import { fx, clamp, X, Y, invX, invY, Plane, Handle, nearest, polyline, type Frame } from './defs-math-chapters';

/* 數學各章補齊的第二批：多項式、平面向量、空間（含 3D 拖曳旋轉）、圓錐曲線 */

const sq = (n: number) => n * n;

/* ───────── 3D 小工具：拖曳旋轉的正投影 ───────── */

type Vec3 = [number, number, number];

/** az：左右轉的角度，el：往下看的角度（度） */
function projector(v: Values, cx: number, cy: number, s: number) {
  const az = (v.az * Math.PI) / 180;
  const el = (v.el * Math.PI) / 180;
  return ([x, y, z]: Vec3): [number, number] => {
    const u = -x * Math.sin(az) + y * Math.cos(az);
    const w = z * Math.cos(el) - (x * Math.cos(az) + y * Math.sin(az)) * Math.sin(el);
    return [cx + s * u, cy - s * w];
  };
}

const VIEW_PARAMS = [
  { key: 'az', label: '左右視角', min: -360, max: 360, step: 1, hidden: true },
  { key: 'el', label: '上下視角', min: -10, max: 80, step: 1, hidden: true },
];

/** 在圖上拖曳就旋轉視角 */
function rotateDrag(px: number, py: number, v: Values, start: boolean): Values | null {
  if (start) return { _x0: px, _y0: py, _a0: v.az, _e0: v.el };
  if (v._x0 === undefined) return null;
  return { az: clamp(v._a0 - (px - v._x0) * 0.6, -360, 360), el: clamp(v._e0 + (py - v._y0) * 0.4, -10, 80) };
}

function Axes3({ p, L, tick = 1 }: { p: (q: Vec3) => [number, number]; L: number; tick?: number }) {
  const axes: { e: Vec3; n: string }[] = [
    { e: [1, 0, 0], n: 'x' },
    { e: [0, 1, 0], n: 'y' },
    { e: [0, 0, 1], n: 'z' },
  ];
  const ticks: number[] = [];
  for (let t = -Math.floor(L); t <= Math.floor(L); t += tick) if (t !== 0) ticks.push(t);
  return (
    <g>
      {axes.map(({ e, n }) => {
        const a = p([-L * e[0], -L * e[1], -L * e[2]]);
        const b = p([L * e[0], L * e[1], L * e[2]]);
        const lab = p([(L + 0.6) * e[0], (L + 0.6) * e[1], (L + 0.6) * e[2]]);
        return (
          <g key={n}>
            <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.axis} strokeWidth={1.3} />
            <text x={lab[0]} y={lab[1] + 4} fontSize={14} fill={C.axis} fontWeight={700} textAnchor="middle">{n}</text>
            {ticks.map((t) => {
              const q = p([t * e[0], t * e[1], t * e[2]]);
              return (
                <g key={t}>
                  <circle cx={q[0]} cy={q[1]} r={1.8} fill={C.axis} />
                  {t % 2 === 0 && <text x={q[0] + 5} y={q[1] + 12} fontSize={10} fill={C.muted}>{fx(t, 0)}</text>}
                </g>
              );
            })}
          </g>
        );
      })}
      {(() => {
        const o = p([0, 0, 0]);
        return <text x={o[0] - 8} y={o[1] + 14} fontSize={11} fill={C.muted}>O</text>;
      })()}
    </g>
  );
}

const seg = (p: (q: Vec3) => [number, number], a: Vec3, b: Vec3) => {
  const A = p(a);
  const B = p(b);
  return { x1: A[0], y1: A[1], x2: B[0], y2: B[1] };
};

/* ═════════ 第一冊 第2章 多項式函數：二次函數在區間內的最大最小 ═════════ */

const QF: Frame = { l: 40, r: 480, t: 20, b: 360, x0: -3, x1: 7, y0: -4, y1: 14 };
const qf = (x: number) => x * x - 4 * x + 1;

function extrema(t: number) {
  const a = t;
  const b = t + 2;
  const minX = 2 < a ? a : 2 > b ? b : 2;
  const maxX = Math.abs(a - 2) >= Math.abs(b - 2) ? a : b;
  const tie = Math.abs(Math.abs(a - 2) - Math.abs(b - 2)) < 1e-9;
  return { a, b, minX, maxX, tie };
}

const quadInterval: ToolDef = {
  slug: 'quadratic-interval-max-min',
  title: '二次函數在區間內的最大值與最小值',
  short: '拖動橘色區間，看頂點有沒有落在區間裡，最大、最小值跟著換位置。',
  book: '第一冊',
  chapter: '多項式函數',
  track: '高一上',
  seoTitle: '二次函數區間最大最小值互動圖解｜頂點在不在區間內怎麼判斷',
  seoDescription:
    '拖動區間 t ≤ x ≤ t + 2，看 f(x) = x² − 4x + 1 的最大值、最小值落在頂點還是端點。頂點在區間內、在區間左邊、在區間右邊三種情況一次看懂，附常見錯誤，老師可投影或嵌入上課使用。',
  question: '求 f(x) = x² − 4x + 1 在 t ≤ x ≤ t + 2 的最大值與最小值。',
  params: [{ key: 't', label: '區間起點 t', min: -1, max: 4, step: 0.1, play: 6 }],
  steps: [
    { title: '先配方找頂點', text: 'f(x) = x² − 4x + 1 = (x − 2)² − 3，頂點 (2, −3)，開口向上，離頂點越遠函數值越大。', values: { t: 0 } },
    { title: '頂點在區間裡：最小值就是頂點', text: '區間 0 ≤ x ≤ 2 包含 x = 2，最小值 f(2) = −3；最大值在離頂點最遠的端點 x = 0，f(0) = 1。', values: { t: 0 } },
    { title: '頂點在正中間：兩端一樣高', text: '區間 1 ≤ x ≤ 3，兩個端點離頂點一樣遠，f(1) = f(3) = −2 都是最大值。', values: { t: 1 } },
    { title: '頂點在區間左邊：函數一路往上', text: '區間 3 ≤ x ≤ 5 都在頂點右邊，函數遞增：最小值 f(3) = −2，最大值 f(5) = 6。', values: { t: 3 } },
    { title: '頂點在區間右邊：函數一路往下', text: '區間 −1 ≤ x ≤ 1 都在頂點左邊，函數遞減：最大值 f(−1) = 6，最小值 f(1) = −2。按播放把區間從左推到右。', values: { t: -1 } },
  ],
  viewBox: [500, 380],
  render: (v) => {
    const { a, b, minX, maxX, tie } = extrema(v.t);
    const curve: [number, number][] = [];
    for (let x = QF.x0; x <= QF.x1 + 1e-9; x += 0.05) {
      const y = qf(x);
      if (y <= QF.y1 + 1) curve.push([X(QF, x), Y(QF, y)]);
    }
    const inside: [number, number][] = [];
    for (let x = a; x <= b + 1e-9; x += 0.02) inside.push([X(QF, x), Y(QF, qf(x))]);
    const dot = (x: number, col: string, lab: string, up: boolean) => (
      <g>
        <line x1={X(QF, x)} y1={Y(QF, qf(x))} x2={X(QF, x)} y2={Y(QF, 0)} stroke={col} strokeDasharray="3 3" />
        <circle cx={X(QF, x)} cy={Y(QF, qf(x))} r={6.5} fill={col} stroke="#fff" strokeWidth={2} />
        <text x={X(QF, x) + 9} y={Y(QF, qf(x)) + (up ? -9 : 18)} fontSize={13} fill={col} fontWeight={700}>{lab} {fx(qf(x), 2)}</text>
      </g>
    );
    return (
      <g>
        <defs>
          <clipPath id="qf-clip"><rect x={QF.l} y={QF.t} width={QF.r - QF.l} height={QF.b - QF.t} /></clipPath>
        </defs>
        <rect x={X(QF, a)} y={QF.t} width={X(QF, b) - X(QF, a)} height={QF.b - QF.t} fill={C.accentSoft} style={{ cursor: 'grab' }} />
        <Plane F={QF} step={1} label={2} />
        <g clipPath="url(#qf-clip)">
          <polyline points={polyline(curve)} fill="none" stroke={C.navy} strokeWidth={1.6} opacity={0.45} />
          <polyline points={polyline(inside)} fill="none" stroke={C.accent} strokeWidth={4} />
          <line x1={X(QF, 2)} y1={QF.t} x2={X(QF, 2)} y2={QF.b} stroke={C.blue} strokeDasharray="6 5" />
        </g>
        <text x={X(QF, 2) + 5} y={QF.t + 14} fontSize={12} fill={C.blue}>對稱軸 x = 2</text>
        {dot(maxX, C.red, '最大', true)}
        {tie && dot(maxX === a ? b : a, C.red, '最大', true)}
        {dot(minX, C.green, '最小', false)}
        {[a, b].map((x, i) => (
          <text key={i} x={X(QF, x)} y={QF.b - 6} fontSize={12} fill={C.accent} fontWeight={700} textAnchor="middle">{fx(x, 1)}</text>
        ))}
        <text x={QF.l + 6} y={QF.t + 16} fontSize={14} fill={C.navy} fontWeight={700}>y = (x − 2)² − 3</text>
      </g>
    );
  },
  readout: (v) => {
    const { a, b, minX, maxX, tie } = extrema(v.t);
    const where = 2 < a ? '頂點在區間左邊（函數遞增）' : 2 > b ? '頂點在區間右邊（函數遞減）' : '頂點在區間裡';
    return [
      { label: '區間', value: `${fx(a, 1)} ≤ x ≤ ${fx(b, 1)}` },
      { label: '頂點 x = 2', value: where },
      { label: '最大值', value: tie ? `${fx(qf(a), 2)}（x = ${fx(a, 1)} 與 x = ${fx(b, 1)}）` : `${fx(qf(maxX), 2)}（x = ${fx(maxX, 1)}）`, strong: true },
      { label: '最小值', value: `${fx(qf(minX), 2)}（x = ${fx(minX, 1)}）`, strong: true },
    ];
  },
  onDrag: (px, _py, v, start): Values => {
    const x = invX(QF, px);
    if (start) return { _o: x - v.t };
    return { t: clamp(x - (v._o ?? 1), -1, 4) };
  },
  dragHint: '左右拖動橘色的區間',
  mistakes: [
    '直接把兩個端點代進去比大小，忘了頂點。頂點在區間裡時，最小值是頂點的值。',
    '以為最大值一定在頂點。開口向上的拋物線，頂點是最低點，最大值在離對稱軸最遠的端點。',
    '區間在頂點同一側時還去算頂點。這時函數只往一個方向變，最大、最小都在端點。',
  ],
  faq: [
    { q: '二次函數區間最大最小值怎麼判斷？', a: '先配方找對稱軸 x = h。開口向上時：h 在區間內，最小值是頂點的值，最大值在離 h 較遠的端點；h 在區間外，最大、最小都在端點。開口向下時大小相反。' },
    { q: '為什麼要先配方？', a: '配成 a(x − h)² + k 才看得出頂點 (h, k) 和開口方向，判斷區間和對稱軸的位置關係最快。' },
  ],
};

/* ═════════ 第三冊 第3章 平面向量：線性組合 ═════════ */

const VF: Frame = { l: 30, r: 410, t: 20, b: 400, x0: -5, x1: 5, y0: -5, y1: 5 };

function solveST(v: Values) {
  const det = v.ax * v.by - v.ay * v.bx;
  return det;
}

const linComb: ToolDef = {
  slug: 'vector-linear-combination',
  title: '向量的線性組合 s·a + t·b',
  short: '拖動向量 a、b 和點 P，看 P 要用幾個 a、幾個 b 走到，s + t = 1 時剛好在直線 AB 上。',
  book: '第三冊',
  chapter: '平面向量',
  track: '高二上・數A／數B',
  seoTitle: '向量線性組合互動圖解｜OP = s·OA + t·OB，s + t = 1 為什麼在直線 AB 上',
  seoDescription:
    '拖動向量 a、b 與點 P，畫出 s·a 與 t·b 拼成的平行四邊形，s、t 即時算出。s + t = 1 時 P 在直線 AB 上，s、t ≥ 0 且 s + t ≤ 1 時 P 在三角形 OAB 內。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '設 OA = a = (3, 1)、OB = b = (1, 2)。若 OP = s·a + t·b，P 在哪裡時 s + t = 1？P 在三角形 OAB 內部時 s、t 要滿足什麼條件？',
  params: [
    { key: 's', label: 's（幾個 a）', min: -2, max: 3, step: 0.1 },
    { key: 't', label: 't（幾個 b）', min: -2, max: 3, step: 0.1 },
    { key: 'reg', label: '顯示直線 AB 與三角形 OAB', min: 0, max: 1, step: 1, kind: 'toggle' },
    { key: 'ax', label: 'a 的 x', min: -5, max: 5, step: 0.5, hidden: true },
    { key: 'ay', label: 'a 的 y', min: -5, max: 5, step: 0.5, hidden: true },
    { key: 'bx', label: 'b 的 x', min: -5, max: 5, step: 0.5, hidden: true },
    { key: 'by', label: 'b 的 y', min: -5, max: 5, step: 0.5, hidden: true },
  ],
  steps: [
    { title: '1 個 a 加 1 個 b', text: 's = 1、t = 1：先沿 a 走一次，再沿 b 走一次，到 P = (4, 3)。s·a 和 t·b 是平行四邊形的兩邊，OP 是對角線。', values: { s: 1, t: 1, reg: 0, ax: 3, ay: 1, bx: 1, by: 2 } },
    { title: 's、t 可以是負的', text: 's = 2、t = −1：走兩個 a 再倒退一個 b，到 P = (5, 0)。平面上每一點都能用 a、b 組合出來（a、b 不平行時）。', values: { s: 2, t: -1, reg: 0, ax: 3, ay: 1, bx: 1, by: 2 } },
    { title: 's + t = 1：P 在直線 AB 上', text: '打開直線 AB。s = 0.6、t = 0.4，加起來是 1，P 落在 A、B 連線上，而且 AP : PB = t : s = 2 : 3，這就是分點公式。', values: { s: 0.6, t: 0.4, reg: 1, ax: 3, ay: 1, bx: 1, by: 2 } },
    { title: 's、t ≥ 0 且 s + t ≤ 1：在三角形裡', text: 's = 0.3、t = 0.3，兩個都不是負的，加起來 0.6 小於 1，P 在三角形 OAB 內部。', values: { s: 0.3, t: 0.3, reg: 1, ax: 3, ay: 1, bx: 1, by: 2 } },
    { title: 'a、b 平行時就不行了', text: '把 b 拖到和 a 同一條直線上，s·a + t·b 只能走在那條線上，平面上其他點都到不了。', values: { s: 1, t: 1, reg: 0, ax: 3, ay: 1, bx: -1.5, by: -0.5 } },
  ],
  viewBox: [430, 420],
  render: (v) => {
    const { s, t, ax, ay, bx, by } = v;
    const px = s * ax + t * bx;
    const py = s * ay + t * by;
    const O: [number, number] = [X(VF, 0), Y(VF, 0)];
    const P = (x: number, y: number): [number, number] => [X(VF, x), Y(VF, y)];
    const sa = P(s * ax, s * ay);
    const A = P(ax, ay);
    const B = P(bx, by);
    const Pp = P(px, py);
    const det = solveST(v);
    // a、b 方向的格線
    const lines: { x1: number; y1: number; x2: number; y2: number }[] = [];
    if (Math.abs(det) > 1e-6) {
      for (let k = -6; k <= 6; k++) {
        const p1 = P(k * ax - 8 * bx, k * ay - 8 * by);
        const p2 = P(k * ax + 8 * bx, k * ay + 8 * by);
        const q1 = P(k * bx - 8 * ax, k * by - 8 * ay);
        const q2 = P(k * bx + 8 * ax, k * by + 8 * ay);
        lines.push({ x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1] }, { x1: q1[0], y1: q1[1], x2: q2[0], y2: q2[1] });
      }
    }
    const arrow = (from: [number, number], to: [number, number], col: string, id: string, w = 2.6, dash?: string) => (
      <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={col} strokeWidth={w} strokeDasharray={dash} markerEnd={`url(#${id})`} />
    );
    const AB1 = P(ax - 6 * (bx - ax), ay - 6 * (by - ay));
    const AB2 = P(ax + 6 * (bx - ax), ay + 6 * (by - ay));
    return (
      <g>
        <defs>
          {[['lc-a', C.blue], ['lc-b', C.green], ['lc-p', C.accent]].map(([id, col]) => (
            <marker key={id} id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill={col} />
            </marker>
          ))}
          <clipPath id="lc-clip"><rect x={VF.l} y={VF.t} width={VF.r - VF.l} height={VF.b - VF.t} /></clipPath>
        </defs>
        <Plane F={VF} step={1} label={2} />
        <g clipPath="url(#lc-clip)">
          {lines.map((l, i) => <line key={i} {...l} stroke={C.navyLight} strokeWidth={0.8} opacity={0.18} />)}
          {v.reg === 1 && (
            <g>
              <polygon points={polyline([O, A, B])} fill={C.accentSoft} />
              <line x1={AB1[0]} y1={AB1[1]} x2={AB2[0]} y2={AB2[1]} stroke={C.red} strokeWidth={1.6} strokeDasharray="7 5" />
            </g>
          )}
          {arrow(O, sa, C.blue, 'lc-a', 1.6, '6 4')}
          {arrow(sa, Pp, C.green, 'lc-b', 1.6, '6 4')}
          {arrow(O, Pp, C.accent, 'lc-p', 3)}
          {arrow(O, A, C.blue, 'lc-a')}
          {arrow(O, B, C.green, 'lc-b')}
        </g>
        <circle cx={A[0]} cy={A[1]} r={7} fill={C.blue} stroke="#fff" strokeWidth={2} style={{ cursor: 'grab' }} />
        <text x={A[0] + 9} y={A[1] - 8} fontSize={14} fill={C.blue} fontWeight={700}>A（a）</text>
        <circle cx={B[0]} cy={B[1]} r={7} fill={C.green} stroke="#fff" strokeWidth={2} style={{ cursor: 'grab' }} />
        <text x={B[0] + 9} y={B[1] - 8} fontSize={14} fill={C.green} fontWeight={700}>B（b）</text>
        <Handle x={Pp[0]} y={Pp[1]} label="P" dx={10} dy={-10} />
      </g>
    );
  },
  readout: (v) => {
    const { s, t, ax, ay, bx, by } = v;
    const det = solveST(v);
    const sum = s + t;
    let where = '';
    if (Math.abs(det) < 1e-6) where = 'a、b 平行，只能在一條直線上';
    else if (Math.abs(sum - 1) < 0.01) where = s >= -1e-9 && t >= -1e-9 ? '在線段 AB 上' : '在直線 AB 上（線段外）';
    else if (s > -1e-9 && t > -1e-9 && sum < 1) where = '在三角形 OAB 內部';
    else where = '在三角形 OAB 外面';
    return [
      { label: 'a、b', value: `a = (${fx(ax, 1)}, ${fx(ay, 1)})、b = (${fx(bx, 1)}, ${fx(by, 1)})` },
      { label: 'OP = s·a + t·b', value: `${fx(s, 1)}a ${t < 0 ? '−' : '+'} ${fx(Math.abs(t), 1)}b = (${fx(s * ax + t * bx, 2)}, ${fx(s * ay + t * by, 2)})`, strong: true },
      { label: 's + t', value: fx(sum, 2) },
      { label: 'P 的位置', value: where, strong: true },
    ];
  },
  onDrag: (px, py, v, start): Values => {
    const ptP: [number, number] = [X(VF, v.s * v.ax + v.t * v.bx), Y(VF, v.s * v.ay + v.t * v.by)];
    const g = start ? nearest(px, py, [ptP, [X(VF, v.ax), Y(VF, v.ay)], [X(VF, v.bx), Y(VF, v.by)]]) : (v._g ?? 0);
    const x = clamp(invX(VF, px), -5, 5);
    const y = clamp(invY(VF, py), -5, 5);
    if (g === 1) return { _g: 1, ax: x, ay: y };
    if (g === 2) return { _g: 2, bx: x, by: y };
    const det = v.ax * v.by - v.ay * v.bx;
    if (Math.abs(det) < 1e-6) return { _g: 0 };
    return { _g: 0, s: (x * v.by - y * v.bx) / det, t: (v.ax * y - v.ay * x) / det };
  },
  dragHint: '拖橘色的 P，或拖藍色 A、綠色 B 改變向量',
  mistakes: [
    '以為 s、t 只能是正整數。s、t 可以是任何實數，負數代表反方向走。',
    '分點公式比例寫反。OP = s·OA + t·OB 且 s + t = 1 時，AP : PB = t : s，係數和對面的線段配對。',
    'a、b 平行還想用它們表示平面上所有的點。兩個向量不平行，才能組合出整個平面。',
  ],
  faq: [
    { q: 's + t = 1 為什麼代表 P 在直線 AB 上？', a: 'OP = s·OA + (1 − s)·OB 可以改寫成 OP − OB = s(OA − OB)，也就是 BP = s·BA，P 在直線 AB 上。這就是分點公式的來源。' },
    { q: 'P 在三角形 OAB 內部的條件？', a: 'OP = s·OA + t·OB 時，P 在三角形 OAB 內部（含邊界）的條件是 s ≥ 0、t ≥ 0 且 s + t ≤ 1。' },
  ],
};

/* ═════════ 第四冊 空間向量（數A）：空間坐標與投影 ═════════ */

const spacePoint: ToolDef = {
  slug: 'space-coordinates-projection',
  title: '空間坐標：點在三個坐標平面上的投影',
  short: '用手拖曳旋轉立體圖，看點 P(x, y, z) 投影到 xy、yz、xz 平面和三個坐標軸的位置。',
  book: '第四冊',
  chapter: '空間向量',
  track: '高二下・數A',
  seoTitle: '空間坐標系互動圖解｜點在坐標平面的投影、到原點與坐標軸的距離',
  seoDescription:
    '拉動 x、y、z 移動點 P，在圖上拖曳就能旋轉立體圖，P 在 xy、yz、xz 平面的投影點與到原點、到 z 軸的距離即時顯示。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '點 P(3, 2, 4) 在 xy 平面、yz 平面、xz 平面上的投影點各是多少？P 到原點和到 z 軸的距離各是多少？',
  params: [
    { key: 'x', label: 'x 坐標', min: -4, max: 4, step: 0.5 },
    { key: 'y', label: 'y 坐標', min: -4, max: 4, step: 0.5 },
    { key: 'z', label: 'z 坐標', min: -4, max: 4, step: 0.5 },
    { key: 'box', label: '畫出長方體', min: 0, max: 1, step: 1, kind: 'toggle' },
    ...VIEW_PARAMS,
  ],
  steps: [
    { title: '點 P(3, 2, 4)', text: '從原點沿 x 軸走 3、沿 y 軸走 2，再往上 4，就到 P。先在圖上拖曳轉一轉，確認 P 的位置。', values: { x: 3, y: 2, z: 4, box: 0, az: 30, el: 20 } },
    { title: '投影到 xy 平面：z 變成 0', text: '從 P 垂直往下落到地板（xy 平面），投影點是 (3, 2, 0)。同理 yz 平面的投影是 (0, 2, 4)，xz 平面是 (3, 0, 4)。', values: { x: 3, y: 2, z: 4, box: 0 } },
    { title: '畫成長方體看距離', text: '打開長方體：OP 是長方體的對角線，長度 √⟨3² + 2² + 4²⟩ = √⟨29⟩。', values: { x: 3, y: 2, z: 4, box: 1 } },
    { title: '到 z 軸的距離', text: 'P 到 z 軸的距離只看 x、y：√⟨3² + 2²⟩ = √⟨13⟩，和 z 無關。', values: { x: 3, y: 2, z: 4, box: 1 } },
    { title: '負的坐標也一樣', text: 'P(−2, 3, −1)：投影到 xy 平面是 (−2, 3, 0)，到原點距離 √⟨14⟩。', values: { x: -2, y: 3, z: -1, box: 1 } },
  ],
  viewBox: [440, 420],
  render: (v) => {
    const p = projector(v, 220, 215, 36);
    const { x, y, z } = v;
    const P: Vec3 = [x, y, z];
    const pXY: Vec3 = [x, y, 0];
    const pYZ: Vec3 = [0, y, z];
    const pXZ: Vec3 = [x, 0, z];
    const corners: Vec3[] = [
      [0, 0, 0], [x, 0, 0], [x, y, 0], [0, y, 0],
      [0, 0, z], [x, 0, z], [x, y, z], [0, y, z],
    ];
    const edges = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
    const dot = (q: Vec3, col: string, lab: string, dy: number, left = false) => {
      const s = p(q);
      return (
        <g>
          <circle cx={s[0]} cy={s[1]} r={5} fill={col} />
          <text x={s[0] + (left ? -8 : 8)} y={s[1] + dy} fontSize={11} fill={col} fontWeight={700} textAnchor={left ? 'end' : 'start'}>{lab}</text>
        </g>
      );
    };
    const Ps = p(P);
    const O = p([0, 0, 0]);
    return (
      <g style={{ cursor: 'grab' }}>
        <rect x={0} y={0} width={440} height={420} fill="transparent" />
        <Axes3 p={p} L={5} />
        {v.box === 1 && edges.map(([a, b], i) => <line key={i} {...seg(p, corners[a], corners[b])} stroke={C.navyLight} strokeWidth={1} opacity={0.35} />)}
        <line {...seg(p, P, pXY)} stroke={C.blue} strokeWidth={1.4} strokeDasharray="4 3" />
        <line {...seg(p, P, pYZ)} stroke={C.green} strokeWidth={1.4} strokeDasharray="4 3" />
        <line {...seg(p, P, pXZ)} stroke={C.red} strokeWidth={1.4} strokeDasharray="4 3" />
        <line {...seg(p, pXY, [x, 0, 0])} stroke={C.muted} strokeDasharray="2 3" />
        <line {...seg(p, pXY, [0, y, 0])} stroke={C.muted} strokeDasharray="2 3" />
        {dot(pXY, C.blue, `(${fx(x, 1)}, ${fx(y, 1)}, 0)`, 16)}
        {dot(pYZ, C.green, `(0, ${fx(y, 1)}, ${fx(z, 1)})`, -8, true)}
        {dot(pXZ, C.red, `(${fx(x, 1)}, 0, ${fx(z, 1)})`, 16, true)}
        {v.box === 1 && <line x1={O[0]} y1={O[1]} x2={Ps[0]} y2={Ps[1]} stroke={C.accent} strokeWidth={2.4} />}
        <circle cx={Ps[0]} cy={Ps[1]} r={8} fill={C.accent} stroke="#fff" strokeWidth={2} />
        <text x={Ps[0] + 10} y={Ps[1] - 10} fontSize={14} fill={C.navy} fontWeight={700}>P</text>
      </g>
    );
  },
  readout: (v) => {
    const { x, y, z } = v;
    return [
      { label: 'P', value: `(${fx(x, 1)}, ${fx(y, 1)}, ${fx(z, 1)})`, strong: true },
      { label: '投影到 xy 平面', value: `(${fx(x, 1)}, ${fx(y, 1)}, 0)` },
      { label: '投影到 yz 平面', value: `(0, ${fx(y, 1)}, ${fx(z, 1)})` },
      { label: '投影到 xz 平面', value: `(${fx(x, 1)}, 0, ${fx(z, 1)})` },
      { label: 'P 到原點', value: `√⟨${fx(sq(x) + sq(y) + sq(z), 2)}⟩ ≈ ${fx(Math.hypot(x, y, z), 3)}`, strong: true },
      { label: 'P 到 z 軸', value: `√⟨${fx(sq(x) + sq(y), 2)}⟩ ≈ ${fx(Math.hypot(x, y), 3)}` },
    ];
  },
  onDrag: rotateDrag,
  dragHint: '在圖上按住拖曳，可以旋轉立體圖',
  mistakes: [
    '投影到 xy 平面時把 x 或 y 改成 0。投影到哪個平面，就是另一個坐標變 0：xy 平面讓 z = 0。',
    'P 到 z 軸的距離算成 |z|。到 z 軸的距離是 √⟨x² + y²⟩，|z| 是 P 到 xy 平面的距離。',
    '空間圖畫得太扁，誤以為點在某個平面上。轉個角度看就知道。',
  ],
  faq: [
    { q: '點 P(x, y, z) 到原點的距離？', a: '√⟨x² + y² + z²⟩，也就是以 |x|、|y|、|z| 為長寬高的長方體對角線長。' },
    { q: 'P 到三個坐標軸、三個坐標平面的距離？', a: '到 x 軸 √⟨y² + z²⟩、到 y 軸 √⟨x² + z²⟩、到 z 軸 √⟨x² + y²⟩；到 xy 平面 |z|、到 yz 平面 |x|、到 xz 平面 |y|。' },
  ],
};

/* ═════════ 第四冊 平面與直線（數A）：點到平面的距離 ═════════ */

const N: Vec3 = [2, 1, 2]; // |N| = 3
const dot3 = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// 平面上兩個互相垂直的單位方向
const U: Vec3 = [1 / Math.SQRT2, 0, -1 / Math.SQRT2];
const V3: Vec3 = (() => {
  const c: Vec3 = [N[1] * U[2] - N[2] * U[1], N[2] * U[0] - N[0] * U[2], N[0] * U[1] - N[1] * U[0]];
  const l = Math.hypot(...c);
  return [c[0] / l, c[1] / l, c[2] / l];
})();

const pointPlane: ToolDef = {
  slug: 'point-plane-distance',
  title: '點到平面的距離',
  short: '拖曳旋轉看平面和垂線，點 P 沿法向量落到平面，距離公式從這裡來。',
  book: '第四冊',
  chapter: '平面與直線',
  track: '高二下・數A',
  seoTitle: '點到平面距離互動圖解｜距離公式怎麼來、垂足怎麼求',
  seoDescription:
    '移動點 P 與平面 2x + y + 2z = k，在圖上拖曳旋轉立體圖，看 P 沿法向量垂直落到平面的垂足 H，距離與垂足坐標即時算出。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '求點 P(1, 2, 3) 到平面 E：2x + y + 2z = 6 的距離，以及垂足 H 的坐標。',
  params: [
    { key: 'x', label: 'P 的 x', min: -3, max: 4, step: 0.5 },
    { key: 'y', label: 'P 的 y', min: -3, max: 4, step: 0.5 },
    { key: 'z', label: 'P 的 z', min: -3, max: 4, step: 0.5 },
    { key: 'k', label: '平面常數 k', min: -6, max: 12, step: 1 },
    ...VIEW_PARAMS,
  ],
  steps: [
    { title: '平面和它的法向量', text: '平面 2x + y + 2z = 6 的法向量是 n = (2, 1, 2)，和平面上每一條直線都垂直。拖曳旋轉，從側面看平面變成一條線。', values: { x: 1, y: 2, z: 3, k: 6, az: 35, el: 18 } },
    { title: '從 P 沿法向量落下', text: 'P(1, 2, 3) 沿 n 的方向走到平面，垂足是 H。PH 的長度就是距離。', values: { x: 1, y: 2, z: 3, k: 6 } },
    { title: '代公式', text: 'd = ⟦∣2·1 + 2 + 2·3 − 6∣|√⟨2² + 1² + 2²⟩⟧ = ⟦4|3⟧。分子是 P 代進平面方程式差多少，分母是法向量的長度。', values: { x: 1, y: 2, z: 3, k: 6 } },
    { title: 'P 在平面上：距離 0', text: 'P(1, 2, 1) 代進去 2 + 2 + 2 = 6，剛好在平面上，距離為 0。', values: { x: 1, y: 2, z: 1, k: 6 } },
    { title: '平面平移，距離跟著變', text: '把 k 改成 12，平面沿法向量往外推。P(1, 2, 3) 代進去是 10，和 12 差 2，距離 ⟦2|3⟧，P 換到平面的另一側。', values: { x: 1, y: 2, z: 3, k: 12 } },
  ],
  viewBox: [440, 420],
  render: (v) => {
    const p = projector(v, 220, 230, 30);
    const P: Vec3 = [v.x, v.y, v.z];
    const diff = dot3(N, P) - v.k;
    const H: Vec3 = [P[0] - (diff / 9) * N[0], P[1] - (diff / 9) * N[1], P[2] - (diff / 9) * N[2]];
    const R = 3.4;
    const corner = (a: number, b: number): Vec3 => [H[0] + a * U[0] + b * V3[0], H[1] + a * U[1] + b * V3[1], H[2] + a * U[2] + b * V3[2]];
    const quad = [corner(-R, -R), corner(R, -R), corner(R, R), corner(-R, R)].map(p);
    const Ps = p(P);
    const Hs = p(H);
    const nEnd = p([H[0] + N[0] * 0.6, H[1] + N[1] * 0.6, H[2] + N[2] * 0.6]);
    const on = Math.abs(diff) < 1e-9;
    return (
      <g style={{ cursor: 'grab' }}>
        <rect x={0} y={0} width={440} height={420} fill="transparent" />
        <defs>
          <marker id="pp-n" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill={C.green} />
          </marker>
        </defs>
        <Axes3 p={p} L={4.5} />
        <polygon points={polyline(quad)} fill={C.blueSoft} stroke={C.blue} strokeWidth={1.5} />
        <text x={quad[2][0] + 6} y={quad[2][1]} fontSize={13} fill={C.blue} fontWeight={700}>E</text>
        <line x1={Hs[0]} y1={Hs[1]} x2={nEnd[0]} y2={nEnd[1]} stroke={C.green} strokeWidth={2} markerEnd="url(#pp-n)" />
        <text x={nEnd[0] + 6} y={nEnd[1] - 4} fontSize={12} fill={C.green} fontWeight={700}>n</text>
        {!on && <line x1={Ps[0]} y1={Ps[1]} x2={Hs[0]} y2={Hs[1]} stroke={C.accent} strokeWidth={2.6} strokeDasharray="6 4" />}
        <circle cx={Hs[0]} cy={Hs[1]} r={5} fill={C.navy} />
        <text x={Hs[0] - 8} y={Hs[1] + 16} fontSize={13} fill={C.navy} fontWeight={700} textAnchor="end">H</text>
        <circle cx={Ps[0]} cy={Ps[1]} r={8} fill={C.accent} stroke="#fff" strokeWidth={2} />
        <text x={Ps[0] + 10} y={Ps[1] - 10} fontSize={14} fill={C.navy} fontWeight={700}>P</text>
      </g>
    );
  },
  readout: (v) => {
    const P: Vec3 = [v.x, v.y, v.z];
    const val = dot3(N, P);
    const diff = val - v.k;
    const H: Vec3 = [P[0] - (diff / 9) * N[0], P[1] - (diff / 9) * N[1], P[2] - (diff / 9) * N[2]];
    const g = (a: number, b: number): number => (b ? g(b, a % b) : a);
    const num = Math.abs(diff);
    const nint = Math.round(num * 2);
    let dist: string;
    if (Math.abs(num * 2 - nint) < 1e-9) {
      const top = nint;
      const bot = 6;
      const k = g(top, bot) || 1;
      dist = top === 0 ? '0' : bot / k === 1 ? `${top / k}` : `⟦${top / k}|${bot / k}⟧`;
    } else dist = fx(num / 3, 3);
    return [
      { label: '平面 E', value: `2x + y + 2z = ${fx(v.k, 0)}` },
      { label: 'P 代進去', value: `2·${fx(v.x, 1)} + ${fx(v.y, 1)} + 2·${fx(v.z, 1)} = ${fx(val, 2)}` },
      { label: '距離 d(P, E)', value: `⟦∣${fx(val, 2)} − ${fx(v.k, 0)}∣|3⟧ = ${dist}`, strong: true },
      { label: '垂足 H', value: `(${fx(H[0], 2)}, ${fx(H[1], 2)}, ${fx(H[2], 2)})`, strong: true },
      { label: 'P 在平面的哪一側', value: Math.abs(diff) < 1e-9 ? '在平面上' : diff > 0 ? '法向量指向的那一側' : '法向量的反方向那一側' },
    ];
  },
  onDrag: rotateDrag,
  dragHint: '在圖上按住拖曳旋轉；轉到從側面看，平面會變成一條線',
  mistakes: [
    '分子忘了把平面方程式移成「= 0」或忘了減 k。代入的是 ax₀ + by₀ + cz₀ − d。',
    '分母寫成 a + b + c。分母是法向量長度 √⟨a² + b² + c²⟩。',
    '求垂足時忘了 H 在過 P、方向為 n 的直線上。設 H = P + t·n，代入平面解 t。',
  ],
  faq: [
    { q: '點到平面距離公式？', a: '點 P(x₀, y₀, z₀) 到平面 ax + by + cz = d 的距離是 ⟦∣ax₀ + by₀ + cz₀ − d∣|√⟨a² + b² + c²⟩⟧。' },
    { q: '垂足怎麼求？', a: '過 P 沿法向量的直線寫成 (x₀ + at, y₀ + bt, z₀ + ct)，代入平面方程式解出 t，再代回去就是垂足 H。' },
  ],
};

/* ═════════ 第四冊 空間概念（數B）：長方體表面最短路徑 ═════════ */

const boxPath: ToolDef = {
  slug: 'box-shortest-path-net',
  title: '長方體表面的最短路徑：攤開來就是直線',
  short: '按播放把上面那一面攤開，螞蟻從 A 爬到 G 的最短路徑變成一條直線。',
  book: '第四冊',
  chapter: '空間概念',
  track: '高二下・數B',
  seoTitle: '長方體表面最短路徑互動圖解｜展開圖畫直線，三種走法比大小',
  seoDescription:
    '螞蟻沿長方體表面從頂點 A 爬到對角的 G，按播放把上面攤開成和前面同一個平面，最短路徑就是展開圖上的直線。拖曳旋轉看立體圖，三種展開方式的長度同步比較。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '長方體長 4、寬 3、高 2，一隻螞蟻沿表面從 A 爬到對角頂點 G，最短要爬多長？',
  params: [
    { key: 'l', label: '長', min: 1, max: 6, step: 0.5 },
    { key: 'w', label: '寬', min: 1, max: 6, step: 0.5 },
    { key: 'h', label: '高', min: 1, max: 6, step: 0.5 },
    { key: 'u', label: '攤開上面', min: 0, max: 1, step: 0.01, play: 3, ticks: [0, 0.5, 1], tickLabel: (n) => (n === 0 ? '摺著' : n === 1 ? '攤平' : '一半') },
    ...VIEW_PARAMS,
  ],
  steps: [
    { title: '螞蟻要爬過兩個面', text: 'A 在左下前方，G 在右上後方。螞蟻不能穿過盒子，最快的走法是先爬前面、再爬上面，中間跨過一條稜線。', values: { l: 4, w: 3, h: 2, u: 0, az: -62, el: 24 } },
    { title: '把上面攤開', text: '按播放，上面繞著前上方的稜線轉起來，轉到和前面在同一個平面。', values: { l: 4, w: 3, h: 2, u: 0.5 } },
    { title: '攤平後連直線', text: '兩個面攤成一個 4 × 5 的長方形，A 到 G 的直線長 √⟨4² + (3 + 2)²⟩ = √⟨41⟩ ≈ 6.40。兩點之間直線最短。', values: { l: 4, w: 3, h: 2, u: 1 } },
    { title: '摺回去看真正的路線', text: '把面摺回去，直線變成在稜線上轉彎的折線，轉彎點在長邊上距 A 那一側 ⟦4 × 2|2 + 3⟧ = 1.6 的地方。', values: { l: 4, w: 3, h: 2, u: 0 } },
    { title: '三種攤法要比較', text: '也可以攤側面或其他組合，三種長度分別是 √⟨41⟩、√⟨45⟩、√⟨53⟩。規則：最長的邊單獨放，另外兩邊相加，長度最短。', values: { l: 4, w: 3, h: 2, u: 1 } },
  ],
  viewBox: [460, 400],
  render: (v) => {
    const { l, w, h } = v;
    const sc = 300 / Math.max(l + w, h + w, l + h, 6);
    const p = projector(v, 230, 235, sc);
    const c: Vec3 = [l / 2, w / 2, h / 2];
    const T = (q: Vec3): Vec3 => [q[0] - c[0], q[1] - c[1], q[2] - c[2]];
    const pp = (q: Vec3) => p(T(q));
    const phi = (v.u * Math.PI) / 2;
    // 上面繞著 y = 0、z = h 的稜線轉：(x, y, h) → (x, y cos φ, h + y sin φ)
    const top = (x: number, y: number): Vec3 => [x, y * Math.cos(phi), h + y * Math.sin(phi)];
    const box: Vec3[] = [[0, 0, 0], [l, 0, 0], [l, w, 0], [0, w, 0], [0, 0, h], [l, 0, h], [l, w, h], [0, w, h]];
    const edges = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 5], [2, 6], [3, 7], [4, 5]];
    const xc = (l * h) / (h + w);
    const A = pp([0, 0, 0]);
    const E = pp([xc, 0, h]);
    const G = pp(top(l, w));
    const front = [[0, 0, 0], [l, 0, 0], [l, 0, h], [0, 0, h]].map((q) => pp(q as Vec3));
    const topF = [top(0, 0), top(l, 0), top(l, w), top(0, w)].map(pp);
    const ghost = [[0, 0, h], [l, 0, h], [l, w, h], [0, w, h]].map((q) => pp(q as Vec3));
    const straight = v.u > 0.999;
    return (
      <g style={{ cursor: 'grab' }}>
        <rect x={0} y={0} width={460} height={400} fill="transparent" />
        {v.u > 0.01 && <polygon points={polyline(ghost)} fill="none" stroke={C.muted} strokeDasharray="4 4" />}
        {edges.map(([a, b], i) => <line key={i} {...seg(pp, box[a], box[b])} stroke={C.navyLight} strokeWidth={1.2} opacity={0.55} />)}
        <polygon points={polyline(front)} fill={C.blueSoft} stroke={C.blue} strokeWidth={1.6} />
        <polygon points={polyline(topF)} fill={C.accentSoft} stroke={C.accent} strokeWidth={1.6} />
        <line x1={A[0]} y1={A[1]} x2={E[0]} y2={E[1]} stroke={C.red} strokeWidth={3} />
        <line x1={E[0]} y1={E[1]} x2={G[0]} y2={G[1]} stroke={C.red} strokeWidth={3} />
        {!straight && <circle cx={E[0]} cy={E[1]} r={4.5} fill={C.red} />}
        <circle cx={A[0]} cy={A[1]} r={6} fill={C.navy} />
        <text x={A[0] - 8} y={A[1] + 16} fontSize={14} fill={C.navy} fontWeight={700} textAnchor="end">A</text>
        <circle cx={G[0]} cy={G[1]} r={6} fill={C.navy} />
        <text x={G[0] + 8} y={G[1] - 8} fontSize={14} fill={C.navy} fontWeight={700}>G</text>
        <text x={14} y={22} fontSize={13} fill={C.blue} fontWeight={700}>藍色：前面</text>
        <text x={14} y={40} fontSize={13} fill={C.accent} fontWeight={700}>橘色：上面</text>
        {straight && <text x={14} y={58} fontSize={13} fill={C.red} fontWeight={700}>攤平後 A 到 G 是一條直線</text>}
      </g>
    );
  },
  readout: (v) => {
    const { l, w, h } = v;
    const r1 = Math.sqrt(sq(l) + sq(w + h));
    const r2 = Math.sqrt(sq(w) + sq(l + h));
    const r3 = Math.sqrt(sq(h) + sq(l + w));
    const m = Math.min(r1, r2, r3);
    const mark = (r: number) => (Math.abs(r - m) < 1e-9 ? '（最短）' : '');
    const n = (a: number, b: string) => `√⟨${fx(sq(a), 2)} + ${b}²⟩`;
    return [
      { label: '前面＋上面（圖上這條）', value: `${n(l, `(${fx(w, 1)} + ${fx(h, 1)})`)} ≈ ${fx(r1, 3)}${mark(r1)}`, strong: Math.abs(r1 - m) < 1e-9 },
      { label: '側面＋上面', value: `${n(w, `(${fx(l, 1)} + ${fx(h, 1)})`)} ≈ ${fx(r2, 3)}${mark(r2)}`, strong: Math.abs(r2 - m) < 1e-9 },
      { label: '前面＋側面', value: `${n(h, `(${fx(l, 1)} + ${fx(w, 1)})`)} ≈ ${fx(r3, 3)}${mark(r3)}`, strong: Math.abs(r3 - m) < 1e-9 },
      { label: '穿過盒子的對角線（螞蟻做不到）', value: `≈ ${fx(Math.hypot(l, w, h), 3)}` },
    ];
  },
  onDrag: rotateDrag,
  dragHint: '按「播放」攤開上面；在圖上按住拖曳可以旋轉',
  mistakes: [
    '直接用體對角線 √⟨l² + w² + h²⟩。那是穿過盒子內部的長度，沿表面一定比它長。',
    '只算一種展開就交答案。要比較三種組合，最長的邊單獨放、其他兩邊相加的那一種最短。',
    '展開時面的方向接錯，長方形的長寬配錯，算出來的直線不對應真正的路線。',
  ],
  faq: [
    { q: '長方體表面最短路徑公式？', a: '長方體三邊 a ≥ b ≥ c 時，沿表面從一個頂點到對角頂點的最短距離是 √⟨a² + (b + c)²⟩。' },
    { q: '為什麼攤開就能畫直線？', a: '攤開後兩個面在同一個平面上，表面上的路線長度不變，平面上兩點之間直線最短，摺回去就是表面上的最短路線。' },
  ],
};

/* ═════════ 第四冊 圓錐曲線（數B）：用繩子畫橢圓 ═════════ */

const EF: Frame = { l: 20, r: 460, t: 30, b: 330, x0: -7.3, x1: 7.3, y0: -5, y1: 5 };

const ellipseString: ToolDef = {
  slug: 'ellipse-string-foci',
  title: '橢圓：到兩個焦點的距離和固定',
  short: '把繩子兩端釘在兩個焦點，按播放讓筆拉緊繩子繞一圈，畫出來的就是橢圓。',
  book: '第四冊',
  chapter: '圓錐曲線',
  track: '高二下・數B',
  seoTitle: '橢圓定義互動圖解｜PF₁ + PF₂ = 2a，用繩子畫橢圓',
  seoDescription:
    '兩個焦點釘住一條長 2a 的繩子，按播放讓點 P 拉緊繩子繞一圈畫出橢圓，PF₁ + PF₂ 始終等於 2a。拖動焦點改變 c，看 a、b、c 的關係與橢圓變扁變圓。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '平面上到 F₁(−3, 0)、F₂(3, 0) 距離和為 10 的點形成什麼圖形？求它的方程式。',
  params: [
    { key: 'th', label: '筆繞到的角度', min: 0, max: 360, step: 1, play: 6, tickStep: 90, fmt: (n) => `${Math.round(n)}°` },
    { key: 'a', label: '繩長的一半 a', min: 2, max: 7, step: 0.5 },
    { key: 'c', label: '焦點到中心 c', min: 0, max: 6.5, step: 0.5 },
  ],
  steps: [
    { title: '繩子兩端釘在焦點', text: '焦點 F₁(−3, 0)、F₂(3, 0)，繩長 10。筆把繩子拉緊在 P = (5, 0)，PF₁ = 8、PF₂ = 2，加起來 10。', values: { th: 0, a: 5, c: 3 } },
    { title: '轉到正上方', text: 'P 在 (0, 4) 時兩段繩子一樣長，各 5。直角三角形 3、4、5 說明 b² = a² − c²，b = 4。', values: { th: 90, a: 5, c: 3 } },
    { title: '按播放畫一圈', text: '筆不管走到哪，兩段繩子加起來永遠是 2a = 10，畫出 ⟦x²|25⟧ + ⟦y²|16⟧ = 1。', values: { th: 360, a: 5, c: 3 } },
    { title: '焦點靠在一起：變圓', text: '把 c 拖到 0，兩個焦點重合，繩子變成半徑 a 的圓。', values: { th: 360, a: 5, c: 0 } },
    { title: '焦點拉開：變扁', text: 'c 越接近 a，橢圓越扁。c 不能大於 a，否則繩子不夠長，畫不出來。', values: { th: 360, a: 5, c: 4.5 } },
  ],
  viewBox: [480, 360],
  render: (v) => {
    const { a, c } = v;
    const ok = c < a - 1e-9;
    const b = ok ? Math.sqrt(a * a - c * c) : 0;
    const t = (v.th * Math.PI) / 180;
    const P: [number, number] = [a * Math.cos(t), b * Math.sin(t)];
    const trace: [number, number][] = [];
    for (let d = 0; d <= v.th + 1e-9; d += 2) {
      const r = (d * Math.PI) / 180;
      trace.push([X(EF, a * Math.cos(r)), Y(EF, b * Math.sin(r))]);
    }
    trace.push([X(EF, P[0]), Y(EF, P[1])]);
    const full: [number, number][] = [];
    for (let d = 0; d <= 360; d += 3) {
      const r = (d * Math.PI) / 180;
      full.push([X(EF, a * Math.cos(r)), Y(EF, b * Math.sin(r))]);
    }
    const F1: [number, number] = [X(EF, -c), Y(EF, 0)];
    const F2: [number, number] = [X(EF, c), Y(EF, 0)];
    const Ps: [number, number] = [X(EF, P[0]), Y(EF, P[1])];
    const d1 = Math.hypot(P[0] + c, P[1]);
    const d2 = Math.hypot(P[0] - c, P[1]);
    return (
      <g>
        <Plane F={EF} step={1} label={2} />
        {ok && <polyline points={polyline(full)} fill="none" stroke={C.grid} strokeWidth={2} strokeDasharray="4 4" />}
        {ok && <polyline points={polyline(trace)} fill="none" stroke={C.navy} strokeWidth={2.8} />}
        {ok && (
          <g>
            <line x1={F1[0]} y1={F1[1]} x2={Ps[0]} y2={Ps[1]} stroke={C.blue} strokeWidth={2.2} />
            <line x1={F2[0]} y1={F2[1]} x2={Ps[0]} y2={Ps[1]} stroke={C.green} strokeWidth={2.2} />
            <text x={(F1[0] + Ps[0]) / 2 - 6} y={(F1[1] + Ps[1]) / 2 - 6} fontSize={13} fill={C.blue} fontWeight={700} textAnchor="end">{fx(d1, 2)}</text>
            <text x={(F2[0] + Ps[0]) / 2 + 6} y={(F2[1] + Ps[1]) / 2 - 6} fontSize={13} fill={C.green} fontWeight={700}>{fx(d2, 2)}</text>
          </g>
        )}
        <circle cx={F1[0]} cy={F1[1]} r={6} fill={C.navy} />
        <text x={F1[0]} y={F1[1] + 20} fontSize={13} fill={C.navy} fontWeight={700} textAnchor="middle">F₁</text>
        <circle cx={F2[0]} cy={F2[1]} r={13} fill={C.accent} opacity={0.2} />
        <circle cx={F2[0]} cy={F2[1]} r={6.5} fill={C.accent} stroke="#fff" strokeWidth={2} style={{ cursor: 'grab' }} />
        <text x={F2[0]} y={F2[1] + 22} fontSize={13} fill={C.navy} fontWeight={700} textAnchor="middle">F₂</text>
        {ok ? <Handle x={Ps[0]} y={Ps[1]} label="P" dx={P[0] >= 0 ? 10 : -10} dy={P[1] >= 0 ? -10 : 20} /> : (
          <text x={EF.l + 6} y={EF.t - 10} fontSize={13} fill={C.red} fontWeight={700}>c ≥ a：繩子不夠長，畫不出橢圓</text>
        )}
      </g>
    );
  },
  readout: (v) => {
    const { a, c } = v;
    const ok = c < a - 1e-9;
    const b2 = a * a - c * c;
    const t = (v.th * Math.PI) / 180;
    const b = ok ? Math.sqrt(b2) : 0;
    const P = [a * Math.cos(t), b * Math.sin(t)];
    const d1 = Math.hypot(P[0] + c, P[1]);
    const d2 = Math.hypot(P[0] - c, P[1]);
    if (!ok) return [{ label: '狀態', value: 'c 要小於 a 才是橢圓', strong: true }];
    return [
      { label: 'PF₁ + PF₂', value: `${fx(d1, 2)} + ${fx(d2, 2)} = ${fx(d1 + d2, 2)} = 2a`, strong: true },
      { label: 'a、b、c', value: `a = ${fx(a, 1)}、c = ${fx(c, 1)}、b = √⟨a² − c²⟩ ≈ ${fx(b, 3)}` },
      { label: '方程式', value: `⟦x²|${fx(a * a, 2)}⟧ + ⟦y²|${fx(b2, 2)}⟧ = 1`, strong: true },
      { label: '離心率 e', value: `⟦c|a⟧ = ${fx(c / a, 3)}` },
    ];
  },
  onDrag: (px, py, v, start): Values => {
    const ok = v.c < v.a - 1e-9;
    const b = ok ? Math.sqrt(v.a * v.a - v.c * v.c) : 0;
    const t = (v.th * Math.PI) / 180;
    const g = start ? nearest(px, py, [[X(EF, v.a * Math.cos(t)), Y(EF, b * Math.sin(t))], [X(EF, v.c), Y(EF, 0)]]) : (v._g ?? 0);
    if (g === 1) return { _g: 1, c: clamp(Math.abs(invX(EF, px)), 0, 6.5) };
    if (!ok) return { _g: 0 };
    const ang = (Math.atan2(invY(EF, py) / b, invX(EF, px) / v.a) * 180) / Math.PI;
    return { _g: 0, th: (ang + 360) % 360 };
  },
  dragHint: '按「播放」畫一圈；也可以拖橘色的 P 或焦點 F₂',
  mistakes: [
    '把 a、b、c 的關係寫成 c² = a² + b²。橢圓是 a² = b² + c²，a 最大；c² = a² + b² 是雙曲線。',
    '方程式分母放錯：焦點在 x 軸時，a² 放在 x² 底下。',
    '忘了定義要求距離和 2a 大於兩焦點距離 2c。2a = 2c 是線段，2a < 2c 沒有圖形。',
  ],
  faq: [
    { q: '橢圓的定義？', a: '平面上到兩個定點 F₁、F₂ 的距離和為定值 2a（2a 大於 F₁F₂）的所有點形成橢圓，F₁、F₂ 是焦點。' },
    { q: '橢圓標準式中 a、b、c 的關係？', a: '中心在原點、焦點在 x 軸時方程式為 ⟦x²|a²⟧ + ⟦y²|b²⟧ = 1，其中 a > b > 0，c² = a² − b²，焦點為 (±c, 0)。' },
  ],
};

export const MATH_CHAPTER_TOOLS_2: ToolDef[] = [quadInterval, linComb, spacePoint, pointPlane, boxPath, ellipseString];

export type { Vec3 };
export { projector, VIEW_PARAMS, rotateDrag, Axes3, seg, dot3 };
