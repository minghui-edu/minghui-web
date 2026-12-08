import type { ToolDef } from './types';
import { C } from './types';
import { fx, clamp, X, Y, invX, invY, Plane, Handle, polyline, minus, type Frame } from './defs-math-chapters';
import { HALO } from './defs-math-book4c';
import { BOOK3, type P2 } from './defs-math-book3b';

/* 第三冊補齊（中）：指數與對數函數 6 支 */

const { BOOK, TRACK } = BOOK3;
const CH = '指數與對數函數';

/** 坐標軸：x、y 刻度各自指定 */
function GridAxes({ F, xs, ys, xFmt = (n) => minus(String(n)), yFmt = (n) => minus(String(n)), xName = 'x', yName = 'y', opacity = 1 }: { F: Frame; xs: number[]; ys: number[]; xFmt?: (n: number) => string; yFmt?: (n: number) => string; xName?: string; yName?: string; opacity?: number }) {
  return (
    <g>
      {xs.map((x) => <line key={`gx${x}`} x1={X(F, x)} y1={F.t} x2={X(F, x)} y2={F.b} stroke={C.grid} />)}
      {ys.map((y) => <line key={`gy${y}`} x1={F.l} y1={Y(F, y)} x2={F.r} y2={Y(F, y)} stroke={C.grid} opacity={opacity} />)}
      <line x1={F.l} y1={F.b} x2={F.r} y2={F.b} stroke={C.axis} strokeWidth={1.3} />
      <line x1={F.l} y1={F.t} x2={F.l} y2={F.b} stroke={C.axis} strokeWidth={1.3} />
      <text x={F.r + 4} y={F.b + 4} fontSize={12} fill={C.axis}>{xName}</text>
      <text x={F.l + 4} y={F.t - 6} fontSize={12} fill={C.axis}>{yName}</text>
      {xs.map((x) => <text key={`lx${x}`} x={X(F, x)} y={F.b + 15} fontSize={11} fill={C.muted} textAnchor="middle">{xFmt(x)}</text>)}
      {ys.map((y) => <text key={`ly${y}`} x={F.l - 5} y={Y(F, y) + 4} fontSize={11} fill={C.muted} textAnchor="end" opacity={opacity}>{yFmt(y)}</text>)}
    </g>
  );
}
const range = (a: number, b: number, s: number) => {
  const out: number[] = [];
  for (let x = a; x <= b + 1e-9; x += s) out.push(Number(x.toFixed(6)));
  return out;
};
/** 漂亮的刻度間距 */
function niceStep(max: number, n = 5) {
  const raw = max / n;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
}
const big = (n: number) => (n >= 1e8 ? `${fx(n / 1e8, 2)} 億` : n >= 1e4 ? `${fx(n / 1e4, 2)} 萬` : Math.round(n).toLocaleString('en-US'));
const SUP: Record<string, string> = { '-': '⁻', '.': '·', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const sup = (s: string) => s.split('').map((c) => SUP[c] ?? c).join('');

/* ═════════ 半衰期：碳-14 定年 ═════════ */

const HL_T = 5730;
const HL: Frame = { l: 265, r: 510, t: 30, b: 290, x0: 0, x1: 30000, y0: 0, y1: 100 };
/** 100 顆原子衰變的順序（固定的亂序） */
const HL_ORDER = (() => {
  const a = Array.from({ length: 100 }, (_, i) => i);
  let s = 7;
  for (let i = 99; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
})();

const halfLife: ToolDef = {
  slug: 'half-life-carbon-14-dating',
  title: '半衰期：碳-14 定年',
  short: '按播放看原子每 5730 年少一半，從剩下的比例用對數反推年代。',
  book: BOOK,
  chapter: CH,
  track: TRACK,
  seoTitle: '半衰期互動圖解｜碳-14 剩下 1/8、剩下 30%，化石距今幾年',
  seoDescription:
    '碳-14 的半衰期約 5730 年。按播放看 100 顆原子每過一個半衰期少一半，同時畫出剩餘比例 (1/2)^(t/5730) 的曲線。剩下 1/8 是三個半衰期 17190 年；剩 30% 不是整數個半衰期，要用對數反推。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '碳-14 的半衰期約 5730 年。某化石的碳-14 只剩原來的 ⟦1|8⟧，距今大約幾年？若剩 30% 呢？（log 2 ≈ 0.3010，log 3 ≈ 0.4771）',
  params: [{ key: 't', label: '經過幾年', min: 0, max: 30000, step: 10, play: 12, tickStep: 5730, fmt: (n) => `${Math.round(n).toLocaleString('en-US')} 年` }],
  steps: [
    { title: '一開始 100%', text: '活著的生物體內碳-14 的比例固定，死後不再補充，開始慢慢衰變。', values: { t: 0 } },
    { title: '5730 年：剩一半', text: '每過一個半衰期，剩下的量變成原來的 ⟦1|2⟧。100 顆剩 50 顆。', values: { t: 5730 } },
    { title: '剩八分之一：三個半衰期', text: '⟦1|8⟧ = (⟦1|2⟧)³，所以經過 3 個半衰期，3 × 5730 = 17190 年。', values: { t: 17190 } },
    { title: '剩 30%：用對數', text: '(⟦1|2⟧) 的 ⟦t|5730⟧ 次方 = 0.3，兩邊取 log：⟦t|5730⟧ × log ⟦1|2⟧ = log 0.3，⟦t|5730⟧ = ⟦log 3 − 1|−log 2⟧ = ⟦−0.5229|−0.3010⟧ ≈ 1.737，t ≈ 9954 年。', values: { t: 9950 } },
    { title: '曲線不會碰到 0', text: '每次只少一半，剩下的永遠不會變成 0，曲線越來越貼近 t 軸。按播放從頭看。', values: { t: 28650 } },
  ],
  viewBox: [520, 330],
  render: (v) => {
    const t = v.t;
    const rem = 0.5 ** (t / HL_T);
    const alive = Math.round(100 * rem);
    const dead = new Set(HL_ORDER.slice(0, 100 - alive));
    const pts: P2[] = [];
    for (let s = 0; s <= t + 1e-9; s += 100) pts.push([X(HL, s), Y(HL, 100 * 0.5 ** (s / HL_T))]);
    pts.push([X(HL, t), Y(HL, 100 * rem)]);
    const ghost: P2[] = [];
    for (let s = 0; s <= 30000; s += 200) ghost.push([X(HL, s), Y(HL, 100 * 0.5 ** (s / HL_T))]);
    const marks = [1, 2, 3, 4, 5];
    return (
      <g>
        {Array.from({ length: 100 }, (_, i) => (
          <rect key={i} x={20 + (i % 10) * 21} y={40 + Math.floor(i / 10) * 21} width={17} height={17} rx={4} fill={dead.has(i) ? C.grid : C.accent} />
        ))}
        <text x={20} y={28} fontSize={13} fontWeight={700} fill={C.navy}>碳-14 原子還剩 {alive} 顆</text>
        <GridAxes F={HL} xs={[0, 10000, 20000, 30000]} ys={[0, 25, 50, 75, 100]} xFmt={(n) => (n === 0 ? '0' : `${n / 10000} 萬`)} yFmt={(n) => `${n}%`} xName="年" yName="剩下" />
        {marks.map((k) => (
          <g key={k}>
            <line x1={X(HL, k * HL_T)} y1={Y(HL, 100 / 2 ** k)} x2={X(HL, k * HL_T)} y2={HL.b} stroke={C.blue} strokeDasharray="3 3" />
            <line x1={HL.l} y1={Y(HL, 100 / 2 ** k)} x2={X(HL, k * HL_T)} y2={Y(HL, 100 / 2 ** k)} stroke={C.blue} strokeDasharray="3 3" opacity={0.5} />
          </g>
        ))}
        <polyline points={polyline(ghost)} fill="none" stroke={C.grid} strokeWidth={2} />
        <polyline points={polyline(pts)} fill="none" stroke={C.accent} strokeWidth={2.8} />
        <circle cx={X(HL, t)} cy={Y(HL, 100 * rem)} r={5} fill={C.accent} />
        <text x={X(HL, t) + 7} y={Y(HL, 100 * rem) - 8} fontSize={12} fontWeight={700} fill={C.accent} {...HALO}>{fx(100 * rem, 1)}%</text>
      </g>
    );
  },
  readout: (v) => {
    const t = v.t;
    const rem = 0.5 ** (t / HL_T);
    return [
      { label: '經過幾個半衰期', value: `⟦${Math.round(t)}|5730⟧ ≈ ${fx(t / HL_T, 3)}` },
      { label: '剩下比例', value: `(⟦1|2⟧)${sup(fx(t / HL_T, 2))} ≈ ${fx(100 * rem, 2)}%`, strong: true },
      { label: '反推年代', value: `t = 5730 × ⟦log（剩下比例）|log ⟦1|2⟧⟧`.replace('log ⟦1|2⟧', 'log 0.5') },
    ];
  },
  onDrag: (px) => (px < HL.l - 10 ? null : { t: clamp(Math.round(invX(HL, px) / 10) * 10, 0, 30000) }),
  dragHint: '按播放，或在右邊的圖上左右拖',
  mistakes: [
    '把衰變當成每年減少固定的量。半衰期是每段時間剩下固定的「比例」，是指數函數，不是直線。',
    '剩 30% 時用 30% ÷ 50% 去算半衰期個數。比例要用次方算，⟦t|5730⟧ = log₀.₅0.3，要取對數。',
    '以為兩個半衰期後全部衰變完。第二個半衰期是剩下的一半再減半，剩 25%。',
  ],
  faq: [
    { q: '公式怎麼寫？', a: '剩下的量 N = N₀ × (⟦1|2⟧) 的 ⟦t|T⟧ 次方，T 是半衰期。也常寫成 N = N₀e⁻ᵏᵗ，其中 k = ⟦ln 2|T⟧。' },
    { q: '碳-14 定年能測多久以前？', a: '大約 5 萬年內。再久的話剩下的碳-14 太少，量測誤差太大，要改用半衰期更長的元素，例如鉀-40。' },
  ],
};

/* ═════════ 對數尺度：地震規模與能量 ═════════ */

const EQ = { base: 300, top: 60, x1: 130, x2: 330, w: 110 };
const eqE = (m: number) => 4.8 + 1.5 * m; // log E（焦耳）

const quake: ToolDef = {
  slug: 'earthquake-magnitude-energy-log-scale',
  title: '地震規模差 1，能量差 32 倍',
  short: '調兩個地震的規模，用一般刻度和對數刻度比能量，看規模差 2 為什麼是 1000 倍。',
  book: BOOK,
  chapter: CH,
  track: TRACK,
  seoTitle: '地震規模與能量互動圖解｜規模差 1 能量差幾倍，log E = 4.8 + 1.5M',
  seoDescription:
    '地震釋放的能量 E（焦耳）和規模 M 的關係是 log E = 4.8 + 1.5M。調整兩個地震的規模，能量比是 10^(1.5ΔM)：差 1 約 32 倍、差 2 剛好 1000 倍。切換一般刻度與對數刻度，看小地震的長條在一般刻度下幾乎看不見。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '地震釋放的能量 E 與規模 M 滿足 log E = 4.8 + 1.5M。規模 7 的地震釋放的能量是規模 5 的幾倍？規模差 1 呢？',
  params: [
    { key: 'm1', label: '地震 A 的規模', min: 3, max: 9, step: 0.1 },
    { key: 'm2', label: '地震 B 的規模', min: 3, max: 9, step: 0.1 },
    { key: 'lg', label: '用對數刻度', min: 0, max: 1, step: 1, kind: 'toggle' },
  ],
  steps: [
    { title: '規模差 1', text: 'log E 的差 = 1.5 × 1 = 1.5，能量比 = 10¹·⁵ = 10√⟨10⟩ ≈ 31.6 倍。', values: { m1: 6, m2: 7, lg: 0 } },
    { title: '規模差 2：1000 倍', text: 'log E 差 1.5 × 2 = 3，能量比 10³ = 1000。一般刻度下，規模 5 的長條矮到看不見。', values: { m1: 5, m2: 7, lg: 0 } },
    { title: '換成對數刻度', text: '長條的高度改成 log E，兩條都看得見，差距就是 3 格。規模本身就是一種對數刻度。', values: { m1: 5, m2: 7, lg: 1 } },
    { title: '規模差 0.2：大約 2 倍', text: '1.5 × 0.2 = 0.3，10⁰·³ ≈ 2。規模 6.2 和 6.0 的能量差了一倍。', values: { m1: 6, m2: 6.2, lg: 0 } },
    { title: '規模 9 比規模 5', text: 'log E 差 6，能量差一百萬倍。', values: { m1: 5, m2: 9, lg: 1 } },
  ],
  viewBox: [500, 340],
  render: (v) => {
    const { m1, m2, lg } = v;
    const e1 = eqE(m1);
    const e2 = eqE(m2);
    const H = EQ.base - EQ.top;
    const lo = eqE(3) - 0.5;
    const hi = eqE(9);
    const h = (e: number) => (lg ? (H * (e - lo)) / (hi - lo) : (H * 10 ** (e - Math.max(e1, e2))));
    const bars = [
      { x: EQ.x1, e: e1, m: m1, name: 'A', col: C.blue },
      { x: EQ.x2, e: e2, m: m2, name: 'B', col: C.accent },
    ];
    const ticks = lg ? range(Math.ceil(lo), Math.floor(hi), 1) : [];
    return (
      <g>
        <line x1={60} y1={EQ.base} x2={480} y2={EQ.base} stroke={C.axis} strokeWidth={1.5} />
        {ticks.map((k) => {
          const y = EQ.base - (H * (k - lo)) / (hi - lo);
          return (
            <g key={k}>
              <line x1={60} y1={y} x2={480} y2={y} stroke={C.grid} />
              <text x={55} y={y + 4} fontSize={11} fill={C.muted} textAnchor="end">10{sup(String(k))}</text>
            </g>
          );
        })}
        {bars.map((b) => {
          const hh = Math.max(h(b.e), 0.6);
          return (
            <g key={b.name}>
              <rect x={b.x} y={EQ.base - hh} width={EQ.w} height={hh} fill={b.col} opacity={0.85} />
              <text x={b.x + EQ.w / 2} y={EQ.base + 20} fontSize={14} fontWeight={700} fill={b.col} textAnchor="middle">地震 {b.name}：規模 {fx(b.m, 1)}</text>
              <text x={b.x + EQ.w / 2} y={EQ.base - hh - 8} fontSize={12} fill={C.navy} textAnchor="middle" {...HALO}>E ≈ 10{sup(fx(b.e, 1))} 焦耳</text>
            </g>
          );
        })}
        <text x={60} y={30} fontSize={14} fontWeight={700} fill={C.navy}>{lg ? '對數刻度：每格是 10 倍' : '一般刻度：高度和能量成正比'}</text>
      </g>
    );
  },
  readout: (v) => {
    const { m1, m2 } = v;
    const d = 1.5 * (m2 - m1);
    const r = 10 ** Math.abs(d);
    return [
      { label: 'log E', value: `A：4.8 + 1.5 × ${fx(m1, 1)} = ${fx(eqE(m1), 2)}；B：${fx(eqE(m2), 2)}` },
      { label: 'log E 的差', value: `1.5 × ${fx(Math.abs(m2 - m1), 1)} = ${fx(Math.abs(d), 2)}` },
      { label: '能量比', value: Math.abs(d) < 1e-9 ? '一樣大' : `${d > 0 ? 'B' : 'A'} 是 ${d > 0 ? 'A' : 'B'} 的 10${sup(fx(Math.abs(d), 2))} ≈ ${big(r)} 倍`, strong: true },
    ];
  },
  mistakes: [
    '以為規模 7 是規模 5 的 ⟦7|5⟧ 倍。規模是對數，差 2 代表 log E 差 3，能量差 10³ 倍。',
    '把規模差 1 算成能量差 10 倍。係數是 1.5，差 1 是 10¹·⁵ ≈ 32 倍；10 倍是地震儀量到的振幅。',
    '用 10¹·⁵ = 15 估算。10¹·⁵ = 10 × √⟨10⟩ ≈ 31.6。',
  ],
  faq: [
    { q: '生活中還有哪些對數刻度？', a: '聲音的分貝（每多 10 分貝強度乘 10）、酸鹼值 pH（每差 1 氫離子濃度差 10 倍）、星等（每差 5 等亮度差 100 倍）。' },
    { q: '為什麼要用對數刻度？', a: '能量從 10⁹ 到 10¹⁸ 焦耳，差了十億倍，一般刻度畫不下也比不出來；取對數後變成 9 到 18，一眼就能比較。' },
  ],
};

/* ═════════ 七二法則：幾年翻倍 ═════════ */

const R7: Frame = { l: 50, r: 490, t: 30, b: 300, x0: 0, x1: 20, y0: 0, y1: 40 };
const dblExact = (r: number) => Math.log(2) / Math.log(1 + r / 100);

const rule72: ToolDef = {
  slug: 'rule-of-72-doubling-time',
  title: '七二法則：本金幾年翻倍',
  short: '先猜年利率 6% 幾年翻倍，再拉利率比較精確的對數算法和 72 ÷ r 的速算。',
  book: BOOK,
  chapter: CH,
  track: TRACK,
  seoTitle: '七二法則互動圖解｜年利率 6% 複利幾年翻倍，log 2 ÷ log 1.06',
  seoDescription:
    '先猜年利率 6% 的複利要幾年本金翻倍，再揭曉：精確答案是 log 2 ÷ log 1.06 ≈ 11.9 年，七二法則 72 ÷ 6 = 12 年幾乎一樣。拉動利率，比較兩條曲線，看速算法在哪個利率範圍最準。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '年利率 6%、每年複利一次，本金大約幾年會變成兩倍？（log 2 ≈ 0.3010，log 1.06 ≈ 0.0253）',
  params: [
    { key: 'r', label: '年利率 r（%）', min: 1, max: 20, step: 0.5 },
    { key: 'rev', label: '揭曉', min: 0, max: 1, step: 1, kind: 'toggle', hidden: true },
  ],
  guess: {
    prompt: '年利率 6% 複利，大約幾年本金翻倍？',
    options: ['6 年', '12 年', '17 年', '24 年'],
    answer: 1,
    reveal: 'rev',
  },
  steps: [
    { title: '先猜', text: '每年 6%，有人說 ⟦100|6⟧ ≈ 17 年，因為每年加 6% 加 17 次。可是複利會利滾利，先選你的答案。', values: { r: 6, rev: 0 } },
    { title: '用對數算', text: '1.06ⁿ = 2，n = ⟦log 2|log 1.06⟧ = ⟦0.3010|0.0253⟧ ≈ 11.9 年。', values: { r: 6, rev: 1 } },
    { title: '七二法則', text: '72 ÷ 6 = 12，和 11.9 幾乎一樣。原因是 log 2 ÷ log(1 + r) 在 r 不大時約等於 ⟦0.693|r⟧，再把 69.3 調成好整除的 72。', values: { r: 6, rev: 1 } },
    { title: '利率很低時', text: 'r = 1%：精確 69.7 年，72 ÷ 1 = 72 年，差了一點。這時用 70 ÷ r 更準。', values: { r: 1, rev: 1 } },
    { title: '利率很高時', text: 'r = 20%：精確 3.8 年，72 ÷ 20 = 3.6 年。利率在 6% 到 10% 左右，七二法則最準。', values: { r: 20, rev: 1 } },
  ],
  viewBox: [520, 330],
  render: (v) => {
    const { r } = v;
    const rev = v.rev === 1;
    const ex: P2[] = [];
    const ap: P2[] = [];
    for (let x = 0.5; x <= 20; x += 0.1) {
      ex.push([X(R7, x), Y(R7, Math.min(dblExact(x), 45))]);
      ap.push([X(R7, x), Y(R7, Math.min(72 / x, 45))]);
    }
    return (
      <g>
        <defs>
          <clipPath id="r7-c"><rect x={R7.l} y={R7.t} width={R7.r - R7.l} height={R7.b - R7.t} /></clipPath>
        </defs>
        <GridAxes F={R7} xs={range(0, 20, 2)} ys={range(0, 40, 5)} xFmt={(n) => (n % 4 === 0 ? `${n}%` : '')} xName="利率" yName="年" />
        {rev ? (
          <g clipPath="url(#r7-c)">
            <polyline points={polyline(ex)} fill="none" stroke={C.navy} strokeWidth={2.6} />
            <polyline points={polyline(ap)} fill="none" stroke={C.accent} strokeWidth={2.2} strokeDasharray="6 4" />
            <line x1={X(R7, r)} y1={R7.t} x2={X(R7, r)} y2={R7.b} stroke={C.muted} strokeDasharray="3 3" />
            <circle cx={X(R7, r)} cy={Y(R7, dblExact(r))} r={5} fill={C.navy} />
            <circle cx={X(R7, r)} cy={Y(R7, 72 / r)} r={5} fill={C.accent} />
          </g>
        ) : (
          <text x={(R7.l + R7.r) / 2} y={(R7.t + R7.b) / 2} fontSize={15} fill={C.muted} textAnchor="middle">先在下面選答案，再按揭曉</text>
        )}
        <text x={R7.r - 4} y={R7.t + 18} fontSize={13} fontWeight={700} fill={C.navy} textAnchor="end" {...HALO}>精確：log 2 ÷ log(1 + r)</text>
        <text x={R7.r - 4} y={R7.t + 38} fontSize={13} fontWeight={700} fill={C.accent} textAnchor="end" {...HALO}>速算：72 ÷ r</text>
      </g>
    );
  },
  readout: (v) => {
    const { r } = v;
    if (v.rev !== 1) return [{ label: `年利率 ${fx(r, 1)}%`, value: '先在上面選答案，再按揭曉' }];
    const ex = dblExact(r);
    return [
      { label: '精確', value: `⟦log 2|log ${fx(1 + r / 100, 3)}⟧ ≈ ${fx(ex, 2)} 年`, strong: true },
      { label: '七二法則', value: `72 ÷ ${fx(r, 1)} = ${fx(72 / r, 2)} 年`, strong: true },
      { label: '誤差', value: `${fx(72 / r - ex, 2)} 年` },
    ];
  },
  mistakes: [
    '用單利算：⟦100|6⟧ ≈ 17 年。複利每年的利息也會生利息，翻倍比單利快。',
    '把 log 1.06 算成 0.06。log 是以 10 為底，log 1.06 ≈ 0.0253；自然對數 ln 1.06 才約等於 0.06。',
    '把 r 用 0.06 代進 72 ÷ r。七二法則的 r 是百分比的數字 6，不是 0.06。',
  ],
  faq: [
    { q: '為什麼是 72？', a: 'n = ⟦ln 2|ln(1 + r)⟧，r 小時 ln(1 + r) ≈ r，所以 n ≈ ⟦0.693|r⟧ = ⟦69.3|r(%)⟧。72 比 69.3 稍大，剛好補回利率不太小時的誤差，而且 72 能被 2、3、4、6、8、9、12 整除，心算方便。' },
    { q: '物價上漲也能用嗎？', a: '可以。通膨每年 3%，物價大約 72 ÷ 3 = 24 年翻倍，也就是錢的購買力 24 年剩一半。' },
  ],
};

/* ═════════ 指數成長與冪次成長 ═════════ */

const EP: Frame = { l: 60, r: 495, t: 30, b: 300, x0: 0, x1: 1, y0: 0, y1: 1 };
function crossings(n: number) {
  const g = (x: number) => x * Math.log(2) - n * Math.log(x);
  const out: number[] = [];
  let prev = g(0.3);
  for (let x = 0.31; x <= 40; x += 0.01) {
    const cur = g(x);
    if (prev * cur <= 0) {
      let a = x - 0.01;
      let b = x;
      for (let i = 0; i < 40; i++) {
        const m = (a + b) / 2;
        if (g(a) * g(m) <= 0) b = m;
        else a = m;
      }
      out.push((a + b) / 2);
    }
    prev = cur;
  }
  return out;
}

const expPower: ToolDef = {
  slug: 'exponential-vs-power-growth',
  title: '2ˣ 和 x² 誰長得快',
  short: '按播放把鏡頭一路拉遠，x² 一開始領先，2ˣ 最後一定追過去，換成 x³、x⁴ 也一樣。',
  book: BOOK,
  chapter: CH,
  track: TRACK,
  seoTitle: '指數函數與冪函數比較互動圖解｜2ˣ 和 x²、x³ 誰比較大，交點在哪裡',
  seoDescription:
    '把 y = 2ˣ 和 y = x² 畫在一起，按播放讓畫面範圍從 x = 1 拉到 x = 20：x = 2、4 兩次相交，之後 2ˣ 永遠領先。換成 x³ 交點延後到 x ≈ 9.94，x⁴ 延後到 x = 16，但指數函數最後一定贏。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '比較 2ˣ 與 x² 的大小（x > 0）。2ˣ 與 x³ 呢？',
  params: [
    { key: 'L', label: '畫面拉到 x =', min: 1, max: 20, step: 0.1, play: 10 },
    { key: 'n', label: '冪次 n（xⁿ）', min: 2, max: 4, step: 1, smooth: false },
  ],
  steps: [
    { title: '一開始差不多', text: 'x 在 0 到 3 之間，2ˣ 和 x² 交叉兩次：x = 2 時都是 4，x = 3 時 x² = 9 比 2³ = 8 大。', values: { L: 3, n: 2 } },
    { title: 'x = 4 第二次相交', text: '2⁴ = 4² = 16。過了 4 之後 2ˣ 開始領先。', values: { L: 5, n: 2 } },
    { title: '拉遠看', text: 'x = 10：2¹⁰ = 1024，10² = 100，差了十倍。按播放看鏡頭拉到 20。', values: { L: 10, n: 2 } },
    { title: '換成 x³', text: 'x³ 撐得比較久，要到 x ≈ 9.94 才被 2ˣ 追過。x = 12：2¹² = 4096 > 12³ = 1728。', values: { L: 12, n: 3 } },
    { title: 'x⁴ 撐到 16', text: '2¹⁶ = 16⁴ = 65536，之後 2ˣ 永遠比較大。不管冪次多高，指數函數最後一定追過。', values: { L: 20, n: 4 } },
  ],
  viewBox: [520, 330],
  render: (v) => {
    const L = Math.max(v.L, 1);
    const n = Math.round(v.n);
    let mx = 1;
    for (let x = 0; x <= L + 1e-9; x += L / 200) mx = Math.max(mx, 2 ** x, x ** n);
    const yMax = mx * 1.1;
    const F: Frame = { ...EP, x1: L, y1: yMax };
    const xs = range(0, L, niceStep(L, 6));
    const ys = range(0, yMax, niceStep(yMax, 5));
    const pe: P2[] = [];
    const pp: P2[] = [];
    for (let x = 0; x <= L + 1e-9; x += L / 300) {
      pe.push([X(F, x), Y(F, 2 ** x)]);
      pp.push([X(F, x), Y(F, x ** n)]);
    }
    const cr = crossings(n).filter((c) => c <= L);
    return (
      <g>
        <GridAxes F={F} xs={xs} ys={ys} yFmt={(y) => (y >= 1e4 ? big(y) : fx(y, 2))} />
        <polyline points={polyline(pp)} fill="none" stroke={C.blue} strokeWidth={2.6} />
        <polyline points={polyline(pe)} fill="none" stroke={C.accent} strokeWidth={2.6} />
        {cr.map((c, i) => (
          <g key={i}>
            <circle cx={X(F, c)} cy={Y(F, 2 ** c)} r={5} fill={C.navy} />
            <text x={X(F, c) - 6} y={Y(F, 2 ** c) - 8} fontSize={12} fontWeight={700} fill={C.navy} textAnchor="end" {...HALO}>x ≈ {fx(c, 2)}</text>
          </g>
        ))}
        <text x={EP.l + 10} y={EP.t + 16} fontSize={14} fontWeight={700} fill={C.accent} {...HALO}>y = 2ˣ</text>
        <text x={EP.l + 10} y={EP.t + 36} fontSize={14} fontWeight={700} fill={C.blue} {...HALO}>y = x{n === 2 ? '²' : n === 3 ? '³' : '⁴'}</text>
      </g>
    );
  },
  readout: (v) => {
    const L = Math.max(v.L, 1);
    const n = Math.round(v.n);
    const e = 2 ** L;
    const p = L ** n;
    const sp = n === 2 ? '²' : n === 3 ? '³' : '⁴';
    return [
      { label: `x = ${fx(L, 1)}`, value: `2ˣ ≈ ${big(e)}，x${sp} ≈ ${big(p)}` },
      { label: '比較大的是', value: Math.abs(e - p) / p < 0.005 ? '一樣大' : e > p ? '2ˣ' : `x${sp}`, strong: true },
      { label: '交點', value: crossings(n).map((c) => `x ≈ ${fx(c, 2)}`).join('、'), strong: true },
    ];
  },
  mistakes: [
    '只代 x = 1、2、3 就說 x² 比較大。小範圍看到的領先不代表最後的結果，指數函數後來居上。',
    '以為 2ˣ 和 x² 只有 x = 2、4 兩個交點。x 是負數時還有一個交點 x ≈ −0.77。',
    '以為冪次夠高就能贏。xⁿ 的 n 再大，2ˣ 終究會追過，只是交點往後延。',
  ],
  faq: [
    { q: '為什麼指數一定會贏？', a: '取對數比較：log 2ˣ = x log 2 是一次函數，log xⁿ = n log x 增加得越來越慢。直線最後一定超過對數曲線。' },
    { q: '有比指數長更快的嗎？', a: '有，例如 x!（階乘）和 xˣ，都比任何 aˣ 長得快。' },
  ],
};

/* ═════════ 指數函數：底數決定什麼 ═════════ */

const EB: Frame = { l: 40, r: 480, t: 20, b: 360, x0: -4, x1: 4, y0: -1, y1: 7 };

const expBase: ToolDef = {
  slug: 'exponential-function-base-graph',
  title: '指數函數 y = aˣ：底數決定往上或往下',
  short: '拖曲線上 x = 1 的點改底數 a，a > 1 遞增、0 < a < 1 遞減，打開鏡像看 aˣ 和 (1/a)ˣ 左右對稱。',
  book: BOOK,
  chapter: CH,
  track: TRACK,
  seoTitle: '指數函數圖形互動圖解｜y = 2ˣ 與 y = (1/2)ˣ 對稱於 y 軸，底數大於 1 和小於 1',
  seoDescription:
    '拖動 y = aˣ 在 x = 1 的點，高度就是底數 a。a > 1 時曲線遞增、a 越大越陡；0 < a < 1 時遞減；所有曲線都過 (0, 1)，永遠在 x 軸上方。打開鏡像，看 y = aˣ 和 y = (1/a)ˣ 對稱於 y 軸。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '在同一坐標平面畫出 y = 2ˣ 與 y = (⟦1|2⟧)ˣ，說明它們的共同點與關係。',
  params: [
    { key: 'a', label: '底數 a', min: 0.2, max: 5, step: 0.1 },
    { key: 'mir', label: '同時畫 (1/a)ˣ', min: 0, max: 1, step: 1, kind: 'toggle' },
  ],
  steps: [
    { title: 'y = 2ˣ', text: '過 (0, 1)、(1, 2)、(2, 4)，往右越長越快；往左越來越貼近 x 軸，但不會碰到，x 軸是水平漸近線。', values: { a: 2, mir: 0 } },
    { title: '底數越大越陡', text: 'a = 3：x > 0 時比 2ˣ 高，x < 0 時比 2ˣ 低，兩條在 (0, 1) 交叉。', values: { a: 3, mir: 0 } },
    { title: '0 < a < 1：遞減', text: 'a = ⟦1|2⟧，往右越來越小。底數小於 1 的指數函數是遞減的。', values: { a: 0.5, mir: 0 } },
    { title: '底數互為倒數：左右對稱', text: '(⟦1|2⟧)ˣ = 2⁻ˣ，把 x 換成 −x，圖形對 y 軸翻過去。', values: { a: 2, mir: 1 } },
    { title: 'a = 1 不是指數函數', text: '1ˣ 永遠是 1，是一條水平線，所以規定底數 a > 0 且 a ≠ 1。', values: { a: 1, mir: 0 } },
  ],
  viewBox: [500, 380],
  render: (v) => {
    const { a, mir } = v;
    const pts = (b: number) => {
      const p: P2[] = [];
      for (let x = EB.x0; x <= EB.x1 + 1e-9; x += 0.02) p.push([X(EB, x), Y(EB, Math.min(b ** x, EB.y1 + 3))]);
      return polyline(p);
    };
    return (
      <g>
        <defs>
          <clipPath id="eb-c"><rect x={EB.l} y={EB.t} width={EB.r - EB.l} height={EB.b - EB.t} /></clipPath>
        </defs>
        <Plane F={EB} step={1} label={1} />
        <g clipPath="url(#eb-c)">
          {mir === 1 && Math.abs(a - 1) > 1e-9 && (
            <g>
              <polyline points={pts(1 / a)} fill="none" stroke={C.blue} strokeWidth={2.4} strokeDasharray="7 4" />
              <line x1={X(EB, 1)} y1={Y(EB, a)} x2={X(EB, -1)} y2={Y(EB, a)} stroke={C.muted} strokeDasharray="3 3" />
              <circle cx={X(EB, -1)} cy={Y(EB, a)} r={5} fill={C.blue} />
            </g>
          )}
          <polyline points={pts(a)} fill="none" stroke={C.navy} strokeWidth={2.8} />
        </g>
        <circle cx={X(EB, 0)} cy={Y(EB, 1)} r={5} fill={C.green} />
        <text x={X(EB, 0) + 8} y={Y(EB, 1) + 18} fontSize={13} fontWeight={700} fill={C.green} {...HALO}>(0, 1)</text>
        <line x1={X(EB, 1)} y1={Y(EB, 0)} x2={X(EB, 1)} y2={Y(EB, a)} stroke={C.accent} strokeDasharray="3 3" />
        <Handle x={X(EB, 1)} y={Y(EB, a)} label={`(1, ${fx(a, 1)})`} dx={12} dy={-10} />
        {mir === 1 && <text x={EB.l + 8} y={EB.t + 18} fontSize={13} fontWeight={700} fill={C.blue} {...HALO}>虛線：y = (1/{fx(a, 1)})ˣ</text>}
      </g>
    );
  },
  readout: (v) => {
    const { a } = v;
    if (Math.abs(a - 1) < 1e-9) return [{ label: '函數', value: 'y = 1ˣ = 1，是水平線，不算指數函數' }];
    return [
      { label: '函數', value: `y = ${fx(a, 1)}ˣ`, strong: true },
      { label: '增減', value: a > 1 ? '遞增（a > 1）' : '遞減（0 < a < 1）', strong: true },
      { label: '一定通過', value: '(0, 1)，因為 a⁰ = 1' },
      { label: '值域、漸近線', value: 'y > 0；水平漸近線 y = 0' },
    ];
  },
  onDrag: (_px, py) => ({ a: clamp(Math.round(invY(EB, py) * 10) / 10, 0.2, 5) }),
  dragHint: '上下拖橘色的點，它的高度就是底數 a',
  mistakes: [
    '以為 2⁻ˣ 是負的。2⁻ˣ = (⟦1|2⟧)ˣ，永遠是正數，指數函數的圖形一定在 x 軸上方。',
    '比較 2⁰·³ 和 3⁰·³ 時說底數大就大，比較 2⁻⁰·³ 和 3⁻⁰·³ 也這樣說。x < 0 時底數越大，值反而越小。',
    '以為 y = aˣ 和 y = −aˣ 對稱於 y 軸。y = −aˣ 是對 x 軸翻轉；對 y 軸翻轉的是 a⁻ˣ。',
  ],
  faq: [
    { q: '指數比大小怎麼做？', a: '同底數看指數：a > 1 時指數大的大，0 < a < 1 時指數大的反而小。不同底數就化成同底，或拿 1 這類中間值來比。' },
    { q: '和對數函數的關係？', a: 'y = aˣ 和 y = logₐx 互為反函數，圖形對稱於直線 y = x，指數的「過 (0, 1)」對應到對數的「過 (1, 0)」。' },
  ],
};

/* ═════════ 半對數圖：取對數後變直線 ═════════ */

const SL: Frame = { l: 70, r: 480, t: 30, b: 310, x0: 0, x1: 6, y0: 0, y1: 1 };

const semiLog: ToolDef = {
  slug: 'semi-log-plot-exponential-straight-line',
  title: '半對數圖：指數成長取 log 變直線',
  short: '按播放把縱軸從一般刻度慢慢換成對數刻度，彎曲的指數曲線被拉成一條直線。',
  book: BOOK,
  chapter: CH,
  track: TRACK,
  seoTitle: '半對數圖互動圖解｜y = 3 × 2ˣ 取對數後 log y 和 x 成直線，斜率 log 2',
  seoDescription:
    '細菌數量 y = 3 × 2ˣ 畫在一般刻度上是一條往上彎的曲線。按播放把縱軸慢慢換成對數刻度，曲線被拉成直線：log y = log 3 + x log 2，斜率是 log 2、截距是 log 3。調整成長倍率與初始量，看斜率和截距怎麼變。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '細菌數量 y = 3 × 2ˣ（x 單位：小時）。若以 log y 為縱軸、x 為橫軸作圖，圖形是什麼形狀？斜率與截距各是多少？',
  params: [
    { key: 's', label: '縱軸：一般 → 對數', min: 0, max: 1, step: 0.01, play: 3, fmt: (n) => (n < 0.01 ? '一般刻度' : n > 0.99 ? '對數刻度' : '換刻度中') },
    { key: 'b', label: '每小時變成幾倍', min: 1.5, max: 3, step: 0.5 },
    { key: 'c', label: '一開始的量', min: 1, max: 5, step: 1 },
  ],
  steps: [
    { title: '一般刻度：彎的', text: 'y = 3 × 2ˣ 每小時翻倍，點越來越往上衝，看起來是曲線，很難判斷是不是指數成長。', values: { s: 0, b: 2, c: 3 } },
    { title: '換成對數刻度', text: '按播放，縱軸慢慢換成每格 10 倍的對數刻度，曲線被拉直。', values: { s: 1, b: 2, c: 3 } },
    { title: '斜率與截距', text: 'log y = log 3 + x log 2。log y 對 x 是一次函數，斜率 log 2 ≈ 0.301，截距 log 3 ≈ 0.477。', values: { s: 1, b: 2, c: 3 } },
    { title: '倍率越大越陡', text: '每小時變 3 倍，斜率變成 log 3 ≈ 0.477，直線比較陡。', values: { s: 1, b: 3, c: 3 } },
    { title: '反過來用', text: '實驗數據畫在半對數圖上如果排成直線，就知道它是指數成長，從斜率讀出成長倍率 b = 10 的斜率次方。', values: { s: 1, b: 2, c: 1 } },
  ],
  viewBox: [520, 340],
  render: (v) => {
    const { s, b, c } = v;
    const yMax = c * b ** 6 * 1.08;
    const lo = Math.floor(Math.log10(c));
    const hi = Math.ceil(Math.log10(c * b ** 6));
    const pos = (y: number) => (1 - s) * (y / yMax) + s * ((Math.log10(y) - lo) / (hi - lo));
    const py = (y: number) => SL.b - pos(y) * (SL.b - SL.t);
    const linStep = niceStep(yMax, 5);
    const linTicks = range(linStep, yMax, linStep);
    const logTicks = range(lo, hi, 1);
    const pts: P2[] = [];
    for (let x = 0; x <= 6 + 1e-9; x += 0.05) pts.push([X(SL, x), py(c * b ** x)]);
    return (
      <g>
        <line x1={SL.l} y1={SL.b} x2={SL.r} y2={SL.b} stroke={C.axis} strokeWidth={1.3} />
        <line x1={SL.l} y1={SL.t} x2={SL.l} y2={SL.b} stroke={C.axis} strokeWidth={1.3} />
        {range(0, 6, 1).map((x) => (
          <g key={x}>
            <line x1={X(SL, x)} y1={SL.t} x2={X(SL, x)} y2={SL.b} stroke={C.grid} />
            <text x={X(SL, x)} y={SL.b + 16} fontSize={11} fill={C.muted} textAnchor="middle">{x}</text>
          </g>
        ))}
        <g opacity={Math.max(0, 1 - 2 * s)}>
          {linTicks.map((y) => (
            <g key={`l${y}`}>
              <line x1={SL.l} y1={py(y)} x2={SL.r} y2={py(y)} stroke={C.grid} />
              <text x={SL.l - 5} y={py(y) + 4} fontSize={11} fill={C.muted} textAnchor="end">{fx(y, 1)}</text>
            </g>
          ))}
        </g>
        <g opacity={Math.max(0, 2 * s - 1)}>
          {logTicks.map((k) => (
            <g key={`g${k}`}>
              <line x1={SL.l} y1={py(10 ** k)} x2={SL.r} y2={py(10 ** k)} stroke={C.grid} />
              <text x={SL.l - 5} y={py(10 ** k) + 4} fontSize={11} fill={C.muted} textAnchor="end">{(10 ** k).toLocaleString('en-US')}</text>
            </g>
          ))}
        </g>
        <polyline points={polyline(pts)} fill="none" stroke={C.accent} strokeWidth={2.6} />
        {range(0, 6, 1).map((x) => <circle key={x} cx={X(SL, x)} cy={py(c * b ** x)} r={5} fill={C.navy} stroke="#fff" strokeWidth={1.5} />)}
        <text x={SL.r + 4} y={SL.b + 4} fontSize={12} fill={C.axis}>小時</text>
        <text x={SL.l + 4} y={SL.t - 8} fontSize={12} fill={C.axis}>{s > 0.5 ? 'y（對數刻度）' : 'y'}</text>
        <text x={SL.l + 12} y={SL.t + 18} fontSize={14} fontWeight={700} fill={s > 0.99 ? C.green : C.navy} {...HALO}>
          {s > 0.99 ? '排成一條直線' : s < 0.01 ? '往上彎的曲線' : '刻度轉換中…'}
        </text>
      </g>
    );
  },
  readout: (v) => {
    const { b, c } = v;
    return [
      { label: '函數', value: `y = ${c === 1 ? '' : `${c} × `}${fx(b, 1)}ˣ` },
      { label: '兩邊取 log', value: `log y = ${c === 1 ? '' : `log ${c} + `}x log ${fx(b, 1)}`, strong: true },
      { label: '斜率', value: `log ${fx(b, 1)} ≈ ${fx(Math.log10(b), 3)}`, strong: true },
      { label: '截距', value: `log ${c} ≈ ${fx(Math.log10(c), 3)}` },
    ];
  },
  mistakes: [
    '以為對數刻度上的直線代表一次成長。在半對數圖上是直線，代表 y 是指數成長，每單位時間乘上固定倍數。',
    '從對數刻度讀數值時按等距讀。1 到 10 和 10 到 100 在圖上一樣長，中間的刻度不是平均分配。',
    '把斜率直接當成倍率。斜率是 log b，倍率要算 10 的斜率次方。',
  ],
  faq: [
    { q: '雙對數圖又是什麼？', a: '橫軸、縱軸都取對數。y = k xⁿ 取對數後 log y = log k + n log x，在雙對數圖上是斜率 n 的直線，用來找冪次關係。' },
    { q: '哪裡會用到半對數圖？', a: '疫情確診人數、細菌培養、放射性衰變、人口成長。新聞上的疫情曲線常用對數刻度，直線變平代表成長倍率在下降。' },
  ],
};

export const MATH_BOOK3C_TOOLS: ToolDef[] = [halfLife, quake, rule72, expPower, expBase, semiLog];
