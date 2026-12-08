import type { ToolDef, Values } from './types';
import { C } from './types';
import { fx, clamp, X, Y, invX, invY, Plane, Handle, nearest, polyline, minus, type Frame } from './defs-math-chapters';
import { Buttons, hitBtn, frac, HALO, type BtnRow } from './defs-math-book4c';

/* 第一冊補到每章 5 支（下半）：指數與對數、直線與圓 */

const BOOK = '第一冊';
const TRACK = '高一上';
type P2 = [number, number];

/* ═════════ 指數與對數：每天加倍追得上每天 1000 嗎 ═════════ */

const EG: Frame = { l: 50, r: 490, t: 30, b: 330, x0: 0, x1: 30, y0: 0, y1: 32 };
const totA = (n: number) => 1000 * n;
const totB = (n: number) => 2 ** n - 1;
const money = (n: number) => (n >= 1e8 ? `${fx(n / 1e8, 2)} 億` : n >= 1e4 ? `${fx(n / 1e4, 2)} 萬` : n.toLocaleString('en-US'));

const doubling: ToolDef = {
  slug: 'exponential-growth-overtakes-linear',
  title: '每天加倍，什麼時候追過每天 1000 元',
  short: '先猜 1 元每天加倍要幾天才追過每天領 1000 元，再播放看指數成長怎麼後來居上。',
  book: BOOK,
  chapter: '指數與對數',
  track: TRACK,
  seoTitle: '指數成長互動圖解｜每天加倍 vs 每天固定 1000 元，第幾天被追過',
  seoDescription:
    '方案 A 每天領 1000 元，方案 B 第 1 天 1 元、之後每天加倍。先猜 B 的累計總額第幾天超過 A，再播放 30 天：前 10 天 B 遠遠落後，第 14 天反超，第 30 天超過 10 億。用 2ⁿ 與 1000n 比較指數和線性成長。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '方案 A 每天領 1000 元；方案 B 第 1 天領 1 元，之後每天領前一天的 2 倍。B 的累計總額從第幾天開始超過 A？30 天後兩者各領多少？',
  params: [
    { key: 'n', label: '第幾天', min: 1, max: 30, step: 1, smooth: false, play: 10 },
    { key: 'rev', label: '揭曉', min: 0, max: 1, step: 1, kind: 'toggle', hidden: true },
  ],
  guess: {
    prompt: 'B 的累計總額從第幾天開始超過 A？',
    options: ['第 5 天以前', '第 6～10 天', '第 11～15 天', '30 天內追不上'],
    answer: 2,
    reveal: 'rev',
  },
  steps: [
    { title: '先猜', text: 'A 第 1 天就有 1000 元，B 只有 1 元。先選你的答案，再按揭曉。', values: { n: 1, rev: 0 } },
    { title: '前 10 天 B 遠遠落後', text: '第 10 天 A 累計 10000 元，B 累計 1 + 2 + 4 + … + 512 = 2¹⁰ − 1 = 1023 元，只有 A 的十分之一。', values: { n: 10, rev: 1 } },
    { title: '第 13 天還差一點', text: 'A 累計 13000，B 累計 2¹³ − 1 = 8191。B 每天領的錢已經是 4096 元，比 A 多很多。', values: { n: 13, rev: 1 } },
    { title: '第 14 天反超', text: 'A 累計 14000，B 累計 2¹⁴ − 1 = 16383，B 超過 A。之後每天差距都翻倍拉開。', values: { n: 14, rev: 1 } },
    { title: '30 天後', text: 'A 累計 3 萬元，B 累計 2³⁰ − 1 ≈ 10.7 億元。圖上 B 早就衝出畫面。按播放從頭看一遍。', values: { n: 30, rev: 1 } },
  ],
  viewBox: [520, 360],
  render: (v) => {
    const n = Math.round(v.n);
    const rev = v.rev === 1;
    const ptsA: P2[] = [];
    const ptsB: P2[] = [];
    for (let d = 0; d <= n; d++) {
      ptsA.push([X(EG, d), Y(EG, totA(d) / 1000)]);
      ptsB.push([X(EG, d), Y(EG, Math.min(totB(d) / 1000, EG.y1 + 4))]);
    }
    const lastB = Math.min(totB(n) / 1000, EG.y1);
    return (
      <g>
        <defs>
          <clipPath id="eg-clip"><rect x={EG.l} y={EG.t} width={EG.r - EG.l} height={EG.b - EG.t} /></clipPath>
        </defs>
        <Plane F={EG} step={2} label={4} xName="天" yName="累計（千元）" />
        <g clipPath="url(#eg-clip)">
          <polyline points={polyline(ptsA)} fill="none" stroke={C.blue} strokeWidth={2.6} />
          <polyline points={polyline(ptsB)} fill="none" stroke={C.accent} strokeWidth={2.6} />
          {rev && n >= 14 && (
            <g>
              <line x1={X(EG, 14)} y1={EG.t} x2={X(EG, 14)} y2={EG.b} stroke={C.green} strokeDasharray="5 4" />
              <text x={X(EG, 14) - 6} y={EG.t + 16} fontSize={13} fontWeight={700} fill={C.green} textAnchor="end" {...HALO}>第 14 天反超</text>
            </g>
          )}
        </g>
        <circle cx={X(EG, n)} cy={Y(EG, totA(n) / 1000)} r={5} fill={C.blue} />
        {totB(n) / 1000 <= EG.y1 && <circle cx={X(EG, n)} cy={Y(EG, lastB)} r={5} fill={C.accent} />}
        <text x={EG.l + 10} y={EG.t + 40} fontSize={14} fontWeight={700} fill={C.blue} {...HALO}>A：每天 1000 元</text>
        <text x={EG.l + 10} y={EG.t + 60} fontSize={14} fontWeight={700} fill={C.accent} {...HALO}>B：1 元起每天加倍</text>
      </g>
    );
  },
  readout: (v) => {
    const n = Math.round(v.n);
    const rows = [
      { label: `第 ${n} 天 A 累計`, value: `1000 × ${n} = ${money(totA(n))} 元` },
      { label: `第 ${n} 天 B 累計`, value: `2${n === 1 ? '' : String(n).split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]).join('')} − 1 = ${money(totB(n))} 元` },
    ];
    if (v.rev !== 1) return [...rows, { label: '答案', value: '先在上面選答案，再按揭曉' }];
    return [
      ...rows,
      { label: '領先', value: totB(n) > totA(n) ? 'B' : 'A', strong: true },
      { label: '反超的那天', value: '第 14 天（2¹⁴ − 1 = 16383 > 14000）', strong: true },
    ];
  },
  mistakes: [
    '只看前幾天就下結論。指數成長一開始很慢，看起來輸很多，但每天加倍的速度最後一定追過任何固定增加。',
    '把 B 的累計總額算成 2ⁿ。1 + 2 + 4 + … + 2ⁿ⁻¹ = 2ⁿ − 1，少了第 0 次方那一項的位置要扣 1。',
    '以為「加倍」和「每天多 1000」差不多快。加倍是乘法，每天的增加量也跟著變大；固定 1000 是加法，增加量不變。',
  ],
  faq: [
    { q: '不畫圖怎麼找第 14 天？', a: '比較 2ⁿ − 1 和 1000n。2¹⁰ = 1024 是好記的數，從 n = 10 往上試：2¹³ − 1 = 8191 < 13000，2¹⁴ − 1 = 16383 > 14000。' },
    { q: '為什麼說指數成長一定會贏？', a: '只要底數大於 1，aⁿ 遲早會超過任何一次函數 kn，甚至超過任何多項式。差別只在要等多久。' },
  ],
};

/** 整數次方寫成上標，其他寫成「的 … 次方」 */
const SUPD: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const powText = (base: string, e: number) =>
  Number.isInteger(e) ? `${base}${String(e).split('').map((c) => SUPD[c]).join('')}` : `${base} 的 ${minus(String(e))} 次方`;

/* ═════════ 指數與對數：對數圖形的平移 ═════════ */

const LT: Frame = { l: 30, r: 490, t: 20, b: 380, x0: -2, x1: 10, y0: -5, y1: 5 };

