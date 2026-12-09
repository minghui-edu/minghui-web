import type { ToolDef, Values } from './types';
import { C } from './types';
import { SCIENCE_TOOLS } from './defs-science';
import { BIO_EARTH_TOOLS } from './defs-bio-earth';
import { EARTH_TOOLS } from './defs-earth';
import { PHYSICS_A_TOOLS } from './defs-physics-a';
import { PHYSICS_B_TOOLS } from './defs-physics-b';
import { PHYSICS_C_TOOLS } from './defs-physics-c';
import { CHEM_A_TOOLS } from './defs-chem-a';
import { CHEM_B_TOOLS } from './defs-chem-b';
import { CHEM_C_TOOLS } from './defs-chem-c';
import { BIO_A_TOOLS } from './defs-bio-a';
import { BIO_B_TOOLS } from './defs-bio-b';
import { BIO_C_TOOLS } from './defs-bio-c';
import { MATH_CHAPTER_TOOLS } from './defs-math-chapters';
import { MATH_CHAPTER_TOOLS_2 } from './defs-math-chapters2';
import { MATH_BOOK2_TOOLS } from './defs-math-book2';
import { MATH_BOOK2B_TOOLS } from './defs-math-book2b';
import { MATH_BOOK4_TOOLS } from './defs-math-book4';
import { MATH_BOOK4_SPACE_TOOLS } from './defs-math-book4-space';
import { MATH_BOOK4C_TOOLS } from './defs-math-book4c';
import { MATH_BOOK4C_SPACE_TOOLS } from './defs-math-book4c-space';
import { MATH_BOOK1B_TOOLS } from './defs-math-book1b';
import { MATH_BOOK1C_TOOLS } from './defs-math-book1c';
import { MATH_BOOK3B_TOOLS } from './defs-math-book3b';
import { MATH_BOOK3C_TOOLS } from './defs-math-book3c';
import { MATH_BOOK3D_TOOLS } from './defs-math-book3d';
import { MATH_ELECTIVE_A_TOOLS } from './defs-math-elective-a';
import { MATH_ELECTIVE_B_TOOLS } from './defs-math-elective-b';
import { MATH_ELECTIVE_C_TOOLS } from './defs-math-elective-c';
import { MATH_ELECTIVE_D_TOOLS } from './defs-math-elective-d';

/* ───────── 共用小工具 ───────── */

const r1 = (n: number) => Math.round(n * 10) / 10;
/** 百分比取一位小數；加一點點避免 68.75 因浮點誤差變成 68.7 */
const pct = (x: number) => (Math.round(x * 1000 + 1e-7) / 10).toFixed(1);
const r3 = (n: number) => (Math.abs(n) < 5e-4 ? '0.000' : n.toFixed(3));
const minus = (s: string) => s.replace(/-/g, '−');
const num = (n: number) => {
  const r = r1(n);
  return Number.isInteger(r) ? r.toLocaleString('en-US') : r.toFixed(1);
};
const half = (n: number) => minus(Number.isInteger(n) ? String(n) : n.toFixed(1));

