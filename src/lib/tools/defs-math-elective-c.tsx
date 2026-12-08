import type { ToolDef, Values } from './types';
import { C } from './types';
import { fx, clamp, X, Y, invX, invY, Plane, Handle, polyline, type Frame } from './defs-math-chapters';
import { Axes, Clip, seq, Label, curve, type P2 } from './defs-math-elective-a';

/* 選修數乙上：極限與多項式函數的微積分 10 支 */

const BOOK = '選修數乙上';
const TRACK = '高三上・數乙';

/* ═════════ 1. 彈跳球的總距離 ═════════ */

const BB: Frame = { l: 50, r: 500, t: 25, b: 300, x0: 0, x1: 12, y0: 0, y1: 11 };

const bounce: ToolDef = {
  slug: 'bouncing-ball-total-distance-geometric-series',
  title: '彈跳球：彈無限多次，總共走了多遠',
  short: '球從 10 公尺落下，每次彈回原高度的 r 倍。按播放看一次次彈跳，總距離是 10 加上無窮等比級數，會停在一個有限的數。',
  book: BOOK,
  chapter: '數列的極限',
  track: TRACK,
  seoTitle: '無窮等比級數應用互動圖解｜彈跳球從 10 公尺落下、每次彈回 3/5，總移動距離',
  seoDescription:
    '球從 10 公尺落下，每次反彈到前一次高度的 r 倍。按播放看彈跳次數增加，累積距離逼近 10 + 2 × 10r/(1 − r)。r = 3/5 時總距離 40 公尺。拉動 r 看彈力越好總距離越長。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '球自 10 公尺高處落下，每次反彈高度為前次的 ⟦3|5⟧，直到靜止，求球移動的總距離。',
  params: [
    { key: 'r', label: '反彈比例 r', min: 0.2, max: 0.9, step: 0.05 },
    { key: 'n', label: '彈了幾次', min: 0, max: 12, step: 1, play: 6, smooth: false },
  ],
  steps: [
    { title: '第一次落下 10', text: '還沒反彈，走了 10 公尺。', values: { r: 0.6, n: 0 } },
    { title: '每次彈跳一上一下', text: '第 1 次彈起 6 公尺再落下 6 公尺，共 12。第 2 次 3.6 + 3.6。每次都是上下兩段。', values: { r: 0.6, n: 2 } },
    { title: '加無限多次', text: '總距離 = 10 + 2(6 + 3.6 + 2.16 + ⋯) = 10 + 2 × ⟦6|1 − 0.6⟧ = 10 + 30 = 40。', values: { r: 0.6, n: 12 } },
    { title: '彈力更好', text: 'r = 0.8，總距離 10 + 2 × ⟦8|0.2⟧ = 90 公尺。', values: { r: 0.8, n: 12 } },
  ],
  viewBox: [540, 330],
  render: (v) => {
    const { r, n } = v;
    // 畫每次彈跳的拋物線弧：第 k 次彈跳高度 10rᵏ，水平寬度跟著縮
    const arcs: P2[][] = [];
    let x = 0.4;
    const first: P2[] = [];
    for (let t = 0; t <= 1.001; t += 0.05) first.push([X(BB, x + 0.4 * t), Y(BB, 10 * (1 - t * t))]);
    arcs.push(first);
    x += 0.4;
    for (let k = 1; k <= n; k++) {
      let h = 10;
      for (let i = 0; i < k; i++) h *= r;
      const w = 0.8 * Math.sqrt(h / 10) * 1.6;
      const pts: P2[] = [];
      for (let t = -1; t <= 1.001; t += 0.05) pts.push([X(BB, x + (w / 2) * (t + 1)), Y(BB, h * (1 - t * t))]);
      arcs.push(pts);
      x += w;
    }
    return (
      <g>
        <Axes F={BB} xs={[]} ys={seq(0, 10, 2)} xName="" yName="高度" />
        {arcs.map((pts, i) => <polyline key={i} points={polyline(pts)} fill="none" stroke={i === arcs.length - 1 ? C.accent : C.blue} strokeWidth={2.2} />)}
        {Array.from({ length: n }, (_, i) => i + 1).map((k) => (
          <text key={k} x={arcs[k][Math.floor(arcs[k].length / 2)][0]} y={arcs[k][Math.floor(arcs[k].length / 2)][1] - 6} fontSize={11} fill={C.navy} textAnchor="middle">{k <= 5 ? fx(10 * Math.pow(r, k), 2) : ''}</text>
        ))}
        <circle cx={arcs[arcs.length - 1][arcs[arcs.length - 1].length - 1][0]} cy={Y(BB, 0) - 6} r={6} fill={C.accent} />
      </g>
    );
  },
  readout: (v) => {
    const { r, n } = v;
    let d = 10;
    for (let k = 1; k <= n; k++) d += 2 * 10 * r ** k;
    const tot = 10 + (2 * 10 * r) / (1 - r);
    return [
      { label: `彈 ${n} 次後累積`, value: `${fx(d, 3)} 公尺`, strong: true },
      { label: '無限次的總距離', value: `10 + 2 × ⟦${fx(10 * r, 1)}|1 − ${fx(r, 2)}⟧ = ${fx(tot, 2)} 公尺`, strong: true },
    ];
  },
  mistakes: [
    '每次彈跳只算一次高度。彈起和落下是兩段，要乘 2。',
    '把第一次落下的 10 也乘 2。最開始只有落下，沒有彈上去那段。',
  ],
  faq: [
    { q: '彈無限多次，時間也是無限嗎？', a: '不一定。每次彈跳時間和 √高度 成正比，也是等比數列，總時間一樣是有限的。' },
    { q: '還有哪些應用題？', a: '藥物在體內殘留量、每年固定比例折舊、鋸齒形路徑長，都是首項乘公比一直加下去。' },
  ],
};

/* ═════════ 2. 數列極限：ε 帶與 N ═════════ */

const EB: Frame = { l: 50, r: 500, t: 25, b: 320, x0: 0, x1: 40, y0: 1.4, y1: 2.05 };

