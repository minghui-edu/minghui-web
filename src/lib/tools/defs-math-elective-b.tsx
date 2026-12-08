import type { ToolDef, Values } from './types';
import { C } from './types';
import { fx, clamp, X, Y, invX, invY, Plane, Handle, polyline, type Frame } from './defs-math-chapters';
import { Axes, Clip, seq, Label, type P2 } from './defs-math-elective-a';

/* 選修數甲下：隨機變數、二項分布與幾何分布、複數 10 支 */

const BOOK = '選修數甲下';
const TRACK = '高三下・數甲';

/** 機率分布長條圖；mean 有給就畫支點三角形 */
function Bars({ F, ks, ps, col = C.blue, hi, mean }: { F: Frame; ks: number[]; ps: number[]; col?: string; hi?: (k: number) => boolean; mean?: number }) {
  const w = clamp(((F.r - F.l) / (F.x1 - F.x0)) * 0.7, 14, 40);
  return (
    <g>
      {ks.map((k, i) => (
        <rect key={k} x={r2(X(F, k) - w / 2)} y={r2(Y(F, ps[i]))} width={r2(w)} height={r2(Math.max(0, Y(F, 0) - Y(F, ps[i])))} fill={hi && hi(k) ? C.accent : col} opacity={0.85} />
      ))}
      {mean !== undefined && (
        <g>
          <polygon points={`${X(F, mean)},${Y(F, 0) + 2} ${X(F, mean) - 9},${Y(F, 0) + 16} ${X(F, mean) + 9},${Y(F, 0) + 16}`} fill={C.green} />
          <line x1={X(F, mean)} y1={F.t} x2={X(F, mean)} y2={Y(F, 0)} stroke={C.green} strokeDasharray="5 3" strokeWidth={1.6} />
        </g>
      )}
    </g>
  );
}

/** 整數次方用連乘：伺服器和瀏覽器算出來每一位都一樣 */
const powi = (b: number, n: number) => {
  let r = 1;
  for (let i = 0; i < n; i++) r *= b;
  return r;
};
const r2 = (n: number) => Math.round(n * 100) / 100;
/** 拉桿停在 √2 附近時當成 √2（拉桿只能到小數第二位） */
const snapR = (r: number) => (Math.abs(r - Math.SQRT2) < 0.03 ? Math.SQRT2 : r);
const rText = (r: number) => (Math.abs(r - Math.SQRT2) < 1e-9 ? '√⟨2⟩' : fx(r, 2));

const C2 = (n: number, k: number) => {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return r;
};

/* ═════════ 1. 兩顆骰子點數和的分布 ═════════ */

const DS: Frame = { l: 50, r: 500, t: 30, b: 300, x0: 1, x1: 13, y0: 0, y1: 0.2 };
/** 固定的擲骰結果（線性同餘，畫面每次都一樣） */
const ROLLS = (() => {
  const out: number[] = [];
  let s = 20261209;
  const next = () => {
    s = (s * 16807) % 2147483647;
    return Math.floor((s / 2147483647) * 6);
  };
  for (let i = 0; i < 1000; i++) out.push(next() + next() + 2);
  return out;
})();

const twoDice: ToolDef = {
  slug: 'sum-of-two-dice-probability-distribution',
  title: '兩顆骰子點數和：機率分布與期望值 7',
  short: '按播放擲 1000 次，看實驗次數比例一步步貼近理論的三角形分布，期望值是 7。',
  book: BOOK,
  chapter: '隨機變數',
  track: TRACK,
  seoTitle: '隨機變數互動圖解｜兩顆骰子點數和的機率分布、期望值 E(X) = 7、變異數 35/6',
  seoDescription:
    '擲兩顆骰子，點數和 X 是 2 到 12 的離散型隨機變數，機率是 1/36、2/36⋯6/36⋯1/36 的三角形分布。按播放模擬擲 1000 次，看次數比例貼近理論值；期望值 7 是分布的平衡點，變異數 35/6。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '同時擲兩顆公正骰子，點數和為 X，求 X 的機率分布、期望值與變異數。',
  params: [
    { key: 'k', label: '擲了幾次', min: 0, max: 1000, step: 1, play: 10, smooth: false },
    { key: 'th', label: '顯示理論值', min: 0, max: 1, step: 1, kind: 'toggle' },
  ],
  steps: [
    { title: '擲 30 次', text: '次數太少，長條高低亂跳，看不出規律。', values: { k: 30, th: 0 } },
    { title: '擲 1000 次', text: '比例越來越像一個三角形，中間 7 最多。', values: { k: 1000, th: 0 } },
    { title: '理論值', text: '36 種等可能的組合，和為 7 的有 6 種，P(X = 7) = ⟦6|36⟧；和為 2 只有 (1, 1)，⟦1|36⟧。', values: { k: 1000, th: 1 } },
    { title: '期望值是平衡點', text: 'E(X) = Σ x P(X = x) = 7。圖形左右對稱，平衡點剛好在 7。也可以想成每顆期望 3.5，兩顆 7。', values: { k: 1000, th: 1 } },
  ],
  viewBox: [540, 340],
  render: (v) => {
    const { k, th } = v;
    const ks = seq(2, 12, 1);
    const cnt = ks.map(() => 0);
    for (let i = 0; i < k; i++) cnt[ROLLS[i] - 2]++;
    const emp = cnt.map((c) => (k ? c / k : 0));
    const theo = ks.map((s) => (6 - Math.abs(s - 7)) / 36);
    return (
      <g>
        <Axes F={DS} xs={ks} ys={[0.05, 0.1, 0.15, 0.2]} xName="和" yName="比例" yFmt={(n) => fx(n, 2)} />
        <Bars F={DS} ks={ks} ps={emp} mean={k ? ROLLS.slice(0, k).reduce((a, b) => a + b, 0) / k : undefined} />
        {th === 1 && (
          <g>
            <polyline points={polyline(ks.map((s, i) => [X(DS, s), Y(DS, theo[i])] as P2))} fill="none" stroke={C.accent} strokeWidth={2.4} />
            {ks.map((s, i) => <circle key={s} cx={X(DS, s)} cy={Y(DS, theo[i])} r={4} fill={C.accent} />)}
          </g>
        )}
        <Label x={DS.l + 10} y={DS.t - 8} color={C.blue}>藍：擲 {k} 次的比例</Label>
        {th === 1 && <Label x={DS.r} y={DS.t - 8} color={C.accent} anchor="end">橘：理論機率</Label>}
      </g>
    );
  },
  readout: (v) => {
    const { k } = v;
    const m = k ? ROLLS.slice(0, k).reduce((a, b) => a + b, 0) / k : 0;
    return [
      { label: '實驗平均', value: k ? fx(m, 3) : '—', strong: true },
      { label: '期望值', value: 'E(X) = 2 × ⟦1|36⟧ + 3 × ⟦2|36⟧ + ⋯ + 12 × ⟦1|36⟧ = 7', strong: true },
      { label: '變異數', value: 'Var(X) = ⟦35|6⟧ ≈ 5.83' },
    ];
  },
  mistakes: [
    '把 2 到 12 共 11 種和當成等可能，每個 ⟦1|11⟧。要回到 36 種有序組合去數。',
    '以為擲 1000 次的平均一定剛好是 7。期望值是長期平均的理論值，實驗會在附近小幅波動。',
  ],
  faq: [
    { q: '變異數怎麼算比較快？', a: 'Var(X) = E(X²) − [E(X)]²。兩顆骰子獨立，也可以用每顆的變異數 ⟦35|12⟧ 相加得 ⟦35|6⟧。' },
    { q: '期望值一定是 X 可能出現的值嗎？', a: '不一定。一顆骰子的期望值 3.5 就不是點數。期望值是加權平均。' },
  ],
};