const logShift: ToolDef = {
  slug: 'logarithmic-graph-translation',
  title: '對數圖形平移：y = log₂(x − h) + k',
  short: '拖橘色的點，整條 y = log₂x 跟著平移，漸近線、定義域、x 截距一起變。',
  book: BOOK,
  chapter: '指數與對數',
  track: TRACK,
  seoTitle: '對數函數圖形平移互動圖解｜y = log₂(x − 3) + 1 的漸近線、定義域與 x 截距',
  seoDescription:
    '把 y = log₂x 上的點 (1, 0) 拖到 (h + 1, k)，整條曲線往右 h、往上 k，鉛直漸近線從 x = 0 搬到 x = h，定義域變成 x > h。即時算出函數式與 x 截距，也可切換成底數 1/2。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '函數 y = log₂(x − 3) + 1 的圖形可由 y = log₂x 如何平移得到？求它的漸近線、定義域，以及與 x 軸的交點。',
  params: [
    { key: 'h', label: '往右 h', min: -1, max: 6, step: 0.5 },
    { key: 'k', label: '往上 k', min: -3, max: 3, step: 0.5 },
    { key: 'half', label: '底數改成 ½', min: 0, max: 1, step: 1, kind: 'toggle' },
  ],
  steps: [
    { title: '原本的 y = log₂x', text: '過 (1, 0)、(2, 1)、(4, 2)，鉛直漸近線是 y 軸 x = 0，定義域 x > 0。', values: { h: 0, k: 0, half: 0 } },
    { title: 'x 換成 x − 3：往右 3', text: 'y = log₂(x − 3) 要 x − 3 = 1 才等於 0，所以 (1, 0) 搬到 (4, 0)。整條往右 3，漸近線變成 x = 3。', values: { h: 3, k: 0, half: 0 } },
    { title: '再加 1：往上 1', text: 'y = log₂(x − 3) + 1，(1, 0) 最後到 (4, 1)。定義域是 x − 3 > 0，也就是 x > 3。', values: { h: 3, k: 1, half: 0 } },
    { title: '和 x 軸的交點', text: '令 y = 0：log₂(x − 3) = −1，x − 3 = 2⁻¹ = ⟦1|2⟧，x = ⟦7|2⟧。', values: { h: 3, k: 1, half: 0 } },
    { title: '底數換成 ½', text: 'y = log_{½}(x − 3) + 1 是遞減的，平移的規則一樣：漸近線 x = 3，過 (4, 1)。', values: { h: 3, k: 1, half: 1 } },
  ],
  viewBox: [520, 400],
  render: (v) => {
    const { h, k, half } = v;
    const base = half ? 0.5 : 2;
    const lg = (x: number) => Math.log(x) / Math.log(base);
    const curve = (dx: number, dy: number) => {
      const pts: P2[] = [];
      for (let t = 0.02; t + dx <= LT.x1 + 0.1; t += t < 1 ? 0.02 : 0.08) pts.push([X(LT, t + dx), Y(LT, clamp(lg(t) + dy, LT.y0 - 2, LT.y1 + 2))]);
      return polyline(pts);
    };
    const marks = [1, 2, 4];
    return (
      <g>
        <defs>
          <clipPath id="lt-clip"><rect x={LT.l} y={LT.t} width={LT.r - LT.l} height={LT.b - LT.t} /></clipPath>
          <marker id="lt-arr" markerWidth={8} markerHeight={8} refX={6} refY={3} orient="auto"><path d="M0,0 L6,3 L0,6 z" fill={C.muted} /></marker>
        </defs>
        <Plane F={LT} step={1} label={2} />
        <g clipPath="url(#lt-clip)">
          <polyline points={curve(0, 0)} fill="none" stroke={C.muted} strokeWidth={2} strokeDasharray="5 4" />
          <polyline points={curve(h, k)} fill="none" stroke={C.navy} strokeWidth={2.8} />
          <line x1={X(LT, h)} y1={LT.t} x2={X(LT, h)} y2={LT.b} stroke={C.red} strokeWidth={1.6} strokeDasharray="6 4" />
          {(h !== 0 || k !== 0) &&
            marks.map((m) => (
              <line key={m} x1={X(LT, m)} y1={Y(LT, lg(m))} x2={X(LT, m + h)} y2={Y(LT, lg(m) + k)} stroke={C.muted} strokeWidth={1.2} markerEnd="url(#lt-arr)" />
            ))}
          {marks.slice(1).map((m) => (
            <circle key={m} cx={X(LT, m + h)} cy={Y(LT, lg(m) + k)} r={4} fill={C.navy} />
          ))}
        </g>
        <text x={X(LT, h) + 5} y={LT.b - 8} fontSize={13} fontWeight={700} fill={C.red} {...HALO}>x = {fx(h, 1)}</text>
        <Handle x={X(LT, 1 + h)} y={Y(LT, k)} label={`(${fx(1 + h, 1)}, ${fx(k, 1)})`} dx={12} dy={half ? -12 : 22} />
      </g>
    );
  },
  readout: (v) => {
    const { h, k, half } = v;
    const inner = h === 0 ? 'x' : `x ${h > 0 ? '−' : '+'} ${fx(Math.abs(h), 1)}`;
    const xi = h + (half ? 0.5 : 2) ** -k;
    return [
      { label: '函數', value: `y = log${half ? '_½' : '₂'}(${inner})${k === 0 ? '' : ` ${k > 0 ? '+' : '−'} ${fx(Math.abs(k), 1)}`}`.replace('log_½', 'log½'), strong: true },
      { label: '平移', value: `往${h >= 0 ? '右' : '左'} ${fx(Math.abs(h), 1)}、往${k >= 0 ? '上' : '下'} ${fx(Math.abs(k), 1)}` },
      { label: '漸近線、定義域', value: `x = ${fx(h, 1)}；x > ${fx(h, 1)}` },
      { label: '和 x 軸交點', value: `x = ${fx(h, 1)} + ${powText(half ? '(½)' : '2', -k)} ${Number.isInteger(xi * 1000) ? '=' : '≈'} ${fx(xi, 3)}`, strong: true },
    ];
  },
  onDrag: (px, py) => ({
    h: clamp(Math.round((invX(LT, px) - 1) * 2) / 2, -1, 6),
    k: clamp(Math.round(invY(LT, py) * 2) / 2, -3, 3),
  }),
  dragHint: '拖橘色的點（原本的 (1, 0)），整條曲線跟著移',
  mistakes: [
    '把 log₂(x − 3) 看成往左 3。x 要多 3 才能得到原來的值，所以圖形往右移。',
    '定義域寫成 x > 0。平移後真數是 x − 3，要 x − 3 > 0，定義域是 x > 3。',
    '把 log₂(x − 3) 拆成 log₂x − log₂3。對數只有乘除能拆成加減，真數裡的減法不能拆。',
  ],
  faq: [
    { q: '指數函數的平移也一樣嗎？', a: '一樣。y = 2ˣ⁻ʰ + k 是 y = 2ˣ 往右 h、往上 k，水平漸近線從 y = 0 變成 y = k，值域變成 y > k。' },
    { q: '為什麼特別盯著 (1, 0)？', a: '不管底數是多少，logₐ1 = 0，所以每條對數曲線都過 (1, 0)。追蹤它搬到哪裡，就知道整條往哪裡平移。' },
  ],
};

/* ═════════ 指數與對數：同一個真數，不同底數比大小 ═════════ */

const LC: Frame = { l: 30, r: 470, t: 20, b: 380, x0: 0, x1: 9, y0: -3.5, y1: 3.5 };
const LOG_BASES = [
  { b: 2, name: 'log₂x', col: C.accent },
  { b: 3, name: 'log₃x', col: C.blue },
  { b: 10, name: 'log x', col: C.green },
  { b: 0.5, name: 'log½x', col: C.red },
];