function comb(n: number, k: number) {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

/* ═════════ 1. 單位圓與廣義角（第二冊 三角比） ═════════ */

const UC = { cx: 210, cy: 210, R: 150 };
const SIN: Record<number, string> = { 0: '0', 30: '⟦1|2⟧', 45: '⟦√2|2⟧', 60: '⟦√3|2⟧', 90: '1' };
const COS: Record<number, string> = { 0: '1', 30: '⟦√3|2⟧', 45: '⟦√2|2⟧', 60: '⟦1|2⟧', 90: '0' };
const TAN: Record<number, string> = { 0: '0', 30: '⟦√3|3⟧', 45: '1', 60: '√3', 90: '' };

function coterminal(t: number) {
  return ((Math.round(t) % 360) + 360) % 360;
}
function refAngle(c: number) {
  if (c <= 90) return c;
  if (c <= 180) return 180 - c;
  if (c <= 270) return c - 180;
  return 360 - c;
}
function where(c: number) {
  if (c === 0 || c === 180) return 'x 軸上';
  if (c === 90 || c === 270) return 'y 軸上';
  if (c < 90) return '第一象限';
  if (c < 180) return '第二象限';
  if (c < 270) return '第三象限';
  return '第四象限';
}
function exactTrig(t: number) {
  const c = coterminal(t);
  const ref = refAngle(c);
  const rad = (c * Math.PI) / 180;
  const s = Math.sin(rad);
  const co = Math.cos(rad);
  const sign = (x: number) => (Math.abs(x) < 1e-9 ? '' : x < 0 ? '−' : '');
  const exact = ref in SIN;
  const sinS = exact ? (SIN[ref] === '0' ? '0' : sign(s) + SIN[ref]) : null;
  const cosS = exact ? (COS[ref] === '0' ? '0' : sign(co) + COS[ref]) : null;
  let tanS: string | null;
  if (Math.abs(co) < 1e-9) tanS = '不存在';
  else if (exact) tanS = TAN[ref] === '0' ? '0' : sign(s * co) + TAN[ref];
  else tanS = null;
  const tanNum = Math.abs(co) < 1e-9 ? null : s / co;
  return {
    c,
    ref,
    sin: sinS ? `${sinS}（≈ ${minus(r3(s))}）`.replace(/（≈ (−?[01])\.000）/, '') : `≈ ${minus(r3(s))}`,
    cos: cosS ? `${cosS}（≈ ${minus(r3(co))}）`.replace(/（≈ (−?[01])\.000）/, '') : `≈ ${minus(r3(co))}`,
    tan: tanS ? (tanS === '不存在' || tanNum === null ? tanS : `${tanS}（≈ ${minus(r3(tanNum))}）`.replace(/（≈ (−?[01])\.000）/, '')) : `≈ ${minus(r3(tanNum ?? 0))}`,
  };
}

const unitCircle: ToolDef = {
  slug: 'unit-circle-angles',
  title: '單位圓與廣義角',
  short: '拉角度，看終邊轉到哪個象限，sin、cos 的正負號一眼看懂。',
  book: '第二冊',
  chapter: '三角比',
  track: '高一下',
  seoTitle: '廣義角與單位圓互動圖解｜sin150°、cos210° 正負號怎麼判斷',
  seoDescription:
    '拉動角度或直接拖曳單位圓上的點，看廣義角的終邊轉到哪個象限，sin θ、cos θ、tan θ 的正負號與參考角同步顯示。附同界角、負角與常見錯誤，老師可投影或嵌入上課使用。',
  question: '求 sin150°、cos210°、tan210°、sin390° 與 sin(−30°) 的值。',
  params: [{ key: 't', label: '角度 θ', min: -360, max: 720, step: 1, tickStep: 90, labelStep: 180, fmt: (n) => `${minus(String(Math.round(n)))}°` }],
  steps: [
    { title: '先看第一象限的 30°', text: '單位圓上，點 P 的坐標就是 (cos θ, sin θ)。30° 時 P = (⟦√3|2⟧, ⟦1|2⟧)，所以 cos30° = ⟦√3|2⟧、sin30° = ⟦1|2⟧。', values: { t: 30 } },
    { title: '轉到第二象限的 150°', text: '150° 的參考角是 180° − 150° = 30°。P 在 y 軸左邊，cos150° = −⟦√3|2⟧；在 x 軸上方，sin150° = ⟦1|2⟧。', values: { t: 150 } },
    { title: '第三象限的 210°：sin、cos 都是負的', text: '參考角 210° − 180° = 30°，sin210° = −⟦1|2⟧、cos210° = −⟦√3|2⟧。兩個負數相除，tan210° = ⟦√3|3⟧ 是正的。', values: { t: 210 } },
    { title: '轉超過一圈：同界角 390°', text: '390° = 360° + 30°，終邊和 30° 落在同一條射線上，所以三角函數值也一樣：sin390° = ⟦1|2⟧。', values: { t: 390 } },
    { title: '負角 −30°：順時針轉', text: '−30° 是從 x 軸正向順時針轉 30°，終邊在第四象限，和 330° 同界。sin(−30°) = −⟦1|2⟧、cos(−30°) = ⟦√3|2⟧。', values: { t: -30 } },
  ],
  viewBox: [420, 420],
  render: (v) => {
    const { cx, cy, R } = UC;
    const t = v.t;
    const rad = (t * Math.PI) / 180;
    const px = cx + R * Math.cos(rad);
    const py = cy - R * Math.sin(rad);
    // 角度弧線：每轉一圈半徑變大一點，看得出轉了幾圈
    const pts: string[] = [];
    const dir = t >= 0 ? 1 : -1;
    for (let a = 0; Math.abs(a) <= Math.abs(t); a += dir * 2) {
      const rr = 26 + 8 * (Math.abs(a) / 360);
      const ar = (a * Math.PI) / 180;
      pts.push(`${(cx + rr * Math.cos(ar)).toFixed(1)},${(cy - rr * Math.sin(ar)).toFixed(1)}`);
    }
    const rr = 26 + 8 * (Math.abs(t) / 360);
    pts.push(`${(cx + rr * Math.cos(rad)).toFixed(1)},${(cy - rr * Math.sin(rad)).toFixed(1)}`);
    const c = coterminal(t);
    const quad = c > 0 && c < 90 ? 1 : c > 90 && c < 180 ? 2 : c > 180 && c < 270 ? 3 : c > 270 ? 4 : 0;
    const qx = quad === 1 || quad === 4 ? cx : cx - R - 20;
    const qy = quad === 1 || quad === 2 ? cy - R - 20 : cy;
    return (
      <g>
        {quad > 0 && <rect x={qx} y={qy} width={R + 20} height={R + 20} fill={C.accentSoft} opacity={0.45} />}
        <line x1={20} y1={cy} x2={400} y2={cy} stroke={C.axis} strokeWidth={1.2} />
        <line x1={cx} y1={20} x2={cx} y2={400} stroke={C.axis} strokeWidth={1.2} />
        <text x={404} y={cy + 4} fontSize={13} fill={C.axis}>x</text>
        <text x={cx + 6} y={18} fontSize={13} fill={C.axis}>y</text>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.navy} strokeWidth={1.5} />
        {[['一', 1, -1], ['二', -1, -1], ['三', -1, 1], ['四', 1, 1]].map(([lab, sx, sy]) => (
          <text key={lab as string} x={cx + (sx as number) * (R + 2)} y={cy + (sy as number) * (R + 2)} fontSize={12} fill={C.muted} textAnchor="middle">
            第{lab as string}象限
          </text>
        ))}
        <text x={cx + R + 4} y={cy + 16} fontSize={12} fill={C.axis}>1</text>
        <text x={cx - R - 14} y={cy + 16} fontSize={12} fill={C.axis}>−1</text>
        <text x={cx + 5} y={cy - R - 4} fontSize={12} fill={C.axis}>1</text>
        <text x={cx + 5} y={cy + R + 14} fontSize={12} fill={C.axis}>−1</text>
        <polyline points={pts.join(' ')} fill="none" stroke={C.accent} strokeWidth={2} />
        <line x1={cx} y1={cy} x2={px} y2={py} stroke={C.navy} strokeWidth={2.5} />
        <line x1={px} y1={py} x2={px} y2={cy} stroke={C.accent} strokeWidth={1.2} strokeDasharray="4 4" />
        <line x1={px} y1={py} x2={cx} y2={py} stroke={C.blue} strokeWidth={1.2} strokeDasharray="4 4" />
        <line x1={cx} y1={cy} x2={px} y2={cy} stroke={C.blue} strokeWidth={5} strokeLinecap="round" />
        <line x1={cx} y1={py} x2={cx} y2={cy} stroke={C.accent} strokeWidth={5} strokeLinecap="round" />
        <text x={(cx + px) / 2} y={cy + (py > cy ? -8 : 20)} fontSize={14} fill={C.blue} textAnchor="middle" fontWeight={700}>cos θ</text>
        <text x={cx + (px > cx ? -8 : 8)} y={(cy + py) / 2 + 4} fontSize={14} fill={C.accent} textAnchor={px > cx ? 'end' : 'start'} fontWeight={700}>sin θ</text>
        <circle cx={px} cy={py} r={14} fill={C.accent} opacity={0.2} />
        <circle cx={px} cy={py} r={8} fill={C.accent} stroke="#fff" strokeWidth={2} style={{ cursor: 'grab' }} />
        <text x={px + (px >= cx ? 12 : -12)} y={py + (py <= cy ? -12 : 22)} fontSize={14} fill={C.navy} textAnchor={px >= cx ? 'start' : 'end'} fontWeight={700}>P</text>
        <text x={cx - 6} y={cy + 16} fontSize={12} fill={C.axis} textAnchor="end">O</text>
      </g>
    );
  },
  readout: (v) => {
    const e = exactTrig(v.t);
    return [
      { label: '角度 θ', value: `${minus(String(Math.round(v.t)))}°` },
      { label: '同界角（0° 到 360°）', value: `${e.c}°` },
      { label: '終邊位置', value: where(e.c) },
      { label: '參考角', value: `${e.ref}°` },
      { label: 'sin θ', value: e.sin, strong: true },
      { label: 'cos θ', value: e.cos, strong: true },
      { label: 'tan θ', value: e.tan, strong: true },
    ];
  },
  onDrag: (x, y, v) => {
    const a = (Math.atan2(UC.cy - y, x - UC.cx) * 180) / Math.PI;
    const base = ((a % 360) + 360) % 360;
    // 選離目前角度最近的那一圈，拖曳時不會突然跳圈
    const k = Math.round((v.t - base) / 360);
    return { t: Math.max(-360, Math.min(720, base + 360 * k)) };
  },
  mistakes: [
    '只記 sin30° = ⟦1|2⟧，忘了先看終邊在哪個象限決定正負號。口訣「一全、二正弦、三正切、四餘弦」：第一象限全為正，第二象限 sin 為正，第三象限 tan 為正，第四象限 cos 為正。',
    '參考角算錯。第二象限是 180° − θ，第三象限是 θ − 180°，第四象限是 360° − θ。',
    '負角轉錯方向。負角是從 x 軸正向順時針轉。',
  ],
  faq: [
    { q: '什麼是廣義角？', a: '角的終邊可以轉超過 360°，也可以順時針轉成負角，這種角叫做廣義角。把角放在標準位置（頂點在原點、始邊在 x 軸正向），終邊和單位圓的交點坐標就是 (cos θ, sin θ)。' },
    { q: '同界角的三角函數值為什麼一樣？', a: '兩個角相差 360° 的整數倍時，終邊落在同一條射線上，和單位圓交在同一點，所以 sin、cos、tan 都一樣。' },
    { q: 'tan90° 為什麼不存在？', a: 'tan θ = ⟦sin θ|cos θ⟧。90° 時 P = (0, 1)，cos90° = 0，分母為 0，所以 tan90° 不存在，270° 也一樣。' },
  ],
};