/* ═════════ 2. 期望值與公平價格 ═════════ */

const FG: Frame = { l: 60, r: 500, t: 40, b: 290, x0: -12, x1: 112, y0: 0, y1: 0.75 };

const fairGame: ToolDef = {
  slug: 'expected-value-fair-game-lottery-price',
  title: '期望值：一張摸彩券賣多少才公平',
  short: '箱子裡 10 張彩券，一張 100 元、三張 20 元、六張沒獎。拉售價，看玩家每張平均賺或賠多少，先猜公平價格。',
  book: BOOK,
  chapter: '隨機變數',
  track: TRACK,
  seoTitle: '期望值互動圖解｜摸彩券的公平價格、期望值 E(X) 與淨利的期望值',
  seoDescription:
    '10 張彩券中 1 張 100 元、3 張 20 元、6 張沒獎，獎金 X 的期望值 E(X) = 16 元。拉動售價 c，玩家淨利 X − c 的期望值是 16 − c，c = 16 時公平。長條圖下方的三角形是期望值的平衡點。先猜再揭曉，附常見錯誤，老師可投影或嵌入上課使用。',
  question: '箱中 10 張彩券：1 張獎金 100 元、3 張 20 元、6 張無獎，抽一張。售價多少元時此遊戲公平？',
  guess: { prompt: '一張賣幾元才公平？', options: ['10 元', '16 元', '20 元', '40 元'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'c', label: '售價 c（元）', min: 0, max: 40, step: 1 },
    { key: 'p100', label: '100 元獎幾張', min: 0, max: 4, step: 1, smooth: false },
    { key: 'rev', label: '揭曉', min: 0, max: 1, step: 1, kind: 'toggle', hidden: true },
  ],
  steps: [
    { title: '先猜', text: '有人說 20 元，因為「中獎的大多是 20 元」。先選答案。', values: { c: 20, p100: 1, rev: 0 } },
    { title: '算期望值', text: 'E(X) = 100 × ⟦1|10⟧ + 20 × ⟦3|10⟧ + 0 × ⟦6|10⟧ = 10 + 6 = 16 元。', values: { c: 16, p100: 1, rev: 1 } },
    { title: '賣 20 元', text: '玩家淨利期望值 16 − 20 = −4，平均每張賠 4 元，莊家賺。', values: { c: 20, p100: 1, rev: 1 } },
    { title: '多放一張大獎', text: '兩張 100 元（沒獎變 5 張），E(X) = 26，公平價格跟著變。', values: { c: 26, p100: 2, rev: 1 } },
  ],
  viewBox: [540, 330],
  render: (v) => {
    const { c, p100, rev } = v;
    const n0 = 6 - (p100 - 1);
    const ks = [0, 20, 100];
    const ps = [Math.max(0, n0) / 10, 0.3, p100 / 10];
    const E = 100 * ps[2] + 20 * ps[1];
    return (
      <g>
        <Axes F={FG} xs={[0, 20, 40, 60, 80, 100]} ys={[0.2, 0.4]} xName="獎金" yName="機率" yFmt={(n) => fx(n, 1)} />
        <Bars F={FG} ks={ks} ps={ps} mean={rev ? E : undefined} />
        <line x1={X(FG, c)} y1={FG.t} x2={X(FG, c)} y2={Y(FG, 0)} stroke={C.accent} strokeWidth={2.4} />
        <Label x={X(FG, c) + 6} y={FG.t + 12} color={C.accent}>售價 {c}</Label>
        {rev === 1 && <Label x={X(FG, E) + 6} y={Y(FG, 0) - 40} color={C.green}>E(X) = {fx(E, 1)}</Label>}
        {ks.map((k, i) => <text key={k} x={X(FG, k)} y={Y(FG, ps[i]) - 6} fontSize={12} fill={C.navy} textAnchor="middle">{fx(ps[i], 1)}</text>)}
      </g>
    );
  },
  readout: (v) => {
    const { c, p100, rev } = v;
    const E = 10 * p100 + 6;
    return [
      { label: '獎金期望值', value: rev ? `E(X) = 100 × ⟦${p100}|10⟧ + 20 × ⟦3|10⟧ = ${E}` : '先猜再揭曉', strong: true },
      { label: '玩家淨利期望值', value: rev ? `${E} − ${c} = ${E - c}${E - c === 0 ? '（公平）' : E - c > 0 ? '（玩家有利）' : '（莊家有利）'}` : '—', strong: true },
    ];
  },
  mistakes: [
    '把獎金種類平均 (100 + 20 + 0) ÷ 3 當期望值。要用機率加權，張數多的影響大。',
    '忘了扣掉售價。玩家真正在意的是淨利 X − c，E(X − c) = E(X) − c。',
  ],
  faq: [
    { q: '公平是什麼意思？', a: '玩家淨利的期望值為 0。長期玩下去，玩家和莊家都不賺不賠。' },
    { q: '彩券、保險也是這樣算嗎？', a: '是。保費通常高於理賠的期望值，差額是保險公司的成本與利潤；彩券售價也高於獎金期望值。' },
  ],
};

/* ═════════ 3. 變異數：分散程度 ═════════ */

const VA: Frame = { l: 50, r: 500, t: 40, b: 290, x0: 0, x1: 6, y0: 0, y1: 0.7 };