const epsBand: ToolDef = {
  slug: 'sequence-limit-epsilon-band-rational',
  title: '數列極限：(2n + 1) ÷ (n + 1) 從第幾項起都很靠近 2',
  short: '點列一路往 2 靠近。調整誤差範圍 ε，找出從第 N 項之後全部落在 2 ± ε 裡面；ε 越小 N 越大。',
  book: BOOK,
  chapter: '數列的極限',
  track: TRACK,
  seoTitle: '數列極限互動圖解｜lim (2n + 1)/(n + 1) = 2，分子分母同除以 n、ε 帶與 N',
  seoDescription:
    'aₙ = (2n + 1)/(n + 1) 的點列畫在圖上，越來越接近 2 但不會等於 2。拉動 ε 帶寬，找出從第 N 項開始所有點都在 2 ± ε 裡；再用分子分母同除以 n 的方法求極限。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '求 lim(n→∞) ⟦2n + 1|n + 1⟧。',
  params: [{ key: 'e', label: '誤差範圍 ε', min: 0.02, max: 0.3, step: 0.01 }],
  steps: [
    { title: '先看點列', text: 'a₁ = 1.5、a₂ ≈ 1.67、a₁₀ ≈ 1.91，一直往上靠近 2。', values: { e: 0.3 } },
    { title: 'ε = 0.1', text: '2 − aₙ = ⟦1|n + 1⟧ < 0.1，n > 9。從第 10 項開始都在帶子裡。', values: { e: 0.1 } },
    { title: 'ε = 0.03', text: 'n + 1 > 33.3，n ≥ 33。ε 越小，要走越遠，但總找得到。', values: { e: 0.03 } },
    { title: '同除以 n', text: '⟦2n + 1|n + 1⟧ = ⟦2 + ⟦1|n⟧|1 + ⟦1|n⟧⟧ → ⟦2 + 0|1 + 0⟧ = 2。', values: { e: 0.05 } },
  ],
  viewBox: [540, 350],
  render: (v) => {
    const { e } = v;
    const N = Math.max(1, Math.ceil(1 / e - 1));
    return (
      <g>
        <Clip id="eb-c2" F={EB} />
        <Axes F={EB} xs={seq(0, 40, 5)} ys={[1.5, 1.6, 1.7, 1.8, 1.9, 2]} xName="n" yName="aₙ" yFmt={(t) => fx(t, 1)} />
        <g clipPath="url(#eb-c2)">
          <rect x={EB.l} y={Y(EB, 2 + e)} width={EB.r - EB.l} height={Y(EB, 2 - e) - Y(EB, 2 + e)} fill={C.green} opacity={0.12} />
          <line x1={EB.l} y1={Y(EB, 2)} x2={EB.r} y2={Y(EB, 2)} stroke={C.green} strokeDasharray="6 4" strokeWidth={1.8} />
          {N <= 40 && <line x1={X(EB, N + 0.5)} y1={EB.t} x2={X(EB, N + 0.5)} y2={EB.b} stroke={C.accent} strokeDasharray="4 3" />}
          {seq(1, 40, 1).map((n) => {
            const a = (2 * n + 1) / (n + 1);
            return <circle key={n} cx={X(EB, n)} cy={Y(EB, a)} r={3.6} fill={2 - a < e ? C.navy : C.blue} opacity={2 - a < e ? 1 : 0.5} />;
          })}
        </g>
        <Label x={EB.r - 4} y={Y(EB, 2) - 8} color={C.green} anchor="end">2 ± {fx(e, 2)}</Label>
        {N <= 40 && <Label x={X(EB, N + 0.5) + 4} y={EB.b - 8} color={C.accent}>第 {N + 1} 項起</Label>}
      </g>
    );
  },
  readout: (v) => {
    const { e } = v;
    const N = Math.max(1, Math.ceil(1 / e - 1));
    return [
      { label: '和 2 的差', value: '2 − aₙ = ⟦1|n + 1⟧', strong: true },
      { label: `差 < ${fx(e, 2)}`, value: `n + 1 > ${fx(1 / e, 2)}，從第 ${N + 1} 項起`, strong: true },
      { label: '極限', value: '2' },
    ];
  },
  mistakes: [
    '把 n = ∞ 直接代進去得到 ⟦∞|∞⟧ = 1。∞ 不是數字，要先同除以最高次 n 再取極限。',
    '以為數列要「等於」2 才算收斂。極限是無限靠近，aₙ 永遠小於 2 也沒關係。',
  ],
  faq: [
    { q: '分子分母次數不同呢？', a: '分子次數較低極限 0；次數相同看最高次係數比；分子次數較高則發散。' },
    { q: '有根號的怎麼處理？', a: '像 √⟨n² + n⟩ − n 這類「∞ − ∞」，先乘共軛式化成分式，再同除以 n。' },
  ],
};

/* ═════════ 3. 左極限與右極限：高斯函數 ═════════ */

const FL: Frame = { l: 40, r: 500, t: 20, b: 335, x0: -0.5, x1: 4.5, y0: -0.8, y1: 4.5 };