/* ═════════ 2. 散布圖與相關係數（第二冊 數據分析） ═════════ */

const SX = [1, 2, 3, 4, 5, 6, 7, 8];
const SY = [45, 52, 50, 61, 64, 70, 68, 79];
const SP = { l: 56, r: 420, t: 20, b: 300, x0: 0, x1: 10, y0: 20, y1: 100 };
const sx = (x: number) => SP.l + ((x - SP.x0) / (SP.x1 - SP.x0)) * (SP.r - SP.l);
const sy = (y: number) => SP.b - ((y - SP.y0) / (SP.y1 - SP.y0)) * (SP.b - SP.t);

function stats(xs: number[], ys: number[]) {
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my);
    sxx += (xs[i] - mx) ** 2;
    syy += (ys[i] - my) ** 2;
  }
  const r = sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0;
  const b = sxx ? sxy / sxx : 0;
  return { r, b, a: my - b * mx, mx, my };
}

const scatter: ToolDef = {
  slug: 'correlation-scatter',
  title: '散布圖與相關係數',
  short: '拖動一個資料點，看相關係數 r 和迴歸直線被拉走多少。',
  book: '第二冊',
  chapter: '數據分析',
  track: '高一下',
  seoTitle: '相關係數互動圖解｜拖一個點，看 r 和迴歸直線怎麼變',
  seoDescription:
    '在散布圖上拖動第 9 筆資料，即時看到相關係數 r、最適直線（迴歸直線）方程式與斜率的變化，理解離群值對 r 和斜率的影響。附常見錯誤與公式說明，老師可投影或嵌入上課使用。',
  question: '8 位同學的每週讀書時數與數學成績如圖（示意資料）。第 9 位同學的資料點放在不同位置時，相關係數 r 和迴歸直線會怎麼變？',
  params: [
    { key: 'px', label: '第 9 位的讀書時數', min: 0, max: 10, step: 0.5, fmt: (n) => `${n.toFixed(1)} 小時` },
    { key: 'py', label: '第 9 位的數學成績', min: 20, max: 100, step: 1, fmt: (n) => `${Math.round(n)} 分` },
  ],
  steps: [
    { title: '跟著趨勢走', text: '第 9 位讀 9 小時、考 82 分，和前 8 位的趨勢一致。r 從 0.969 微升到 0.978，迴歸直線幾乎不動。', values: { px: 9, py: 82 } },
    { title: '中間冒出一個高分', text: '讀 4.5 小時卻考 95 分，r 掉到 0.667。這個點剛好在讀書時數的平均附近，所以迴歸直線的斜率幾乎沒變（約 4.54），整條線只是往上平移一些。', values: { px: 4.5, py: 95 } },
    { title: '最右邊的離群值', text: '讀最多卻只考 30 分，r 直接掉到 0.202，迴歸直線被拉到幾乎變平（斜率約 1.10）。離讀書時數平均越遠的點，對斜率的影響越大。', values: { px: 9, py: 30 } },
  ],
  viewBox: [440, 350],
  render: (v) => {
    const xs = [...SX, v.px];
    const ys = [...SY, v.py];
    const s = stats(xs, ys);
    const xl = [0, 2, 4, 6, 8, 10];
    const yl = [20, 40, 60, 80, 100];
    return (
      <g>
        <defs>
          <clipPath id="sc-clip">
            <rect x={SP.l} y={SP.t} width={SP.r - SP.l} height={SP.b - SP.t} />
          </clipPath>
        </defs>
        {xl.map((x) => (
          <g key={`x${x}`}>
            <line x1={sx(x)} y1={SP.t} x2={sx(x)} y2={SP.b} stroke={C.grid} />
            <text x={sx(x)} y={SP.b + 16} fontSize={12} fill={C.axis} textAnchor="middle">{x}</text>
          </g>
        ))}
        {yl.map((y) => (
          <g key={`y${y}`}>
            <line x1={SP.l} y1={sy(y)} x2={SP.r} y2={sy(y)} stroke={C.grid} />
            <text x={SP.l - 6} y={sy(y) + 4} fontSize={12} fill={C.axis} textAnchor="end">{y}</text>
          </g>
        ))}
        <line x1={SP.l} y1={SP.b} x2={SP.r} y2={SP.b} stroke={C.axis} />
        <line x1={SP.l} y1={SP.t} x2={SP.l} y2={SP.b} stroke={C.axis} />
        <text x={(SP.l + SP.r) / 2} y={SP.b + 36} fontSize={13} fill={C.axis} textAnchor="middle">每週讀書時數（小時）</text>
        <text x={16} y={(SP.t + SP.b) / 2} fontSize={13} fill={C.axis} textAnchor="middle" transform={`rotate(-90 16 ${(SP.t + SP.b) / 2})`}>數學成績（分）</text>
        <g clipPath="url(#sc-clip)">
          <line x1={sx(0)} y1={sy(s.a)} x2={sx(10)} y2={sy(s.a + 10 * s.b)} stroke={C.accent} strokeWidth={3} />
          <line x1={sx(s.mx)} y1={SP.t} x2={sx(s.mx)} y2={SP.b} stroke={C.muted} strokeDasharray="3 5" />
        </g>
        <text x={sx(s.mx) + 4} y={SP.t + 12} fontSize={11} fill={C.muted}>讀書時數平均</text>
        {SX.map((x, i) => (
          <circle key={x} cx={sx(x)} cy={sy(SY[i])} r={6} fill={C.navy} />
        ))}
        <circle cx={sx(v.px)} cy={sy(v.py)} r={16} fill={C.accent} opacity={0.2} />
        <circle cx={sx(v.px)} cy={sy(v.py)} r={9} fill={C.accent} stroke="#fff" strokeWidth={2} style={{ cursor: 'grab' }} />
        <text x={sx(v.px) + (v.px > 8 ? -14 : 14)} y={sy(v.py) - 12} fontSize={12} fill={C.navy} textAnchor={v.px > 8 ? 'end' : 'start'} fontWeight={700}>第 9 位</text>
      </g>
    );
  },
  readout: (v) => {
    const s = stats([...SX, v.px], [...SY, v.py]);
    const base = stats(SX, SY);
    const sign = s.b < 0 ? '−' : '＋';
    return [
      { label: '9 位同學的相關係數 r', value: minus(s.r.toFixed(3)), strong: true },
      { label: '迴歸直線', value: `y = ${minus(s.a.toFixed(2))} ${sign} ${Math.abs(s.b).toFixed(2)}x`, strong: true },
      { label: '只看前 8 位的 r', value: base.r.toFixed(3) },
      { label: '前 8 位的斜率', value: base.b.toFixed(2) },
    ];
  },
  onDrag: (x, y) => ({
    px: SP.x0 + ((x - SP.l) / (SP.r - SP.l)) * (SP.x1 - SP.x0),
    py: SP.y0 + ((SP.b - y) / (SP.b - SP.t)) * (SP.y1 - SP.y0),
  }),
  mistakes: [
    '以為 r 接近 1 就代表「讀越久一定考越高」。相關係數只描述兩個變數有多接近一條直線，不代表因果。',
    '以為每個點的影響一樣大。離 x 平均越遠的點，對迴歸直線斜率的影響越大。',
    '把 r 和斜率混為一談。r 沒有單位、介於 −1 到 1；斜率有單位，代表每多讀 1 小時平均多幾分。',
  ],
  faq: [
    { q: '相關係數 r 怎麼算？', a: 'r = ⟦Σ(x − x̄)(y − ȳ)|√⟨Σ(x − x̄)² × Σ(y − ȳ)²⟩⟧，數值介於 −1 和 1 之間，越接近 1 或 −1，資料越貼近一條直線。' },
    { q: '迴歸直線的斜率和 r 有什麼關係？', a: '斜率 = r × ⟦y 的標準差|x 的標準差⟧，所以斜率和 r 一定同號；r = 0 時，斜率也是 0。' },
    { q: '相關係數 0.2 代表沒有關係嗎？', a: '代表兩者的直線關係很弱。資料可能有其他形狀（例如曲線），也可能被一兩個離群值影響，畫出散布圖看一眼最準。' },
  ],
};

