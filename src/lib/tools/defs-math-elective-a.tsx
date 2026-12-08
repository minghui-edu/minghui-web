import type { ReactNode } from 'react';
import type { ToolDef } from './types';
import { C } from './types';
import { fx, clamp, X, Y, invX, Plane, Handle, polyline, minus, type Frame } from './defs-math-chapters';
import { HALO } from './defs-math-book4c';

/* 選修數甲上：極限、微分、積分 10 支 */

const BOOK = '選修數甲上';
const TRACK = '高三上・數甲';
type P2 = [number, number];

/** 把 f 畫成折線；超出畫面的 y 夾在邊界外一點 */
function curve(F: Frame, f: (x: number) => number, from = F.x0, to = F.x1, dx = (F.x1 - F.x0) / 400): string {
  const pts: P2[] = [];
  const pad = (F.y1 - F.y0) * 0.5;
  for (let x = from; x <= to + 1e-9; x += dx) {
    const y = f(x);
    if (!Number.isFinite(y)) continue;
    pts.push([X(F, x), Y(F, clamp(y, F.y0 - pad, F.y1 + pad))]);
  }
  return polyline(pts);
}

/** 剪裁框 */
function Clip({ id, F }: { id: string; F: Frame }) {
  return (
    <defs>
      <clipPath id={id}>
        <rect x={F.l} y={F.t} width={F.r - F.l} height={F.b - F.t} />
      </clipPath>
    </defs>
  );
}

/** 只有坐標軸與刻度（x、y 刻度可以不同間距） */
function Axes({ F, xs, ys, xName = 'x', yName = 'y', xFmt = (n: number) => minus(String(n)), yFmt = (n: number) => minus(String(n)), yAt = 0 }: { F: Frame; xs: number[]; ys: number[]; xName?: string; yName?: string; xFmt?: (n: number) => string; yFmt?: (n: number) => string; yAt?: number }) {
  const ox = clamp(X(F, yAt), F.l, F.r);
  const oy = clamp(Y(F, 0), F.t, F.b);
  return (
    <g>
      {xs.map((x) => <line key={`gx${x}`} x1={X(F, x)} y1={F.t} x2={X(F, x)} y2={F.b} stroke={C.grid} />)}
      {ys.map((y) => <line key={`gy${y}`} x1={F.l} y1={Y(F, y)} x2={F.r} y2={Y(F, y)} stroke={C.grid} />)}
      <line x1={F.l} y1={oy} x2={F.r} y2={oy} stroke={C.axis} strokeWidth={1.3} />
      <line x1={ox} y1={F.t} x2={ox} y2={F.b} stroke={C.axis} strokeWidth={1.3} />
      <text x={F.r + 4} y={oy + 4} fontSize={12} fill={C.axis}>{xName}</text>
      <text x={ox + 5} y={F.t - 5} fontSize={12} fill={C.axis}>{yName}</text>
      {xs.filter((x) => x !== 0 || yAt !== 0).map((x) => <text key={`lx${x}`} x={X(F, x)} y={oy + 15} fontSize={11} fill={C.muted} textAnchor="middle">{xFmt(x)}</text>)}
      {ys.filter((y) => y !== 0).map((y) => <text key={`ly${y}`} x={ox - 5} y={Y(F, y) + 4} fontSize={11} fill={C.muted} textAnchor="end">{yFmt(y)}</text>)}
    </g>
  );
}

const ipow = (b: number, n: number) => {
  let r = 1;
  for (let i = 0; i < n; i++) r *= b;
  return r;
};
const seq = (a: number, b: number, s: number) => {
  const out: number[] = [];
  for (let x = a; x <= b + 1e-9; x += s) out.push(Number(x.toFixed(6)));
  return out;
};