const logCompare: ToolDef = {
  slug: 'compare-logarithms-different-bases',
  title: '對數比大小：底數不同時看圖',
  short: '拖鉛直線，同一個真數 x 在四條對數曲線上的高度一眼比出大小，跨過 x = 1 順序整個反過來。',
  book: BOOK,
  chapter: '指數與對數',
  track: TRACK,
  seoTitle: '對數比大小互動圖解｜log₂5、log₃5、log½5 誰大，真數小於 1 時為什麼反過來',
  seoDescription:
    '在同一張圖畫出 y = log₂x、log₃x、log x、log½x，拖動鉛直線 x = t，四個對數值就是四個交點的高度。x > 1 時底數越大值越小，0 < x < 1 時順序反過來，x = 1 時全都是 0。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '比較 log₂5、log₃5、log₀.₅5 的大小；再比較 log₂0.5、log₃0.5、log₀.₅0.5 的大小。',
  params: [{ key: 't', label: '真數 x', min: 0.1, max: 9, step: 0.1 }],
  steps: [
    { title: '四條曲線都過 (1, 0)', text: 'logₐ1 = 0，不管底數是多少都一樣。所以 x = 1 時四個值相等。', values: { t: 1 } },
    { title: 'x = 5：底數越大越矮', text: 'log₂5 ≈ 2.32 > log₃5 ≈ 1.46 > log 5 ≈ 0.70 > 0 > log½5 ≈ −2.32。底數大於 1 時，底數越大要長到 5 越容易，需要的次方越小。', values: { t: 5 } },
    { title: 'x = 0.5：順序反過來', text: 'log½0.5 = 1 > log 0.5 ≈ −0.30 > log₃0.5 ≈ −0.63 > log₂0.5 = −1。真數小於 1 時，底數大於 1 的對數都是負的，底數越大越接近 0。', values: { t: 0.5 } },
    { title: '和 1 比：看曲線哪裡碰到 y = 1', text: 'log₂x 在 x = 2 時等於 1，log₃x 在 x = 3 時等於 1。所以 log₂3 > 1 > log₃2，不用計算機也能比。', values: { t: 3 } },
    { title: '底數 ½ 和 2 對稱', text: 'log½x = −log₂x，兩條曲線對 x 軸對稱。', values: { t: 4 } },
  ],
  viewBox: [520, 400],
  render: (v) => {
    const t = v.t;
    return (
      <g>
        <defs>
          <clipPath id="lc-clip"><rect x={LC.l} y={LC.t} width={LC.r - LC.l} height={LC.b - LC.t} /></clipPath>
        </defs>
        <Plane F={LC} step={1} label={1} />
        <line x1={LC.l} y1={Y(LC, 1)} x2={LC.r} y2={Y(LC, 1)} stroke={C.muted} strokeDasharray="3 4" />
        <text x={LC.r - 2} y={Y(LC, 1) - 5} fontSize={12} fill={C.muted} textAnchor="end">y = 1</text>
        <g clipPath="url(#lc-clip)">
          {LOG_BASES.map(({ b, col }) => {
            const pts: P2[] = [];
            for (let x = 0.01; x <= LC.x1 + 0.05; x += x < 1 ? 0.01 : 0.05) pts.push([X(LC, x), Y(LC, clamp(Math.log(x) / Math.log(b), -6, 6))]);
            return <polyline key={b} points={polyline(pts)} fill="none" stroke={col} strokeWidth={2.4} />;
          })}
        </g>
        {LOG_BASES.map(({ b, name, col }) => {
          const yEnd = Math.log(LC.x1) / Math.log(b);
          return (
            <text key={name} x={LC.r + 4} y={Y(LC, yEnd) + 4} fontSize={12} fontWeight={700} fill={col}>{name}</text>
          );
        })}
        <line x1={X(LC, t)} y1={LC.t} x2={X(LC, t)} y2={LC.b} stroke={C.navy} strokeWidth={1.5} strokeDasharray="5 4" />
        {LOG_BASES.map(({ b, col }) => {
          const y = Math.log(t) / Math.log(b);
          return y >= LC.y0 && y <= LC.y1 ? <circle key={b} cx={X(LC, t)} cy={Y(LC, y)} r={5.5} fill={col} stroke="#fff" strokeWidth={2} /> : null;
        })}
        <Handle x={X(LC, t)} y={LC.b - 14} label={`x = ${fx(t, 1)}`} dx={12} dy={4} />
      </g>
    );
  },
  readout: (v) => {
    const t = v.t;
    const vals = LOG_BASES.map(({ b, name }) => ({ name: name.replace('x', fx(t, 1)), y: Math.log(t) / Math.log(b) }));
    const order = [...vals].sort((a, b) => b.y - a.y);
    return [
      ...vals.map((r) => ({ label: r.name, value: fx(r.y, 3) })),
      { label: '由大到小', value: Math.abs(t - 1) < 1e-9 ? '全部等於 0' : order.map((r) => r.name).join(' > '), strong: true },
    ];
  },
  onDrag: (px) => ({ t: clamp(Math.round(invX(LC, px) * 10) / 10, 0.1, 9) }),
  dragHint: '左右拖鉛直線，看四個交點的高度',
  mistakes: [
    '以為底數越大對數值越大。真數大於 1 時剛好相反，底數越大，值越小。',
    '忘了真數小於 1 時順序會反過來。比大小前先看真數在 1 的哪一邊。',
    '比較 log₂3 和 log₃2 時硬算。拿 1 當中間值：log₂3 > log₂2 = 1，log₃2 < log₃3 = 1。',
  ],
  faq: [
    { q: '有沒有代數的比法？', a: '用換底公式化成同底：log₂5 = ⟦log 5|log 2⟧、log₃5 = ⟦log 5|log 3⟧，分子一樣都是正的，分母 log 2 < log 3，所以 log₂5 比較大。' },
    { q: '底數不同、真數也不同怎麼比？', a: '先找中間值，例如 0、1、⟦1|2⟧，或把兩個數都化成同底。常見題如 log₂3 和 log₃4，可以都和 ⟦3|2⟧ 比：2 的 ⟦3|2⟧ 次方 = 2√⟨2⟩ ≈ 2.83 < 3，所以 log₂3 > ⟦3|2⟧；3 的 ⟦3|2⟧ 次方 = 3√⟨3⟩ ≈ 5.2 > 4，所以 log₃4 < ⟦3|2⟧。' },
  ],
};

/* ═════════ 指數與對數：2ⁿ 有幾位數 ═════════ */

const LOG2 = Math.log10(2);
function pow2(n: number) {
  let v = BigInt(1);
  const two = BigInt(2);
  for (let i = 0; i < n; i++) v *= two;
  return v.toString();
}
const DG = { l: 40, r: 480, y1: 120, y2: 270 };

const digits: ToolDef = {
  slug: 'number-of-digits-power-of-two',
  title: '2ⁿ 有幾位數、最高位是多少',
  short: '拉 n，n·log 2 的整數部分決定位數，小數部分在對數尺上指出最高位數字。',
  book: BOOK,
  chapter: '指數與對數',
  track: TRACK,
  seoTitle: '常用對數求位數互動圖解｜2¹⁰⁰ 是幾位數、最高位數字是多少',
  seoDescription:
    '用 log 2 ≈ 0.3010 算 log 2ⁿ = n × 0.3010：整數部分（首數）加 1 就是位數，小數部分（尾數）放在對數尺上看落在哪兩個刻度之間，就是最高位數字。拉動 n 從 1 到 100，和真正的 2ⁿ 逐位對照。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '已知 log 2 ≈ 0.3010、log 3 ≈ 0.4771。2¹⁰⁰ 是幾位數？最高位數字是多少？',
  params: [{ key: 'n', label: 'n', min: 1, max: 100, step: 1, smooth: false, play: 12 }],
  steps: [
    { title: '2¹⁰ = 1024', text: 'log 2¹⁰ = 10 × 0.3010 = 3.010。整數部分 3，代表 2¹⁰ 在 10³ 和 10⁴ 之間，是 4 位數。', values: { n: 10 } },
    { title: '小數部分決定最高位', text: '2¹³ = 8192：log 2¹³ ≈ 3.913，小數部分 0.913 介於 log 8 ≈ 0.903 和 log 9 ≈ 0.954 之間，所以最高位是 8。', values: { n: 13 } },
    { title: '2⁶⁴ 有 20 位', text: '64 × 0.3010 ≈ 19.27，整數部分 19，是 20 位數。小數 0.27 介於 log 1 = 0 和 log 2 ≈ 0.301 之間，最高位是 1。', values: { n: 64 } },
    { title: '2¹⁰⁰', text: '100 × 0.3010 = 30.10，整數部分 30，是 31 位數。小數 0.10 < log 2，最高位是 1。按播放看 n 從 1 跑到 100。', values: { n: 100 } },
  ],
  viewBox: [520, 360],
  render: (v) => {
    const n = Math.round(v.n);
    const L = n * LOG2;
    const ip = Math.floor(L);
    const fp = L - ip;
    const s = pow2(n);
    const lead = Number(s[0]);
    const AX = (x: number) => DG.l + (x / 31) * (DG.r - DG.l);
    const MX = (x: number) => DG.l + x * (DG.r - DG.l);
    return (
      <g>
        <text x={DG.l} y={40} fontSize={15} fontWeight={700} fill={C.navy}>log 2{String(n).split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]).join('')} = {n} × log 2 ≈ {L.toFixed(3)}</text>
        <text x={DG.l} y={64} fontSize={13} fill={C.muted}>整數部分 {ip}（首數）、小數部分 {fp.toFixed(3)}（尾數）</text>
        {/* 位數尺 */}
        <line x1={DG.l} y1={DG.y1} x2={DG.r} y2={DG.y1} stroke={C.axis} strokeWidth={1.5} />
        {Array.from({ length: 32 }, (_, i) => (
          <g key={i}>
            <line x1={AX(i)} y1={DG.y1 - (i % 5 === 0 ? 8 : 4)} x2={AX(i)} y2={DG.y1 + (i % 5 === 0 ? 8 : 4)} stroke={C.axis} />
            {i % 5 === 0 && <text x={AX(i)} y={DG.y1 + 22} fontSize={11} fill={C.muted} textAnchor="middle">{i}</text>}
          </g>
        ))}
        <line x1={AX(ip)} y1={DG.y1} x2={AX(ip + 1)} y2={DG.y1} stroke={C.accent} strokeWidth={8} opacity={0.6} />
        <circle cx={AX(L)} cy={DG.y1} r={7} fill={C.navy} stroke="#fff" strokeWidth={2} />
        <text x={AX(ip + 0.5)} y={DG.y1 - 16} fontSize={13} fontWeight={700} fill={C.accent} textAnchor="middle" {...HALO}>{ip + 1} 位數</text>
        <text x={DG.l} y={DG.y1 + 44} fontSize={12} fill={C.muted}>log 的值在 {ip} 和 {ip + 1} 之間 → 2ⁿ 在 {powText('10', ip)} 和 {powText('10', ip + 1)} 之間</text>
        {/* 尾數的對數尺 */}
        <text x={DG.l} y={DG.y2 - 40} fontSize={13} fontWeight={700} fill={C.navy}>尾數放在對數尺上（刻度 d 的位置是 log d）</text>
        <line x1={MX(0)} y1={DG.y2} x2={MX(1)} y2={DG.y2} stroke={C.axis} strokeWidth={1.5} />
        {Array.from({ length: 9 }, (_, i) => i + 1).map((d) => (
          <g key={d}>
            {d === lead && <rect x={MX(Math.log10(d))} y={DG.y2 - 10} width={MX(Math.log10(d + 1)) - MX(Math.log10(d))} height={20} fill={C.accentSoft} />}
            <line x1={MX(Math.log10(d))} y1={DG.y2 - 8} x2={MX(Math.log10(d))} y2={DG.y2 + 8} stroke={C.axis} />
            <text x={MX(Math.log10(d))} y={DG.y2 + 24} fontSize={13} fontWeight={700} fill={d === lead ? C.accent : C.navy} textAnchor="middle">{d}</text>
          </g>
        ))}
        <line x1={MX(1)} y1={DG.y2 - 8} x2={MX(1)} y2={DG.y2 + 8} stroke={C.axis} />
        <text x={MX(1)} y={DG.y2 + 24} fontSize={13} fill={C.muted} textAnchor="middle">10</text>
        <circle cx={MX(fp)} cy={DG.y2} r={7} fill={C.navy} stroke="#fff" strokeWidth={2} />
        <text x={DG.l} y={DG.y2 + 56} fontSize={13} fill={C.muted}>尾數 {fp.toFixed(3)} 落在 log {lead} 和 log {lead + 1} 之間 → 最高位是 {lead}</text>
      </g>
    );
  },
  readout: (v) => {
    const n = Math.round(v.n);
    const s = pow2(n);
    return [
      { label: `2${String(n).split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]).join('')}`, value: s.length > 14 ? `${s.slice(0, 12)}…（共 ${s.length} 位）` : s },
      { label: '位數', value: `${Math.floor(n * LOG2)} + 1 = ${s.length}`, strong: true },
      { label: '最高位數字', value: s[0], strong: true },
    ];
  },
  mistakes: [
    '位數寫成整數部分本身。log N 的整數部分是 k，代表 10ᵏ ≤ N < 10ᵏ⁺¹，N 是 k + 1 位數。',
    '用尾數找最高位時，拿尾數直接當最高位。尾數 0.10 不是最高位 1 的意思，是要看它落在哪兩個 log d 之間。',
    '負次方（像 2⁻¹⁰⁰）也用同一招算位數。小於 1 的數要問「小數點後第幾位開始不是 0」，首數是負的，要另外處理。',
  ],
  faq: [
    { q: '為什麼 log 的整數部分加 1 就是位數？', a: '1 位數在 1 到 9 之間，log 在 0 到 1 之間；2 位數在 10 到 99 之間，log 在 1 到 2 之間。每多一位，log 就多 1。' },
    { q: '最高位數字怎麼用 log 3 判斷？', a: '如果尾數介於 log 2 ≈ 0.301 和 log 3 ≈ 0.477 之間，最高位就是 2。log 4 = 2 log 2、log 6 = log 2 + log 3，題目給 log 2、log 3 就能算出大部分刻度。' },
  ],
};