/* ═════════ 3. 捷徑走法（第二冊 排列組合） ═════════ */

function pathOf(m: number, n: number, k: number) {
  // 第 k 條（從 1 起算），→ 排在 ↑ 前面的字典順序
  const moves: ('R' | 'U')[] = [];
  let rr = m;
  let uu = n;
  let kk = k;
  while (rr + uu > 0) {
    if (rr > 0) {
      const withR = comb(rr - 1 + uu, uu);
      if (kk <= withR) {
        moves.push('R');
        rr--;
        continue;
      }
      kk -= withR;
    }
    moves.push('U');
    uu--;
  }
  return moves;
}

const lattice: ToolDef = {
  slug: 'grid-shortest-paths',
  title: '捷徑走法與標數法',
  short: '改棋盤大小，一條一條看捷徑，再用標數法驗算組合數。',
  book: '第二冊',
  chapter: '排列組合',
  track: '高一下',
  seoTitle: '捷徑問題互動圖解｜標數法與組合數 C(m+n, n)',
  seoDescription:
    '從 A 走到 B、只能向右或向上的捷徑問題：拉動棋盤大小，一條一條看所有路徑，打開標數法看每個路口的走法數，理解為什麼答案是組合數 C(m+n, n)。老師可投影或嵌入上課使用。',
  question: '從 A 走到 B，每次只能向右或向上走一格，共有幾種走法？',
  params: [
    { key: 'm', label: '向右幾格', min: 1, max: 7, step: 1, smooth: false, fmt: (n) => `${n} 格` },
    { key: 'n', label: '向上幾格', min: 1, max: 5, step: 1, smooth: false, fmt: (n) => `${n} 格` },
    { key: 'k', label: '看第幾條路徑', min: 1, max: 792, step: 1, smooth: false, maxFn: (v) => comb(v.m + v.n, v.n), fmt: (n) => `第 ${n} 條` },
    { key: 'show', label: '顯示標數法（每個路口的走法數）', min: 0, max: 1, step: 1, kind: 'toggle' },
  ],
  steps: [
    { title: '先數小的：2 × 2', text: '向右 2 步、向上 2 步，把 →→↑↑ 四個箭頭排成一列，就是一條路徑。拉「看第幾條路徑」，6 條全部看一遍。', values: { m: 2, n: 2, k: 1, show: 0 } },
    { title: '標數法', text: '每個路口標上「走到這裡有幾種走法」。只能從左邊或下面走過來，所以每格的數字 = 左邊 + 下面。終點 B 是 3 + 3 = 6。', values: { m: 2, n: 2, k: 4, show: 1 } },
    { title: '換大一點：4 × 3', text: '向右 4 步、向上 3 步，共 7 步。從 7 個位置挑 3 個放「向上」：C(7, 3) = 35，和標數法算到 B 的數字一樣。', values: { m: 4, n: 3, k: 12, show: 1 } },
    { title: '公式一次算完：6 × 4', text: 'C(10, 4) = 210。路口上的數字其實就是巴斯卡三角形斜著放。', values: { m: 6, n: 4, k: 100, show: 1 } },
  ],
  viewBox: [440, 340],
  render: (v) => {
    const m = Math.round(v.m);
    const n = Math.round(v.n);
    const total = comb(m + n, n);
    const k = Math.min(Math.max(1, Math.round(v.k)), total);
    const cell = Math.min(340 / m, 250 / n);
    const W = cell * m;
    const H = cell * n;
    const x0 = (440 - W) / 2;
    const yb = 30 + (250 - H) / 2 + H;
    const X = (i: number) => x0 + i * cell;
    const Y = (j: number) => yb - j * cell;
    const moves = pathOf(m, n, k);
    const pts: string[] = [`${X(0)},${Y(0)}`];
    let i = 0;
    let j = 0;
    for (const mv of moves) {
      if (mv === 'R') i++;
      else j++;
      pts.push(`${X(i)},${Y(j)}`);
    }
    const fs = Math.max(9, Math.min(14, cell / 3.2));
    return (
      <g>
        {Array.from({ length: m + 1 }, (_, a) => (
          <line key={`v${a}`} x1={X(a)} y1={Y(0)} x2={X(a)} y2={Y(n)} stroke={C.axis} strokeWidth={1} />
        ))}
        {Array.from({ length: n + 1 }, (_, b) => (
          <line key={`h${b}`} x1={X(0)} y1={Y(b)} x2={X(m)} y2={Y(b)} stroke={C.axis} strokeWidth={1} />
        ))}
        <polyline points={pts.join(' ')} fill="none" stroke={C.accent} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" opacity={0.9} />
        {v.show === 1 &&
          Array.from({ length: m + 1 }, (_, a) =>
            Array.from({ length: n + 1 }, (_, b) => (
              <g key={`n${a}-${b}`}>
                <circle cx={X(a)} cy={Y(b)} r={fs * 1.05} fill="#fff" stroke={C.navyLight} strokeWidth={1} />
                <text x={X(a)} y={Y(b) + fs * 0.36} fontSize={fs} fill={C.navy} textAnchor="middle" fontWeight={700}>
                  {comb(a + b, a)}
                </text>
              </g>
            ))
          )}
        {v.show !== 1 && (
          <>
            <circle cx={X(0)} cy={Y(0)} r={5} fill={C.navy} />
            <circle cx={X(m)} cy={Y(n)} r={5} fill={C.navy} />
          </>
        )}
        <text x={X(0) - 10} y={Y(0) + 18} fontSize={16} fill={C.navy} fontWeight={700} textAnchor="end">A</text>
        <text x={X(m) + 10} y={Y(n) - 8} fontSize={16} fill={C.navy} fontWeight={700}>B</text>
      </g>
    );
  },
  readout: (v) => {
    const m = Math.round(v.m);
    const n = Math.round(v.n);
    const total = comb(m + n, n);
    const k = Math.min(Math.max(1, Math.round(v.k)), total);
    const arrows = pathOf(m, n, k).map((x) => (x === 'R' ? '→' : '↑')).join('');
    return [
      { label: '總走法', value: `C(${m + n}, ${n}) = ${total.toLocaleString('en-US')} 種`, strong: true },
      { label: `第 ${k} 條路徑`, value: arrows, strong: true },
      { label: '向右', value: `${m} 步` },
      { label: '向上', value: `${n} 步` },
    ];
  },
  mistakes: [
    '把向右、向上的步數相乘（例如 4 × 3 = 12）。正確做法是從總步數裡挑出向上的位置：C(7, 3) = 35。',
    '標數法加錯格子。每個路口要加的是「能走過來」的兩格：左邊和下面。',
    '有必經點時忘了分段相乘。必經點 P：A 到 P 的走法 × P 到 B 的走法。',
  ],
  faq: [
    { q: '捷徑問題為什麼是組合數？', a: '每條路徑都是 m 個「向右」和 n 個「向上」排成一列。只要決定 n 個「向上」放在哪幾個位置，路徑就確定了，所以走法數是 C(m + n, n)，也可以寫成 ⟦(m + n)!|m! × n!⟧。' },
    { q: '標數法什麼時候比公式好用？', a: '棋盤有缺角、障礙或禁止通過的路口時，公式不能直接套。標數法逐格相加，遇到不能走的路口就標 0，最不容易錯。' },
  ],
};