const Label = ({ x, y, children, color = C.navy, size = 13, anchor = 'start' }: { x: number; y: number; children: ReactNode; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end' }) => (
  <text x={x} y={y} fontSize={size} fontWeight={700} fill={color} textAnchor={anchor} {...HALO}>{children}</text>
);

/* ═════════ 1. 無窮等比級數：部分和收斂到哪裡 ═════════ */

const GS: Frame = { l: 50, r: 500, t: 25, b: 335, x0: 0, x1: 30, y0: -2, y1: 12 };

const geoLimit: ToolDef = {
  slug: 'infinite-geometric-series-partial-sums',
  title: '無窮等比級數：部分和 Sₙ 會不會停下來',
  short: '調公比 r、按播放加項，看部分和一步步逼近固定的和，或是一路衝出去、來回擺盪。',
  book: BOOK,
  chapter: '數列的極限',
  track: TRACK,
  seoTitle: '無窮等比級數互動圖解｜部分和 Sₙ 的極限、收斂條件 −1 < r < 1、和 = a/(1 − r)',
  seoDescription:
    '首項 1、公比 r 的等比級數，按播放一項一項加，看部分和 Sₙ 畫成的點列。−1 < r < 1 時收斂到 1/(1 − r)；r 是負的時候上下擺盪逼近；|r| ≥ 1 時發散。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '1 + r + r² + r³ + ⋯ 在 r 為多少時收斂？收斂時的和是多少？',
  params: [
    { key: 'r', label: '公比 r', min: -1.2, max: 1.2, step: 0.05 },
    { key: 'n', label: '加到第 n 項', min: 1, max: 30, step: 1, play: 6, smooth: false },
  ],
  steps: [
    { title: 'r = 0.5：越加越接近 2', text: '1 + ⟦1|2⟧ + ⟦1|4⟧ + ⋯，每次補上剩下距離的一半，Sₙ = 2 − (⟦1|2⟧)ⁿ⁻¹ → 2。', values: { r: 0.5, n: 30 } },
    { title: 'r 是負的：上下擺盪', text: 'r = −⟦1|2⟧，點列一上一下，擺幅越來越小，收斂到 ⟦1|1 − (−0.5)⟧ = ⟦2|3⟧。', values: { r: -0.5, n: 30 } },
    { title: 'r = 0.9：收斂但很慢', text: '和是 ⟦1|1 − 0.9⟧ = 10，加到 30 項還差一段。', values: { r: 0.9, n: 30 } },
    { title: 'r = 1：一直加 1', text: 'Sₙ = n，越來越大，發散。', values: { r: 1, n: 30 } },
    { title: 'r = −1：在 1 和 0 之間跳', text: 'Sₙ 是 1、0、1、0⋯，沒有固定靠近哪一個數，也是發散。', values: { r: -1, n: 30 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { r, n } = v;
    const S: number[] = [];
    let s = 0;
    for (let k = 0; k < n; k++) {
      s += ipow(r, k);
      S.push(s);
    }
    const conv = Math.abs(r) < 1;
    const lim = 1 / (1 - r);
    return (
      <g>
        <Clip id="gs-c" F={GS} />
        <Axes F={GS} xs={seq(0, 30, 5)} ys={seq(-2, 12, 2)} xName="n" yName="Sₙ" />
        <g clipPath="url(#gs-c)">
          {conv && <line x1={GS.l} y1={Y(GS, lim)} x2={GS.r} y2={Y(GS, lim)} stroke={C.green} strokeWidth={2} strokeDasharray="7 4" />}
          <polyline points={polyline(S.map((y, i) => [X(GS, i + 1), Y(GS, clamp(y, -5, 20))]))} fill="none" stroke={C.muted} strokeWidth={1} />
          {S.map((y, i) => (
            <circle key={i} cx={X(GS, i + 1)} cy={Y(GS, clamp(y, -5, 20))} r={i === S.length - 1 ? 6 : 3.5} fill={i === S.length - 1 ? C.accent : C.navy} />
          ))}
        </g>
        {conv && <Label x={GS.r - 4} y={Y(GS, lim) - 8} color={C.green} anchor="end">極限 {fx(lim, 3)}</Label>}
        {!conv && <Label x={GS.l + 10} y={GS.t + 16} color={C.red}>|r| ≥ 1：發散</Label>}
      </g>
    );
  },
  readout: (v) => {
    const { r, n } = v;
    const Sn = Math.abs(r - 1) < 1e-9 ? n : (1 - ipow(r, n)) / (1 - r);
    return [
      { label: '部分和', value: `S${n <= 9 ? '₀₁₂₃₄₅₆₇₈₉'[n] : 'ₙ'} = ${fx(Sn, 4)}`, strong: true },
      { label: '公式', value: Math.abs(r - 1) < 1e-9 ? 'Sₙ = n' : 'Sₙ = ⟦1 − rⁿ|1 − r⟧' },
      { label: 'n → ∞', value: Math.abs(r) < 1 ? `收斂到 ⟦1|1 − r⟧ = ${fx(1 / (1 - r), 4)}` : '發散', strong: true },
    ];
  },
  mistakes: [
    '把 r = −1 當成收斂到 ⟦1|2⟧。Sₙ 在 1 和 0 之間跳，沒有極限，算發散。',
    '忘記檢查 |r| < 1 就套 ⟦a|1 − r⟧。r = 2 套公式會得到 −1，明顯不合理。',
    '首項不是 1 時忘了乘 a。和是 ⟦a|1 − r⟧，a 是第一項。',
  ],
  faq: [
    { q: '循環小數和這個有關嗎？', a: '有。0.333⋯ = 0.3 + 0.03 + 0.003 + ⋯，首項 0.3、公比 0.1，和是 ⟦0.3|0.9⟧ = ⟦1|3⟧。' },
    { q: '為什麼 rⁿ → 0？', a: '|r| < 1 時每乘一次就變小一個固定比例，乘很多次會小到任意小，所以 Sₙ = ⟦1 − rⁿ|1 − r⟧ 的 rⁿ 消失，剩 ⟦1|1 − r⟧。' },
  ],
};

/* ═════════ 2. 夾擠定理：sin n / n → 0 ═════════ */

const SQ: Frame = { l: 50, r: 500, t: 25, b: 335, x0: 0, x1: 60, y0: -1, y1: 1 };

const squeeze: ToolDef = {
  slug: 'squeeze-theorem-sequence-sin-n-over-n',
  title: "夾擠定理：sin n ÷ n 被上下兩條曲線夾住",
  short: '數列的點被上下兩條 ±1 ÷ n 夾住，兩條都趨近 0，中間的點只能跟著到 0；調 ε 帶找從第幾項起全部進去。',
  book: BOOK,
  chapter: '數列的極限',
  track: TRACK,
  seoTitle: '夾擠定理互動圖解｜lim sin n / n = 0，數列極限的 ε 帶與 N',
  seoDescription:
    '把 aₙ = sin n / n 畫成點列，上下用 1/n 與 −1/n 兩條曲線夾住。兩邊都趨近 0，所以中間的數列極限也是 0。調整 ε 帶寬，找出從第幾項開始所有點都落在 0 ± ε 之內。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '求 lim(n→∞) ⟦sin n|n⟧。',
  params: [
    { key: 'n', label: '畫到第 n 項', min: 1, max: 60, step: 1, play: 6, smooth: false },
    { key: 'e', label: 'ε 帶寬', min: 0.02, max: 0.5, step: 0.01 },
  ],
  steps: [
    { title: '點列上下亂跳', text: 'sin n 在 −1 和 1 之間沒規律，所以 ⟦sin n|n⟧ 一上一下。', values: { n: 15, e: 0.5 } },
    { title: '找兩條夾住它的線', text: '−1 ≤ sin n ≤ 1，同除以 n（n > 0）：−⟦1|n⟧ ≤ ⟦sin n|n⟧ ≤ ⟦1|n⟧。紅色兩條就是上下界。', values: { n: 60, e: 0.5 } },
    { title: '兩邊都 → 0', text: '⟦1|n⟧ → 0、−⟦1|n⟧ → 0，被夾在中間的數列也只能 → 0。', values: { n: 60, e: 0.1 } },
    { title: 'ε 越小，N 越大', text: 'ε = 0.05 時，n > 20 的點都在 0 ± 0.05 裡面。不管 ε 多小都找得到這樣的 N，就是極限 0 的意思。', values: { n: 60, e: 0.05 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { n, e } = v;
    const N = Math.ceil(1 / e);
    return (
      <g>
        <Clip id="sq-c" F={SQ} />
        <Axes F={SQ} xs={seq(0, 60, 10)} ys={[-1, -0.5, 0.5, 1]} xName="n" yName="aₙ" />
        <g clipPath="url(#sq-c)">
          <rect x={SQ.l} y={Y(SQ, e)} width={SQ.r - SQ.l} height={Y(SQ, -e) - Y(SQ, e)} fill={C.green} opacity={0.12} />
          {N <= 60 && <line x1={X(SQ, N)} y1={SQ.t} x2={X(SQ, N)} y2={SQ.b} stroke={C.green} strokeDasharray="4 3" />}
          <polyline points={curve(SQ, (x) => 1 / x, 0.6, 60)} fill="none" stroke={C.red} strokeWidth={1.8} />
          <polyline points={curve(SQ, (x) => -1 / x, 0.6, 60)} fill="none" stroke={C.red} strokeWidth={1.8} />
          {Array.from({ length: n }, (_, i) => {
            const k = i + 1;
            const a = Math.sin(k) / k;
            const inside = Math.abs(a) < e;
            return <circle key={k} cx={X(SQ, k)} cy={Y(SQ, a)} r={k === n ? 5.5 : 3.5} fill={k === n ? C.accent : inside ? C.navy : C.blue} opacity={inside ? 1 : 0.55} />;
          })}
        </g>
        <Label x={X(SQ, 3) + 6} y={Y(SQ, 1 / 3) - 6} color={C.red}>上界</Label>
        <Label x={SQ.r - 4} y={Y(SQ, e) - 6} color={C.green} anchor="end">0 ± {fx(e, 2)}</Label>
        {N <= 60 && <Label x={X(SQ, N) + 4} y={SQ.b - 8} color={C.green}>n &gt; {N} 全在帶內</Label>}
      </g>
    );
  },
  readout: (v) => {
    const { n, e } = v;
    const a = Math.sin(n) / n;
    return [
      { label: `第 ${n} 項`, value: `⟦sin ${n}|${n}⟧ ≈ ${fx(a, 4)}`, strong: true },
      { label: '上下界', value: `±⟦1|${n}⟧ = ±${fx(1 / n, 4)}` },
      { label: 'ε 對應的 N', value: `⟦1|n⟧ < ${fx(e, 2)} 時 n > ${fx(1 / e, 2)}，取 N = ${Math.ceil(1 / e)}`, strong: true },
    ];
  },
  mistakes: [
    '把 lim ⟦sin n|n⟧ 和 lim(x→0) ⟦sin x|x⟧ = 1 搞混。這裡 n → ∞，分母變大，極限是 0。',
    '夾擠時兩邊極限不同還硬下結論。上下界都要趨近同一個數，才能夾出答案。',
  ],
  faq: [
    { q: '夾擠定理怎麼敘述？', a: '若 bₙ ≤ aₙ ≤ cₙ，而且 lim bₙ = lim cₙ = L，則 lim aₙ = L。' },
    { q: '還有哪些題目會用到？', a: '分子有 sin、cos、(−1)ⁿ 這類有界但亂跳的數，分母趨向無限大時，都可以用 ±⟦1|分母⟧ 夾。' },
  ],
};

/* ═════════ 3. 函數極限：有洞的圖形 ═════════ */

const HO: Frame = { l: 40, r: 500, t: 20, b: 340, x0: -1, x1: 3, y0: -0.5, y1: 4.5 };

const limitHole: ToolDef = {
  slug: 'function-limit-removable-hole',
  title: "函數極限：x → 1 時，(x² − 1) ÷ (x − 1) 靠近多少",
  short: '在 x = 1 這裡函數沒有定義、圖上有個洞，可是從左右兩邊靠近，函數值都往 2 跑。拖動 x 看數值表。',
  book: BOOK,
  chapter: '函數的極限',
  track: TRACK,
  seoTitle: '函數極限互動圖解｜lim(x→1) (x² − 1)/(x − 1) = 2，左極限、右極限與圖形上的洞',
  seoDescription:
    'f(x) = (x² − 1)/(x − 1) 在 x = 1 沒有定義，圖形是直線 y = x + 1 挖掉一個點。拖動 x 從左右兩邊靠近 1，看 f(x) 都逼近 2，所以極限是 2，和 f(1) 有沒有定義無關。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '求 lim(x→1) ⟦x² − 1|x − 1⟧。',
  params: [{ key: 'x', label: 'x', min: -0.5, max: 2.5, step: 0.001, fmt: (n) => fx(n, 3) }],
  steps: [
    { title: '代 x = 1 會變成 0 ÷ 0', text: 'x = 1 時分子分母都是 0，函數沒有定義，圖上那一點是空心的洞。', values: { x: 1.6 } },
    { title: '從右邊靠近', text: 'x = 1.01，f(x) = ⟦1.0201 − 1|0.01⟧ = 2.01。越靠近 1，越接近 2。', values: { x: 1.01 } },
    { title: '從左邊靠近', text: 'x = 0.99，f(x) = 1.99。左右兩邊都靠近 2，左極限 = 右極限 = 2。', values: { x: 0.99 } },
    { title: '先約分再代', text: '⟦(x − 1)(x + 1)|x − 1⟧ = x + 1（x ≠ 1），所以極限是 1 + 1 = 2。', values: { x: 1.3 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { x } = v;
    const y = Math.abs(x - 1) < 1e-9 ? NaN : x + 1;
    return (
      <g>
        <Clip id="ho-c" F={HO} />
        <Plane F={HO} step={0.5} label={1} />
        <g clipPath="url(#ho-c)">
          <polyline points={curve(HO, (t) => t + 1)} fill="none" stroke={C.navy} strokeWidth={2.6} />
          <line x1={X(HO, 1)} y1={HO.b} x2={X(HO, 1)} y2={Y(HO, 2)} stroke={C.muted} strokeDasharray="4 3" />
          <line x1={HO.l} y1={Y(HO, 2)} x2={X(HO, 1)} y2={Y(HO, 2)} stroke={C.muted} strokeDasharray="4 3" />
        </g>
        <circle cx={X(HO, 1)} cy={Y(HO, 2)} r={6} fill="#fff" stroke={C.navy} strokeWidth={2.2} />
        <Label x={X(HO, 1) + 10} y={Y(HO, 2) + 20} color={C.red}>x = 1 沒有定義</Label>
        {Number.isFinite(y) && (
          <g>
            <line x1={X(HO, x)} y1={Y(HO, 0)} x2={X(HO, x)} y2={Y(HO, y)} stroke={C.accent} strokeDasharray="3 3" />
            <line x1={X(HO, 0)} y1={Y(HO, y)} x2={X(HO, x)} y2={Y(HO, y)} stroke={C.accent} strokeDasharray="3 3" />
            <Handle x={X(HO, x)} y={Y(HO, y)} label={`f(x) = ${fx(y, 3)}`} dx={x < 1 ? -120 : 12} dy={x < 1 ? -12 : 20} />
          </g>
        )}
      </g>
    );
  },
  readout: (v) => {
    const { x } = v;
    const d = Math.abs(x - 1);
    return [
      { label: 'x 和 1 的距離', value: d < 1e-9 ? '0（x = 1 不能代）' : `${fx(d, 3)}，從${x < 1 ? '左' : '右'}邊靠近` },
      { label: 'f(x)', value: d < 1e-9 ? '⟦0|0⟧，沒有定義' : `⟦${fx(x * x - 1, 4)}|${fx(x - 1, 3)}⟧ = ${fx(x + 1, 3)}`, strong: true },
      { label: '極限', value: 'lim(x→1) f(x) = 2', strong: true },
    ];
  },
  onDrag: (px) => ({ x: clamp(Math.round(invX(HO, px) * 100) / 100, -0.5, 2.5) }),
  dragHint: '左右拖橘色的點，讓 x 靠近 1',
  mistakes: [
    '以為 f(1) 沒有定義，極限就不存在。極限看的是「靠近」時的值，和那一點本身無關。',
    '代入得到 ⟦0|0⟧ 就說答案是 0 或 1。⟦0|0⟧ 是「還要再算」的訊號，要先約分或有理化。',
  ],
  faq: [
    { q: '左極限、右極限是什麼？', a: '只從 x < 1 那側靠近叫左極限，只從 x > 1 那側叫右極限。兩個都存在而且相等，極限才存在。' },
    { q: '有根號的 ⟦0|0⟧ 怎麼辦？', a: '分子分母同乘共軛式，例如 ⟦√⟨x⟩ − 1|x − 1⟧ 乘 √⟨x⟩ + 1，約掉 x − 1 後得到 ⟦1|√⟨x⟩ + 1⟧ → ⟦1|2⟧。' },
  ],
};

/* ═════════ 4. 連續：分段函數接起來 ═════════ */

const CT: Frame = { l: 40, r: 500, t: 20, b: 340, x0: -1.5, x1: 3, y0: -2, y1: 6 };

const continuity: ToolDef = {
  slug: 'piecewise-function-continuity-parameter',
  title: '連續：分段函數的兩段接得起來嗎',
  short: '左段 x² + 1、右段 ax − 1，調 a 讓 x = 1 的左右極限相等，兩段剛好接上才連續。先猜 a。',
  book: BOOK,
  chapter: '函數的極限',
  track: TRACK,
  seoTitle: '函數連續互動圖解｜分段函數 x² + 1 與 ax − 1 在 x = 1 連續，求 a',
  seoDescription:
    '分段函數 f(x) = x² + 1（x ≤ 1）、ax − 1（x > 1）。拖動 a，看右段直線上下移動，x = 1 的左極限是 2、右極限是 a − 1，兩者等於 f(1) 時才連續。先猜答案再揭曉，附常見錯誤，老師可投影或嵌入上課使用。',
  question: 'f(x) = x² + 1（x ≤ 1）、ax − 1（x > 1）在 x = 1 連續，求 a。',
  guess: { prompt: 'a 等於多少，兩段才會接起來？', options: ['1', '2', '3', '4'], answer: 2, reveal: 'rev' },
  params: [
    { key: 'a', label: '右段斜率 a', min: -1, max: 5, step: 0.1 },
    { key: 'rev', label: '揭曉', min: 0, max: 1, step: 1, kind: 'toggle', hidden: true },
  ],
  steps: [
    { title: '先猜', text: '左段在 x = 1 的高度是 1² + 1 = 2。右段 ax − 1 要在同一個地方也是 2。先選答案。', values: { a: 1.5, rev: 0 } },
    { title: 'a = 2：斷開', text: '右極限 2 − 1 = 1，左極限 2，差了 1，圖形在 x = 1 跳一格，不連續。', values: { a: 2, rev: 1 } },
    { title: 'a = 3：剛好接上', text: '右極限 3 − 1 = 2 = 左極限 = f(1)，三者相等，連續。', values: { a: 3, rev: 1 } },
    { title: '連續的三個條件', text: 'f(1) 有定義、lim f(x) 存在、兩者相等。少一個就不連續。', values: { a: 4, rev: 1 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { a, rev } = v;
    const R = a - 1;
    const ok = Math.abs(R - 2) < 1e-6;
    return (
      <g>
        <Clip id="ct-c" F={CT} />
        <Plane F={CT} step={1} label={1} />
        <g clipPath="url(#ct-c)">
          <polyline points={curve(CT, (x) => x * x + 1, CT.x0, 1)} fill="none" stroke={C.navy} strokeWidth={2.8} />
          <polyline points={curve(CT, (x) => a * x - 1, 1, CT.x1)} fill="none" stroke={C.accent} strokeWidth={2.8} />
        </g>
        <circle cx={X(CT, 1)} cy={Y(CT, 2)} r={5.5} fill={C.navy} />
        {!ok && <circle cx={X(CT, 1)} cy={Y(CT, R)} r={5.5} fill="#fff" stroke={C.accent} strokeWidth={2.2} />}
        {!ok && <line x1={X(CT, 1)} y1={Y(CT, 2)} x2={X(CT, 1)} y2={Y(CT, R)} stroke={C.red} strokeWidth={2} strokeDasharray="4 3" />}
        <Label x={X(CT, 1) - 10} y={Y(CT, 2) - 10} anchor="end">左極限 2</Label>
        <Label x={X(CT, 1) + 10} y={Y(CT, R) + (R > 2 ? -10 : 20)} color={C.accent}>右極限 {fx(R, 1)}</Label>
        {rev === 1 && <Label x={CT.l + 10} y={CT.t + 18} color={ok ? C.green : C.red}>{ok ? '連續：兩段接上了' : `差 ${fx(Math.abs(R - 2), 1)}，在 x = 1 斷開`}</Label>}
      </g>
    );
  },
  readout: (v) => {
    const { a, rev } = v;
    const R = a - 1;
    return [
      { label: '左極限、f(1)', value: '1² + 1 = 2' },
      { label: '右極限', value: `a × 1 − 1 = ${fx(R, 1)}`, strong: true },
      { label: '結論', value: rev === 1 ? (Math.abs(R - 2) < 1e-6 ? '連續' : '不連續；要 a − 1 = 2，a = 3') : '先猜再揭曉', strong: true },
    ];
  },
  mistakes: [
    '只算左右極限相等，忘了檢查 f(1) 本身。若 f(1) 另外定義成別的值，還是不連續。',
    '把 x = 1 代進右段當成 f(1)。f(1) 要看等號在哪一段（這題 x ≤ 1，用左段）。',
  ],
  faq: [
    { q: '連續有什麼用？', a: '連續函數在閉區間上一定有最大最小值，也能用勘根定理（中間值定理）判斷根的位置。' },
    { q: '多項式都連續嗎？', a: '是。多項式、sin、cos、指數函數在整條數線上都連續；有分母的函數在分母為 0 的地方不連續。' },
  ],
};

/* ═════════ 5. 導數：割線變切線 ═════════ */

const DV: Frame = { l: 40, r: 500, t: 20, b: 340, x0: -1, x1: 3.5, y0: -1, y1: 10 };

const secantTangent: ToolDef = {
  slug: 'derivative-secant-line-to-tangent',
  title: '導數：割線斜率在 h → 0 時變成切線斜率',
  short: '在 y = x² 上取 P 與 Q，按播放讓 h 縮到 0，割線轉成切線，斜率 2a + h 停在 2a。',
  book: BOOK,
  chapter: '微分',
  track: TRACK,
  seoTitle: '導數定義互動圖解｜f(x) = x² 的割線斜率 (f(a + h) − f(a))/h 在 h → 0 的極限',
  seoDescription:
    '在 y = x² 上取點 P(a, a²) 與 Q(a + h, (a + h)²)，割線斜率是 2a + h。按播放讓 h 一路縮小，Q 滑向 P，割線轉成切線，斜率的極限 2a 就是導數 f′(a)。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '用導數的定義求 f(x) = x² 在 x = 1 的導數。',
  params: [
    { key: 'a', label: 'P 的 x 坐標 a', min: -0.5, max: 2.5, step: 0.1 },
    { key: 'z', label: 'h 縮小', min: 0, max: 1.5, step: 0.005, play: 5, fmt: (n) => `h = ${fx(Math.max(0.001, 1.5 - n), 3)}` },
  ],
  steps: [
    { title: '割線', text: 'P(1, 1)、Q(2.5, 6.25)，h = 1.5，斜率 ⟦6.25 − 1|1.5⟧ = 3.5 = 2 + 1.5。', values: { a: 1, z: 0 } },
    { title: 'h 變小', text: 'h = 0.5，斜率 2.5。斜率永遠是 2a + h = 2 + h。', values: { a: 1, z: 1 } },
    { title: 'h → 0：切線', text: 'Q 貼到 P，割線轉成切線，斜率 → 2，f′(1) = 2。', values: { a: 1, z: 1.5 } },
    { title: '換一點', text: 'a = 2，切線斜率 4。所以 f′(x) = 2x。', values: { a: 2, z: 1.5 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { a, z } = v;
    const h = Math.max(0.001, 1.5 - z);
    const f = (x: number) => x * x;
    const m = 2 * a + h;
    const line = (x: number) => f(a) + m * (x - a);
    return (
      <g>
        <Clip id="dv-c" F={DV} />
        <Plane F={DV} step={1} label={1} />
        <g clipPath="url(#dv-c)">
          <polyline points={curve(DV, f)} fill="none" stroke={C.navy} strokeWidth={2.6} />
          <line x1={X(DV, DV.x0)} y1={Y(DV, line(DV.x0))} x2={X(DV, DV.x1)} y2={Y(DV, line(DV.x1))} stroke={h < 0.01 ? C.green : C.accent} strokeWidth={2.2} />
          <line x1={X(DV, a)} y1={Y(DV, f(a))} x2={X(DV, a + h)} y2={Y(DV, f(a))} stroke={C.blue} strokeDasharray="4 3" />
          <line x1={X(DV, a + h)} y1={Y(DV, f(a))} x2={X(DV, a + h)} y2={Y(DV, f(a + h))} stroke={C.blue} strokeDasharray="4 3" />
        </g>
        <circle cx={X(DV, a)} cy={Y(DV, f(a))} r={5.5} fill={C.navy} />
        <Label x={X(DV, a) - 10} y={Y(DV, f(a)) + 4} anchor="end">P</Label>
        <circle cx={X(DV, a + h)} cy={Y(DV, f(a + h))} r={5.5} fill={C.blue} />
        <Label x={X(DV, a + h) + 9} y={Y(DV, f(a + h)) + 4} color={C.blue}>Q</Label>
        <Label x={DV.l + 10} y={DV.t + 18} color={h < 0.01 ? C.green : C.accent}>{h < 0.01 ? `切線斜率 ${fx(2 * a, 2)}` : `割線斜率 ${fx(m, 3)}`}</Label>
      </g>
    );
  },
  readout: (v) => {
    const { a, z } = v;
    const h = Math.max(0.001, 1.5 - z);
    return [
      { label: '割線斜率', value: `⟦f(a + h) − f(a)|h⟧ = ⟦(a + h)² − a²|h⟧ = 2a + h = ${fx(2 * a + h, 3)}`, strong: true },
      { label: 'h', value: fx(h, 3) },
      { label: '導數', value: `f′(${fx(a, 1)}) = lim(h→0) (2a + h) = ${fx(2 * a, 2)}`, strong: true },
    ];
  },
  mistakes: [
    '把 h = 0 直接代進 ⟦f(a + h) − f(a)|h⟧。分母會變 0，要先化簡到沒有 h 在分母，再讓 h → 0。',
    '把 (a + h)² 展開成 a² + h²，漏了 2ah，結果導數變 0。',
  ],
  faq: [
    { q: '導數的幾何意義？', a: 'f′(a) 是圖形在 x = a 的切線斜率，切線方程式是 y − f(a) = f′(a)(x − a)。' },
    { q: '物理上是什麼？', a: '位置對時間的導數是瞬時速度。割線斜率是一段時間內的平均速度，h → 0 就變成瞬間的速度。' },
  ],
};

/* ═════════ 6. 一次估計：用切線近似 √4.1 ═════════ */

const LA: Frame = { l: 40, r: 500, t: 20, b: 340, x0: 0, x1: 8, y0: 0, y1: 3.4 };

const linApprox: ToolDef = {
  slug: 'linear-approximation-tangent-line-square-root',
  title: "一次估計：用切線近似 √4.1",
  short: '在 y = √x 的 x = 4 畫切線，靠近 4 的地方切線和曲線幾乎重合，拿切線高度估平方根；拖遠一點看誤差變大。',
  book: BOOK,
  chapter: '微分',
  track: TRACK,
  seoTitle: '一次估計互動圖解｜用切線估 √4.1 ≈ 2.025，f(a + h) ≈ f(a) + f′(a)h 的誤差',
  seoDescription:
    'y = √x 在 x = 4 的切線是 y = 2 + (x − 4)/4。拖動 x，比較切線高度與真正的 √x：x = 4.1 時估計 2.025，真值 2.02485，誤差不到 0.0002；離 4 越遠誤差越大。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '利用一次估計求 √⟨4.1⟩ 的近似值。',
  params: [{ key: 'x', label: '要估的 x', min: 0.5, max: 8, step: 0.05 }],
  steps: [
    { title: '在好算的點畫切線', text: '√⟨4⟩ = 2，f′(x) = ⟦1|2√⟨x⟩⟧，f′(4) = ⟦1|4⟧。切線 y = 2 + ⟦1|4⟧(x − 4)。', values: { x: 4 } },
    { title: '估 √4.1', text: '切線高度 2 + ⟦0.1|4⟧ = 2.025，真值 2.02485⋯，幾乎一樣。', values: { x: 4.1 } },
    { title: '離遠一點', text: 'x = 6：切線給 2.5，真值 2.449，誤差 0.05。越遠越不準。', values: { x: 6 } },
    { title: '切線永遠在上面', text: '√x 是往下彎的（凹向下），切線一直在曲線上方，所以這個估計都偏大。', values: { x: 1 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { x } = v;
    const t = (u: number) => 2 + (u - 4) / 4;
    return (
      <g>
        <Clip id="la-c" F={LA} />
        <Axes F={LA} xs={seq(0, 8, 1)} ys={seq(0, 3, 0.5)} />
        <g clipPath="url(#la-c)">
          <polyline points={curve(LA, (u) => Math.sqrt(Math.max(u, 0)), 0, 8, 0.02)} fill="none" stroke={C.navy} strokeWidth={2.6} />
          <polyline points={curve(LA, t)} fill="none" stroke={C.green} strokeWidth={2} />
          <line x1={X(LA, x)} y1={Y(LA, 0)} x2={X(LA, x)} y2={Y(LA, t(x))} stroke={C.muted} strokeDasharray="3 3" />
          <line x1={X(LA, x)} y1={Y(LA, Math.sqrt(x))} x2={X(LA, x)} y2={Y(LA, t(x))} stroke={C.red} strokeWidth={3} />
        </g>
        <circle cx={X(LA, 4)} cy={Y(LA, 2)} r={5} fill={C.navy} />
        <Label x={X(LA, 4) + 8} y={Y(LA, 2) + 20}>(4, 2)</Label>
        <circle cx={X(LA, x)} cy={Y(LA, t(x))} r={5} fill={C.green} />
        <Handle x={X(LA, x)} y={Y(LA, Math.sqrt(x))} />
        <Label x={LA.l + 10} y={LA.t + 18} color={C.green}>綠：切線 y = 2 + (x − 4) ÷ 4</Label>
        <Label x={LA.l + 10} y={LA.t + 38} color={C.red}>紅色線段：誤差</Label>
      </g>
    );
  },
  readout: (v) => {
    const { x } = v;
    const est = 2 + (x - 4) / 4;
    const tru = Math.sqrt(x);
    return [
      { label: '切線估計', value: `2 + ⟦${fx(x - 4, 2)}|4⟧ = ${fx(est, 4)}`, strong: true },
      { label: '真值', value: `√⟨${fx(x, 2)}⟩ = ${fx(tru, 5)}` },
      { label: '誤差', value: fx(est - tru, 5), strong: true },
    ];
  },
  onDrag: (px) => ({ x: clamp(Math.round(invX(LA, px) * 20) / 20, 0.5, 8) }),
  dragHint: '左右拖橘色的點，換要估計的 x',
  mistakes: [
    '選錯基準點，例如用 x = 0 去估 √⟨4.1⟩。要選離目標近、而且函數值好算的點（這裡是 4）。',
    '把 f′(4) 算成 ⟦1|2⟧。√x 的導數是 ⟦1|2√⟨x⟩⟧，代 4 得 ⟦1|4⟧。',
  ],
  faq: [
    { q: '公式怎麼寫？', a: 'f(a + h) ≈ f(a) + f′(a) × h，h 越小越準。這題 a = 4、h = 0.1。' },
    { q: '估計是偏大還是偏小？', a: '看凹向：圖形凹向下（f″ < 0）時切線在上方，估計偏大；凹向上時偏小。' },
  ],
};

/* ═════════ 7. 導數的正負與遞增遞減 ═════════ */

const IU: Frame = { l: 50, r: 500, t: 18, b: 190, x0: -2.5, x1: 2.5, y0: -4, y1: 4 };
const ID: Frame = { l: 50, r: 500, t: 215, b: 345, x0: -2.5, x1: 2.5, y0: -4, y1: 8 };

const incDec: ToolDef = {
  slug: 'derivative-sign-increasing-decreasing-extrema',
  title: 'f′ 的正負決定 f 往上還往下',
  short: '上圖 f(x) = x³ − 3cx，下圖 f′(x)。拖動 x，f′ > 0 的地方 f 遞增、f′ < 0 遞減，f′ = 0 且變號處是極值。',
  book: BOOK,
  chapter: '函數性質的判定',
  track: TRACK,
  seoTitle: '導數與遞增遞減互動圖解｜f(x) = x³ − 3x 的 f′(x) 正負、極大值極小值',
  seoDescription:
    '上下兩張圖同步：上面是 f(x) = x³ − 3cx，下面是導函數 f′(x) = 3x² − 3c。拖動 x，看 f′ 為正時 f 往上、為負時往下，在 f′ = 0 且變號的地方出現極大、極小值。調 c 看 c ≤ 0 時沒有極值。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '求 f(x) = x³ − 3x 的遞增、遞減區間與極值。',
  params: [
    { key: 'x', label: 'x', min: -2.4, max: 2.4, step: 0.01 },
    { key: 'c', label: 'c（f = x³ − 3cx）', min: -1, max: 2, step: 0.1 },
  ],
  steps: [
    { title: 'f′(x) = 3x² − 3', text: '令 f′ = 0，x = ±1。下圖拋物線在 x = −1、1 碰 x 軸。', values: { x: -2, c: 1 } },
    { title: 'x < −1：f′ > 0，遞增', text: 'f′ 在 x 軸上方，f 往上爬。', values: { x: -1.6, c: 1 } },
    { title: 'x = −1：極大值 2', text: 'f′ 由正變負，f 由升轉降，f(−1) = −1 + 3 = 2 是極大值。', values: { x: -1, c: 1 } },
    { title: '−1 < x < 1：遞減', text: 'f′ < 0，f 往下，到 x = 1 是極小值 f(1) = −2。', values: { x: 1, c: 1 } },
    { title: 'c ≤ 0：沒有極值', text: 'c = 0，f′ = 3x² ≥ 0，只在 x = 0 碰到 0 但沒變號，f 一路遞增。', values: { x: 0, c: 0 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { x, c } = v;
    const f = (t: number) => t * t * t - 3 * c * t;
    const d = (t: number) => 3 * t * t - 3 * c;
    const dx = d(x);
    const col = Math.abs(dx) < 0.05 ? C.green : dx > 0 ? C.blue : C.red;
    const r = c > 0 ? Math.sqrt(c) : null;
    return (
      <g>
        <Clip id="iu-c" F={IU} />
        <Clip id="id-c" F={ID} />
        <Axes F={IU} xs={seq(-2, 2, 1)} ys={[-4, -2, 2, 4]} yName="f" />
        <Axes F={ID} xs={seq(-2, 2, 1)} ys={[-4, 4, 8]} yName="f′" />
        <g clipPath="url(#id-c)">
          <rect x={ID.l} y={ID.t} width={ID.r - ID.l} height={Y(ID, 0) - ID.t} fill={C.blue} opacity={0.06} />
          <rect x={ID.l} y={Y(ID, 0)} width={ID.r - ID.l} height={ID.b - Y(ID, 0)} fill={C.red} opacity={0.06} />
          <polyline points={curve(ID, d)} fill="none" stroke={C.muted} strokeWidth={2.4} />
          <circle cx={X(ID, x)} cy={Y(ID, dx)} r={5} fill={col} />
        </g>
        <g clipPath="url(#iu-c)">
          <polyline points={curve(IU, f)} fill="none" stroke={C.navy} strokeWidth={2.6} />
          <line x1={X(IU, x - 0.5)} y1={Y(IU, f(x) - 0.5 * dx)} x2={X(IU, x + 0.5)} y2={Y(IU, f(x) + 0.5 * dx)} stroke={col} strokeWidth={2.4} />
          {r !== null && [-r, r].map((p) => <circle key={p} cx={X(IU, p)} cy={Y(IU, f(p))} r={4} fill={C.green} />)}
        </g>
        <line x1={X(IU, x)} y1={IU.t} x2={X(ID, x)} y2={ID.b} stroke={C.accent} strokeDasharray="3 3" opacity={0.6} />
        <Handle x={X(IU, x)} y={Y(IU, f(x))} />
        <Label x={IU.r - 4} y={IU.t + 14} color={col} anchor="end">{Math.abs(dx) < 0.05 ? 'f′ = 0' : dx > 0 ? 'f′ > 0：遞增' : 'f′ < 0：遞減'}</Label>
      </g>
    );
  },
  readout: (v) => {
    const { x, c } = v;
    const f = x * x * x - 3 * c * x;
    const dx = 3 * x * x - 3 * c;
    const r = c > 0 ? Math.sqrt(c) : 0;
    return [
      { label: 'f(x)、f′(x)', value: `${fx(f, 3)}、${fx(dx, 3)}`, strong: true },
      { label: '導函數', value: `f′(x) = 3x² − ${fx(3 * c, 1)}` },
      { label: '極值', value: c > 0 ? `極大 f(−${fx(r, 3)}) = ${fx(2 * c * r, 3)}，極小 f(${fx(r, 3)}) = ${fx(-2 * c * r, 3)}` : '沒有極值（f′ ≥ 0）', strong: true },
    ];
  },
  onDrag: (px) => ({ x: clamp(Math.round(invX(IU, px) * 100) / 100, -2.4, 2.4) }),
  dragHint: '左右拖橘色的點，對照下面 f′ 的正負',
  mistakes: [
    '看到 f′(a) = 0 就說是極值。要 f′ 在 a 的左右變號才是；x³ 在 0 的地方 f′ = 0 但不是極值。',
    '把極大值和最大值當成一樣。極大是附近最高，整個區間的最大值要再和端點比。',
  ],
  faq: [
    { q: '二階檢定法是什麼？', a: 'f′(a) = 0 時看 f″(a)：f″(a) < 0 是極大，f″(a) > 0 是極小，f″(a) = 0 時要另外判斷。' },
    { q: '三次函數什麼時候有極值？', a: 'f′ 是二次式，判別式 > 0（有兩個相異實根）時才有一個極大一個極小。' },
  ],
};

/* ═════════ 8. 最佳化：剪角做無蓋盒子 ═════════ */

const BX: Frame = { l: 290, r: 510, t: 30, b: 320, x0: 0, x1: 6, y0: 0, y1: 140 };

const boxVolume: ToolDef = {
  slug: 'optimization-open-box-maximum-volume',
  title: '最佳化：邊長 12 的紙板剪掉四角，盒子最大多少',
  short: '拉剪掉的正方形邊長 x，左邊看紙板與摺好的盒子，右邊看體積 V(x) = x(12 − 2x)² 的圖形，先猜 x 等於多少最大。',
  book: BOOK,
  chapter: '函數性質的判定',
  track: TRACK,
  seoTitle: '最佳化互動圖解｜正方形紙板剪四角做無蓋盒子，V(x) = x(12 − 2x)² 的最大值',
  seoDescription:
    '邊長 12 的正方形紙板四角各剪掉邊長 x 的正方形，摺成無蓋盒子，體積 V(x) = x(12 − 2x)²。拖動 x，同步看紙板、盒子與 V(x) 的圖形，再用 V′(x) = 0 求出 x = 2 時最大體積 128。先猜再揭曉，附常見錯誤，老師可投影或嵌入上課使用。',
  question: '邊長 12 公分的正方形紙板四角剪去邊長 x 的正方形，摺成無蓋盒子，求體積最大時的 x 與最大體積。',
  guess: { prompt: 'x 等於多少時盒子最大？', options: ['1', '2', '3', '4'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'x', label: '剪掉的邊長 x', min: 0.2, max: 5.8, step: 0.1 },
    { key: 'rev', label: '揭曉', min: 0, max: 1, step: 1, kind: 'toggle', hidden: true },
  ],
  steps: [
    { title: '先猜', text: '剪太少，盒子很淺；剪太多，底很小。中間有一個最好的 x。先選答案。', values: { x: 1, rev: 0 } },
    { title: '列式', text: '底是邊長 12 − 2x 的正方形，高 x，V(x) = x(12 − 2x)²，0 < x < 6。', values: { x: 3, rev: 1 } },
    { title: '微分找極值', text: 'V′(x) = (12 − 2x)² − 4x(12 − 2x) = (12 − 2x)(12 − 6x)。令 V′ = 0，x = 2（x = 6 不合）。', values: { x: 2, rev: 1 } },
    { title: '最大體積 128', text: 'V(2) = 2 × 8² = 128 立方公分。x 左邊 V′ > 0、右邊 V′ < 0，確定是最大。', values: { x: 2, rev: 1 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { x, rev } = v;
    const V = (t: number) => t * (12 - 2 * t) * (12 - 2 * t);
    const s = 15; // 紙板每公分幾像素
    const ox = 30;
    const oy = 40;
    const w = 12 - 2 * x;
    return (
      <g>
        <rect x={ox} y={oy} width={12 * s} height={12 * s} fill={C.accentSoft} stroke={C.accent} />
        {[[0, 0], [12 - x, 0], [0, 12 - x], [12 - x, 12 - x]].map(([a, b], i) => (
          <rect key={i} x={ox + a * s} y={oy + b * s} width={x * s} height={x * s} fill="#fff" stroke={C.red} strokeDasharray="3 2" />
        ))}
        <rect x={ox + x * s} y={oy + x * s} width={w * s} height={w * s} fill="none" stroke={C.navy} strokeDasharray="5 3" />
        <text x={ox + 6 * s} y={oy - 8} fontSize={12} fill={C.muted} textAnchor="middle">12</text>
        <Label x={ox + 6 * s} y={oy + 6 * s + 5} anchor="middle" size={12}>底 {fx(w, 1)} × {fx(w, 1)}</Label>
        <Label x={ox + (x * s) / 2} y={oy + x * s + 16} anchor="middle" size={11} color={C.red}>x</Label>
        {/* 盒子側視 */}
        <rect x={ox + 6 * s - (w * s) / 2} y={oy + 12 * s + 50 - x * s} width={w * s} height={x * s} fill={C.blueSoft} stroke={C.blue} />
        <text x={ox + 6 * s} y={oy + 12 * s + 66} fontSize={11} fill={C.blue} textAnchor="middle">摺起來（側面）高 {fx(x, 1)}</text>
        <Axes F={BX} xs={seq(0, 6, 1)} ys={seq(0, 140, 20)} xName="x" yName="V" />
        <polyline points={curve(BX, V, 0, 6)} fill="none" stroke={C.navy} strokeWidth={2.6} />
        {rev === 1 && (
          <g>
            <line x1={X(BX, 2)} y1={Y(BX, 0)} x2={X(BX, 2)} y2={Y(BX, 128)} stroke={C.green} strokeDasharray="4 3" />
            <circle cx={X(BX, 2)} cy={Y(BX, 128)} r={5} fill={C.green} />
            <Label x={X(BX, 2) + 8} y={Y(BX, 128) - 8} color={C.green}>最大 128</Label>
          </g>
        )}
        <Handle x={X(BX, x)} y={Y(BX, V(x))} />
      </g>
    );
  },
  readout: (v) => {
    const { x } = v;
    const V = x * (12 - 2 * x) * (12 - 2 * x);
    const d = (12 - 2 * x) * (12 - 6 * x);
    return [
      { label: '體積', value: `V = ${fx(x, 1)} × ${fx(12 - 2 * x, 1)}² = ${fx(V, 1)}`, strong: true },
      { label: 'V′(x)', value: `(12 − 2x)(12 − 6x) = ${fx(d, 1)}${Math.abs(d) < 0.5 ? '（= 0）' : d > 0 ? '（> 0，還在變大）' : '（< 0，開始變小）'}` },
    ];
  },
  onDrag: (px) => (px < BX.l - 10 ? null : { x: clamp(Math.round(invX(BX, px) * 10) / 10, 0.2, 5.8) }),
  dragHint: '在右邊的圖上左右拖橘色的點',
  mistakes: [
    '忘了定義域 0 < x < 6，把 x = 6 也當答案。x = 6 時底邊是 0，根本沒有盒子。',
    '只解 V′ = 0 沒有檢查是極大還是極小。要看 V′ 左右的正負，或和端點比較。',
  ],
  faq: [
    { q: '最佳化題的步驟？', a: '設變數、列出目標函數、寫定義域、微分令 0、檢查臨界點與端點，最後回答題目問的量。' },
    { q: '不用微分可以嗎？', a: '這題可用算幾不等式：4V = 4x(12 − 2x)(12 − 2x)，三項和 24 固定，三項相等（4x = 12 − 2x，x = 2）時乘積最大。' },
  ],
};

/* ═════════ 9. 黎曼和：上和、下和夾出面積 ═════════ */

const RS: Frame = { l: 50, r: 500, t: 20, b: 335, x0: 0, x1: 2.2, y0: 0, y1: 4.6 };

const riemann: ToolDef = {
  slug: 'riemann-sum-upper-lower-definite-integral',
  title: '定積分：上和與下和夾出 ∫₀² x² dx',
  short: '把 [0, 2] 切成 n 段，長方形取右端點是上和、左端點是下和；按播放加大 n，兩者一起逼近 8 ÷ 3。',
  book: BOOK,
  chapter: '積分',
  track: TRACK,
  seoTitle: '黎曼和互動圖解｜上和、下和逼近定積分 ∫₀² x² dx = 8/3',
  seoDescription:
    '把區間 [0, 2] 分成 n 等分，在 y = x² 底下畫長方形：用右端點高度得到上和、左端點得到下和。按播放讓 n 從 1 增加到 50，上和與下和的差 4·2/n 縮小到 0，夾出曲線下面積 8/3。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '以上和、下和的極限求 ∫₀² x² dx。',
  params: [
    { key: 'n', label: '分成 n 段', min: 1, max: 50, step: 1, play: 8, smooth: false },
    { key: 'up', label: '顯示上和（右端點）', min: 0, max: 1, step: 1, kind: 'toggle' },
  ],
  steps: [
    { title: '切 4 段，下和', text: '每段寬 ⟦1|2⟧，用左端點的高度，長方形都在曲線下面，總面積 1.75，比真正的面積小。', values: { n: 4, up: 0 } },
    { title: '切 4 段，上和', text: '改用右端點，長方形蓋過曲線，總面積 3.75，比真面積大。', values: { n: 4, up: 1 } },
    { title: '切細一點', text: 'n = 20：上和 2.87、下和 2.47，兩個越靠越近。', values: { n: 20, up: 1 } },
    { title: 'n → ∞', text: '上和 − 下和 = ⟦8|n⟧ → 0，兩者夾出同一個數 ⟦8|3⟧ ≈ 2.667。', values: { n: 50, up: 0 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { n, up } = v;
    const w = 2 / n;
    return (
      <g>
        <Axes F={RS} xs={seq(0, 2, 0.5)} ys={seq(0, 4, 1)} />
        {Array.from({ length: n }, (_, i) => {
          const x0 = i * w;
          const h = (up ? x0 + w : x0) ** 2;
          return <rect key={i} x={X(RS, x0)} y={Y(RS, h)} width={X(RS, x0 + w) - X(RS, x0)} height={Y(RS, 0) - Y(RS, h)} fill={up ? C.accentSoft : C.blueSoft} stroke={up ? C.accent : C.blue} strokeWidth={n > 30 ? 0.4 : 1} />;
        })}
        <polyline points={curve(RS, (x) => x * x, 0, 2.1)} fill="none" stroke={C.navy} strokeWidth={2.6} />
        <Label x={RS.l + 10} y={RS.t + 18} color={up ? C.accent : C.blue}>{up ? '上和：用右端點' : '下和：用左端點'}</Label>
      </g>
    );
  },
  readout: (v) => {
    const { n } = v;
    const lo = (8 * (n - 1) * (2 * n - 1)) / (6 * n * n);
    const hi = (8 * (n + 1) * (2 * n + 1)) / (6 * n * n);
    return [
      { label: '下和', value: fx(lo, 4), strong: true },
      { label: '上和', value: fx(hi, 4), strong: true },
      { label: '差', value: `⟦8|${n}⟧ = ${fx(8 / n, 4)}` },
      { label: '真正的面積', value: '⟦8|3⟧ ≈ 2.6667' },
    ];
  },
  mistakes: [
    '忘了乘每段的寬度 ⟦2|n⟧，只把高度加起來。',
    '平方和公式 1² + 2² + ⋯ + n² = ⟦n(n + 1)(2n + 1)|6⟧ 記錯，下和要用到 n − 1 項。',
  ],
  faq: [
    { q: '一定要等分嗎？', a: '定義上不用，只要每段寬度都趨近 0。高中題目都用等分，比較好算。' },
    { q: '和微積分基本定理的關係？', a: '基本定理讓我們不用算極限：∫₀² x² dx = [⟦x³|3⟧]₀² = ⟦8|3⟧，答案和黎曼和的極限一樣。' },
  ],
};

/* ═════════ 10. 旋轉體體積：切片法 ═════════ */

const VR: Frame = { l: 50, r: 500, t: 30, b: 330, x0: -0.3, x1: 4.6, y0: -2.6, y1: 2.6 };

const revolve: ToolDef = {
  slug: 'volume-of-revolution-disk-method',
  title: '旋轉體體積：把 y = √x 繞 x 軸轉一圈',
  short: '區域繞 x 軸轉成碗狀立體，切成 n 片薄圓盤，每片體積 πf(x)²Δx；n 越大加起來越接近 8π。',
  book: BOOK,
  chapter: '積分',
  track: TRACK,
  seoTitle: '旋轉體體積互動圖解｜切片法 y = √x 在 [0, 4] 繞 x 軸，V = π∫ x dx = 8π',
  seoDescription:
    '把 y = √x、x 軸、x = 4 圍成的區域繞 x 軸旋轉。切成 n 片薄圓盤，每片半徑 √x、厚度 Δx，體積 π(√x)²Δx。按播放加大 n，圓盤體積和逼近 π∫₀⁴ x dx = 8π ≈ 25.13。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '求 y = √x、x 軸與 x = 4 圍成的區域繞 x 軸旋轉所得的體積。',
  params: [{ key: 'n', label: '切成 n 片', min: 2, max: 40, step: 1, play: 6, smooth: false }],
  steps: [
    { title: '轉出一個碗', text: '每個 x 的截面是半徑 √x 的圓，面積 π(√x)² = πx。', values: { n: 4 } },
    { title: '切片', text: '切成 n 片，每片近似厚度 Δx 的圓盤，體積 πx × Δx。', values: { n: 8 } },
    { title: '片越薄越準', text: 'n = 40 時圓盤和 ≈ 24.5，已經很接近 8π ≈ 25.13。', values: { n: 40 } },
    { title: '積分', text: 'V = ∫₀⁴ π(√x)² dx = π[⟦x²|2⟧]₀⁴ = 8π。', values: { n: 40 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { n } = v;
    const w = 4 / n;
    const k = 0.28; // 橢圓的扁度
    return (
      <g>
        <Plane F={VR} step={1} label={1} />
        {Array.from({ length: n }, (_, i) => {
          const x = i * w;
          const r = Math.sqrt(x);
          const rx = Math.max(2, (X(VR, r) - X(VR, 0)) * k);
          return (
            <g key={i}>
              <rect x={X(VR, x)} y={Y(VR, r)} width={X(VR, x + w) - X(VR, x)} height={Y(VR, -r) - Y(VR, r)} fill={C.blueSoft} stroke={C.blue} strokeWidth={n > 20 ? 0.4 : 0.9} />
              <ellipse cx={X(VR, x + w)} cy={Y(VR, 0)} rx={rx} ry={Y(VR, -r) - Y(VR, 0)} fill="none" stroke={C.blue} strokeWidth={0.6} opacity={0.6} />
            </g>
          );
        })}
        <polyline points={curve(VR, (x) => Math.sqrt(Math.max(0, x)), 0, 4, 0.01)} fill="none" stroke={C.navy} strokeWidth={2.6} />
        <polyline points={curve(VR, (x) => -Math.sqrt(Math.max(0, x)), 0, 4, 0.01)} fill="none" stroke={C.navy} strokeWidth={1.6} strokeDasharray="5 3" />
        <ellipse cx={X(VR, 4)} cy={Y(VR, 0)} rx={(X(VR, 2) - X(VR, 0)) * k} ry={Y(VR, -2) - Y(VR, 0)} fill={C.accentSoft} stroke={C.accent} strokeWidth={2} />
        <Label x={X(VR, 1.2)} y={Y(VR, Math.sqrt(1.2)) - 10}>y = √x</Label>
        <Label x={X(VR, 4) + 10} y={Y(VR, 2) - 6} color={C.accent}>半徑 2</Label>
      </g>
    );
  },
  readout: (v) => {
    const { n } = v;
    const w = 4 / n;
    let s = 0;
    for (let i = 0; i < n; i++) s += Math.PI * (i * w) * w;
    return [
      { label: '圓盤體積和', value: `${fx(s, 3)}（用左端點）`, strong: true },
      { label: '一片的體積', value: 'π(√x)² × Δx = πx Δx' },
      { label: '真正體積', value: `8π ≈ ${fx(8 * Math.PI, 3)}`, strong: true },
    ];
  },
  mistakes: [
    '把 π f(x)² 寫成 π f(x) 或 2π f(x)。截面是圓，面積是 π × 半徑²。',
    '繞 y 軸的題目還用 dx 積分。繞 y 軸時截面半徑是 x，要把 x 寫成 y 的函數再對 y 積分。',
  ],
  faq: [
    { q: '圓錐體積公式可以這樣推嗎？', a: '可以。y = ⟦r|h⟧x 在 [0, h] 繞 x 軸，V = π∫₀ʰ ⟦r²|h²⟧x² dx = ⟦1|3⟧πr²h。' },
    { q: '中空的旋轉體怎麼算？', a: '外半徑 R(x)、內半徑 r(x)，截面是圓環，面積 π(R² − r²)，再積分。' },
  ],
};

export const MATH_ELECTIVE_A_TOOLS: ToolDef[] = [geoLimit, squeeze, limitHole, continuity, secantTangent, linApprox, incDec, boxVolume, riemann, revolve];
export { curve, Clip, Axes, seq, Label, type P2 };