/* ═════════ 直線與圓：點到直線的距離 ═════════ */

const PL: Frame = { l: 30, r: 410, t: 20, b: 400, x0: -3, x1: 9, y0: -3, y1: 9 };

const pointLine: ToolDef = {
  slug: 'distance-from-point-to-line',
  title: '點到直線的距離公式',
  short: '拖點 P，垂足和距離即時畫出來，代入 |ax₀ + by₀ − c| 再除以 √(a² + b²)。',
  book: BOOK,
  chapter: '直線與圓',
  track: TRACK,
  seoTitle: '點到直線距離公式互動圖解｜P(5, 4) 到 3x + 4y = 12 的距離怎麼算',
  seoDescription:
    '拖動點 P、調整直線 ax + by = c，從 P 畫垂線到直線，垂足和距離即時算出。分子 |ax₀ + by₀ − c| 的正負號還能告訴你 P 在直線的哪一側。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '求點 P(5, 4) 到直線 3x + 4y = 12 的距離，以及垂足坐標。',
  params: [
    { key: 'a', label: 'a', min: -5, max: 5, step: 1, smooth: false },
    { key: 'b', label: 'b', min: -5, max: 5, step: 1, smooth: false },
    { key: 'c', label: 'c', min: -20, max: 30, step: 1, smooth: false },
    { key: 'px', label: 'P 的 x', min: -3, max: 9, step: 1, hidden: true },
    { key: 'py', label: 'P 的 y', min: -3, max: 9, step: 1, hidden: true },
  ],
  steps: [
    { title: '題目', text: '直線 3x + 4y = 12 過 (4, 0) 和 (0, 3)。從 P(5, 4) 往直線畫垂線，垂線長就是距離。', values: { a: 3, b: 4, c: 12, px: 5, py: 4 } },
    { title: '代公式', text: 'd = ⟦∣3 × 5 + 4 × 4 − 12∣|√⟨3² + 4²⟩⟧ = ⟦19|5⟧。分母 √⟨a² + b²⟩ 是法向量 (3, 4) 的長度。', values: { a: 3, b: 4, c: 12, px: 5, py: 4 } },
    { title: '點在直線另一側', text: 'P 換到 (0, 0)：3 × 0 + 4 × 0 − 12 = −12 是負的，代表在直線另一側，距離 ⟦12|5⟧。分子要加絕對值。', values: { a: 3, b: 4, c: 12, px: 0, py: 0 } },
    { title: '點在直線上', text: 'P(4, 0) 代進去 3 × 4 + 0 − 12 = 0，距離是 0。', values: { a: 3, b: 4, c: 12, px: 4, py: 0 } },
    { title: '斜率不好看的直線', text: '2x − y = 1、P(1, 5)：d = ⟦∣2 − 5 − 1∣|√⟨5⟩⟧ = ⟦4|√⟨5⟩⟧ ≈ 1.79。', values: { a: 2, b: -1, c: 1, px: 1, py: 5 } },
  ],
  viewBox: [420, 420],
  render: (v) => {
    const { a, b, c, px, py } = v;
    if (a === 0 && b === 0) {
      return (
        <g>
          <Plane F={PL} step={1} label={2} />
          <text x={PL.l + 10} y={PL.t + 24} fontSize={15} fontWeight={700} fill={C.red}>a、b 不能同時是 0</text>
        </g>
      );
    }
    const nn = a * a + b * b;
    const s = (a * px + b * py - c) / nn;
    const hx = px - s * a;
    const hy = py - s * b;
    const q0: P2 = [(c * a) / nn, (c * b) / nn];
    const dir: P2 = [-b / Math.sqrt(nn), a / Math.sqrt(nn)];
    const Lg = 30;
    const sign = a * px + b * py - c;
    // 直線 ax + by > c 那一側塗淡色：沿法向量往外推的大多邊形
    const nx = a / Math.sqrt(nn);
    const ny = b / Math.sqrt(nn);
    const side: P2[] = [
      [q0[0] - dir[0] * Lg, q0[1] - dir[1] * Lg],
      [q0[0] + dir[0] * Lg, q0[1] + dir[1] * Lg],
      [q0[0] + dir[0] * Lg + nx * Lg, q0[1] + dir[1] * Lg + ny * Lg],
      [q0[0] - dir[0] * Lg + nx * Lg, q0[1] - dir[1] * Lg + ny * Lg],
    ];
    return (
      <g>
        <defs>
          <clipPath id="pl-clip"><rect x={PL.l} y={PL.t} width={PL.r - PL.l} height={PL.b - PL.t} /></clipPath>
        </defs>
        <Plane F={PL} step={1} label={2} />
        <g clipPath="url(#pl-clip)">
          <polygon points={polyline(side.map(([x, y]) => [X(PL, x), Y(PL, y)] as P2))} fill={C.accentSoft} opacity={0.6} />
          <line x1={X(PL, q0[0] - dir[0] * Lg)} y1={Y(PL, q0[1] - dir[1] * Lg)} x2={X(PL, q0[0] + dir[0] * Lg)} y2={Y(PL, q0[1] + dir[1] * Lg)} stroke={C.navy} strokeWidth={2.6} />
        </g>
        <line x1={X(PL, px)} y1={Y(PL, py)} x2={X(PL, hx)} y2={Y(PL, hy)} stroke={C.accent} strokeWidth={3} />
        {Math.abs(sign) > 1e-9 && (
          <path
            d={`M ${X(PL, hx + dir[0] * 0.4)} ${Y(PL, hy + dir[1] * 0.4)} L ${X(PL, hx + dir[0] * 0.4 + Math.sign(sign) * nx * 0.4)} ${Y(PL, hy + dir[1] * 0.4 + Math.sign(sign) * ny * 0.4)} L ${X(PL, hx + Math.sign(sign) * nx * 0.4)} ${Y(PL, hy + Math.sign(sign) * ny * 0.4)}`}
            fill="none"
            stroke={C.navy}
            strokeWidth={1.2}
          />
        )}
        <circle cx={X(PL, hx)} cy={Y(PL, hy)} r={5} fill={C.navy} />
        <text x={X(PL, hx) + 8} y={Y(PL, hy) + 18} fontSize={13} fontWeight={700} fill={C.navy} {...HALO}>H</text>
        <text x={X(PL, (px + hx) / 2) + 8} y={Y(PL, (py + hy) / 2) - 6} fontSize={14} fontWeight={700} fill={C.accent} {...HALO}>d</text>
        <Handle x={X(PL, px)} y={Y(PL, py)} label={`P(${minus(String(px))}, ${minus(String(py))})`} dx={12} dy={-12} />
      </g>
    );
  },
  readout: (v) => {
    const { a, b, c, px, py } = v;
    if (a === 0 && b === 0) return [{ label: '直線', value: 'a、b 不能同時是 0' }];
    const nn = a * a + b * b;
    const num = a * px + b * py - c;
    const r = Math.round(Math.sqrt(nn));
    const den = r * r === nn ? String(r) : `√⟨${nn}⟩`;
    const exact = r * r === nn ? frac(Math.abs(num), r) : num === 0 ? '0' : `⟦${Math.abs(num)}|√⟨${nn}⟩⟧`;
    const s = num / nn;
    const term = (k: number, t: string, first = false) => (k === 0 ? '' : `${first ? (k < 0 ? '−' : '') : k < 0 ? ' − ' : ' + '}${Math.abs(k) === 1 ? '' : Math.abs(k)}${t}`);
    return [
      { label: '直線', value: `${term(a, 'x', true)}${term(b, 'y', a === 0)} = ${minus(String(c))}` },
      { label: '代入 ax₀ + by₀ − c', value: `${minus(String(num))}（${num > 0 ? '在淡色那一側' : num < 0 ? '在另一側' : '在直線上'}）` },
      { label: '距離 d', value: `⟦∣${minus(String(num))}∣|${den}⟧ = ${exact} ≈ ${fx(Math.abs(num) / Math.sqrt(nn), 3)}`, strong: true },
      { label: '垂足 H', value: `(${fx(px - s * a, 3)}, ${fx(py - s * b, 3)})` },
    ];
  },
  onDrag: (px, py) => ({ px: clamp(Math.round(invX(PL, px)), -3, 9), py: clamp(Math.round(invY(PL, py)), -3, 9) }),
  dragHint: '拖橘色的點 P，拉桿改直線',
  mistakes: [
    '直線沒有先移項成 ax + by = c（或 ax + by + c = 0）就代公式。例如 y = 2x − 1 要先改成 2x − y = 1。',
    '分子忘了絕對值，算出負的距離。正負號只代表在直線的哪一側，距離一定是正的。',
    '分母寫成 a² + b² 沒有開根號。分母是法向量的長度 √⟨a² + b²⟩。',
  ],
  faq: [
    { q: '兩平行線的距離怎麼算？', a: 'ax + by = c₁ 和 ax + by = c₂ 的距離是 ⟦∣c₁ − c₂∣|√⟨a² + b²⟩⟧。在其中一條線上任取一點，代點到直線距離公式就會得到這個式子。' },
    { q: '公式從哪裡來？', a: '從 P 沿法向量 (a, b) 走 t 倍到直線上，代入直線方程式解出 t = ⟦c − ax₀ − by₀|a² + b²⟧，走的距離是 ∣t∣ × √⟨a² + b²⟩，整理就是公式。' },
  ],
};