const variance: ToolDef = {
  slug: 'variance-standard-deviation-spread-distribution',
  title: '變異數：平均一樣，分散程度不一樣',
  short: '兩個平均都是 3 的分布，拉動集中程度，看標準差 σ 的範圍變寬變窄，並用 E(X²) − E(X)² 算變異數。',
  book: BOOK,
  chapter: '隨機變數',
  track: TRACK,
  seoTitle: '變異數互動圖解｜離散型隨機變數 Var(X) = E(X²) − [E(X)]²、標準差的意義',
  seoDescription:
    'X 取 1 到 5，期望值都是 3。拉動參數讓機率集中在 3 或分散到兩端，看變異數與標準差 σ 怎麼變，並用 Var(X) = E(X²) − [E(X)]² 驗算。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '隨機變數 X 的機率分布為 P(X = 1) = P(X = 5) = 0.1、P(X = 2) = P(X = 4) = 0.2、P(X = 3) = 0.4，求變異數與標準差。',
  params: [{ key: 's', label: '分散程度', min: 0, max: 1, step: 0.01, fmt: (n) => (n < 0.15 ? '集中' : n > 0.85 ? '分散' : '中間') }],
  steps: [
    { title: '題目的分布', text: 'E(X) = 3。E(X²) = 1 × 0.1 + 4 × 0.2 + 9 × 0.4 + 16 × 0.2 + 25 × 0.1 = 10.2，Var = 10.2 − 9 = 1.2。', values: { s: 0.4 } },
    { title: '全部集中在 3', text: '只會出現 3，Var = 0。', values: { s: 0 } },
    { title: '全部跑到兩端', text: '只出現 1 和 5 各半，每個都離平均 2，Var = 4，σ = 2。', values: { s: 1 } },
    { title: '標準差的單位', text: 'σ = √⟨Var⟩，單位和 X 一樣。綠色區間是 E(X) ± σ。', values: { s: 0.4 } },
  ],
  viewBox: [540, 330],
  render: (v) => {
    const ps = dist(v.s);
    const { sd } = stats(ps);
    return (
      <g>
        <rect x={X(VA, 3 - sd)} y={VA.t} width={X(VA, 3 + sd) - X(VA, 3 - sd)} height={Y(VA, 0) - VA.t} fill={C.green} opacity={0.1} />
        <Axes F={VA} xs={[1, 2, 3, 4, 5]} ys={[0.2, 0.4, 0.6]} yName="機率" yFmt={(n) => fx(n, 1)} />
        <Bars F={VA} ks={[1, 2, 3, 4, 5]} ps={ps} mean={3} />
        {[1, 2, 3, 4, 5].map((k, i) => <text key={k} x={X(VA, k)} y={Y(VA, ps[i]) - 6} fontSize={12} fill={C.navy} textAnchor="middle">{fx(ps[i], 2)}</text>)}
        <Label x={X(VA, 3 + sd) + 4} y={VA.t + 14} color={C.green}>E ± σ</Label>
      </g>
    );
  },
  readout: (v) => {
    const ps = dist(v.s);
    const { e2, sd } = stats(ps);
    return [
      { label: 'E(X)', value: '3' },
      { label: 'E(X²)', value: fx(e2, 3) },
      { label: '變異數', value: `${fx(e2, 3)} − 3² = ${fx(e2 - 9, 3)}`, strong: true },
      { label: '標準差', value: `σ = ${fx(sd, 3)}`, strong: true },
    ];
  },
  mistakes: [
    '算成 E(X²) − E(X) 或忘記平方。公式是 E(X²) − [E(X)]²。',
    '以為平均一樣，分布就一樣。變異數描述資料離平均多遠，平均相同也可能差很多。',
  ],
  faq: [
    { q: 'Var(aX + b) 怎麼算？', a: 'Var(aX + b) = a²Var(X)，加常數 b 只是整體平移，不改變分散程度。' },
    { q: '和高一的資料標準差一樣嗎？', a: '概念一樣，只是這裡用機率當權重。把資料的相對次數當成機率，算出來就是母體標準差。' },
  ],
};
function dist(s: number) {
  // s = 0：全部在 3；s = 0.4：題目分布；s = 1：只有 1、5
  const t = clamp(s, 0, 1);
  const a = t <= 0.4 ? (t / 0.4) * 0.1 : 0.1 + ((t - 0.4) / 0.6) * 0.4;
  const b = t <= 0.4 ? (t / 0.4) * 0.2 : 0.2 * (1 - (t - 0.4) / 0.6);
  return [a, b, Math.max(0, 1 - 2 * a - 2 * b), b, a];
}
function stats(ps: number[]) {
  const e2 = ps.reduce((acc, p, i) => acc + p * (i + 1) ** 2, 0);
  return { e2, sd: Math.sqrt(Math.max(0, e2 - 9)) };
}

/* ═════════ 4. 二項分布：n、p 改變形狀 ═════════ */

const BN: Frame = { l: 50, r: 500, t: 40, b: 300, x0: -0.7, x1: 30.7, y0: 0, y1: 0.45 };

const binomial: ToolDef = {
  slug: 'binomial-distribution-shape-mean-variance',
  title: '二項分布 B(n, p)：形狀、期望值 np 與變異數 np(1 − p)',
  short: '調整試驗次數 n 與成功機率 p，長條圖的高峰跟著 np 移動；p = 0.5 左右對稱，n 大時越來越像鐘形。',
  book: BOOK,
  chapter: '二項分布與幾何分布',
  track: TRACK,
  seoTitle: '二項分布互動圖解｜B(n, p) 的機率 C(n,k)pᵏ(1 − p)ⁿ⁻ᵏ、期望值 np、變異數 np(1 − p)',
  seoDescription:
    '重複做 n 次獨立的成功或失敗試驗，成功次數 X 服從二項分布。調整 n 與 p，看長條圖的高峰位置與寬度，期望值 np 是平衡點，變異數 np(1 − p) 在 p = 0.5 時最大。可以點選 k 看 P(X = k) 的算式。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '投籃命中率 0.6，投 10 球，命中球數 X。求 P(X = 7)、E(X) 與 Var(X)。',
  params: [
    { key: 'n', label: '試驗次數 n', min: 1, max: 30, step: 1, smooth: false },
    { key: 'p', label: '成功機率 p', min: 0.05, max: 0.95, step: 0.05 },
    { key: 'k', label: '看 P(X = k)', min: 0, max: 30, step: 1, smooth: false, maxFn: (v) => v.n },
  ],
  steps: [
    { title: '投 10 球、命中率 0.6', text: '高峰在 6 附近。E(X) = np = 6。', values: { n: 10, p: 0.6, k: 6 } },
    { title: 'P(X = 7)', text: 'C(10, 7) × 0.6⁷ × 0.4³ = 120 × 0.02799 × 0.064 ≈ 0.215。', values: { n: 10, p: 0.6, k: 7 } },
    { title: 'p = 0.5：左右對稱', text: '成功、失敗機率一樣，分布對稱於 ⟦n|2⟧。', values: { n: 10, p: 0.5, k: 5 } },
    { title: 'p 很小：擠在左邊', text: 'p = 0.1、n = 30，大部分落在 0 到 6。', values: { n: 30, p: 0.1, k: 3 } },
    { title: 'n 變大：像鐘形', text: 'n = 30、p = 0.5，形狀接近常態分布的鐘形。', values: { n: 30, p: 0.5, k: 15 } },
  ],
  viewBox: [540, 340],
  render: (v) => {
    const { n, p, k } = v;
    const ks = seq(0, n, 1);
    const ps = ks.map((j) => C2(n, j) * powi(p, j) * powi(1 - p, n - j));
    const F: Frame = { ...BN, x1: Math.max(10.7, n + 0.7) };
    const step = n > 15 ? 5 : n > 8 ? 2 : 1;
    return (
      <g>
        <Axes F={F} xs={seq(0, Math.max(10, n), step)} ys={[0.1, 0.2, 0.3, 0.4]} xName="k" yName="P" yFmt={(t) => fx(t, 1)} />
        <Bars F={F} ks={ks} ps={ps} hi={(j) => j === k} mean={n * p} />
        <Label x={X(F, n * p) + 6} y={F.t + 12} color={C.green}>np = {fx(n * p, 2)}</Label>
        <Label x={X(F, k)} y={Y(F, ps[Math.min(k, n)] ?? 0) - 8} color={C.accent} anchor="middle">{fx(ps[Math.min(k, n)] ?? 0, 3)}</Label>
      </g>
    );
  },
  readout: (v) => {
    const { n, p } = v;
    const k = Math.min(v.k, n);
    const P = C2(n, k) * powi(p, k) * powi(1 - p, n - k);
    return [
      { label: `P(X = ${k})`, value: `C(${n}, ${k}) × ${fx(p, 2)}^${k} × ${fx(1 - p, 2)}^${n - k} ≈ ${fx(P, 4)}`.replace(/\^(\d+)/g, (_, d: string) => d.split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('')), strong: true },
      { label: '期望值', value: `np = ${fx(n * p, 2)}`, strong: true },
      { label: '變異數、標準差', value: `np(1 − p) = ${fx(n * p * (1 - p), 3)}，σ = ${fx(Math.sqrt(n * p * (1 - p)), 3)}` },
    ];
  },
  mistakes: [
    '忘記乘 C(n, k)。命中 7 球的順序有 C(10, 7) 種，每一種的機率都是 0.6⁷ × 0.4³。',
    '試驗之間不獨立還用二項分布，例如抽球不放回。不放回時每次機率會變，要用超幾何的算法。',
  ],
  faq: [
    { q: '為什麼期望值是 np？', a: 'X 可以拆成 n 次試驗各自的成功次數相加，每次的期望值是 p，加起來 np。' },
    { q: '最可能出現的 k 是多少？', a: '大約在 (n + 1)p 的整數部分附近，也就是高峰；通常就在 np 旁邊。' },
  ],
};