/* ═════════ 4. 矩陣與線性變換（第四冊 數A 矩陣） ═════════ */

const MT = { cx: 210, cy: 210, s: 55 };
const mX = (x: number) => MT.cx + x * MT.s;
const mY = (y: number) => MT.cy - y * MT.s;
const L_SHAPE: [number, number][] = [
  [0.2, 0.15], [0.2, 0.85], [0.38, 0.85], [0.38, 0.33], [0.75, 0.33], [0.75, 0.15],
];

const matrix: ToolDef = {
  slug: 'matrix-transformation',
  title: '矩陣把正方形變形',
  short: '改矩陣的四個數字，看正方形被伸縮、旋轉、鏡射或壓扁，行列式就是面積倍數。',
  book: '第四冊',
  chapter: '矩陣',
  track: '高二下・數A',
  seoTitle: '矩陣線性變換互動圖解｜行列式就是面積倍數',
  seoDescription:
    '拉動 2×2 矩陣的 a、b、c、d，看邊長 1 的正方形被伸縮、旋轉、鏡射、推移或壓扁成線段，同步顯示行列式 ad − bc 與面積倍數。老師可投影或嵌入上課使用。',
  question: '矩陣 ⟪a,b;c,d⟫ 把點 (x, y) 變到 (ax + by, cx + dy)。邊長 1 的正方形會變成什麼形狀？面積變成幾倍？',
  params: ['a', 'b', 'c', 'd'].map((key) => ({ key, label: key, min: -3, max: 3, step: 0.5, fmt: half })),
  steps: [
    { title: '單位矩陣：什麼都沒變', text: '藍色箭頭是 (1, 0) 變過去的位置 (a, c)，紅色箭頭是 (0, 1) 變過去的位置 (b, d)。正方形永遠由這兩個箭頭撐開。', values: { a: 1, b: 0, c: 0, d: 1 } },
    { title: '伸縮', text: 'x 方向放大 2 倍，面積變 2 倍。行列式 = 2 × 1 − 0 × 0 = 2。', values: { a: 2, b: 0, c: 0, d: 1 } },
    { title: '逆時針旋轉 90°', text: '形狀和大小都沒變，行列式 = 0 × 0 − (−1) × 1 = 1。', values: { a: 0, b: -1, c: 1, d: 0 } },
    { title: '對 x 軸鏡射', text: '看裡面的 L 字：圖形翻面了。面積沒變，但行列式 = −1，負號代表方向翻轉。', values: { a: 1, b: 0, c: 0, d: -1 } },
    { title: '壓成一條線', text: '行列式 = 1 × 1 − 2 × 0.5 = 0。兩個箭頭落在同一條直線上，正方形被壓成線段，面積變 0，這個矩陣沒有反方陣。', values: { a: 1, b: 2, c: 0.5, d: 1 } },
  ],
  viewBox: [420, 420],
  render: (v) => {
    const { a, b, c, d } = v;
    const T = ([x, y]: [number, number]) => [a * x + b * y, c * x + d * y] as const;
    const sq: [number, number][] = [[0, 0], [1, 0], [1, 1], [0, 1]];
    const poly = (ps: [number, number][], f: (p: [number, number]) => readonly [number, number]) =>
      ps.map((p) => f(p)).map(([x, y]) => `${mX(x).toFixed(1)},${mY(y).toFixed(1)}`).join(' ');
    const id = (p: [number, number]) => p as readonly [number, number];
    const ticks = Array.from({ length: 7 }, (_, i) => i - 3);
    const arrow = (x: number, y: number, color: string, mid: string) => (
      <line x1={mX(0)} y1={mY(0)} x2={mX(x)} y2={mY(y)} stroke={color} strokeWidth={3.5} markerEnd={`url(#${mid})`} />
    );
    return (
      <g>
        <defs>
          <marker id="mt-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill={C.blue} />
          </marker>
          <marker id="mt-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill={C.red} />
          </marker>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={mX(t)} y1={mY(-3.7)} x2={mX(t)} y2={mY(3.7)} stroke={C.grid} />
            <line x1={mX(-3.7)} y1={mY(t)} x2={mX(3.7)} y2={mY(t)} stroke={C.grid} />
          </g>
        ))}
        <line x1={mX(-3.75)} y1={MT.cy} x2={mX(3.75)} y2={MT.cy} stroke={C.axis} />
        <line x1={MT.cx} y1={mY(-3.75)} x2={MT.cx} y2={mY(3.75)} stroke={C.axis} />
        <polygon points={poly(sq, id)} fill="none" stroke={C.muted} strokeDasharray="4 4" />
        <polygon points={poly(L_SHAPE, id)} fill={C.grid} />
        <polygon points={poly(sq, T)} fill={C.accentSoft} stroke={C.accent} strokeWidth={2} />
        <polygon points={poly(L_SHAPE, T)} fill={C.navy} opacity={0.85} />
        {arrow(a, c, C.blue, 'mt-blue')}
        {arrow(b, d, C.red, 'mt-red')}
        <text x={mX(a) + 6} y={mY(c) - 6} fontSize={13} fill={C.blue} fontWeight={700}>({half(a)}, {half(c)})</text>
        <text x={mX(b) + 6} y={mY(d) - 6} fontSize={13} fill={C.red} fontWeight={700}>({half(b)}, {half(d)})</text>
      </g>
    );
  },
  readout: (v) => {
    const det = v.a * v.d - v.b * v.c;
    const dr = Math.round(det * 100) / 100;
    return [
      {
        label: '矩陣',
        value: `⟪${half(v.a)},${half(v.b)};${half(v.c)},${half(v.d)}⟫`,
        strong: true,
      },
      { label: '行列式 ad − bc', value: half(dr), strong: true },
      { label: '面積倍數', value: `${half(Math.abs(dr))} 倍` },
      { label: '方向', value: Math.abs(dr) < 1e-9 ? '壓成線或點' : dr > 0 ? '沒有翻面' : '翻面（像照鏡子）' },
    ];
  },
  mistakes: [
    '把 (1, 0) 的像寫成 (a, b)。它是矩陣的第一行 (a, c)；(0, 1) 的像是第二行 (b, d)。',
    '把行列式直接當成面積倍數。面積倍數是行列式的絕對值，負號代表圖形翻面。',
    '旋轉矩陣的負號放錯位置。逆時針旋轉 θ 的矩陣是 ⟪cos θ,−sin θ;sin θ,cos θ⟫。',
  ],
  faq: [
    { q: '行列式為什麼等於面積倍數？', a: '(1, 0) 和 (0, 1) 撐開的正方形面積是 1。變換後由 (a, c) 和 (b, d) 撐開的平行四邊形面積是 |ad − bc|，平面上任何圖形都照這個倍數放大或縮小。' },
    { q: '行列式等於 0 代表什麼？', a: '兩個像向量平行，整個平面被壓到一條直線（或一點）上，不同的點會被送到同一點，沒辦法還原，所以矩陣沒有反方陣。' },
  ],
};