/* ═════════ 直線與圓：光線反射走最短路徑 ═════════ */

const RF: Frame = { l: 30, r: 490, t: 20, b: 380, x0: -1, x1: 9, y0: -4, y1: 5 };
const optP = (v: Values) => v.ax + ((v.bx - v.ax) * v.ay) / (v.ay + v.by);
const pathLen = (v: Values, p: number) => Math.hypot(p - v.ax, v.ay) + Math.hypot(v.bx - p, v.by);

const reflectPath: ToolDef = {
  slug: 'reflection-shortest-path',
  title: '光線反射：到河邊取水的最短路徑',
  short: '先猜 P 該靠近 A 還是 B，再拖 P 找最短；把 A 對 x 軸鏡射，連直線就找到答案。',
  book: BOOK,
  chapter: '直線與圓',
  track: TRACK,
  seoTitle: '最短路徑對稱點互動圖解｜A(1, 3)、B(6, 2) 在 x 軸上找 P 使 AP + PB 最小',
  seoDescription:
    '從 A 走到 x 軸上的 P 再走到 B，P 放哪裡路最短？先猜，再拖動 P 看 AP + PB 的變化。揭曉後把 A 對 x 軸鏡射成 A′，A′B 連線和 x 軸的交點就是答案，也正是光線反射時入射角等於反射角的位置。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '坐標平面上 A(1, 3)、B(6, 2)，P 在 x 軸上。P 在哪裡時 AP + PB 最小？最小值是多少？',
  params: [
    { key: 'ax', label: 'A 的 x', min: -1, max: 9, step: 0.5, hidden: true },
    { key: 'ay', label: 'A 的 y', min: 0.5, max: 4.5, step: 0.5, hidden: true },
    { key: 'bx', label: 'B 的 x', min: -1, max: 9, step: 0.5, hidden: true },
    { key: 'by', label: 'B 的 y', min: 0.5, max: 4.5, step: 0.5, hidden: true },
    { key: 'p', label: 'P 的 x 坐標', min: -1, max: 9, step: 0.1 },
    { key: 'rev', label: '揭曉', min: 0, max: 1, step: 1, kind: 'toggle', hidden: true },
  ],
  guess: {
    prompt: 'A 比較高、B 比較低。AP + PB 最短時，P 在哪裡？',
    options: ['A、B 中點的正下方', '比中點更靠近 A', '比中點更靠近 B'],
    answer: (v) => {
      const o = optP(v);
      const mid = (v.ax + v.bx) / 2;
      if (Math.abs(o - mid) < 0.05) return 0;
      return Math.abs(o - v.ax) < Math.abs(mid - v.ax) ? 1 : 2;
    },
    reveal: 'rev',
  },
  steps: [
    { title: '先猜', text: '從 A 走到 x 軸（河邊）取水，再走到 B。P 放在中點正下方嗎？先選答案，再按揭曉。', values: { ax: 1, ay: 3, bx: 6, by: 2, p: 3.5, rev: 0 } },
    { title: '把 A 鏡射到 x 軸下方', text: 'A(1, 3) 對 x 軸的對稱點是 A′(1, −3)。x 軸上任一點 P 都有 AP = A′P，所以 AP + PB = A′P + PB。', values: { ax: 1, ay: 3, bx: 6, by: 2, p: 3.5, rev: 1 } },
    { title: 'A′ 到 B 走直線最短', text: 'A′P + PB 是一條折線，兩點之間直線最短。A′B 和 x 軸的交點 P = (4, 0)，比中點 3.5 更靠近 B。', values: { ax: 1, ay: 3, bx: 6, by: 2, p: 4, rev: 1 } },
    { title: '最小值', text: 'A′B = √⟨(6 − 1)² + (2 + 3)²⟩ = √⟨50⟩ = 5√⟨2⟩ ≈ 7.07。拖 P 離開 (4, 0)，總長都會變長。', values: { ax: 1, ay: 3, bx: 6, by: 2, p: 2, rev: 1 } },
    { title: '入射角等於反射角', text: '在最短的位置，AP 和 PB 跟 x 軸的夾角相等，這就是光線反射走的路線。光總是走最快的路。', values: { ax: 1, ay: 3, bx: 6, by: 2, p: 4, rev: 1 } },
  ],
  viewBox: [520, 400],
  render: (v) => {
    const { ax, ay, bx, by, p } = v;
    const rev = v.rev === 1;
    const o = optP(v);
    const at = Math.abs(p - o) < 0.06;
    return (
      <g>
        <Plane F={RF} step={1} label={2} />
        <rect x={RF.l} y={Y(RF, 0)} width={RF.r - RF.l} height={5} fill={C.blueSoft} />
        {rev && (
          <g>
            <line x1={X(RF, ax)} y1={Y(RF, ay)} x2={X(RF, ax)} y2={Y(RF, -ay)} stroke={C.muted} strokeDasharray="3 4" />
            <line x1={X(RF, ax)} y1={Y(RF, -ay)} x2={X(RF, bx)} y2={Y(RF, by)} stroke={C.green} strokeWidth={1.6} strokeDasharray="6 4" />
            <line x1={X(RF, ax)} y1={Y(RF, -ay)} x2={X(RF, p)} y2={Y(RF, 0)} stroke={C.accent} strokeWidth={2} strokeDasharray="4 3" opacity={0.7} />
            <circle cx={X(RF, ax)} cy={Y(RF, -ay)} r={6} fill="#fff" stroke={C.navy} strokeWidth={2} />
            <text x={X(RF, ax) - 10} y={Y(RF, -ay) + 5} fontSize={14} fontWeight={700} fill={C.navy} textAnchor="end">A′</text>
            <circle cx={X(RF, o)} cy={Y(RF, 0)} r={6} fill={C.green} />
          </g>
        )}
        <polyline points={polyline([[X(RF, ax), Y(RF, ay)], [X(RF, p), Y(RF, 0)], [X(RF, bx), Y(RF, by)]])} fill="none" stroke={at && rev ? C.green : C.accent} strokeWidth={3} />
        <Handle x={X(RF, ax)} y={Y(RF, ay)} label="A" dx={-12} dy={-10} />
        <Handle x={X(RF, bx)} y={Y(RF, by)} label="B" dx={12} dy={-10} />
        <Handle x={X(RF, p)} y={Y(RF, 0)} label="P" dx={8} dy={22} />
        <text x={RF.l + 6} y={RF.t + 18} fontSize={15} fontWeight={700} fill={C.navy} {...HALO}>
          AP + PB = {fx(pathLen(v, p), 3)}
        </text>
      </g>
    );
  },
  readout: (v) => {
    const { ax, ay, bx, by, p } = v;
    const rows = [
      { label: 'AP', value: fx(Math.hypot(p - ax, ay), 3) },
      { label: 'PB', value: fx(Math.hypot(bx - p, by), 3) },
      { label: 'AP + PB', value: fx(pathLen(v, p), 3), strong: true },
    ];
    if (v.rev !== 1) return [...rows, { label: '最短位置', value: '先在上面選答案，再按揭曉' }];
    const L2 = (bx - ax) ** 2 + (ay + by) ** 2;
    return [
      ...rows,
      { label: '最短時 P', value: `(${fx(optP(v), 3)}, 0)`, strong: true },
      { label: '最小值 A′B', value: `√⟨${fx(L2, 2)}⟩ ≈ ${fx(Math.sqrt(L2), 3)}`, strong: true },
    ];
  },
  onDrag: (px, py, v, start) => {
    const x = clamp(Math.round(invX(RF, px) * 2) / 2, -1, 9);
    const y = clamp(Math.round(invY(RF, py) * 2) / 2, 0.5, 4.5);
    const g = start ? nearest(px, py, [[X(RF, v.ax), Y(RF, v.ay)], [X(RF, v.bx), Y(RF, v.by)], [X(RF, v.p), Y(RF, 0)]]) : v._g;
    const out: Values = g === 0 ? { ax: x, ay: y } : g === 1 ? { bx: x, by: y } : { p: clamp(Math.round(invX(RF, px) * 10) / 10, -1, 9) };
    return start ? { ...out, _g: g } : out;
  },
  dragHint: '拖 P 找最短；A、B 也可以拖',
  mistakes: [
    '把 A 和 B 都鏡射。只要鏡射其中一點，讓 A′ 和 B 分在 x 軸兩側，連線才會穿過 x 軸。',
    '以為最短的 P 在中點正下方。只有 A、B 一樣高時才會在中點，較高那一點離 P 要比較遠。',
    'A、B 在 x 軸兩側時還去鏡射。兩點本來就在兩側，直接連 AB 和 x 軸的交點就是答案。',
  ],
  faq: [
    { q: '如果要讓 ∣PA − PB∣ 最大呢？', a: '這時要讓 A、B 在 x 軸同側，連 AB 延長和 x 軸的交點就是答案，最大值是 AB 的長。如果兩點在兩側，就先鏡射其中一點。' },
    { q: '對稱點怎麼求？', a: '對 x 軸鏡射是 (x, y) → (x, −y)，對 y 軸是 (x, y) → (−x, y)，對直線 y = x 是 (x, y) → (y, x)。對一般直線要用垂直與中點兩個條件列式。' },
  ],
};