/* ═════════ 5. 幾何分布：等第一次成功 ═════════ */

const GE: Frame = { l: 50, r: 500, t: 40, b: 300, x0: 0.3, x1: 20.7, y0: 0, y1: 0.55 };

const geometric: ToolDef = {
  slug: 'geometric-distribution-waiting-first-success',
  title: '幾何分布：平均要等幾次才第一次成功',
  short: '擲骰子等第一次出現 6，第 k 次才成功的機率是 (1 − p)ᵏ⁻¹p，長條一路遞減；期望值 1 ÷ p。先猜要幾次。',
  book: BOOK,
  chapter: '二項分布與幾何分布',
  track: TRACK,
  seoTitle: '幾何分布互動圖解｜第一次成功的試驗次數、P(X = k) = (1 − p)ᵏ⁻¹p、期望值 1/p',
  seoDescription:
    '重複獨立試驗直到第一次成功，所需次數 X 服從幾何分布，P(X = k) = (1 − p)ᵏ⁻¹p，長條依公比 1 − p 遞減。期望值 E(X) = 1/p：擲骰子等 6 平均要 6 次。調整 p 看分布與期望值的變化，先猜再揭曉，附常見錯誤，老師可投影或嵌入上課使用。',
  question: '擲一顆公正骰子直到出現 6 為止，求所需次數的期望值，以及第 3 次才出現 6 的機率。',
  guess: { prompt: '擲骰子等第一個 6，平均要擲幾次？', options: ['3 次', '6 次', '12 次', '36 次'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'd', label: '成功機率 1 ÷ d，d =', min: 2, max: 12, step: 1, smooth: false },
    { key: 'k', label: '看 P(X = k)', min: 1, max: 20, step: 1, smooth: false },
    { key: 'rev', label: '揭曉', min: 0, max: 1, step: 1, kind: 'toggle', hidden: true },
  ],
  steps: [
    { title: '先猜', text: '每次 ⟦1|6⟧ 的機會出現 6。先選答案。', values: { d: 6, k: 1, rev: 0 } },
    { title: '第 3 次才出現', text: '前兩次都不是 6、第三次是：(⟦5|6⟧)² × ⟦1|6⟧ = ⟦25|216⟧ ≈ 0.116。', values: { d: 6, k: 3, rev: 1 } },
    { title: '期望值 6', text: 'E(X) = ⟦1|p⟧ = 6。長條雖然在 k = 1 最高，但尾巴很長，平均被拉到 6。', values: { d: 6, k: 6, rev: 1 } },
    { title: 'p 大一點', text: 'p = 0.5（丟硬幣等正面），E(X) = 2，分布很快掉下來。', values: { d: 2, k: 2, rev: 1 } },
  ],
  viewBox: [540, 340],
  render: (v) => {
    const { d, k, rev } = v;
    const p = 1 / d;
    const ks = seq(1, 20, 1);
    const ps = ks.map((j) => powi(1 - p, j - 1) * p);
    const F: Frame = { ...GE, y1: Math.max(0.2, Math.ceil((p + 0.05) * 10) / 10) };
    return (
      <g>
        <Axes F={F} xs={seq(1, 20, 1)} ys={seq(0.1, F.y1, 0.1)} xName="k" yName="P" yFmt={(t) => fx(t, 1)} />
        <Bars F={F} ks={ks} ps={ps} hi={(j) => j === k} mean={rev && 1 / p <= 20.5 ? 1 / p : undefined} />
        {rev === 1 && <Label x={X(F, Math.min(1 / p, 19)) + 8} y={F.t + 12} color={C.green}>E(X) = {fx(1 / p, 2)}</Label>}
      </g>
    );
  },
  readout: (v) => {
    const { d, k, rev } = v;
    const p = 1 / d;
    const P = powi(1 - p, k - 1) * p;
    return [
      { label: `P(X = ${k})`, value: `(1 − p)${supN(k - 1)} × p = ${fx(P, 4)}`, strong: true },
      { label: 'P(X > k)', value: `前 ${k} 次都失敗：${fx(powi(1 - p, k), 4)}` },
      { label: '期望值', value: rev ? `⟦1|p⟧ = ${d}` : '先猜再揭曉', strong: true },
      { label: '每次成功機率', value: `p = ⟦1|${d}⟧` },
    ];
  },
  mistakes: [
    '把「第 3 次才成功」算成 C(3, 1)p(1 − p)²。幾何分布規定前面全部失敗，順序是固定的，不用乘組合數。',
    '以為最可能的次數就是平均次數。最可能是 k = 1，平均卻是 ⟦1|p⟧。',
  ],
  faq: [
    { q: '期望值為什麼是 ⟦1|p⟧？', a: 'E(X) = Σ k(1 − p)ᵏ⁻¹p，用錯位相減或無窮級數求和，化簡後得到 ⟦1|p⟧。' },
    { q: '和二項分布差在哪？', a: '二項分布固定次數 n、數成功幾次；幾何分布固定「第一次成功」、數要幾次。' },
  ],
};

/* ═════════ 複數平面共用 ═════════ */

const CP: Frame = { l: 70, r: 470, t: 15, b: 345, x0: -5, x1: 5, y0: -4.125, y1: 4.125 };
const zs = (x: number, y: number) => {
  const a = fx(x, 2);
  if (Math.abs(y) < 1e-9) return a;
  const b = Math.abs(y);
  const bs = Math.abs(b - 1) < 1e-9 ? '' : fx(b, 2);
  if (Math.abs(x) < 1e-9) return `${y < 0 ? '−' : ''}${bs}i`;
  return `${a} ${y < 0 ? '−' : '+'} ${bs}i`;
};
const arg = (x: number, y: number) => {
  let d = (Math.atan2(y, x) * 180) / Math.PI;
  if (d < 0) d += 360;
  return d;
};
const ComplexAxes = ({ F = CP }: { F?: Frame }) => <Plane F={F} step={1} label={1} xName="實軸" yName="虛軸" />;
const Vec = ({ F = CP, x, y, col, w = 2.4, dash, fx0 = 0, fy0 = 0 }: { F?: Frame; x: number; y: number; col: string; w?: number; dash?: string; fx0?: number; fy0?: number }) => {
  const x1 = X(F, fx0);
  const y1 = Y(F, fy0);
  const x2 = X(F, x);
  const y2 = Y(F, y);
  const L = Math.hypot(x2 - x1, y2 - y1);
  if (L < 1) return null;
  const ux = (x2 - x1) / L;
  const uy = (y2 - y1) / L;
  const h = Math.min(11, L * 0.4);
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2 - ux * h * 0.8} y2={y2 - uy * h * 0.8} stroke={col} strokeWidth={w} strokeDasharray={dash} />
      <polygon points={`${x2},${y2} ${x2 - ux * h - uy * h * 0.45},${y2 - uy * h + ux * h * 0.45} ${x2 - ux * h + uy * h * 0.45},${y2 - uy * h - ux * h * 0.45}`} fill={col} />
    </g>
  );
};
const snapC = (px: number, py: number, F: Frame = CP, s = 0.5) => [clamp(Math.round(invX(F, px) / s) * s, F.x0, F.x1), clamp(Math.round(invY(F, py) / s) * s, F.y0, F.y1)] as P2;