/* ═════════ 5. 篩檢與條件機率（第四冊 機率） ═════════ */

const N = 10000;
function bayes(v: Values) {
  const sick = (N * v.p) / 100;
  const healthy = N - sick;
  const tp = (sick * v.se) / 100;
  const fn = sick - tp;
  const fp = healthy * (1 - v.sp / 100);
  const tn = healthy - fp;
  const ppv = tp + fp > 0 ? tp / (tp + fp) : 0;
  return { sick, healthy, tp, fn, fp, tn, ppv };
}

function Box({ x, y, w = 104, title, value, color }: { x: number; y: number; w?: number; title: string; value: string; color: string }) {
  return (
    <g>
      <rect x={x - w / 2} y={y - 22} width={w} height={44} rx={8} fill="#fff" stroke={color} strokeWidth={2} />
      <text x={x} y={y - 4} fontSize={12} fill={C.axis} textAnchor="middle">{title}</text>
      <text x={x} y={y + 14} fontSize={15} fill={color} textAnchor="middle" fontWeight={700}>{value}</text>
    </g>
  );
}

const screening: ToolDef = {
  slug: 'bayes-screening-test',
  title: '篩檢陽性，真的有病嗎？',
  short: '調盛行率、敏感度、特異度，看驗出陽性的人裡有多少是偽陽性。',
  book: '第四冊',
  chapter: '機率',
  track: '高二下・數A／數B',
  seoTitle: '偽陽性與貝氏定理互動圖解｜篩檢陽性真的有病的機率',
  seoDescription:
    '用一萬人的樹狀圖看條件機率與貝氏定理：調整盛行率、敏感度與特異度，即時算出驗出陽性的人真的有病的機率，理解偽陽性為什麼這麼多。老師可投影或嵌入上課使用。',
  question:
    '某疾病盛行率 1%。篩檢的敏感度 99%（有病的人 99% 驗出陽性），特異度 95%（沒病的人 95% 驗出陰性）。小明驗出陽性，他真的有病的機率是多少？',
  params: [
    { key: 'p', label: '盛行率（有病的比例）', min: 0.1, max: 20, step: 0.1, fmt: (n) => `${n.toFixed(1)}%` },
    { key: 'se', label: '敏感度（有病驗出陽性）', min: 50, max: 99.9, step: 0.1, fmt: (n) => `${n.toFixed(1)}%` },
    { key: 'sp', label: '特異度（沒病驗出陰性）', min: 50, max: 99.9, step: 0.1, fmt: (n) => `${n.toFixed(1)}%` },
  ],
  steps: [
    { title: '把機率換成一萬人', text: '一萬人裡有病 100 人，驗出陽性 99 人。沒病的 9,900 人裡有 5% 被誤判成陽性，就是 495 人。陽性一共 594 人，真的有病只有 99 人，機率約 16.7%。', values: { p: 1, se: 99, sp: 95 } },
    { title: '病比較常見時：盛行率 10%', text: '有病 1,000 人、真陽性 990 人；偽陽性 9,000 × 5% = 450 人。陽性 1,440 人裡有 990 人真的有病，機率升到約 68.8%。病越常見，陽性結果越可信。', values: { p: 10, se: 99, sp: 95 } },
    { title: '特異度提高到 99.9%', text: '盛行率回到 1%，偽陽性從 495 人降到 9.9 人，陽性的人真的有病的機率升到約 90.9%。所以篩檢陽性之後，常會再做一次更準的確認檢查。', values: { p: 1, se: 99, sp: 99.9 } },
  ],
  viewBox: [460, 390],
  render: (v) => {
    const b = bayes(v);
    const pos = b.tp + b.fp;
    const barX = 30;
    const barW = 400;
    const tpW = pos > 0 ? (b.tp / pos) * barW : 0;
    const edge = (x1: number, y1: number, x2: number, y2: number, label: string) => (
      <g>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.axis} strokeWidth={1.3} />
        <text x={(x1 + x2) / 2 + (x2 < x1 ? -6 : 6)} y={(y1 + y2) / 2} fontSize={11} fill={C.axis} textAnchor={x2 < x1 ? 'end' : 'start'}>{label}</text>
      </g>
    );
    return (
      <g>
        {edge(230, 52, 118, 108, `有病 ${r1(v.p)}%`)}
        {edge(230, 52, 342, 108, `沒病 ${r1(100 - v.p)}%`)}
        {edge(118, 152, 62, 208, `陽性 ${r1(v.se)}%`)}
        {edge(118, 152, 174, 208, `陰性 ${r1(100 - v.se)}%`)}
        {edge(342, 152, 286, 208, `陽性 ${r1(100 - v.sp)}%`)}
        {edge(342, 152, 398, 208, `陰性 ${r1(v.sp)}%`)}
        <Box x={230} y={30} title="全部" value="10,000 人" color={C.navy} />
        <Box x={118} y={130} title="有病" value={`${num(b.sick)} 人`} color={C.navy} />
        <Box x={342} y={130} title="沒病" value={`${num(b.healthy)} 人`} color={C.navy} />
        <Box x={62} y={230} w={100} title="真陽性" value={num(b.tp)} color={C.accent} />
        <Box x={174} y={230} w={100} title="偽陰性" value={num(b.fn)} color={C.muted} />
        <Box x={286} y={230} w={100} title="偽陽性" value={num(b.fp)} color={C.blue} />
        <Box x={398} y={230} w={100} title="真陰性" value={num(b.tn)} color={C.muted} />
        <text x={barX} y={292} fontSize={13} fill={C.navy} fontWeight={700}>驗出陽性的 {num(pos)} 人</text>
        <rect x={barX} y={302} width={barW} height={30} rx={6} fill={C.blueSoft} stroke={C.blue} />
        <rect x={barX} y={302} width={Math.max(tpW, 0)} height={30} rx={6} fill={C.accent} />
        <text x={barX} y={352} fontSize={12} fill={C.accent} fontWeight={700}>真的有病 {num(b.tp)} 人</text>
        <text x={barX + barW} y={352} fontSize={12} fill={C.blue} fontWeight={700} textAnchor="end">其實沒病 {num(b.fp)} 人</text>
        <text x={barX + barW / 2} y={378} fontSize={13} fill={C.navy} textAnchor="middle" fontWeight={700}>
          陽性的人真的有病：{pct(b.ppv)}%
        </text>
      </g>
    );
  },
  readout: (v) => {
    const b = bayes(v);
    return [
      { label: 'P(有病｜陽性)', value: `${pct(b.ppv)}%`, strong: true },
      { label: '計算', value: `⟦${num(b.tp)}|${num(b.tp)} + ${num(b.fp)}⟧`, strong: true },
      { label: '真陽性', value: `${num(b.tp)} 人` },
      { label: '偽陽性', value: `${num(b.fp)} 人` },
    ];
  },
  mistakes: [
    '把「有病的人驗出陽性的機率」（99%）當成「陽性的人有病的機率」。兩個條件機率的條件剛好相反，數字可以差很多。',
    '忘了沒病的人很多。5% 的誤判乘上 9,900 人是 495 人，比真正有病的人還多。',
    '樹狀圖只算有病那一支。貝氏定理的分母要把兩支的陽性加起來。',
  ],
  faq: [
    { q: '貝氏定理的公式是什麼？', a: 'P(有病｜陽性) = ⟦P(有病) × P(陽性｜有病)|P(有病) × P(陽性｜有病) + P(沒病) × P(陽性｜沒病)⟧。換成一萬人來算，分子是真陽性人數，分母是所有驗出陽性的人數。' },
    { q: '敏感度和特異度是什麼？', a: '敏感度是有病的人被驗出陽性的比例；特異度是沒病的人被驗出陰性的比例。特異度 95% 表示沒病的人有 5% 會被誤判為陽性，也就是偽陽性。' },
  ],
};