/* ═════════ 直線與圓：線性規劃 ═════════ */

const LP: Frame = { l: 40, r: 440, t: 20, b: 380, x0: -0.5, x1: 7, y0: -0.5, y1: 6.25 };
const LP_V: P2[] = [[0, 0], [5, 0], [4, 2], [3, 3], [0, 4]];
const LP_LINES = [
  { a: 1, b: 1, c: 6, name: 'x + y = 6' },
  { a: 1, b: 3, c: 12, name: 'x + 3y = 12' },
  { a: 2, b: 1, c: 10, name: '2x + y = 10' },
];
const lpIn = (x: number, y: number) => x >= -1e-9 && y >= -1e-9 && LP_LINES.every((l) => l.a * x + l.b * y <= l.c + 1e-9);

const linProg: ToolDef = {
  slug: 'linear-programming-objective-line',
  title: '線性規劃：平移目標函數的直線',
  short: '拖動目標函數 ax + by = k 的直線，最後一個碰到可行解區域的頂點就是最大值。',
  book: BOOK,
  chapter: '直線與圓',
  track: TRACK,
  seoTitle: '線性規劃互動圖解｜可行解區域頂點、目標函數 3x + 2y 最大值',
  seoDescription:
    '畫出 x + y ≤ 6、x + 3y ≤ 12、2x + y ≤ 10、x ≥ 0、y ≥ 0 的可行解區域，拖動目標函數直線 3x + 2y = k 平移，k 越大直線越往右上，最後離開區域的頂點就是最大值。調整係數看最佳頂點怎麼換，以及整條邊都是最佳解的情形。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '設 x、y 滿足 x + y ≤ 6、x + 3y ≤ 12、2x + y ≤ 10、x ≥ 0、y ≥ 0，求 3x + 2y 的最大值。',
  params: [
    { key: 'a', label: '目標函數 x 的係數 a', min: 1, max: 5, step: 1, smooth: false },
    { key: 'b', label: '目標函數 y 的係數 b', min: 1, max: 5, step: 1, smooth: false },
    { key: 'qx', label: '直線經過的點 x', min: 0, max: 7, step: 0.1, hidden: true },
    { key: 'qy', label: '直線經過的點 y', min: 0, max: 6, step: 0.1, hidden: true },
  ],
  steps: [
    { title: '畫出可行解區域', text: '五個不等式圍出一個五邊形，頂點是 (0, 0)、(5, 0)、(4, 2)、(3, 3)、(0, 4)。區域裡每一點都滿足所有條件。', values: { a: 3, b: 2, qx: 1, qy: 1 } },
    { title: '3x + 2y = k 是一組平行線', text: 'k 改變時直線平移但斜率不變。拖橘色的點，直線往右上推，k 跟著變大。', values: { a: 3, b: 2, qx: 2.5, qy: 1.5 } },
    { title: '最後碰到的頂點', text: '直線推到 (4, 2) 時 k = 3 × 4 + 2 × 2 = 16，再往外就離開區域了。最大值 16。', values: { a: 3, b: 2, qx: 4, qy: 2 } },
    { title: '換目標函數，最佳頂點也換', text: 'x + 2y 的直線比較平，最後碰到的是 (3, 3)，最大值 9。', values: { a: 1, b: 2, qx: 3, qy: 3 } },
    { title: '整條邊都是最佳解', text: 'x + y 和邊界 x + y = 6 平行，直線推到最後會貼住整條邊，(4, 2) 到 (3, 3) 之間每一點的值都是 6。', values: { a: 1, b: 1, qx: 3.5, qy: 2.5 } },
  ],
  viewBox: [520, 400],
  render: (v) => {
    const { a, b, qx, qy } = v;
    const k = a * qx + b * qy;
    const vals = LP_V.map(([x, y]) => a * x + b * y);
    const mx = Math.max(...vals);
    const inside = lpIn(qx, qy);
    // 目標函數直線 ax + by = k 和畫框的交點
    const ends: P2[] = [];
    [LP.x0, LP.x1].forEach((x) => {
      const y = (k - a * x) / b;
      if (y >= LP.y0 && y <= LP.y1) ends.push([x, y]);
    });
    [LP.y0, LP.y1].forEach((y) => {
      const x = (k - b * y) / a;
      if (x >= LP.x0 && x <= LP.x1) ends.push([x, y]);
    });
    return (
      <g>
        <Plane F={LP} step={1} label={1} />
        {LP_LINES.map((l) => {
          const p1: P2 = [LP.x0, (l.c - l.a * LP.x0) / l.b];
          const p2: P2 = [LP.x1, (l.c - l.a * LP.x1) / l.b];
          return <line key={l.name} x1={X(LP, p1[0])} y1={Y(LP, p1[1])} x2={X(LP, p2[0])} y2={Y(LP, p2[1])} stroke={C.muted} strokeWidth={1} />;
        })}
        <polygon points={polyline(LP_V.map(([x, y]) => [X(LP, x), Y(LP, y)] as P2))} fill={C.blueSoft} stroke={C.blue} strokeWidth={2} />
        {ends.length >= 2 && <line x1={X(LP, ends[0][0])} y1={Y(LP, ends[0][1])} x2={X(LP, ends[1][0])} y2={Y(LP, ends[1][1])} stroke={C.accent} strokeWidth={2.6} strokeDasharray="8 5" />}
        {LP_V.map(([x, y], i) => {
          const best = Math.abs(vals[i] - mx) < 1e-9;
          return (
            <g key={i}>
              <circle cx={X(LP, x)} cy={Y(LP, y)} r={best ? 7 : 5} fill={best ? C.green : C.navy} stroke="#fff" strokeWidth={2} />
              <text x={X(LP, x) + 9} y={Y(LP, y) - 8} fontSize={12} fontWeight={700} fill={best ? C.green : C.navy} {...HALO}>
                ({x}, {y})：{vals[i]}
              </text>
            </g>
          );
        })}
        <Handle x={X(LP, qx)} y={Y(LP, qy)} />
        <text x={LP.r - 4} y={LP.t + 18} fontSize={15} fontWeight={700} fill={inside ? C.accent : C.red} textAnchor="end" {...HALO}>
          {a === 1 ? '' : a}x + {b === 1 ? '' : b}y = {fx(k, 1)}{inside ? '' : '（點在區域外）'}
        </text>
      </g>
    );
  },
  readout: (v) => {
    const { a, b, qx, qy } = v;
    const vals = LP_V.map(([x, y]) => a * x + b * y);
    const mx = Math.max(...vals);
    const best = LP_V.filter((_, i) => vals[i] === mx);
    return [
      { label: '目標函數', value: `${a === 1 ? '' : a}x + ${b === 1 ? '' : b}y` },
      { label: '橘點的值 k', value: `${fx(a * qx + b * qy, 2)}${lpIn(qx, qy) ? '' : '（不在可行解區域）'}` },
      { label: '最大值', value: `${mx}，在 ${best.map(([x, y]) => `(${x}, ${y})`).join(' 到 ')}${best.length > 1 ? ' 整條邊上' : ''}`, strong: true },
      { label: '最小值', value: '0，在 (0, 0)' },
    ];
  },
  onDrag: (px, py) => ({ qx: clamp(Math.round(invX(LP, px) * 10) / 10, 0, 7), qy: clamp(Math.round(invY(LP, py) * 10) / 10, 0, 6) }),
  dragHint: '拖橘色的點，虛線（目標函數）會跟著平移',
  mistakes: [
    '只代 x 軸、y 軸上的截距。最大值常出現在兩條邊界線的交點，例如這題的 (4, 2)，一定要把每個頂點都算出來。',
    '題目要整數解時直接用頂點。若頂點不是整數點，要在它附近的格子點中找最大的。',
    '畫可行解區域時塗錯邊。拿原點 (0, 0) 代進不等式，成立就塗原點那一側。',
  ],
  faq: [
    { q: '為什麼最大值一定在頂點？', a: '目標函數的等值線是一組平行直線，可行解區域是凸多邊形。直線往外推時，最後離開區域的位置一定是頂點，或剛好和某一條邊平行時的整條邊。' },
    { q: '頂點很多時怎麼算比較快？', a: '可以直接把每個頂點代入目標函數比大小，這叫頂點法。平移直線法則可以看出最佳頂點在哪個方向，少算幾個。' },
  ],
};