const floorLimit: ToolDef = {
  slug: 'left-right-limit-floor-function-jump',
  title: '左右極限不一樣：高斯函數 [x] 在整數點斷開',
  short: '拖動 x 從左邊或右邊靠近 2，[x] 在左邊一直是 1、右邊一直是 2，左右極限不同，所以極限不存在。',
  book: BOOK,
  chapter: '函數的極限',
  track: TRACK,
  seoTitle: '左極限右極限互動圖解｜高斯函數 [x] 在 x = 2 的左極限 1、右極限 2，極限不存在',
  seoDescription:
    '高斯函數 [x] 是不大於 x 的最大整數，圖形像階梯，在每個整數點跳一格。拖動 x 從左右兩側靠近 2，左極限是 1、右極限是 2，兩者不同，所以 lim(x→2)[x] 不存在。比較在 x = 2.5 這種非整數點，極限就存在。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '求 lim(x→2⁻) [x]、lim(x→2⁺) [x]，並判斷 lim(x→2) [x] 是否存在。',
  params: [{ key: 'x', label: 'x', min: -0.4, max: 4.4, step: 0.001, fmt: (n) => fx(n, 3) }],
  steps: [
    { title: '階梯圖形', text: '[1.7] = 1、[2] = 2、[2.3] = 2。每段左端實心、右端空心。', values: { x: 1.7 } },
    { title: '從左邊靠近 2', text: 'x = 1.99、1.999，[x] 都是 1，左極限是 1。', values: { x: 1.99 } },
    { title: '從右邊靠近 2', text: 'x = 2.01，[x] = 2，右極限是 2。左右不同，極限不存在。', values: { x: 2.01 } },
    { title: '非整數點沒問題', text: '在 x = 2.5 附近，左右都是 2，極限存在而且等於 2。', values: { x: 2.5 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { x } = v;
    const y = Math.floor(x);
    return (
      <g>
        <Clip id="fl-c" F={FL} />
        <Plane F={FL} step={1} label={1} />
        <g clipPath="url(#fl-c)">
          {[-1, 0, 1, 2, 3, 4].map((k) => (
            <g key={k}>
              <line x1={X(FL, k)} y1={Y(FL, k)} x2={X(FL, k + 1)} y2={Y(FL, k)} stroke={C.navy} strokeWidth={3} />
              <circle cx={X(FL, k)} cy={Y(FL, k)} r={5} fill={C.navy} />
              <circle cx={X(FL, k + 1)} cy={Y(FL, k)} r={5} fill="#fff" stroke={C.navy} strokeWidth={2} />
            </g>
          ))}
        </g>
        <line x1={X(FL, x)} y1={Y(FL, 0)} x2={X(FL, x)} y2={Y(FL, y)} stroke={C.accent} strokeDasharray="3 3" />
        <Handle x={X(FL, x)} y={Y(FL, y)} label={`[${fx(x, 3)}] = ${y}`} dx={10} dy={-14} />
        <line x1={X(FL, 2)} y1={FL.t} x2={X(FL, 2)} y2={FL.b} stroke={C.red} strokeDasharray="5 4" opacity={0.6} />
        <Label x={X(FL, 2) + 6} y={FL.t + 14} color={C.red}>x = 2</Label>
      </g>
    );
  },
  readout: (v) => {
    const { x } = v;
    const near = Math.round(x);
    const isInt = Math.abs(x - near) < 0.15;
    return [
      { label: '[x]', value: String(Math.floor(x)), strong: true },
      { label: isInt ? `靠近 ${near}` : '附近', value: isInt ? `左極限 ${near - 1}、右極限 ${near}，極限不存在` : `左右都是 ${Math.floor(x)}，極限存在`, strong: true },
    ];
  },
  onDrag: (px) => ({ x: clamp(Math.round(invX(FL, px) * 100) / 100, -0.4, 4.4) }),
  dragHint: '左右拖橘色的點',
  mistakes: [
    '以為 [−1.5] = −1。[x] 是不大於 x 的最大整數，[−1.5] = −2。',
    '看到 f(2) = 2 就說極限是 2。極限看左右靠近的值，不看那一點。',
  ],
  faq: [
    { q: '哪些函數常出現左右極限不同？', a: '高斯函數、分段函數、含 |x| ÷ x 這種在 0 左右正負號不同的函數。' },
    { q: '單邊極限怎麼寫？', a: 'x → 2⁻ 表示從左邊（比 2 小）靠近，x → 2⁺ 表示從右邊靠近。' },
  ],
};

/* ═════════ 4. 瞬時速度：自由落體 ═════════ */

const FF: Frame = { l: 50, r: 500, t: 20, b: 330, x0: 0, x1: 3.2, y0: 0, y1: 50 };

const freeFall: ToolDef = {
  slug: 'instantaneous-velocity-free-fall-derivative',
  title: '瞬時速度：自由落體第 2 秒那一瞬間有多快',
  short: '落下距離 s = 4.9t²。按播放讓時間間隔 h 縮小，平均速度 19.6 + 4.9h 逼近 19.6 公尺／秒，就是 s′(2)。',
  book: BOOK,
  chapter: '微分',
  track: TRACK,
  seoTitle: '瞬時速度互動圖解｜自由落體 s = 4.9t²，平均速度的極限 s′(2) = 19.6 m/s',
  seoDescription:
    '物體自由落下，t 秒後落下 s = 4.9t² 公尺。在 s–t 圖上取第 2 秒到第 2 + h 秒，割線斜率是這段時間的平均速度 19.6 + 4.9h。按播放讓 h 縮到 0，割線變切線，得到第 2 秒的瞬時速度 19.6 公尺／秒。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '物體自由落下 t 秒的距離 s(t) = 4.9t²（公尺），求 t = 2 時的瞬時速度。',
  params: [
    { key: 'z', label: 'h 縮小', min: 0, max: 1, step: 0.005, play: 5, fmt: (n) => `h = ${fx(Math.max(0.001, 1 - n), 3)}` },
    { key: 'a', label: '看第幾秒', min: 0.5, max: 2.5, step: 0.5 },
  ],
  steps: [
    { title: '第 2 到 3 秒', text: '落下 44.1 − 19.6 = 24.5 公尺，平均速度 24.5 公尺／秒。', values: { z: 0, a: 2 } },
    { title: '第 2 到 2.1 秒', text: '平均速度 ⟦4.9(2.1² − 2²)|0.1⟧ = 20.09。', values: { z: 0.9, a: 2 } },
    { title: 'h → 0', text: '平均速度 = 19.6 + 4.9h → 19.6，第 2 秒的瞬時速度 19.6 公尺／秒。', values: { z: 1, a: 2 } },
    { title: '任意時刻', text: 's′(t) = 9.8t。第 1 秒 9.8、第 2.5 秒 24.5，速度越來越快。', values: { z: 1, a: 1 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { z, a } = v;
    const h = Math.max(0.001, 1 - z);
    const s = (t: number) => 4.9 * t * t;
    const m = (s(a + h) - s(a)) / h;
    const L = (t: number) => s(a) + m * (t - a);
    return (
      <g>
        <Clip id="ff-c" F={FF} />
        <Axes F={FF} xs={seq(0, 3, 0.5)} ys={seq(0, 50, 10)} xName="t（秒）" yName="s（公尺）" xFmt={(t) => fx(t, 1)} />
        <g clipPath="url(#ff-c)">
          <polyline points={curve(FF, s)} fill="none" stroke={C.navy} strokeWidth={2.6} />
          <line x1={X(FF, 0)} y1={Y(FF, L(0))} x2={X(FF, 3.2)} y2={Y(FF, L(3.2))} stroke={h < 0.01 ? C.green : C.accent} strokeWidth={2.2} />
        </g>
        <circle cx={X(FF, a)} cy={Y(FF, s(a))} r={5.5} fill={C.navy} />
        <circle cx={X(FF, a + h)} cy={Y(FF, s(a + h))} r={5.5} fill={C.blue} />
        <Label x={FF.l + 12} y={FF.t + 18} color={h < 0.01 ? C.green : C.accent}>{h < 0.01 ? `瞬時速度 ${fx(9.8 * a, 2)}` : `平均速度 ${fx(m, 2)}`} 公尺／秒</Label>
      </g>
    );
  },
  readout: (v) => {
    const { z, a } = v;
    const h = Math.max(0.001, 1 - z);
    return [
      { label: '時間間隔', value: `第 ${fx(a, 1)} 到 ${fx(a + h, 3)} 秒` },
      { label: '平均速度', value: `⟦s(${fx(a, 1)} + h) − s(${fx(a, 1)})|h⟧ = ${fx(9.8 * a, 1)} + 4.9h = ${fx(9.8 * a + 4.9 * h, 3)}`, strong: true },
      { label: '瞬時速度', value: `s′(${fx(a, 1)}) = 9.8 × ${fx(a, 1)} = ${fx(9.8 * a, 2)}`, strong: true },
    ];
  },
  mistakes: [
    '用 ⟦s(2)|2⟧ = 9.8 當第 2 秒的速度。那是前 2 秒的平均速度，不是那一瞬間。',
    '把速度和距離的單位混用。s 是公尺、t 是秒，斜率單位是公尺／秒。',
  ],
  faq: [
    { q: '加速度呢？', a: '速度再微分一次：s″(t) = 9.8，就是重力加速度 g。' },
    { q: '多項式怎麼微分？', a: '(xⁿ)′ = nxⁿ⁻¹，常數倍與加減可以分開做，所以 (4.9t²)′ = 9.8t。' },
  ],
};

/* ═════════ 5. 導函數：斜率畫成新的圖 ═════════ */

const DU: Frame = { l: 50, r: 500, t: 18, b: 185, x0: -0.5, x1: 4.5, y0: -1, y1: 3 };
const DL: Frame = { l: 50, r: 500, t: 210, b: 345, x0: -0.5, x1: 4.5, y0: -2.5, y1: 4 };
const fD = (x: number) => (x * x * x - 6 * x * x + 9 * x) / 2;
const dD = (x: number) => (3 * x * x - 12 * x + 9) / 2;

const derivTrace: ToolDef = {
  slug: 'derivative-function-graph-slope-tracing',
  title: '導函數：把每一點的切線斜率畫成一條新曲線',
  short: '拖動 x，上圖切線斜率是多少，下圖就在同一個 x 畫一個點。走完一趟，下圖畫出 f′(x)。',
  book: BOOK,
  chapter: '微分',
  track: TRACK,
  seoTitle: '導函數互動圖解｜由 f(x) 的切線斜率畫出 f′(x)，f(x) = (x³ − 6x² + 9x)/2',
  seoDescription:
    '在三次函數 f(x) 上拖動切點，上圖顯示切線，下圖在同一個 x 記下切線斜率。拖過去的地方會把 f′(x) 畫出來：f 的極大極小對應 f′ = 0，f 上升的地方 f′ 在 x 軸上方。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '已知 f(x) = ⟦x³ − 6x² + 9x|2⟧，畫出 f′(x) 的圖形，並說明兩圖的關係。',
  params: [{ key: 'x', label: '切點 x', min: -0.4, max: 4.4, step: 0.01, play: 6 }],
  steps: [
    { title: '左邊：斜率是正的', text: 'x = 0 時切線斜率 4.5，下圖在 (0, 4.5) 打點。', values: { x: 0 } },
    { title: '極大：斜率 0', text: 'x = 1 是 f 的頂點，切線水平，f′(1) = 0。', values: { x: 1 } },
    { title: '下坡：斜率負的', text: '1 < x < 3，f 往下，f′ 在 x 軸下方，x = 2 時最陡，f′(2) = −1.5。', values: { x: 2 } },
    { title: '走完一趟', text: 'f′(x) = ⟦3|2⟧(x − 1)(x − 3)，是一條開口向上的拋物線。', values: { x: 4.4 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { x } = v;
    const m = dD(x);
    return (
      <g>
        <Clip id="du-c" F={DU} />
        <Clip id="dl-c" F={DL} />
        <Axes F={DU} xs={seq(0, 4, 1)} ys={[1, 2, 3]} yName="f" />
        <Axes F={DL} xs={seq(0, 4, 1)} ys={[-2, 2, 4]} yName="f′" />
        <g clipPath="url(#du-c)">
          <polyline points={curve(DU, fD)} fill="none" stroke={C.navy} strokeWidth={2.6} />
          <line x1={X(DU, x - 0.7)} y1={Y(DU, fD(x) - 0.7 * m)} x2={X(DU, x + 0.7)} y2={Y(DU, fD(x) + 0.7 * m)} stroke={C.accent} strokeWidth={2.4} />
        </g>
        <g clipPath="url(#dl-c)">
          <polyline points={curve(DL, dD)} fill="none" stroke={C.muted} strokeWidth={1.2} strokeDasharray="3 4" />
          <polyline points={curve(DL, dD, -0.4, x, 0.01)} fill="none" stroke={C.green} strokeWidth={2.8} />
          <circle cx={X(DL, x)} cy={Y(DL, m)} r={5.5} fill={C.green} />
        </g>
        <line x1={X(DU, x)} y1={Y(DU, fD(x))} x2={X(DL, x)} y2={Y(DL, m)} stroke={C.accent} strokeDasharray="3 3" opacity={0.6} />
        <Handle x={X(DU, x)} y={Y(DU, fD(x))} />
        <Label x={DL.r - 4} y={DL.t + 14} color={C.green} anchor="end">斜率 {fx(m, 2)}</Label>
      </g>
    );
  },
  readout: (v) => {
    const { x } = v;
    return [
      { label: 'f(x)', value: fx(fD(x), 3) },
      { label: '切線斜率 f′(x)', value: fx(dD(x), 3), strong: true },
      { label: '導函數', value: 'f′(x) = ⟦3x² − 12x + 9|2⟧ = ⟦3|2⟧(x − 1)(x − 3)', strong: true },
    ];
  },
  onDrag: (px) => ({ x: clamp(Math.round(invX(DU, px) * 100) / 100, -0.4, 4.4) }),
  dragHint: '左右拖上圖橘色的點',
  mistakes: [
    '把 f′ 的圖畫成和 f 一樣高低。f′ 記的是「多陡」，f 的最高點反而是 f′ = 0。',
    '以為 f′ 為 0 的地方 f 也是 0。f′(1) = 0 但 f(1) = 2。',
  ],
  faq: [
    { q: '從 f′ 能看出什麼？', a: 'f′ > 0 時 f 遞增、f′ < 0 時遞減；f′ 由正變負是極大，由負變正是極小。' },
    { q: 'f′ 的最低點代表什麼？', a: '是 f 下降最快的地方，也是 f 的反曲點（凹向改變的點），這裡在 x = 2。' },
  ],
};

/* ═════════ 6. 利潤最大：邊際收益等於邊際成本 ═════════ */

const PF: Frame = { l: 60, r: 500, t: 25, b: 320, x0: 0, x1: 100, y0: 0, y1: 2800 };

const profit: ToolDef = {
  slug: 'profit-maximization-marginal-revenue-cost',
  title: '利潤最大：收入曲線和成本線離最遠的地方',
  short: '收入 R(x) = 100x − x²、成本 C(x) = 20x + 600，拉產量 x，紅色差距是利潤。最大利潤出現在兩條線斜率相等時，先猜 x。',
  book: BOOK,
  chapter: '微分',
  track: TRACK,
  seoTitle: '利潤最大化互動圖解｜P(x) = R(x) − C(x)，P′(x) = 0 時邊際收益等於邊際成本',
  seoDescription:
    '收入 R(x) = 100x − x²（元）、成本 C(x) = 20x + 600，利潤 P(x) = −x² + 80x − 600。拖動產量 x，看收入曲線和成本線之間的距離，最大利潤出現在 R 的切線和 C 平行（R′ = C′）時，x = 40、利潤 1000。先猜再揭曉，附常見錯誤，老師可投影或嵌入上課使用。',
  question: '某商品產銷 x 件，收入 R(x) = 100x − x²、成本 C(x) = 20x + 600。產銷多少件利潤最大？最大利潤多少？',
  guess: { prompt: '生產幾件利潤最大？', options: ['20 件', '40 件', '50 件', '80 件'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'x', label: '產量 x', min: 0, max: 100, step: 1 },
    { key: 'rev', label: '揭曉', min: 0, max: 1, step: 1, kind: 'toggle', hidden: true },
  ],
  steps: [
    { title: '先猜', text: '收入在 x = 50 時最多（2500），但成本也一直在增加。先選答案。', values: { x: 50, rev: 0 } },
    { title: '利潤是兩線的差', text: 'P(x) = R(x) − C(x) = −x² + 80x − 600。x = 50 時 P = 900。', values: { x: 50, rev: 1 } },
    { title: 'P′(x) = 0', text: 'P′(x) = −2x + 80 = 0，x = 40，P(40) = 1000。', values: { x: 40, rev: 1 } },
    { title: '邊際收益 = 邊際成本', text: 'R′(40) = 100 − 80 = 20 = C′(40)。收入曲線的切線和成本線平行時，距離最大。', values: { x: 40, rev: 1 } },
  ],
  viewBox: [540, 350],
  render: (v) => {
    const { x, rev } = v;
    const R = (t: number) => 100 * t - t * t;
    const Cc = (t: number) => 20 * t + 600;
    const m = 100 - 2 * x;
    return (
      <g>
        <Clip id="pf-c" F={PF} />
        <Axes F={PF} xs={seq(0, 100, 20)} ys={seq(0, 2800, 500)} xName="x" yName="元" />
        <g clipPath="url(#pf-c)">
          <polyline points={curve(PF, R)} fill="none" stroke={C.navy} strokeWidth={2.6} />
          <polyline points={curve(PF, Cc)} fill="none" stroke={C.blue} strokeWidth={2.4} />
          {rev === 1 && <line x1={X(PF, x - 25)} y1={Y(PF, R(x) - 25 * m)} x2={X(PF, x + 25)} y2={Y(PF, R(x) + 25 * m)} stroke={C.accent} strokeWidth={1.8} strokeDasharray="5 3" />}
        </g>
        <line x1={X(PF, x)} y1={Y(PF, R(x))} x2={X(PF, x)} y2={Y(PF, Cc(x))} stroke={R(x) >= Cc(x) ? C.green : C.red} strokeWidth={4} />
        <Handle x={X(PF, x)} y={Y(PF, R(x))} />
        <Label x={X(PF, 92)} y={Y(PF, R(92)) - 8} anchor="end">收入 R</Label>
        <Label x={X(PF, 92)} y={Y(PF, Cc(92)) - 8} color={C.blue} anchor="end">成本 C</Label>
      </g>
    );
  },
  readout: (v) => {
    const { x, rev } = v;
    const P = -x * x + 80 * x - 600;
    return [
      { label: '利潤', value: `P(${x}) = ${P}${P < 0 ? '（虧損）' : ''}`, strong: true },
      { label: '邊際收益、邊際成本', value: `R′ = ${100 - 2 * x}，C′ = 20` },
      { label: '最大利潤', value: rev ? 'x = 40 件，P = 1000 元' : '先猜再揭曉', strong: true },
    ];
  },
  onDrag: (px) => ({ x: clamp(Math.round(invX(PF, px)), 0, 100) }),
  dragHint: '左右拖橘色的點改產量',
  mistakes: [
    '把收入最大的 x = 50 當答案。要最大的是利潤，不是收入。',
    '求出 x = 40 就停，忘了回答最大利潤 P(40) = 1000。',
  ],
  faq: [
    { q: '邊際成本是什麼？', a: '多做一件增加的成本，就是 C′(x)。這題每多做一件成本加 20 元。' },
    { q: '利潤函數一定是二次嗎？', a: '不一定，成本有 x² 或 x³ 項時會更複雜，但方法一樣：P′(x) = 0，再檢查是最大。' },
  ],
};

/* ═════════ 7. 過圖形外一點的切線 ═════════ */

const TE: Frame = { l: 40, r: 500, t: 20, b: 340, x0: -4, x1: 4, y0: -5, y1: 10 };

const externalTangent: ToolDef = {
  slug: 'tangent-lines-from-external-point-parabola',
  title: '從圖形外一點，對 y = x² 畫切線',
  short: '拖動外面的點 P，可以畫出兩條、一條或零條切線。設切點 (t, t²) 列方程式，t 的個數就是切線條數。',
  book: BOOK,
  chapter: '微分',
  track: TRACK,
  seoTitle: '過圖形外一點的切線互動圖解｜過 (1, −3) 作 y = x² 的切線，設切點 (t, t²)',
  seoDescription:
    '設切點為 (t, t²)，切線 y = 2t(x − t) + t² 要通過點 P(a, b)，得到 t² − 2at + b = 0。拖動 P，P 在拋物線下方有兩條切線、在拋物線上只有一條、在上方沒有切線。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '過點 (1, −3) 作 y = x² 的切線，求切線方程式。',
  params: [
    { key: 'a', label: 'P 的 x', min: -3.5, max: 3.5, step: 0.5, hidden: true },
    { key: 'b', label: 'P 的 y', min: -4.5, max: 9.5, step: 0.5, hidden: true },
  ],
  steps: [
    { title: '設切點', text: '切點 (t, t²)，斜率 2t，切線 y = 2t(x − t) + t² = 2tx − t²。', values: { a: 1, b: -3 } },
    { title: '代入 P(1, −3)', text: '−3 = 2t − t²，t² − 2t − 3 = 0，t = 3 或 −1。兩條切線：y = 6x − 9、y = −2x − 1。', values: { a: 1, b: -3 } },
    { title: 'P 在曲線上', text: 'P(2, 4)：t² − 4t + 4 = 0，t = 2 重根，只有一條切線。', values: { a: 2, b: 4 } },
    { title: 'P 在曲線上方', text: 'P(0, 2)：t² + 2 = 0 沒有實數解，畫不出切線。', values: { a: 0, b: 2 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { a, b } = v;
    const D = a * a - b;
    const ts = D > 1e-9 ? [a - Math.sqrt(D), a + Math.sqrt(D)] : Math.abs(D) < 1e-9 ? [a] : [];
    return (
      <g>
        <Clip id="te-c" F={TE} />
        <Plane F={TE} step={1} label={2} />
        <g clipPath="url(#te-c)">
          <polyline points={curve(TE, (x) => x * x)} fill="none" stroke={C.navy} strokeWidth={2.6} />
          {ts.map((t, i) => (
            <g key={i}>
              <polyline points={curve(TE, (x) => 2 * t * x - t * t)} fill="none" stroke={i ? C.green : C.blue} strokeWidth={2} />
              <circle cx={X(TE, t)} cy={Y(TE, t * t)} r={5} fill={i ? C.green : C.blue} />
            </g>
          ))}
        </g>
        <Handle x={X(TE, a)} y={Y(TE, b)} label={`P(${fx(a, 1)}, ${fx(b, 1)})`} />
        <Label x={TE.l + 10} y={TE.t + 18} color={ts.length ? C.navy : C.red}>{ts.length === 2 ? '兩條切線' : ts.length === 1 ? '一條切線（P 在曲線上）' : '沒有切線'}</Label>
      </g>
    );
  },
  readout: (v) => {
    const { a, b } = v;
    const D = a * a - b;
    const line = (t: number) => `y = ${fx(2 * t, 2)}x ${t * t > 0 ? '−' : '+'} ${fx(Math.abs(t * t), 2)}`;
    const ts = D > 1e-9 ? [a - Math.sqrt(D), a + Math.sqrt(D)] : Math.abs(D) < 1e-9 ? [a] : [];
    return [
      { label: 't 的方程式', value: `t² − ${fx(2 * a, 1)}t + ${fx(b, 1)} = 0`, strong: true },
      { label: '切點', value: ts.length ? ts.map((t) => `t = ${fx(t, 3)}`).join('、') : '沒有實數解' },
      { label: '切線', value: ts.length ? ts.map(line).join('；') : '—', strong: true },
    ];
  },
  onDrag: (px, py): Values => ({ a: clamp(Math.round(invX(TE, px) * 2) / 2, -3.5, 3.5), b: clamp(Math.round(invY(TE, py) * 2) / 2, -4.5, 9.5) }),
  dragHint: '拖橘色的點 P',
  mistakes: [
    '把 P 當成切點，直接算 f′(1) = 2 當斜率。P 不在曲線上，切點要另外設。',
    '只找到一條切線就停。t 的方程式是二次，通常有兩個解。',
  ],
  faq: [
    { q: '三次函數也這樣做嗎？', a: '一樣設切點 (t, f(t))，切線過 P 得到 t 的三次方程式，實根個數就是切線條數，最多三條。' },
    { q: '切線和曲線只能有一個交點嗎？', a: '不一定。三次函數的切線可以和曲線在別處再相交，切線的定義看的是局部。' },
  ],
};

/* ═════════ 8. 定積分與有號面積 ═════════ */

const SA: Frame = { l: 40, r: 500, t: 20, b: 335, x0: -1.5, x1: 3.5, y0: -2, y1: 4 };
const fS = (x: number) => x * x - 2 * x;

const signedArea: ToolDef = {
  slug: 'definite-integral-signed-area-below-axis',
  title: '定積分是有號面積：x 軸下方算負的',
  short: '拖動積分上下限，x 軸上方的面積算正、下方算負。∫₀³ (x² − 2x) dx = 0，可是圍成的面積不是 0。',
  book: BOOK,
  chapter: '積分',
  track: TRACK,
  seoTitle: '定積分與面積互動圖解｜∫ (x² − 2x) dx 在 x 軸下方為負，定積分和面積的差別',
  seoDescription:
    'y = x² − 2x 在 0 到 2 之間在 x 軸下方。拖動積分的上下限，看藍色（正）與紅色（負）面積，定積分是兩者相減；∫₀³ (x² − 2x) dx = 0，但圍成的區域面積是 8/3。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '求 ∫₀³ (x² − 2x) dx，以及 y = x² − 2x 與 x 軸在 0 ≤ x ≤ 3 之間圍成的面積。',
  params: [
    { key: 'a', label: '下限 a', min: -1, max: 3, step: 0.1 },
    { key: 'b', label: '上限 b', min: -1, max: 3.4, step: 0.1 },
  ],
  steps: [
    { title: '0 到 2：在下方', text: '∫₀² (x² − 2x) dx = [⟦x³|3⟧ − x²]₀² = ⟦8|3⟧ − 4 = −⟦4|3⟧，負的。', values: { a: 0, b: 2 } },
    { title: '2 到 3：在上方', text: '∫₂³ = (9 − 9) − (⟦8|3⟧ − 4) = ⟦4|3⟧。', values: { a: 2, b: 3 } },
    { title: '0 到 3：抵消成 0', text: '−⟦4|3⟧ + ⟦4|3⟧ = 0，正負面積剛好抵消。', values: { a: 0, b: 3 } },
    { title: '面積要加絕對值', text: '真正圍成的面積 = ⟦4|3⟧ + ⟦4|3⟧ = ⟦8|3⟧，要分段、下方那段取正。', values: { a: 0, b: 3 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const lo = Math.min(v.a, v.b);
    const hi = Math.max(v.a, v.b);
    const pos: P2[] = [];
    const neg: P2[] = [];
    const strip = (from: number, to: number, take: (y: number) => number) => {
      const pts: P2[] = [[X(SA, from), Y(SA, 0)]];
      for (let x = from; x <= to + 1e-9; x += 0.02) pts.push([X(SA, x), Y(SA, take(fS(x)))]);
      pts.push([X(SA, to), Y(SA, 0)]);
      return pts;
    };
    pos.push(...strip(lo, hi, (y) => Math.max(0, y)));
    neg.push(...strip(lo, hi, (y) => Math.min(0, y)));
    return (
      <g>
        <Clip id="sa-c" F={SA} />
        <Plane F={SA} step={1} label={1} />
        <g clipPath="url(#sa-c)">
          {hi > lo && <polygon points={polyline(pos)} fill={C.blue} opacity={0.3} />}
          {hi > lo && <polygon points={polyline(neg)} fill={C.red} opacity={0.3} />}
          <polyline points={curve(SA, fS)} fill="none" stroke={C.navy} strokeWidth={2.6} />
        </g>
        <Handle x={X(SA, v.a)} y={Y(SA, 0)} label="a" dy={18} />
        <Handle x={X(SA, v.b)} y={Y(SA, 0)} label="b" dy={18} />
        <Label x={SA.r - 10} y={SA.t + 18} color={C.blue} anchor="end">藍：算正</Label>
        <Label x={SA.r - 10} y={SA.t + 38} color={C.red} anchor="end">紅：算負</Label>
      </g>
    );
  },
  readout: (v) => {
    const F = (x: number) => (x * x * x) / 3 - x * x;
    const I = F(v.b) - F(v.a);
    const lo = Math.min(v.a, v.b);
    const hi = Math.max(v.a, v.b);
    const cuts = [lo, ...[0, 2].filter((c) => c > lo && c < hi), hi];
    let A = 0;
    for (let i = 0; i < cuts.length - 1; i++) A += Math.abs(F(cuts[i + 1]) - F(cuts[i]));
    return [
      { label: '定積分', value: `∫ (x² − 2x) dx = [⟦x³|3⟧ − x²] = ${fx(I, 4)}`, strong: true },
      { label: '圍成的面積', value: fx(A, 4), strong: true },
      { label: '反導函數', value: 'F(x) = ⟦x³|3⟧ − x²' },
    ];
  },
  onDrag: (px, _py, v, start): Values => {
    const x = clamp(Math.round(invX(SA, px) * 10) / 10, -1, 3.4);
    if (start) return { _g: Math.abs(x - v.a) <= Math.abs(x - v.b) ? 1 : 2 };
    return v._g === 2 ? { b: x } : { a: clamp(x, -1, 3) };
  },
  dragHint: '在 x 軸上拖 a、b 兩個點',
  mistakes: [
    '求面積時直接積 0 到 3 得到 0。曲線穿過 x 軸要先找交點分段，下方那段取絕對值。',
    '上下限寫反，∫ᵦᵃ = −∫ₐᵇ，答案會差一個負號。',
  ],
  faq: [
    { q: '多項式的反導函數怎麼找？', a: 'xⁿ 的反導函數是 ⟦xⁿ⁺¹|n + 1⟧，逐項處理，常數 C 在定積分裡會消掉。' },
    { q: '物理上的意義？', a: '速度對時間積分是位移（有正負），速度絕對值積分才是走的總路程。' },
  ],
};

/* ═════════ 9. 微積分基本定理：累積函數 ═════════ */

const AU: Frame = { l: 50, r: 500, t: 18, b: 180, x0: 0, x1: 4.2, y0: -1.2, y1: 2.4 };
const AL: Frame = { l: 50, r: 500, t: 205, b: 345, x0: 0, x1: 4.2, y0: -0.5, y1: 2.4 };
const fA = (x: number) => 2 - x;
const FA = (x: number) => 2 * x - (x * x) / 2;

const accumulate: ToolDef = {
  slug: 'fundamental-theorem-calculus-accumulation-function',
  title: '微積分基本定理：面積累積起來的函數',
  short: '上圖 y = 2 − x，拖動 x，下圖記錄從 0 累積到 x 的面積 A(x)。A 的斜率剛好等於 f，所以 A′(x) = f(x)。',
  book: BOOK,
  chapter: '積分',
  track: TRACK,
  seoTitle: '微積分基本定理互動圖解｜累積函數 A(x) = ∫₀ˣ f(t) dt，A′(x) = f(x)',
  seoDescription:
    '把 f(t) = 2 − t 從 0 到 x 的有號面積記成 A(x)。拖動 x，上圖看面積增加或減少，下圖畫出 A(x) = 2x − x²/2。f 為正時 A 上升，f = 0 時 A 最大，f 為負時 A 下降，所以 A′(x) = f(x)。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '設 A(x) = ∫₀ˣ (2 − t) dt，求 A(x) 與 A′(x)，並求 A(x) 的最大值。',
  params: [{ key: 'x', label: 'x', min: 0, max: 4, step: 0.01, play: 6 }],
  steps: [
    { title: '面積一直加', text: 'x = 1：面積是梯形 ⟦(2 + 1) × 1|2⟧ = 1.5，A(1) = 1.5。', values: { x: 1 } },
    { title: 'f = 0 時 A 最大', text: 'x = 2 之後 f 變負，面積開始被扣掉。A(2) = 2 是最大值。', values: { x: 2 } },
    { title: '扣回來', text: 'x = 4：正的 2 被負的 2 抵消，A(4) = 0。', values: { x: 4 } },
    { title: 'A′(x) = f(x)', text: 'A(x) = 2x − ⟦x²|2⟧，A′(x) = 2 − x，正好是原來的 f。', values: { x: 3 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { x } = v;
    const cut = Math.min(x, 2);
    return (
      <g>
        <Axes F={AU} xs={seq(0, 4, 1)} ys={[-1, 1, 2]} xName="t" yName="f" />
        <Axes F={AL} xs={seq(0, 4, 1)} ys={[1, 2]} yName="A" />
        <polygon points={polyline([[X(AU, 0), Y(AU, 0)], [X(AU, 0), Y(AU, 2)], [X(AU, cut), Y(AU, fA(cut))], [X(AU, cut), Y(AU, 0)]])} fill={C.blue} opacity={0.3} />
        {x > 2 && <polygon points={polyline([[X(AU, 2), Y(AU, 0)], [X(AU, x), Y(AU, fA(x))], [X(AU, x), Y(AU, 0)]])} fill={C.red} opacity={0.3} />}
        <polyline points={curve(AU, fA)} fill="none" stroke={C.navy} strokeWidth={2.6} />
        <polyline points={curve(AL, FA)} fill="none" stroke={C.muted} strokeWidth={1.2} strokeDasharray="3 4" />
        <polyline points={curve(AL, FA, 0, x, 0.01)} fill="none" stroke={C.green} strokeWidth={2.8} />
        <line x1={X(AL, x - 0.5)} y1={Y(AL, FA(x) - 0.5 * fA(x))} x2={X(AL, x + 0.5)} y2={Y(AL, FA(x) + 0.5 * fA(x))} stroke={C.accent} strokeWidth={2} />
        <circle cx={X(AL, x)} cy={Y(AL, FA(x))} r={5.5} fill={C.green} />
        <Handle x={X(AU, x)} y={Y(AU, fA(x))} />
        <line x1={X(AU, x)} y1={Y(AU, fA(x))} x2={X(AL, x)} y2={Y(AL, FA(x))} stroke={C.accent} strokeDasharray="3 3" opacity={0.5} />
      </g>
    );
  },
  readout: (v) => {
    const { x } = v;
    return [
      { label: 'A(x)', value: `2x − ⟦x²|2⟧ = ${fx(FA(x), 4)}`, strong: true },
      { label: 'A 的斜率', value: `A′(x) = 2 − x = ${fx(fA(x), 3)}，等於 f(x)`, strong: true },
    ];
  },
  onDrag: (px) => ({ x: clamp(Math.round(invX(AU, px) * 100) / 100, 0, 4) }),
  dragHint: '左右拖橘色的點',
  mistakes: [
    '把 A(x) 的最大值放在 f 最大的地方。A 最大在 f 由正變負處，也就是 f = 0 的 x = 2。',
    '算 ∫₀ˣ 時忘了代下限 0，或把變數 t 和上限 x 混在一起。',
  ],
  faq: [
    { q: '基本定理的兩部分？', a: '一、⟦d|dx⟧∫ₐˣ f(t) dt = f(x)；二、∫ₐᵇ f(x) dx = F(b) − F(a)，F 是任一個反導函數。' },
    { q: '為什麼 A′ = f？', a: 'x 增加一點點 h，面積多出一條寬 h、高約 f(x) 的長條，⟦A(x + h) − A(x)|h⟧ ≈ f(x)。' },
  ],
};

/* ═════════ 10. 兩曲線間的面積 ═════════ */

const BC: Frame = { l: 40, r: 500, t: 20, b: 340, x0: -2.5, x1: 3.5, y0: -1, y1: 8 };

const between: ToolDef = {
  slug: 'area-between-parabola-and-line',
  title: '兩曲線圍成的面積：上面減下面再積分',
  short: '拋物線 y = x² 和直線 y = x + c，拉 c 改變直線高度，交點跟著動；面積 = ∫(直線 − 拋物線) dx。',
  book: BOOK,
  chapter: '積分',
  track: TRACK,
  seoTitle: '兩曲線間面積互動圖解｜y = x² 與 y = x + 2 圍成的面積 9/2',
  seoDescription:
    '先解 x² = x + c 找交點，再把「上面的直線減下面的拋物線」從左交點積到右交點。c = 2 時交點 −1、2，面積 ∫(x + 2 − x²) dx = 9/2。拉動 c 看交點與面積怎麼變。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '求 y = x² 與 y = x + 2 所圍成區域的面積。',
  params: [{ key: 'c', label: '直線 y = x + c 的 c', min: 0, max: 5, step: 0.25 }],
  steps: [
    { title: '先找交點', text: 'x² = x + 2，x² − x − 2 = 0，x = −1、2。', values: { c: 2 } },
    { title: '誰在上面', text: '在 −1 和 2 之間，直線比拋物線高（例如 x = 0：2 > 0）。', values: { c: 2 } },
    { title: '積分', text: '∫₋₁² (x + 2 − x²) dx = [⟦x²|2⟧ + 2x − ⟦x³|3⟧]₋₁² = ⟦10|3⟧ − (−⟦7|6⟧) = ⟦9|2⟧。', values: { c: 2 } },
    { title: '直線往上移', text: 'c = 4，交點離比較遠，面積變大。', values: { c: 4 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { c } = v;
    const s = Math.sqrt(1 + 4 * c);
    const x1 = (1 - s) / 2;
    const x2 = (1 + s) / 2;
    const reg: P2[] = [];
    for (let x = x1; x <= x2 + 1e-9; x += 0.02) reg.push([X(BC, x), Y(BC, x + c)]);
    for (let x = x2; x >= x1 - 1e-9; x -= 0.02) reg.push([X(BC, x), Y(BC, x * x)]);
    return (
      <g>
        <Clip id="bc-c" F={BC} />
        <Plane F={BC} step={1} label={1} />
        <g clipPath="url(#bc-c)">
          <polygon points={polyline(reg)} fill={C.accentSoft} stroke="none" />
          <polyline points={curve(BC, (x) => x * x)} fill="none" stroke={C.navy} strokeWidth={2.6} />
          <polyline points={curve(BC, (x) => x + c)} fill="none" stroke={C.blue} strokeWidth={2.4} />
        </g>
        {[x1, x2].map((x, i) => <circle key={i} cx={X(BC, x)} cy={Y(BC, x * x)} r={5} fill={C.accent} />)}
        <Label x={X(BC, x1) - 8} y={Y(BC, x1 * x1) + 18} anchor="end">x = {fx(x1, 2)}</Label>
        <Label x={X(BC, x2) + 8} y={Y(BC, x2 * x2) + 18}>x = {fx(x2, 2)}</Label>
      </g>
    );
  },
  readout: (v) => {
    const { c } = v;
    const s = Math.sqrt(1 + 4 * c);
    return [
      { label: '交點', value: Math.abs(s - Math.round(s)) < 1e-9 ? `x = ${fx((1 - s) / 2, 2)}、x = ${fx((1 + s) / 2, 2)}` : `x = ⟦1 ± √⟨${fx(1 + 4 * c, 2)}⟩|2⟧` },
      { label: '面積', value: `∫ (x + ${fx(c, 2)} − x²) dx = ${fx(s ** 3 / 6, 4)}`, strong: true },
      { label: '公式', value: '拋物線和直線圍成的面積 = ⟦|a|(β − α)³|6⟧' },
    ];
  },
  mistakes: [
    '用「下面減上面」積分得到負數。面積要用上方函數減下方函數。',
    '沒有先求交點就隨便取積分範圍。上下限就是兩圖形的交點 x 坐標。',
  ],
  faq: [
    { q: '⟦|a|(β − α)³|6⟧ 是什麼？', a: '拋物線 y = ax² + ⋯ 與直線圍成的面積捷徑，α、β 是兩交點的 x 坐標。這題 a = 1、β − α = 3，⟦27|6⟧ = ⟦9|2⟧。' },
    { q: '兩條曲線交叉好幾次呢？', a: '在每兩個相鄰交點之間分段，每段都用上方減下方，再加起來。' },
  ],
};

export const MATH_ELECTIVE_C_TOOLS: ToolDef[] = [bounce, epsBand, floorLimit, freeFall, derivTrace, profit, externalTangent, signedArea, accumulate, between];