/* ───────── 目錄 ───────── */

const BOOK_ORDER = ['第一冊', '第二冊', '第三冊', '第四冊', '選修數甲上', '選修數甲下', '選修數乙上', '選修數乙下'];
// 數學照冊別排（目錄頁分組照出現順序），同一冊裡先放先做好的
const MATH = [unitCircle, scatter, lattice, matrix, screening, ...MATH_CHAPTER_TOOLS, ...MATH_CHAPTER_TOOLS_2, ...MATH_BOOK2_TOOLS, ...MATH_BOOK2B_TOOLS, ...MATH_BOOK4_TOOLS, ...MATH_BOOK4_SPACE_TOOLS, ...MATH_BOOK4C_TOOLS, ...MATH_BOOK4C_SPACE_TOOLS, ...MATH_BOOK1B_TOOLS, ...MATH_BOOK1C_TOOLS, ...MATH_BOOK3B_TOOLS, ...MATH_BOOK3C_TOOLS, ...MATH_BOOK3D_TOOLS, ...MATH_ELECTIVE_A_TOOLS, ...MATH_ELECTIVE_B_TOOLS, ...MATH_ELECTIVE_C_TOOLS, ...MATH_ELECTIVE_D_TOOLS]
  .map((t, i) => ({ t, i }))
  .sort((a, b) => BOOK_ORDER.indexOf(a.t.book) - BOOK_ORDER.indexOf(b.t.book) || a.i - b.i)
  .map((x) => x.t);

export const TOOLS: ToolDef[] = [...MATH, ...SCIENCE_TOOLS, ...BIO_EARTH_TOOLS, ...EARTH_TOOLS, ...PHYSICS_A_TOOLS, ...PHYSICS_B_TOOLS, ...PHYSICS_C_TOOLS, ...CHEM_A_TOOLS, ...CHEM_B_TOOLS, ...CHEM_C_TOOLS, ...BIO_A_TOOLS, ...BIO_B_TOOLS, ...BIO_C_TOOLS];

export const subjectOf = (t: ToolDef) => t.subject ?? '數學';
/** 頁面上「高中數學 第二冊」「基礎物理」這類完整的冊名 */
export const bookLabel = (t: ToolDef) => (subjectOf(t) !== '數學' ? t.book : t.book.startsWith('選修數') ? `高中選修數學${t.book.slice(3)}` : `高中數學${t.book}`);

export function getTool(slug: string) {
  return TOOLS.find((t) => t.slug === slug);
}