/* ═════════ 直線與圓：三角形的四心 ═════════ */

const TC: Frame = { l: 30, r: 430, t: 60, b: 450, x0: -1, x1: 9, y0: -1, y1: 8.75 };
const TC_BTN: BtnRow = { x: 20, y: 10, w: 78, h: 34, gap: 8 };
const TC_NAMES = ['重心', '外心', '內心', '垂心', '全部'];

function centers(A: P2, B: P2, Cc: P2) {
  const [ax, ay] = A;
  const [bx, by] = B;
  const [cx, cy] = Cc;
  const D = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
  const G: P2 = [(ax + bx + cx) / 3, (ay + by + cy) / 3];
  if (Math.abs(D) < 1e-6) return null;
  const s1 = ax * ax + ay * ay;
  const s2 = bx * bx + by * by;
  const s3 = cx * cx + cy * cy;
  const O: P2 = [(s1 * (by - cy) + s2 * (cy - ay) + s3 * (ay - by)) / D, (s1 * (cx - bx) + s2 * (ax - cx) + s3 * (bx - ax)) / D];
  const a = Math.hypot(bx - cx, by - cy);
  const b = Math.hypot(ax - cx, ay - cy);
  const c = Math.hypot(ax - bx, ay - by);
  const per = a + b + c;
  const I: P2 = [(a * ax + b * bx + c * cx) / per, (a * ay + b * by + c * cy) / per];
  const area = Math.abs(D) / 4;
  const H: P2 = [ax + bx + cx - 2 * O[0], ay + by + cy - 2 * O[1]];
  return { G, O, I, H, R: Math.hypot(ax - O[0], ay - O[1]), r: (2 * area) / per, a, b, c };
}
/** 從 P 往直線 QR 的垂足 */
function foot(P: P2, Q: P2, R: P2): P2 {
  const dx = R[0] - Q[0];
  const dy = R[1] - Q[1];
  const t = ((P[0] - Q[0]) * dx + (P[1] - Q[1]) * dy) / (dx * dx + dy * dy);
  return [Q[0] + t * dx, Q[1] + t * dy];
}