/* ═════════ 6. 複數加減：平行四邊形 ═════════ */

const complexAdd: ToolDef = {
  slug: 'complex-number-addition-parallelogram',
  title: '複數加法：在複數平面上就是向量相加',
  short: '拖動 z₁、z₂，z₁ + z₂ 是平行四邊形的對角線；打開減法，z₁ − z₂ 是從 z₂ 指到 z₁ 的向量，長度就是兩點距離。',
  book: BOOK,
  chapter: '複數',
  track: TRACK,
  seoTitle: '複數平面互動圖解｜複數加法的平行四邊形、|z₁ − z₂| 是兩點距離',
  seoDescription:
    '複數 a + bi 對應平面上的點 (a, b)。拖動 z₁ 與 z₂，看 z₁ + z₂ 是兩個向量張成的平行四邊形對角線；切換成減法，z₁ − z₂ 平移到原點，長度 |z₁ − z₂| 就是兩點的距離。附常見錯誤，老師可投影或嵌入上課使用。',
  question: 'z₁ = 3 + i、z₂ = 1 + 2i，在複數平面上畫出 z₁ + z₂ 與 z₁ − z₂，並求 |z₁ − z₂|。',
  params: [
    { key: 'ax', label: 'z₁ 實部', min: -4, max: 4, step: 0.5, hidden: true },
    { key: 'ay', label: 'z₁ 虛部', min: -4, max: 4, step: 0.5, hidden: true },
    { key: 'bx', label: 'z₂ 實部', min: -4, max: 4, step: 0.5, hidden: true },
    { key: 'by', label: 'z₂ 虛部', min: -4, max: 4, step: 0.5, hidden: true },
    { key: 'sub', label: '改看減法 z₁ − z₂', min: 0, max: 1, step: 1, kind: 'toggle' },
  ],
  steps: [
    { title: '複數就是平面上的點', text: 'z₁ = 3 + i 對應 (3, 1)，z₂ = 1 + 2i 對應 (1, 2)。', values: { ax: 3, ay: 1, bx: 1, by: 2, sub: 0 } },
    { title: '加法：實部加實部', text: 'z₁ + z₂ = 4 + 3i，是平行四邊形的對角線。', values: { ax: 3, ay: 1, bx: 1, by: 2, sub: 0 } },
    { title: '減法', text: 'z₁ − z₂ = 2 − i。虛線是從 z₂ 指向 z₁ 的向量，平移到原點就是 z₁ − z₂。', values: { ax: 3, ay: 1, bx: 1, by: 2, sub: 1 } },
    { title: '|z₁ − z₂| 是距離', text: '|2 − i| = √⟨4 + 1⟩ = √⟨5⟩，等於 (3, 1) 到 (1, 2) 的距離。', values: { ax: 3, ay: 1, bx: 1, by: 2, sub: 1 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { ax, ay, bx, by, sub } = v;
    const s: P2 = sub ? [ax - bx, ay - by] : [ax + bx, ay + by];
    return (
      <g>
        <Clip id="ca-c" F={CP} />
        <ComplexAxes />
        <g clipPath="url(#ca-c)">
          {!sub && <polygon points={polyline([[X(CP, 0), Y(CP, 0)], [X(CP, ax), Y(CP, ay)], [X(CP, s[0]), Y(CP, s[1])], [X(CP, bx), Y(CP, by)]])} fill={C.accentSoft} stroke={C.accent} strokeDasharray="4 3" />}
          {sub === 1 && <Vec fx0={bx} fy0={by} x={ax} y={ay} col={C.green} dash="5 3" w={2} />}
          <Vec x={ax} y={ay} col={C.blue} />
          <Vec x={bx} y={by} col={C.red} />
          <Vec x={s[0]} y={s[1]} col={sub ? C.green : C.navy} w={3} />
        </g>
        <Handle x={X(CP, ax)} y={Y(CP, ay)} label="z₁" />
        <Handle x={X(CP, bx)} y={Y(CP, by)} label="z₂" />
        <Label x={X(CP, s[0]) + 8} y={Y(CP, s[1]) + 16} color={sub ? C.green : C.navy}>{sub ? 'z₁ − z₂' : 'z₁ + z₂'}</Label>
      </g>
    );
  },
  readout: (v) => {
    const { ax, ay, bx, by, sub } = v;
    const s: P2 = sub ? [ax - bx, ay - by] : [ax + bx, ay + by];
    return [
      { label: 'z₁、z₂', value: `${zs(ax, ay)}、${zs(bx, by)}` },
      { label: sub ? 'z₁ − z₂' : 'z₁ + z₂', value: zs(s[0], s[1]), strong: true },
      { label: sub ? '|z₁ − z₂|（兩點距離）' : '|z₁ + z₂|', value: fx(Math.hypot(s[0], s[1]), 3), strong: true },
    ];
  },
  onDrag: (px, py, v, start): Values | null => {
    if (start) {
      const d1 = Math.hypot(px - X(CP, v.ax), py - Y(CP, v.ay));
      const d2 = Math.hypot(px - X(CP, v.bx), py - Y(CP, v.by));
      return { _g: d1 <= d2 ? 1 : 2 };
    }
    const [x, y] = snapC(px, py);
    return v._g === 2 ? { bx: x, by: y } : { ax: x, ay: y };
  },
  dragHint: '拖 z₁、z₂ 兩個點',
  mistakes: [
    '把 |z₁ − z₂| 算成 |z₁| − |z₂|。前者是兩點距離，後者只是長度相減。',
    '以為複數可以比大小，例如說 3 + i > 1 + 2i。虛部不為 0 的複數沒有大小順序，只能比絕對值。',
  ],
  faq: [
    { q: '|z − z₀| = r 是什麼圖形？', a: '到 z₀ 的距離固定為 r 的點，是以 z₀ 為圓心、半徑 r 的圓。' },
    { q: '三角不等式？', a: '|z₁ + z₂| ≤ |z₁| + |z₂|，平行四邊形的對角線不會比兩邊加起來長，z₁、z₂ 同方向時等號成立。' },
  ],
};

/* ═════════ 7. 複數乘法：長度相乘、角度相加 ═════════ */

const complexMul: ToolDef = {
  slug: 'complex-multiplication-rotation-scaling',
  title: '複數乘法：長度相乘、角度相加',
  short: '拖動 z，再調 w 的長度與角度，z × w 就是把 z 轉 θ 度再放大 r 倍。乘 i 剛好轉 90°。',
  book: BOOK,
  chapter: '複數',
  track: TRACK,
  seoTitle: '複數乘法互動圖解｜極式相乘 |zw| = |z||w|、arg(zw) = arg z + arg w，乘 i 旋轉 90°',
  seoDescription:
    '把 w 寫成極式 r(cos θ + i sin θ)，z 乘上 w 等於把 z 繞原點旋轉 θ、長度放大 r 倍。拖動 z、調整 w，看乘積的長度與幅角怎麼變；乘 i 就是轉 90°。附常見錯誤，老師可投影或嵌入上課使用。',
  question: 'z = 2 + i，求 z × i 與 z × (1 + i)，並說明它們在複數平面上的幾何意義。',
  params: [
    { key: 'x', label: 'z 實部', min: -4, max: 4, step: 0.5, hidden: true },
    { key: 'y', label: 'z 虛部', min: -4, max: 4, step: 0.5, hidden: true },
    { key: 'r', label: 'w 的長度 r', min: 0.5, max: 2, step: 0.05 },
    { key: 'th', label: 'w 的角度 θ（度）', min: 0, max: 360, step: 5, tickStep: 45 },
  ],
  steps: [
    { title: '乘 i：轉 90°', text: 'i = cos 90° + i sin 90°，長度 1。(2 + i) × i = −1 + 2i，z 被逆時針轉了 90°。', values: { x: 2, y: 1, r: 1, th: 90 } },
    { title: '乘 1 + i', text: '1 + i = √⟨2⟩(cos 45° + i sin 45°)。乘積 (2 + i)(1 + i) = 1 + 3i，轉 45°、長度乘 √⟨2⟩。', values: { x: 2, y: 1, r: Math.SQRT2, th: 45 } },
    { title: '乘 −1：轉 180°', text: '−1 的角度是 180°，乘 −1 就是對原點對稱。', values: { x: 2, y: 1, r: 1, th: 180 } },
    { title: '縮小再轉', text: 'r < 1 時乘積變短，角度一樣是相加。', values: { x: 2, y: 1, r: 0.5, th: 120 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { x, y, th } = v;
    const r = snapR(v.r);
    const t = (th * Math.PI) / 180;
    const wx = r * Math.cos(t);
    const wy = r * Math.sin(t);
    const px = x * wx - y * wy;
    const py = x * wy + y * wx;
    const a0 = Math.atan2(y, x);
    const rr = 0.8;
    const arcEnd: P2 = [rr * Math.cos(a0 + t), rr * Math.sin(a0 + t)];
    return (
      <g>
        <Clip id="cm-c" F={CP} />
        <ComplexAxes />
        <g clipPath="url(#cm-c)">
          <circle cx={X(CP, 0)} cy={Y(CP, 0)} r={X(CP, 1) - X(CP, 0)} fill="none" stroke={C.muted} strokeDasharray="3 3" />
          <path d={`M ${X(CP, rr * Math.cos(a0))} ${Y(CP, rr * Math.sin(a0))} A ${X(CP, rr) - X(CP, 0)} ${X(CP, rr) - X(CP, 0)} 0 ${th > 180 ? 1 : 0} 0 ${X(CP, arcEnd[0])} ${Y(CP, arcEnd[1])}`} fill="none" stroke={C.green} strokeWidth={2} />
          <Vec x={wx} y={wy} col={C.red} w={2} />
          <Vec x={x} y={y} col={C.blue} />
          <Vec x={px} y={py} col={C.navy} w={3} />
        </g>
        <Handle x={X(CP, x)} y={Y(CP, y)} label="z" />
        <Label x={X(CP, wx) + 6} y={Y(CP, wy) - 6} color={C.red}>w</Label>
        <Label x={X(CP, px) + 8} y={Y(CP, py) - 8}>z × w</Label>
        <Label x={CP.l + 6} y={CP.t + 16} color={C.green}>綠弧：轉了 {th}°</Label>
      </g>
    );
  },
  readout: (v) => {
    const { x, y, th } = v;
    const r = snapR(v.r);
    const t = (th * Math.PI) / 180;
    const wx = r * Math.cos(t);
    const wy = r * Math.sin(t);
    const px = x * wx - y * wy;
    const py = x * wy + y * wx;
    const m = Math.hypot(x, y);
    return [
      { label: 'z', value: `${zs(x, y)}，長度 ${fx(m, 3)}、角度 ${fx(arg(x, y), 1)}°` },
      { label: 'w', value: `${zs(Number(wx.toFixed(4)), Number(wy.toFixed(4)))}，長度 ${rText(r)}、角度 ${th}°` },
      { label: 'z × w', value: zs(Number(px.toFixed(4)), Number(py.toFixed(4))), strong: true },
      { label: '長度、角度', value: `${fx(m, 3)} × ${rText(r)} = ${fx(m * r, 3)}；${fx(arg(x, y), 1)}° + ${th}° → ${fx(arg(px, py), 1)}°`, strong: true },
    ];
  },
  onDrag: (px, py) => {
    const [x, y] = snapC(px, py);
    return { x, y };
  },
  dragHint: '拖藍色的 z，拉桿調 w',
  mistakes: [
    '把幅角相乘或長度相加。極式相乘是長度相乘、幅角相加。',
    '幅角算出超過 360° 忘了減 360°，或負角忘了換成 0° 到 360° 之間（主幅角）。',
  ],
  faq: [
    { q: '除法呢？', a: '長度相除、幅角相減。z ÷ w 是把 z 轉 −θ、長度除以 r。' },
    { q: '為什麼乘 i 會轉 90°？', a: '(a + bi) × i = −b + ai，點 (a, b) 變成 (−b, a)，正好是逆時針轉 90°。' },
  ],
};

/* ═════════ 8. 棣美弗定理：zⁿ 的螺旋 ═════════ */

const supN = (k: number) => String(k).split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');
const DM: Frame = { l: 70, r: 470, t: 15, b: 345, x0: -5, x1: 5, y0: -4.125, y1: 4.125 };

const deMoivre: ToolDef = {
  slug: 'de-moivre-theorem-powers-spiral',
  title: '棣美弗定理：zⁿ 每次轉同樣的角度',
  short: '設 z = r(cos θ + i sin θ)，按播放算 z、z²、z³⋯，每次多轉 θ、長度再乘 r，r > 1 往外繞、r < 1 往內繞、r = 1 在單位圓上。',
  book: BOOK,
  chapter: '複數',
  track: TRACK,
  seoTitle: '棣美弗定理互動圖解｜[r(cos θ + i sin θ)]ⁿ = rⁿ(cos nθ + i sin nθ)，(1 + i)⁸ = 16',
  seoDescription:
    '把 z = r(cos θ + i sin θ) 的次方 z、z²、z³⋯一個個畫在複數平面上：每多乘一次 z，角度多 θ、長度乘 r，連成螺旋線。用棣美弗定理算 (1 + i)⁸ = 16、(cos 30° + i sin 30°)¹² = 1。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '求 (1 + i)⁸ 與 (⟦√⟨3⟩|2⟧ + ⟦1|2⟧i)¹²。',
  params: [
    { key: 'r', label: '長度 r', min: 0.7, max: 1.5, step: 0.01 },
    { key: 'th', label: '角度 θ（度）', min: 5, max: 180, step: 5, tickStep: 30 },
    { key: 'n', label: '次方 n', min: 1, max: 12, step: 1, play: 6, smooth: false },
  ],
  steps: [
    { title: '1 + i 的極式', text: '|1 + i| = √⟨2⟩，角度 45°，1 + i = √⟨2⟩(cos 45° + i sin 45°)。', values: { r: Math.SQRT2, th: 45, n: 1 } },
    { title: '(1 + i)⁸', text: '長度 (√⟨2⟩)⁸ = 16，角度 8 × 45° = 360°，所以 (1 + i)⁸ = 16。圖上長度按比例縮小，角度轉一圈剛好回到正實軸。', values: { r: Math.SQRT2, th: 45, n: 8 } },
    { title: 'r = 1：在單位圓上轉', text: '⟦√⟨3⟩|2⟧ + ⟦1|2⟧i = cos 30° + i sin 30°，12 次方轉 360°，回到 1。', values: { r: 1, th: 30, n: 12 } },
    { title: 'r < 1：往內縮', text: '每乘一次就變短，螺旋往原點繞進去。', values: { r: 0.85, th: 40, n: 12 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { th, n } = v;
    const r = snapR(v.r);
    const t = (th * Math.PI) / 180;
    let big = 1;
    for (let k = 0; k <= n; k++) big = Math.max(big, r ** k);
    const S = 3.6 / big; // 最長的那個畫成 3.6，其他按比例
    const pts: P2[] = [];
    for (let k = 0; k <= n; k++) pts.push([S * r ** k * Math.cos(k * t), S * r ** k * Math.sin(k * t)]);
    const dense: P2[] = [];
    for (let s = 0; s <= n; s += 0.05) dense.push([X(DM, S * r ** s * Math.cos(s * t)), Y(DM, S * r ** s * Math.sin(s * t))]);
    return (
      <g>
        <Clip id="dm-c" F={DM} />
        <ComplexAxes F={DM} />
        <g clipPath="url(#dm-c)">
          <circle cx={X(DM, 0)} cy={Y(DM, 0)} r={X(DM, S) - X(DM, 0)} fill="none" stroke={C.muted} strokeDasharray="3 3" />
          <polyline points={polyline(dense)} fill="none" stroke={C.accent} strokeWidth={1.4} opacity={0.7} />
          {pts.map(([a, b], k) => (
            <g key={k}>
              <line x1={X(DM, 0)} y1={Y(DM, 0)} x2={X(DM, a)} y2={Y(DM, b)} stroke={k === n ? C.navy : C.blue} strokeWidth={k === n ? 2.6 : 0.8} opacity={k === n ? 1 : 0.5} />
              <circle cx={X(DM, a)} cy={Y(DM, b)} r={k === n ? 6 : 3.5} fill={k === n ? C.accent : C.blue} />
              {k > 0 && <text x={X(DM, a * 1.12)} y={Y(DM, b * 1.12) + 4} fontSize={11} fill={C.navy} textAnchor="middle">{k === 1 ? 'z' : `z${supN(k)}`}</text>}
            </g>
          ))}
        </g>
        <Label x={DM.l + 6} y={DM.t + 16} color={C.muted} size={12}>長度按比例縮放，虛線圓是 z⁰ = 1</Label>
      </g>
    );
  },
  readout: (v) => {
    const { th, n } = v;
    const r = snapR(v.r);
    const ang = n * th;
    return [
      { label: 'z', value: `${rText(r)}(cos ${th}° + i sin ${th}°)` },
      { label: `z 的 ${n} 次方`, value: `(${rText(r)})${supN(n)}(cos ${ang}° + i sin ${ang}°)`, strong: true },
      { label: '長度、角度', value: `${fx(Number((r ** n).toFixed(6)), 4)}；${ang}°${ang >= 360 ? `（= ${ang % 360}° + ${Math.floor(ang / 360)} 圈）` : ''}`, strong: true },
    ];
  },
  mistakes: [
    '把 (1 + i)⁸ 的長度算成 8√⟨2⟩。長度是 (√⟨2⟩)⁸ = 16，要次方不是相乘。',
    '沒有先把 z 化成極式就套公式。棣美弗定理只對 r(cos θ + i sin θ) 的形式成立，sin 和 cos 的位置也不能放反。',
  ],
  faq: [
    { q: '負次方也可以嗎？', a: '可以。z⁻ⁿ = r⁻ⁿ(cos nθ − i sin nθ)，等於角度往反方向轉。' },
    { q: '這和三角函數公式有什麼關係？', a: '把 (cos θ + i sin θ)² 展開，比較實部虛部就得到 cos 2θ = cos²θ − sin²θ、sin 2θ = 2 sin θ cos θ。' },
  ],
};

/* ═════════ 9. n 次方根：正多邊形 ═════════ */

const RT: Frame = { l: 70, r: 470, t: 15, b: 345, x0: -2.5, x1: 2.5, y0: -2.0625, y1: 2.0625 };

const nthRoots: ToolDef = {
  slug: 'nth-roots-complex-number-regular-polygon',
  title: 'zⁿ = w 的 n 個根：排成正 n 邊形',
  short: '拖動 w，調整 n，n 個根平均分布在半徑 |w| 的 n 次方根的圓上，彼此差 360° ÷ n；w = 1 時就是 1 的 n 次方根。',
  book: BOOK,
  chapter: '複數',
  track: TRACK,
  seoTitle: '複數 n 次方根互動圖解｜zⁿ = w 的根在圓上排成正 n 邊形，x³ = 1 的三個根、ω',
  seoDescription:
    '解 zⁿ = w：所有根的長度都是 |w| 的 n 次方根，角度從 arg(w)/n 開始，每隔 360°/n 一個，連起來是正 n 邊形。拖動 w、調整 n 看根怎麼轉動；w = 1 時得到 1 的 n 次方根與 ω。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '解 z³ = 8i，並說明三個根在複數平面上的位置。',
  params: [
    { key: 'n', label: '次方 n', min: 2, max: 8, step: 1, smooth: false },
    { key: 'wx', label: 'w 實部', min: -2, max: 2, step: 0.1, hidden: true },
    { key: 'wy', label: 'w 虛部', min: -2, max: 2, step: 0.1, hidden: true },
    { key: 'poly', label: '連成多邊形', min: 0, max: 1, step: 1, kind: 'toggle' },
  ],
  steps: [
    { title: 'z³ = 1', text: '三個根 1、ω、ω²，角度 0°、120°、240°，在單位圓上排成正三角形。', values: { n: 3, wx: 1, wy: 0, poly: 1 } },
    { title: 'z³ = 8i', text: '|8i| = 8、角度 90°。根的長度 ∛8 = 2，角度 30°、150°、270°，也就是 √⟨3⟩ + i、−√⟨3⟩ + i、−2i。圖上把 w 縮成長度 1 來畫。', values: { n: 3, wx: 0, wy: 1, poly: 1 } },
    { title: 'n = 6', text: '6 個根，相鄰差 60°，正六邊形。', values: { n: 6, wx: 1, wy: 0, poly: 1 } },
    { title: '根的和是 0', text: '正多邊形的頂點對稱分布在原點周圍，n 個根加起來是 0（n ≥ 2）。', values: { n: 5, wx: 1, wy: 0, poly: 1 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { n, wx, wy, poly } = v;
    const m = Math.max(1e-6, Math.hypot(wx, wy));
    const a = Math.atan2(wy, wx);
    const rr = m ** (1 / n);
    const roots: P2[] = Array.from({ length: n }, (_, k) => [rr * Math.cos((a + 2 * Math.PI * k) / n), rr * Math.sin((a + 2 * Math.PI * k) / n)]);
    return (
      <g>
        <ComplexAxes F={RT} />
        <circle cx={X(RT, 0)} cy={Y(RT, 0)} r={X(RT, rr) - X(RT, 0)} fill="none" stroke={C.muted} strokeDasharray="4 3" />
        {poly === 1 && <polygon points={polyline(roots.map(([x, y]) => [X(RT, x), Y(RT, y)]))} fill={C.blueSoft} stroke={C.blue} strokeWidth={1.6} />}
        {roots.map(([x, y], k) => (
          <g key={k}>
            <line x1={X(RT, 0)} y1={Y(RT, 0)} x2={X(RT, x)} y2={Y(RT, y)} stroke={C.navy} strokeWidth={1} opacity={0.5} />
            <circle cx={X(RT, x)} cy={Y(RT, y)} r={6} fill={k === 0 ? C.green : C.navy} />
            <text x={X(RT, x * 1.18)} y={Y(RT, y * 1.18) + 4} fontSize={12} fontWeight={700} fill={C.navy} textAnchor="middle">{`z${'₀₁₂₃₄₅₆₇'[k]}`}</text>
          </g>
        ))}
        <Handle x={X(RT, wx)} y={Y(RT, wy)} label="w" />
      </g>
    );
  },
  readout: (v) => {
    const { n, wx, wy } = v;
    const m = Math.hypot(wx, wy);
    const a = arg(wx, wy);
    return [
      { label: 'w', value: `${zs(wx, wy)}，長度 ${fx(m, 3)}、角度 ${fx(a, 1)}°` },
      { label: '根的長度', value: `|w| 的 ${n} 次方根 = ${fx(m ** (1 / n), 4)}`, strong: true },
      { label: '根的角度', value: `${fx(a / n, 1)}° 起，每次加 ⟦360°|${n}⟧ = ${fx(360 / n, 1)}°`, strong: true },
    ];
  },
  onDrag: (px, py) => ({ wx: clamp(Math.round(invX(RT, px) * 10) / 10, -2, 2), wy: clamp(Math.round(invY(RT, py) * 10) / 10, -2, 2) }),
  dragHint: '拖橘色的 w',
  mistakes: [
    '只寫出一個根。zⁿ = w 在複數裡一定有 n 個根，要把角度加 360° 的倍數再除以 n。',
    '把角度除以 n 之後又把長度除以 n。長度要開 n 次方根，不是除以 n。',
  ],
  faq: [
    { q: 'ω 有什麼性質？', a: 'ω³ = 1、1 + ω + ω² = 0、ω̄ = ω²。常用來化簡含 ω 的式子。' },
    { q: '為什麼是正多邊形？', a: '每個根的長度一樣（都在同一個圓上），相鄰角度又都差 ⟦360°|n⟧，所以等距排列。' },
  ],
};

/* ═════════ 10. 實係數方程式：虛根成對 ═════════ */

const QR: Frame = { l: 40, r: 260, t: 30, b: 330, x0: -3, x1: 3, y0: -3, y1: 5 };
const QC: Frame = { l: 300, r: 520, t: 70, b: 290, x0: -3, x1: 3, y0: -3, y1: 3 };

const conjRoots: ToolDef = {
  slug: 'quadratic-complex-roots-conjugate-pair',
  title: '實係數方程式：判別式變負，實根變成共軛虛根',
  short: '左邊 y = x² − 2x + c，右邊兩根畫在複數平面。拉 c 讓拋物線離開 x 軸，兩個實根撞在一起後往上下分開，變成 a ± bi。',
  book: BOOK,
  chapter: '多項式方程式',
  track: TRACK,
  seoTitle: '共軛虛根互動圖解｜x² − 2x + c = 0 的判別式、實係數方程式虛根成對 1 ± bi',
  seoDescription:
    '把 y = x² − 2x + c 和它的兩個根並排：c 小於 1 時拋物線與 x 軸交於兩點，兩根在實軸上；c = 1 重根；c 大於 1 時拋物線離開 x 軸，兩根變成 1 ± √(c − 1) i，在複數平面上下對稱。實係數方程式的虛根一定共軛成對。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '解 x² − 2x + 5 = 0，並說明實係數二次方程式的虛根為什麼一定成對出現。',
  params: [{ key: 'c', label: '常數項 c', min: -4, max: 6, step: 0.1 }],
  steps: [
    { title: 'c = −3：兩個實根', text: 'x² − 2x − 3 = (x − 3)(x + 1)，根 3 和 −1，在實軸上。', values: { c: -3 } },
    { title: 'c = 1：重根', text: '判別式 4 − 4c = 0，拋物線剛好碰到 x 軸，兩根合成 x = 1。', values: { c: 1 } },
    { title: 'c = 5：共軛虛根', text: '判別式 4 − 20 = −16 < 0，x = ⟦2 ± √⟨−16⟩|2⟧ = 1 ± 2i。兩根在實部 1 的直線上，上下對稱。', values: { c: 5 } },
    { title: '為什麼成對', text: '係數都是實數時，把方程式兩邊取共軛，根 z 換成 z̄ 一樣滿足方程式，所以虛根一定成對出現。', values: { c: 3 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { c } = v;
    const D = 4 - 4 * c;
    const roots: P2[] = D >= 0 ? [[1 - Math.sqrt(D) / 2, 0], [1 + Math.sqrt(D) / 2, 0]] : [[1, Math.sqrt(-D) / 2], [1, -Math.sqrt(-D) / 2]];
    return (
      <g>
        <Clip id="qr-c" F={QR} />
        <Plane F={QR} step={1} label={1} />
        <g clipPath="url(#qr-c)">
          <polyline points={polyline(seq(-3, 3, 0.05).map((x) => [X(QR, x), Y(QR, x * x - 2 * x + c)] as P2))} fill="none" stroke={C.navy} strokeWidth={2.6} />
          {D >= 0 && roots.map(([x], i) => <circle key={i} cx={X(QR, x)} cy={Y(QR, 0)} r={5.5} fill={C.accent} />)}
        </g>
        <text x={(QR.l + QR.r) / 2} y={QR.t - 10} fontSize={13} fontWeight={700} fill={C.navy} textAnchor="middle">y = x² − 2x + {fx(c, 1)}</text>
        <Plane F={QC} step={1} label={1} xName="實" yName="虛" />
        <text x={(QC.l + QC.r) / 2} y={QC.t - 14} fontSize={13} fontWeight={700} fill={C.navy} textAnchor="middle">兩根在複數平面</text>
        {roots.map(([x, y], i) => <circle key={i} cx={X(QC, x)} cy={Y(QC, y)} r={6} fill={D >= 0 ? C.accent : C.blue} />)}
        {D < 0 && <line x1={X(QC, 1)} y1={Y(QC, roots[0][1])} x2={X(QC, 1)} y2={Y(QC, roots[1][1])} stroke={C.blue} strokeDasharray="4 3" />}
      </g>
    );
  },
  readout: (v) => {
    const { c } = v;
    const D = 4 - 4 * c;
    const s = Math.sqrt(Math.abs(D)) / 2;
    return [
      { label: '判別式', value: `D = 4 − 4 × ${fx(c, 1)} = ${fx(D, 2)}`, strong: true },
      { label: '兩根', value: Math.abs(D) < 1e-9 ? 'x = 1（重根）' : D > 0 ? `x = 1 ± ${fx(s, 3)}，兩個實根` : `x = 1 ± ${fx(s, 3)}i，共軛虛根`, strong: true },
      { label: '根與係數', value: '兩根和 = 2，兩根積 = c' },
    ];
  },
  mistakes: [
    '把 √⟨−16⟩ 寫成 −4。√⟨−16⟩ = 4i。',
    '係數有虛數時還說虛根成對。共軛成對只對「實係數」方程式成立，例如 x² − ix = 0 的根是 0 和 i。',
  ],
  faq: [
    { q: '三次方程式呢？', a: '實係數三次方程式的虛根也成對，所以三個根裡至少有一個實根，最多兩個虛根。' },
    { q: '代數基本定理說什麼？', a: 'n 次複係數多項式方程式在複數中恰有 n 個根（重根重複計算）。' },
  ],
};

export const MATH_ELECTIVE_B_TOOLS: ToolDef[] = [twoDice, fairGame, variance, binomial, geometric, complexAdd, complexMul, deMoivre, nthRoots, conjRoots];
export { powi, r2, Bars, C2, zs, arg, ComplexAxes, Vec, snapC, CP };
export type { Values };