const triCenters: ToolDef = {
  slug: 'triangle-centers-centroid-circumcenter-incenter-orthocenter',
  title: '三角形的四心：重心、外心、內心、垂心',
  short: '拖三個頂點，點選四心看各自是哪三條線的交點；全部打開時，外心、重心、垂心排成一直線。',
  book: BOOK,
  chapter: '直線與圓',
  track: TRACK,
  seoTitle: '三角形四心互動圖解｜重心、外心、內心、垂心的作圖與坐標，尤拉線',
  seoDescription:
    '拖動三角形的三個頂點，點選重心（三中線）、外心（三邊中垂線與外接圓）、內心（三內角平分線與內切圓）、垂心（三高），看鈍角三角形時外心、垂心跑到外面。全部打開時外心、重心、垂心共線，重心把它分成 1 : 2。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '三角形 ABC 的頂點 A(1, 1)、B(8, 1)、C(3, 6)，求重心、外心與垂心的坐標。',
  params: [
    { key: 'ax', label: 'A 的 x', min: -1, max: 9, step: 0.5, hidden: true },
    { key: 'ay', label: 'A 的 y', min: -1, max: 8.5, step: 0.5, hidden: true },
    { key: 'bx', label: 'B 的 x', min: -1, max: 9, step: 0.5, hidden: true },
    { key: 'by', label: 'B 的 y', min: -1, max: 8.5, step: 0.5, hidden: true },
    { key: 'cx', label: 'C 的 x', min: -1, max: 9, step: 0.5, hidden: true },
    { key: 'cy', label: 'C 的 y', min: -1, max: 8.5, step: 0.5, hidden: true },
    { key: 'mode', label: '看哪一心', min: 0, max: 4, step: 1, smooth: false, hidden: true },
  ],
  steps: [
    { title: '重心：三條中線', text: '頂點連到對邊中點是中線，三條中線交於重心 G。坐標是三頂點的平均：G = (⟦1 + 8 + 3|3⟧, ⟦1 + 1 + 6|3⟧) = (4, ⟦8|3⟧)。', values: { ax: 1, ay: 1, bx: 8, by: 1, cx: 3, cy: 6, mode: 0 } },
    { title: '外心：三邊的中垂線', text: 'AB 的中垂線是 x = 4.5，再和 AC 的中垂線聯立得 O = (4.5, 2.5)。外心到三頂點等距，是外接圓的圓心。', values: { ax: 1, ay: 1, bx: 8, by: 1, cx: 3, cy: 6, mode: 1 } },
    { title: '內心：三個內角的平分線', text: '內心 I 到三邊等距，是內切圓的圓心。內心一定在三角形裡面。', values: { ax: 1, ay: 1, bx: 8, by: 1, cx: 3, cy: 6, mode: 2 } },
    { title: '垂心：三條高', text: 'C 到 AB 的高是 x = 3，A 到 BC 的高斜率 1，過 A：y = x。交點 H = (3, 3)。', values: { ax: 1, ay: 1, bx: 8, by: 1, cx: 3, cy: 6, mode: 3 } },
    { title: '鈍角三角形', text: '把 C 拖到 (2, 2.5)，∠C 變鈍角，外心和垂心都跑到三角形外面。重心和內心永遠在裡面。', values: { ax: 1, ay: 1, bx: 8, by: 1, cx: 2, cy: 2.5, mode: 3 } },
    { title: '尤拉線', text: '外心 O、重心 G、垂心 H 在同一條直線上，而且 OG : GH = 1 : 2。這題 O(4.5, 2.5)、G(4, ⟦8|3⟧)、H(3, 3)。', values: { ax: 1, ay: 1, bx: 8, by: 1, cx: 3, cy: 6, mode: 4 } },
  ],
  viewBox: [460, 470],
  render: (v) => {
    const A: P2 = [v.ax, v.ay];
    const B: P2 = [v.bx, v.by];
    const Cc: P2 = [v.cx, v.cy];
    const mode = Math.round(v.mode);
    const P = (p: P2): P2 => [X(TC, p[0]), Y(TC, p[1])];
    const k = (TC.r - TC.l) / (TC.x1 - TC.x0);
    const ct = centers(A, B, Cc);
    const V = [A, B, Cc];
    const names = ['A', 'B', 'C'];
    const mid = (p: P2, q: P2): P2 => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const seg = (p: P2, q: P2, col: string, dash?: string, w = 1.6) => <line x1={P(p)[0]} y1={P(p)[1]} x2={P(q)[0]} y2={P(q)[1]} stroke={col} strokeWidth={w} strokeDasharray={dash} />;
    const show = (m: number) => mode === m || mode === 4;
    const dot = (p: P2, label: string, col: string) => (
      <g>
        <circle cx={P(p)[0]} cy={P(p)[1]} r={6} fill={col} stroke="#fff" strokeWidth={2} />
        <text x={P(p)[0] + 9} y={P(p)[1] - 8} fontSize={14} fontWeight={700} fill={col} {...HALO}>{label}</text>
      </g>
    );
    return (
      <g>
        <defs>
          <clipPath id="tc-clip"><rect x={TC.l} y={TC.t} width={TC.r - TC.l} height={TC.b - TC.t} /></clipPath>
        </defs>
        <Buttons B={TC_BTN} names={TC_NAMES} on={mode} />
        <Plane F={TC} step={1} label={2} />
        <polygon points={polyline(V.map(P))} fill={C.blueSoft} stroke={C.navy} strokeWidth={2.2} />
        {ct && (
          <g clipPath="url(#tc-clip)">
            {mode === 0 && V.map((p, i) => <g key={i}>{seg(p, mid(V[(i + 1) % 3], V[(i + 2) % 3]), C.accent)}</g>)}
            {mode === 1 && (
              <g>
                <circle cx={P(ct.O)[0]} cy={P(ct.O)[1]} r={ct.R * k} fill="none" stroke={C.red} strokeWidth={1.6} />
                {V.map((p, i) => {
                  const q = V[(i + 1) % 3];
                  const m = mid(p, q);
                  const d: P2 = [-(q[1] - p[1]), q[0] - p[0]];
                  const L = 20 / Math.hypot(d[0], d[1]);
                  return <g key={i}>{seg([m[0] - d[0] * L, m[1] - d[1] * L], [m[0] + d[0] * L, m[1] + d[1] * L], C.red, '6 4')}</g>;
                })}
              </g>
            )}
            {mode === 2 && (
              <g>
                <circle cx={P(ct.I)[0]} cy={P(ct.I)[1]} r={ct.r * k} fill="none" stroke={C.green} strokeWidth={1.6} />
                {V.map((p, i) => {
                  const q = V[(i + 1) % 3];
                  const r = V[(i + 2) % 3];
                  const lq = Math.hypot(p[0] - q[0], p[1] - q[1]);
                  const lr = Math.hypot(p[0] - r[0], p[1] - r[1]);
                  // 角平分線交對邊於把對邊分成 lq : lr 的點
                  const D: P2 = [(lr * q[0] + lq * r[0]) / (lq + lr), (lr * q[1] + lq * r[1]) / (lq + lr)];
                  return <g key={i}>{seg(p, D, C.green)}</g>;
                })}
              </g>
            )}
            {mode === 3 &&
              V.map((p, i) => {
                const q = V[(i + 1) % 3];
                const r = V[(i + 2) % 3];
                const f = foot(p, q, r);
                // 鈍角時垂足在邊的延長線上：把延長線畫出來
                const far = Math.hypot(ct.H[0] - p[0], ct.H[1] - p[1]) > Math.hypot(f[0] - p[0], f[1] - p[1]) ? ct.H : f;
                return (
                  <g key={i}>
                    {seg(q, f, C.muted, '3 3', 1)}
                    {seg(r, f, C.muted, '3 3', 1)}
                    {seg(p, far, C.blue)}
                  </g>
                );
              })}
            {mode === 4 && (() => {
              const d: P2 = [ct.H[0] - ct.O[0], ct.H[1] - ct.O[1]];
              const n = Math.hypot(d[0], d[1]);
              if (n < 1e-6) return null;
              const L = 20 / n;
              return seg([ct.O[0] - d[0] * L, ct.O[1] - d[1] * L], [ct.O[0] + d[0] * L, ct.O[1] + d[1] * L], C.navy, '8 5', 1.4);
            })()}
          </g>
        )}
        {ct && show(0) && dot(ct.G, 'G', C.accent)}
        {ct && show(1) && dot(ct.O, 'O', C.red)}
        {ct && show(2) && dot(ct.I, 'I', C.green)}
        {ct && show(3) && dot(ct.H, 'H', C.blue)}
        {V.map((p, i) => (
          <Handle key={i} x={P(p)[0]} y={P(p)[1]} label={names[i]} dx={-14} dy={i === 2 ? -10 : 20} />
        ))}
        {!ct && <text x={TC.l + 8} y={TC.t + 22} fontSize={15} fontWeight={700} fill={C.red}>三點共線，圍不成三角形</text>}
      </g>
    );
  },
  readout: (v) => {
    const A: P2 = [v.ax, v.ay];
    const B: P2 = [v.bx, v.by];
    const Cc: P2 = [v.cx, v.cy];
    const ct = centers(A, B, Cc);
    if (!ct) return [{ label: '三角形', value: '三點共線，圍不成三角形' }];
    const pt = (p: P2) => `(${fx(p[0], 3)}, ${fx(p[1], 3)})`;
    const mode = Math.round(v.mode);
    const dot = (A[0] - Cc[0]) * (B[0] - Cc[0]) + (A[1] - Cc[1]) * (B[1] - Cc[1]);
    const dA = (B[0] - A[0]) * (Cc[0] - A[0]) + (B[1] - A[1]) * (Cc[1] - A[1]);
    const dB = (A[0] - B[0]) * (Cc[0] - B[0]) + (A[1] - B[1]) * (Cc[1] - B[1]);
    const kind = Math.min(dot, dA, dB) < -1e-9 ? '鈍角三角形' : Math.min(Math.abs(dot), Math.abs(dA), Math.abs(dB)) < 1e-9 ? '直角三角形' : '銳角三角形';
    const rows = [{ label: '三角形', value: kind }];
    if (mode === 0) rows.push({ label: '重心 G（三中線交點）', value: `(⟦${fx(A[0] + B[0] + Cc[0], 2)}|3⟧, ⟦${fx(A[1] + B[1] + Cc[1], 2)}|3⟧) = ${pt(ct.G)}` });
    if (mode === 1) rows.push({ label: '外心 O（三中垂線交點）', value: pt(ct.O) }, { label: '外接圓半徑 R', value: fx(ct.R, 3) });
    if (mode === 2) rows.push({ label: '內心 I（三角平分線交點）', value: pt(ct.I) }, { label: '內切圓半徑 r', value: fx(ct.r, 3) });
    if (mode === 3) rows.push({ label: '垂心 H（三高交點）', value: pt(ct.H) });
    if (mode === 4) {
      const OG = Math.hypot(ct.G[0] - ct.O[0], ct.G[1] - ct.O[1]);
      const GH = Math.hypot(ct.H[0] - ct.G[0], ct.H[1] - ct.G[1]);
      rows.push(
        { label: 'O、G、H', value: `${pt(ct.O)}、${pt(ct.G)}、${pt(ct.H)}` },
        { label: 'OG : GH', value: OG < 1e-6 ? '正三角形：O、G、H 重合' : `${fx(OG, 3)} : ${fx(GH, 3)} = 1 : ${fx(GH / OG, 2)}` },
      );
    }
    return rows.map((r, i) => (i === rows.length - 1 ? { ...r, strong: true } : r));
  },
  onDrag: (px, py, v, start) => {
    if (start) {
      const i = hitBtn(TC_BTN, 5, px, py);
      if (i >= 0) return { mode: i, _g: 9 };
    }
    if (!start && v._g === 9) return null;
    const x = clamp(Math.round(invX(TC, px) * 2) / 2, -1, 9);
    const y = clamp(Math.round(invY(TC, py) * 2) / 2, -1, 8.5);
    const g = start ? nearest(px, py, [[X(TC, v.ax), Y(TC, v.ay)], [X(TC, v.bx), Y(TC, v.by)], [X(TC, v.cx), Y(TC, v.cy)]]) : v._g;
    const out: Values = g === 0 ? { ax: x, ay: y } : g === 1 ? { bx: x, by: y } : { cx: x, cy: y };
    return start ? { ...out, _g: g } : out;
  },
  dragHint: '點上方按鈕換一心，拖 A、B、C 改三角形',
  mistakes: [
    '把外心和內心搞混。外心是中垂線的交點、到三「頂點」等距；內心是角平分線的交點、到三「邊」等距。',
    '以為四心都在三角形裡面。鈍角三角形的外心、垂心在外面，直角三角形的外心在斜邊中點、垂心在直角頂點。',
    '重心坐標除以 2。重心是三個頂點的平均，要除以 3；而且重心把中線分成 2 : 1，靠頂點那段比較長。',
  ],
  faq: [
    { q: '正三角形的四心？', a: '正三角形的中線、中垂線、角平分線、高都是同一條，所以四心重合在同一點。' },
    { q: '內心坐標有公式嗎？', a: '有：I = ⟦a × A + b × B + c × C|a + b + c⟧，其中 a、b、c 是 A、B、C 對邊的長。邊長越長，對面頂點的權重越大。' },
  ],
};

export const MATH_BOOK1C_TOOLS: ToolDef[] = [doubling, logShift, logCompare, digits, pointLine, reflectPath, linProg, triCenters];
