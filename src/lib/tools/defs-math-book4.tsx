import type { ToolDef, Values } from './types';
import { C } from './types';
import { fx, clamp, X, Y, invX, invY, Plane, Handle, nearest, polyline, minus, type Frame } from './defs-math-chapters';

/* 第四冊第 2 波（平面的部分）：矩陣、機率、圓錐曲線，每章補兩支 */

const pct = (n: number, d = 0) => `${fx(n * 100, d)}%`;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** 整數相除，約分後用上下分數 */
function frac(num: number, den: number) {
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const g = gcd(num, den) || 1;
  const n = num / g;
  const d = den / g;
  if (d === 1) return minus(String(n));
  return `${n < 0 ? '−' : ''}⟦${Math.abs(n)}|${d}⟧`;
}

/* ═════════ 矩陣：轉移矩陣，比例一步步走到穩定 ═════════ */

function markovSeq(v: Values) {
  const xs = [v.a0];
  for (let i = 0; i < 12; i++) {
    const a = xs[i];
    xs.push(v.p * a + (1 - v.q) * (1 - a));
  }
  return xs;
}
const steadyA = (v: Values) => (1 - v.q) / (2 - v.p - v.q);

const markov: ToolDef = {
  slug: 'markov-chain-steady-state',
  title: '轉移矩陣：顧客比例一週週走到穩定',
  short: '按播放看兩家早餐店的顧客比例每週怎麼變，不管一開始怎麼分，最後都停在同一個比例。',
  book: '第四冊',
  chapter: '矩陣',
  track: '高二下・數A／數B',
  seoTitle: '轉移矩陣與穩定狀態互動圖解｜馬可夫鏈一步步算到穩定',
  seoDescription:
    '兩家早餐店的顧客每週互相流動，用轉移矩陣乘上目前的比例就得到下一週。按播放看比例一週週變化，調整留下來的機率和一開始的比例，看穩定狀態怎麼求、為什麼和起點無關。附常見錯誤，老師可投影或嵌入上課使用。',
  question:
    '某社區有 A、B 兩家早餐店。每週 A 店的顧客有 80% 下週還去 A、20% 改去 B；B 店的顧客有 70% 留下、30% 改去 A。一開始兩家各占一半，長期下來 A 店的顧客會占多少？',
  params: [
    { key: 'p', label: 'A 店顧客留下的機率', min: 0.5, max: 0.95, step: 0.05, fmt: (n) => pct(n) },
    { key: 'q', label: 'B 店顧客留下的機率', min: 0.5, max: 0.95, step: 0.05, fmt: (n) => pct(n) },
    { key: 'a0', label: '一開始 A 店的比例', min: 0, max: 1, step: 0.05, fmt: (n) => pct(n) },
    { key: 'n', label: '第幾週', min: 0, max: 12, step: 1, smooth: false, play: 6, fmt: (n) => `第 ${n} 週` },
  ],
  steps: [
    { title: '一週後', text: 'X₁ = T X₀ = ⟪0.8,0.3;0.2,0.7⟫⟪0.5;0.5⟫ = ⟪0.55;0.45⟫。A 店從 50% 變成 55%。', values: { p: 0.8, q: 0.7, a0: 0.5, n: 1 } },
    { title: '一直乘下去', text: '每週都再乘一次 T。按播放看長條圖，A 店的比例越來越接近綠線 60%，之後幾乎不動。', values: { p: 0.8, q: 0.7, a0: 0.5, n: 12 } },
    { title: '換一個起點', text: '一開始顧客全在 B 店，第 0 週 A 是 0%。乘了幾週之後，一樣停在 60%。穩定狀態和起點無關。', values: { p: 0.8, q: 0.7, a0: 0, n: 12 } },
    { title: '穩定狀態怎麼算', text: '穩定時 TX = X。設 X = ⟪a;b⟫，得 0.2a = 0.3b，再加上 a + b = 1，解出 a = 0.6、b = 0.4。', values: { p: 0.8, q: 0.7, a0: 0.5, n: 12 } },
    { title: '換轉移機率', text: 'A 店留客率提高到 90%、B 店降到 60%，穩定時 A 店占 ⟦0.4|0.1 + 0.4⟧ = 80%。', values: { p: 0.9, q: 0.6, a0: 0.5, n: 12 } },
  ],
  viewBox: [560, 410],
  render: (v) => {
    const xs = markovSeq(v);
    const s = steadyA(v);
    const n = Math.round(v.n);
    const base = 372;
    const H = 210;
    const bx = (i: number) => 76 + i * 36;
    return (
      <g>
        <defs>
          <marker id="mk-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill={C.navy} />
          </marker>
        </defs>
        {/* 狀態圖 */}
        <path d="M200,48 Q280,10 360,48" fill="none" stroke={C.navy} strokeWidth={1.6} markerEnd="url(#mk-arr)" />
        <text x={280} y={22} fontSize={13} fill={C.navy} textAnchor="middle" fontWeight={700}>{pct(1 - v.p)}</text>
        <path d="M360,76 Q280,114 200,76" fill="none" stroke={C.navy} strokeWidth={1.6} markerEnd="url(#mk-arr)" />
        <text x={280} y={112} fontSize={13} fill={C.navy} textAnchor="middle" fontWeight={700}>{pct(1 - v.q)}</text>
        <path d="M146,46 C104,18 104,106 146,78" fill="none" stroke={C.navy} strokeWidth={1.6} markerEnd="url(#mk-arr)" />
        <text x={100} y={66} fontSize={13} fill={C.navy} textAnchor="end" fontWeight={700}>{pct(v.p)}</text>
        <path d="M414,46 C456,18 456,106 414,78" fill="none" stroke={C.navy} strokeWidth={1.6} markerEnd="url(#mk-arr)" />
        <text x={460} y={66} fontSize={13} fill={C.navy} fontWeight={700}>{pct(v.q)}</text>
        <circle cx={172} cy={62} r={28} fill={C.blueSoft} stroke={C.blue} strokeWidth={2} />
        <text x={172} y={67} fontSize={15} fill={C.blue} fontWeight={700} textAnchor="middle">A 店</text>
        <circle cx={388} cy={62} r={28} fill={C.accentSoft} stroke={C.accent} strokeWidth={2} />
        <text x={388} y={67} fontSize={15} fill="#b86a10" fontWeight={700} textAnchor="middle">B 店</text>
        {/* 圖例 */}
        <rect x={76} y={128} width={12} height={12} fill={C.blue} />
        <text x={93} y={139} fontSize={12} fill={C.navy}>A 店的比例</text>
        <rect x={176} y={128} width={12} height={12} fill={C.accent} />
        <text x={193} y={139} fontSize={12} fill={C.navy}>B 店的比例</text>
        <line x1={276} y1={134} x2={300} y2={134} stroke={C.green} strokeWidth={2.5} strokeDasharray="6 4" />
        <text x={306} y={139} fontSize={12} fill={C.navy}>穩定時 A 店占 {pct(s, 1)}</text>
        {/* 長條圖 */}
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line x1={62} y1={base - H * t} x2={540} y2={base - H * t} stroke={C.grid} />
            <text x={56} y={base - H * t + 4} fontSize={11} fill={C.muted} textAnchor="end">{pct(t)}</text>
          </g>
        ))}
        {xs.map((a, i) => {
          const x = bx(i);
          if (i > n) {
            return <rect key={i} x={x} y={base - H} width={24} height={H} fill="none" stroke={C.grid} strokeDasharray="4 3" />;
          }
          return (
            <g key={i}>
              <rect x={x} y={base - H * a} width={24} height={H * a} fill={C.blue} opacity={i === n ? 1 : 0.55} />
              <rect x={x} y={base - H} width={24} height={H * (1 - a)} fill={C.accent} opacity={i === n ? 1 : 0.45} />
              {i === n && <rect x={x - 1.5} y={base - H - 1.5} width={27} height={H + 3} fill="none" stroke={C.navy} strokeWidth={2} />}
            </g>
          );
        })}
        <line x1={62} y1={base - H * s} x2={540} y2={base - H * s} stroke={C.green} strokeWidth={2.5} strokeDasharray="6 4" />
        {xs.map((_, i) => (
          <text key={i} x={bx(i) + 12} y={base + 16} fontSize={11} fill={i === n ? C.navy : C.muted} fontWeight={i === n ? 700 : 400} textAnchor="middle">{i}</text>
        ))}
        <text x={540} y={base + 32} fontSize={11} fill={C.muted} textAnchor="end">第幾週</text>
        <text x={bx(n) + 12} y={base - H - 8} fontSize={12} fill={C.blue} fontWeight={700} textAnchor="middle">{pct(xs[n], 1)}</text>
      </g>
    );
  },
  readout: (v) => {
    const xs = markovSeq(v);
    const n = Math.round(v.n);
    const s = steadyA(v);
    const t = (x: number) => fx(x, 2);
    return [
      { label: '轉移矩陣 T', value: `⟪${t(v.p)},${t(1 - v.q)};${t(1 - v.p)},${t(v.q)}⟫` },
      { label: `第 ${n} 週 Xₙ = Tⁿ X₀`, value: `⟪${fx(xs[n], 3)};${fx(1 - xs[n], 3)}⟫`, strong: true },
      { label: '穩定狀態（TX = X）', value: `A = ⟦${t(1 - v.q)}|${t(1 - v.p)} + ${t(1 - v.q)}⟧ = ${pct(s, 1)}，B = ${pct(1 - s, 1)}`, strong: true },
      { label: '離穩定還差', value: `${fx(Math.abs(xs[n] - s) * 100, 2)} 個百分點` },
    ];
  },
  mistakes: [
    '轉移矩陣寫成轉置。這裡每一行（直的）是「從哪一家出發」，同一行加起來要等於 1。',
    '以為一開始的比例會影響長期結果。只要轉移機率不變，從哪裡出發最後都走到同一個穩定狀態。',
    '解 TX = X 時只寫出 0.2a = 0.3b 就停。這條式子有無限多組解，還要加上 a + b = 1 才定得出來。',
  ],
  faq: [
    { q: '什麼是轉移矩陣？', a: '把「從每個狀態走到每個狀態的機率」排成方陣。本題 T = ⟪0.8,0.3;0.2,0.7⟫，第一行是從 A 店出發、第二行是從 B 店出發，每一行的和都是 1。下一週的比例 = T × 這一週的比例。' },
    { q: '穩定狀態怎麼求？', a: '解 TX = X，也就是 (T − I)X = 0，再加上各比例相加等於 1 的條件。本題得 A 店 60%、B 店 40%。' },
  ],
};

/* ═════════ 矩陣：行列式為 0 時兩直線平行或重合 ═════════ */

const DF: Frame = { l: 30, r: 410, t: 20, b: 400, x0: -5, x1: 5, y0: -5, y1: 5 };
const LINE_KEYS: [string, string][] = [
  ['p1x', 'p1y'],
  ['q1x', 'q1y'],
  ['p2x', 'p2y'],
  ['q2x', 'q2y'],
];

/** 過兩點的直線 ax + by = c，約分並讓第一個係數為正 */
function lineThrough(px: number, py: number, qx: number, qy: number) {
  let a = qy - py;
  let b = px - qx;
  let c = a * px + b * py;
  const g = gcd(gcd(a, b), c) || 1;
  a /= g;
  b /= g;
  c /= g;
  if (a < 0 || (a === 0 && b < 0)) {
    a = -a;
    b = -b;
    c = -c;
  }
  return { a, b, c };
}

function eqText({ a, b, c }: { a: number; b: number; c: number }) {
  const term = (k: number, s: string, first: boolean) => {
    if (k === 0) return '';
    const sign = k < 0 ? (first ? '−' : ' − ') : first ? '' : ' + ';
    const m = Math.abs(k) === 1 ? '' : String(Math.abs(k));
    return `${sign}${m}${s}`;
  };
  const left = term(a, 'x', true) + term(b, 'y', a === 0);
  return `${left} = ${minus(String(c))}`;
}

function system(v: Values) {
  const L1 = lineThrough(v.p1x, v.p1y, v.q1x, v.q1y);
  const L2 = lineThrough(v.p2x, v.p2y, v.q2x, v.q2y);
  const D = L1.a * L2.b - L2.a * L1.b;
  const Dx = L1.c * L2.b - L2.c * L1.b;
  const Dy = L1.a * L2.c - L2.a * L1.c;
  return { L1, L2, D, Dx, Dy };
}

const detLines: ToolDef = {
  slug: 'determinant-two-lines',
  title: '行列式為 0：兩直線平行或重合',
  short: '拖動兩條直線，看係數行列式什麼時候變成 0，方程組什麼時候無解或無限多解。',
  book: '第四冊',
  chapter: '矩陣',
  track: '高二下・數A',
  seoTitle: '二階行列式與聯立方程組互動圖解｜克拉瑪公式、反方陣存在的條件',
  seoDescription:
    '在坐標平面上拖動兩條直線，即時算出係數行列式 Δ、Δx、Δy。Δ ≠ 0 時恰有一組解，Δ = 0 時兩直線平行（無解）或重合（無限多解），也就是係數矩陣沒有反方陣。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '方程組 x − 2y = 0、x + y = 1 有幾組解？如果把第二條改成 x − 2y = −4 呢？用行列式判斷。',
  params: [
    ...LINE_KEYS.flat().map((key) => ({ key, label: key, min: -5, max: 5, step: 1, hidden: true })),
  ],
  steps: [
    { title: '交於一點', text: 'Δ = ⟬1,−2;1,1⟭ = 1·1 − 1·(−2) = 3 ≠ 0，恰有一組解：x = ⟦Δx|Δ⟧ = ⟦2|3⟧、y = ⟦Δy|Δ⟧ = ⟦1|3⟧。', values: { p1x: -4, p1y: -2, q1x: 4, q1y: 2, p2x: -3, p2y: 4, q2x: 3, q2y: -2 } },
    { title: '拖成平行', text: '第二條改成 x − 2y = −4，兩條斜率一樣，Δ = 0。Δx = −8 ≠ 0，所以無解。', values: { p1x: -4, p1y: -2, q1x: 4, q1y: 2, p2x: -4, p2y: 0, q2x: 4, q2y: 4 } },
    { title: '兩條重合', text: '第二條也是 x − 2y = 0，Δ = Δx = Δy = 0，兩條是同一條線，有無限多組解。', values: { p1x: -4, p1y: -2, q1x: 4, q1y: 2, p2x: -2, p2y: -1, q2x: 2, q2y: 1 } },
    { title: '差一點點平行', text: '第二條 3x − 8y = 12，斜率 ⟦3|8⟧ 和 ⟦1|2⟧ 很接近，Δ = −2 很小，交點 (−12, −6) 跑到畫面外。', values: { p1x: -4, p1y: -2, q1x: 4, q1y: 2, p2x: -4, p2y: -3, q2x: 4, q2y: 0 } },
    { title: '和反方陣的關係', text: '方程組寫成 AX = B，A = ⟪1,−2;1,1⟫。det A = 3 ≠ 0，A 有反方陣，X = A⁻¹B 只有一組。det A = 0 時 A⁻¹ 不存在，就是平行或重合。', values: { p1x: -4, p1y: -2, q1x: 4, q1y: 2, p2x: -3, p2y: 4, q2x: 3, q2y: -2 } },
  ],
  viewBox: [440, 440],
  render: (v) => {
    const { D, Dx, Dy } = system(v);
    const far = (px: number, py: number, qx: number, qy: number): [number, number][] => {
      const dx = qx - px;
      const dy = qy - py;
      return [
        [X(DF, px - 40 * dx), Y(DF, py - 40 * dy)],
        [X(DF, px + 40 * dx), Y(DF, py + 40 * dy)],
      ];
    };
    const l1 = far(v.p1x, v.p1y, v.q1x, v.q1y);
    const l2 = far(v.p2x, v.p2y, v.q2x, v.q2y);
    const same = D === 0 && Dx === 0 && Dy === 0;
    const ix = D !== 0 ? Dx / D : 0;
    const iy = D !== 0 ? Dy / D : 0;
    const inView = D !== 0 && ix >= DF.x0 && ix <= DF.x1 && iy >= DF.y0 && iy <= DF.y1;
    return (
      <g>
        <defs>
          <clipPath id="dl-clip">
            <rect x={DF.l} y={DF.t} width={DF.r - DF.l} height={DF.b - DF.t} />
          </clipPath>
        </defs>
        <Plane F={DF} />
        <g clipPath="url(#dl-clip)">
          <line x1={l1[0][0]} y1={l1[0][1]} x2={l1[1][0]} y2={l1[1][1]} stroke={C.blue} strokeWidth={same ? 7 : 2.6} opacity={same ? 0.5 : 1} />
          <line x1={l2[0][0]} y1={l2[0][1]} x2={l2[1][0]} y2={l2[1][1]} stroke={C.accent} strokeWidth={2.6} strokeDasharray={same ? '8 6' : undefined} />
        </g>
        {inView && (
          <g>
            <circle cx={X(DF, ix)} cy={Y(DF, iy)} r={7} fill={C.green} stroke="#fff" strokeWidth={2} />
            <text x={X(DF, ix) + 10} y={Y(DF, iy) + 18} fontSize={13} fill={C.green} fontWeight={700}>交點</text>
          </g>
        )}
        {LINE_KEYS.map(([kx, ky], i) => (
          <Handle key={kx} x={X(DF, v[kx])} y={Y(DF, v[ky])} label={i < 2 ? 'L₁' : 'L₂'} />
        ))}
        <text x={DF.l} y={DF.b + 32} fontSize={14} fontWeight={700} fill={D !== 0 ? C.green : C.red}>
          {D !== 0 ? 'Δ ≠ 0：恰有一組解' : same ? 'Δ = 0：重合，無限多解' : 'Δ = 0：平行，無解'}
        </text>
      </g>
    );
  },
  readout: (v) => {
    const { L1, L2, D, Dx, Dy } = system(v);
    const n = (k: number) => minus(String(k));
    let sol: string;
    if (D !== 0) sol = `x = ⟦Δx|Δ⟧ = ${frac(Dx, D)}，y = ⟦Δy|Δ⟧ = ${frac(Dy, D)}`;
    else if (Dx === 0 && Dy === 0) sol = '無限多組（兩線重合）';
    else sol = '無解（兩線平行）';
    return [
      { label: 'L₁（藍）', value: eqText(L1) },
      { label: 'L₂（橘）', value: eqText(L2) },
      { label: '係數行列式 Δ', value: `⟬${n(L1.a)},${n(L1.b)};${n(L2.a)},${n(L2.b)}⟭ = ${n(D)}`, strong: true },
      { label: 'Δx、Δy', value: `Δx = ⟬${n(L1.c)},${n(L1.b)};${n(L2.c)},${n(L2.b)}⟭ = ${n(Dx)}，Δy = ⟬${n(L1.a)},${n(L1.c)};${n(L2.a)},${n(L2.c)}⟭ = ${n(Dy)}` },
      { label: '解', value: sol, strong: true },
      { label: '係數矩陣有反方陣嗎', value: D !== 0 ? '有（det ≠ 0）' : '沒有（det = 0）' },
    ];
  },
  onDrag: (px, py, v, start) => {
    if (start) return { _g: nearest(px, py, LINE_KEYS.map(([kx, ky]) => [X(DF, v[kx]), Y(DF, v[ky])] as [number, number])) };
    const g = v._g ?? 0;
    const [kx, ky] = LINE_KEYS[g];
    const [mx, my] = LINE_KEYS[g ^ 1];
    const x = clamp(Math.round(invX(DF, px)), -5, 5);
    const y = clamp(Math.round(invY(DF, py)), -5, 5);
    if (x === v[mx] && y === v[my]) return null;
    return { [kx]: x, [ky]: y };
  },
  dragHint: '拖橘色的點：每條直線由兩個點決定',
  mistakes: [
    'Δx 寫錯位置。Δx 是把常數項換到 x 那一行：⟬c₁,b₁;c₂,b₂⟭；Δy 換掉 y 那一行：⟬a₁,c₁;a₂,c₂⟭。',
    'Δ = 0 就直接說無解。還要看 Δx、Δy：都等於 0 是重合（無限多解），有一個不是 0 才是平行無解。',
    '行列式用交叉相乘時減錯方向。⟬a,b;c,d⟭ = ad − bc，是左上乘右下減去右上乘左下。',
  ],
  faq: [
    { q: '克拉瑪公式是什麼？', a: '方程組 a₁x + b₁y = c₁、a₂x + b₂y = c₂，當 Δ = ⟬a₁,b₁;a₂,b₂⟭ ≠ 0 時恰有一組解 x = ⟦Δx|Δ⟧、y = ⟦Δy|Δ⟧。' },
    { q: '行列式和反方陣有什麼關係？', a: '二階方陣 A 有反方陣的條件是 det A ≠ 0。把方程組寫成 AX = B，det A ≠ 0 時 X = A⁻¹B 恰有一組；det A = 0 時兩直線平行或重合。' },
  ],
};

/* ═════════ 機率：獨立事件的判定 ═════════ */

const IG = { x: 40, y: 40, c: 34 }; // 10×10 格，左下角 (40, 380)
const gx = (i: number) => IG.x + i * IG.c;
const gy = (j: number) => IG.y + 10 * IG.c - j * IG.c;

function indep(v: Values) {
  const a = Math.round(v.a);
  const bx = Math.round(v.bx);
  const bw = Math.round(v.bw);
  const bh = Math.round(v.bh);
  const ov = Math.max(0, Math.min(a, bx + bw) - bx);
  return { a, bx, bw, bh, nA: a * 10, nB: bw * bh, nAB: ov * bh, ov };
}

const independence: ToolDef = {
  slug: 'independent-events-check',
  title: '獨立事件：P(A ∩ B) 等於 P(A)P(B) 嗎',
  short: '拖動 100 位同學裡的 B 框，看 B 裡戴眼鏡的比例和全班一樣時，A、B 才獨立。',
  book: '第四冊',
  chapter: '機率',
  track: '高二下・數A／數B',
  seoTitle: '獨立事件互動圖解｜P(A∩B) = P(A)P(B) 怎麼判定、獨立和互斥差在哪',
  seoDescription:
    '用 100 位同學的點陣圖看獨立事件：A 是戴眼鏡，拖動 B 框改變熱舞社的範圍，即時比較 P(A ∩ B) 和 P(A)P(B)、P(A | B) 和 P(A)。看懂獨立就是「知道 B 發生，A 的機率不變」，也看出互斥不是獨立。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '全班 100 人，戴眼鏡的有 40 人（事件 A），熱舞社 20 人（事件 B），熱舞社裡戴眼鏡的有 8 人。A 與 B 是獨立事件嗎？',
  params: [
    { key: 'a', label: '戴眼鏡的行數（每行 10 人）', min: 1, max: 9, step: 1, smooth: false },
    { key: 'bx', label: 'B 框左邊位置', min: 0, max: 9, step: 1, hidden: true },
    { key: 'bw', label: 'B 框寬', min: 1, max: 10, step: 1, hidden: true },
    { key: 'bh', label: 'B 框高', min: 1, max: 10, step: 1, hidden: true },
  ],
  steps: [
    { title: '不獨立的例子', text: 'P(A) = 0.4、P(B) = 0.2，P(A)P(B) = 0.08。但 B 框裡戴眼鏡的只有 4 人，P(A ∩ B) = 0.04 ≠ 0.08，不獨立。', values: { a: 4, bx: 3, bw: 5, bh: 4 } },
    { title: '移成剛好獨立', text: 'B 框往左移一格，框裡戴眼鏡的變成 8 人。P(A ∩ B) = 0.08 = P(A)P(B)，獨立。也就是 B 裡戴眼鏡的比例 ⟦8|20⟧ 和全班的 ⟦40|100⟧ 一樣。', values: { a: 4, bx: 2, bw: 5, bh: 4 } },
    { title: 'B 整個在 A 裡', text: '熱舞社的人全都戴眼鏡，P(A | B) = 1，比 P(A) = 0.4 大很多。知道 B 發生，A 的機率變了，不獨立。', values: { a: 4, bx: 0, bw: 4, bh: 4 } },
    { title: '互斥不是獨立', text: 'B 框完全不碰 A，P(A ∩ B) = 0，可是 P(A)P(B) = 0.08。互斥代表「一個發生另一個就不會發生」，這是強烈的相關，不是獨立。', values: { a: 4, bx: 5, bw: 5, bh: 4 } },
    { title: '橫跨整排的 B', text: 'B 是最下面 3 排的 30 人，每一排都有 4 人戴眼鏡，P(A ∩ B) = 0.12 = 0.4 × 0.3。不管 A 有幾行，這種 B 都和 A 獨立。', values: { a: 4, bx: 0, bw: 10, bh: 3 } },
  ],
  viewBox: [440, 430],
  render: (v) => {
    const { a, bx, bw, bh, nA, nB, nAB } = indep(v);
    const eq = nAB * 100 === nA * nB;
    const dots = [];
    for (let i = 0; i < 10; i++) {
      for (let j = 0; j < 10; j++) {
        const inA = i < a;
        const inB = i >= bx && i < bx + bw && j < bh;
        const cx = gx(i) + IG.c / 2;
        const cy = gy(j) - IG.c / 2;
        dots.push(
          <circle
            key={`${i}-${j}`}
            cx={cx}
            cy={cy}
            r={inA && inB ? 8 : 6}
            fill={inA && inB ? C.navy : inA ? C.blue : inB ? C.accent : '#fff'}
            stroke={inA || inB ? 'none' : C.muted}
            strokeWidth={1.2}
          />,
        );
      }
    }
    const corner: [number, number] = [gx(bx + bw), gy(bh)];
    return (
      <g>
        <rect x={IG.x} y={IG.y} width={IG.c * 10} height={IG.c * 10} fill="#fff" stroke={C.grid} />
        <rect x={IG.x} y={IG.y} width={IG.c * a} height={IG.c * 10} fill={C.blueSoft} />
        <line x1={gx(a)} y1={IG.y - 6} x2={gx(a)} y2={IG.y + IG.c * 10 + 6} stroke={C.blue} strokeWidth={2.5} />
        <text x={IG.x + 4} y={IG.y - 10} fontSize={13} fill={C.blue} fontWeight={700}>A：戴眼鏡 {nA} 人</text>
        <rect x={gx(bx)} y={gy(bh)} width={IG.c * bw} height={IG.c * bh} fill={C.accentSoft} stroke={C.accent} strokeWidth={3} style={{ cursor: 'move' }} />
        {dots}
        <text x={gx(bx) + 4} y={gy(bh) - 6} fontSize={13} fill="#b86a10" fontWeight={700} stroke="#fff" strokeWidth={4} paintOrder="stroke">B：熱舞社 {nB} 人</text>
        <Handle x={corner[0]} y={corner[1]} />
        <text x={220} y={418} fontSize={13} textAnchor="middle" fill={eq ? C.green : C.red} fontWeight={700}>
          B 裡戴眼鏡 {nAB} / {nB}，全班戴眼鏡 {nA} / 100：{eq ? '比例一樣，獨立' : '比例不同，不獨立'}
        </text>
      </g>
    );
  },
  readout: (v) => {
    const { nA, nB, nAB } = indep(v);
    const eq = nAB * 100 === nA * nB;
    const pAB = nAB / 100;
    const prod = (nA / 100) * (nB / 100);
    return [
      { label: 'P(A)、P(B)', value: `${fx(nA / 100, 2)}、${fx(nB / 100, 2)}` },
      { label: 'P(A ∩ B)', value: `⟦${nAB}|100⟧ = ${fx(pAB, 2)}`, strong: true },
      { label: 'P(A) × P(B)', value: `${fx(nA / 100, 2)} × ${fx(nB / 100, 2)} = ${fx(prod, 4)}`, strong: true },
      { label: 'P(A | B)', value: `⟦${nAB}|${nB}⟧ = ${fx(nAB / nB, 3)}（P(A) = ${fx(nA / 100, 2)}）` },
      { label: '判定', value: eq ? '獨立' : nAB === 0 ? '不獨立（互斥）' : pAB > prod ? '不獨立（B 發生時 A 更容易發生）' : '不獨立（B 發生時 A 比較不容易發生）', strong: true },
    ];
  },
  onDrag: (px, py, v, start): Values | null => {
    const { a, bx, bw, bh } = indep(v);
    if (start) {
      if (Math.hypot(px - gx(bx + bw), py - gy(bh)) < 20) return { _g: 1 };
      if (px >= gx(bx) && px <= gx(bx + bw) && py >= gy(bh) && py <= gy(0)) return { _g: 2, _d0: Math.floor((px - IG.x) / IG.c) - bx };
      if (Math.abs(px - gx(a)) < 12) return { _g: 3 };
      return { _g: 0 };
    }
    if (v._g === 1) {
      return {
        bw: clamp(Math.round((px - IG.x) / IG.c) - bx, 1, 10 - bx),
        bh: clamp(Math.round((gy(0) - py) / IG.c), 1, 10),
      };
    }
    if (v._g === 2) return { bx: clamp(Math.floor((px - IG.x) / IG.c) - (v._d0 ?? 0), 0, 10 - bw) };
    if (v._g === 3) return { a: clamp(Math.round((px - IG.x) / IG.c), 1, 9) };
    return null;
  },
  dragHint: '拖 B 框可以移動，拖右上角的橘點改大小，拖藍線改戴眼鏡的人數',
  mistakes: [
    '把獨立和互斥搞混。互斥是 P(A ∩ B) = 0；獨立是 P(A ∩ B) = P(A)P(B)。兩個機率都不是 0 的事件，互斥就一定不獨立。',
    '憑感覺判斷「兩件事沒關係」就說獨立。獨立要用數字驗證 P(A ∩ B) = P(A)P(B)。',
    '用 P(A | B) = P(A) 判斷時，分母寫成全班人數。P(A | B) 的分母是 B 的人數。',
  ],
  faq: [
    { q: '獨立事件怎麼判定？', a: '檢查 P(A ∩ B) 是否等於 P(A) × P(B)。等價的說法是 P(A | B) = P(A)：知道 B 發生之後，A 發生的機率沒有改變。' },
    { q: '互斥和獨立有什麼不同？', a: '互斥是兩件事不會同時發生，P(A ∩ B) = 0。若 P(A)、P(B) 都大於 0，互斥時 P(A)P(B) > 0 ≠ P(A ∩ B)，所以一定不獨立。' },
  ],
};

/* ═════════ 機率：連續兩次陽性，貝氏再更新一次 ═════════ */

function bayesChain(v: Values) {
  const cols = [{ s: 10000 * (v.p / 100), h: 10000 * (1 - v.p / 100) }];
  for (let k = 1; k <= 3; k++) {
    const prev = cols[k - 1];
    cols.push({ s: prev.s * (v.se / 100), h: prev.h * (1 - v.sp / 100) });
  }
  return cols;
}
const BCOL = { x0: 72, w: 84, gap: 46, top: 86, h: 240 };
const bcx = (j: number) => BCOL.x0 + j * (BCOL.w + BCOL.gap);
const people = (n: number) => (Math.abs(n - Math.round(n)) < 0.05 ? fx(n, 0) : n >= 10 ? `約 ${fx(n, 0)}` : `約 ${fx(n, 1)}`);

const bayesTwice: ToolDef = {
  slug: 'bayes-two-positive-tests',
  title: '連續兩次陽性：貝氏定理再更新一次',
  short: '點下一次檢驗，看陽性的人裡真的有病的比例從 17% 跳到 80%，再到 99%。',
  book: '第四冊',
  chapter: '機率',
  track: '高二下・數A／數B',
  seoTitle: '貝氏定理連續檢驗互動圖解｜兩次陽性真的有病的機率是多少',
  seoDescription:
    '第一次篩檢陽性真的有病的機率只有約 17%，再驗一次還是陽性呢？點選每一次檢驗，用一萬人的自然頻率看有病和沒病的人各剩多少，理解貝氏定理就是把上一次的結果當成新的事前機率。附常見錯誤，老師可投影或嵌入上課使用。',
  question:
    '某疾病盛行率 1%，篩檢的敏感度 99%、特異度 95%。小明第一次篩檢陽性，再驗一次（兩次結果互相獨立）還是陽性，他真的有病的機率是多少？',
  params: [
    { key: 'p', label: '盛行率（有病的比例）', min: 0.1, max: 20, step: 0.1, fmt: (n) => `${n.toFixed(1)}%` },
    { key: 'se', label: '敏感度（有病驗出陽性）', min: 50, max: 99.9, step: 0.1, fmt: (n) => `${n.toFixed(1)}%` },
    { key: 'sp', label: '特異度（沒病驗出陰性）', min: 50, max: 99.9, step: 0.1, fmt: (n) => `${n.toFixed(1)}%` },
    { key: 'k', label: '陽性次數', min: 0, max: 3, step: 1, smooth: false, hidden: true },
  ],
  steps: [
    { title: '還沒檢驗', text: '一萬人裡有病 100 人、沒病 9,900 人。紅色只占 1%，幾乎看不到。點上面的「1 次陽性」。', values: { p: 1, se: 99, sp: 95, k: 0 } },
    { title: '第一次陽性', text: '有病的 100 人留下 99 人；沒病的 9,900 人有 5% 被誤判，留下 495 人。陽性 594 人裡真的有病只有 ⟦99|594⟧ ≈ 16.7%。', values: { p: 1, se: 99, sp: 95, k: 1 } },
    { title: '第二次還是陽性', text: '再從這 594 人驗一次：有病的 99 人留下 98.01 人，偽陽性 495 人只剩 5%，約 24.75 人。機率跳到 ⟦98.01|98.01 + 24.75⟧ ≈ 79.8%。', values: { p: 1, se: 99, sp: 95, k: 2 } },
    { title: '第三次陽性', text: '偽陽性再砍到 5%，只剩約 1.2 人，有病的機率約 98.7%。每多一次陽性，沒病的人就乘上 5%，掉得很快。', values: { p: 1, se: 99, sp: 95, k: 3 } },
    { title: '把上一次當新的事前機率', text: '第二次檢驗時，事前機率是 16.7%，不是 1%。用 16.7% 代進貝氏定理，得到的就是 79.8%，和一萬人逐步算的結果一樣。', values: { p: 1, se: 99, sp: 95, k: 2 } },
  ],
  viewBox: [560, 430],
  render: (v) => {
    const cols = bayesChain(v);
    const k = Math.round(v.k);
    const heads = ['一開始', '1 次陽性', '2 次陽性', '3 次陽性'];
    return (
      <g>
        {cols.map((c, j) => {
          const x = bcx(j);
          const on = j <= k;
          const tot = c.s + c.h;
          const sh = (c.s / tot) * BCOL.h;
          return (
            <g key={j} style={{ cursor: 'pointer' }}>
              <rect x={x} y={20} width={BCOL.w} height={36} rx={8} fill={j === k ? C.navy : on ? C.navyLight : '#fff'} stroke={C.navy} strokeWidth={1.5} opacity={on ? 1 : 0.7} />
              <text x={x + BCOL.w / 2} y={43} fontSize={13} fontWeight={700} textAnchor="middle" fill={on ? '#fff' : C.navy}>{heads[j]}</text>
              {on ? (
                <g>
                  <rect x={x} y={BCOL.top} width={BCOL.w} height={sh} fill={C.red} />
                  <rect x={x} y={BCOL.top + sh} width={BCOL.w} height={BCOL.h - sh} fill={C.blue} opacity={0.75} />
                  <rect x={x} y={BCOL.top} width={BCOL.w} height={BCOL.h} fill="none" stroke={C.navy} strokeWidth={j === k ? 2.5 : 1} />
                  <text x={x + BCOL.w / 2} y={BCOL.top + BCOL.h + 20} fontSize={12} fill={C.red} textAnchor="middle" fontWeight={700}>有病 {people(c.s)}</text>
                  <text x={x + BCOL.w / 2} y={BCOL.top + BCOL.h + 38} fontSize={12} fill={C.blue} textAnchor="middle" fontWeight={700}>沒病 {people(c.h)}</text>
                  <text x={x + BCOL.w / 2} y={BCOL.top + BCOL.h + 64} fontSize={15} fill={C.navy} textAnchor="middle" fontWeight={700}>{pct(c.s / tot, 1)}</text>
                </g>
              ) : (
                <g>
                  <rect x={x} y={BCOL.top} width={BCOL.w} height={BCOL.h} fill="#fff" stroke={C.grid} strokeDasharray="5 4" />
                  <text x={x + BCOL.w / 2} y={BCOL.top + BCOL.h / 2} fontSize={28} fill={C.muted} textAnchor="middle">?</text>
                </g>
              )}
              {j > 0 && (
                <g>
                  <text x={x - BCOL.gap / 2} y={BCOL.top + 90} fontSize={12} fill={C.red} textAnchor="middle" fontWeight={700}>×{fx(v.se, 1)}%</text>
                  <text x={x - BCOL.gap / 2} y={BCOL.top + 150} fontSize={12} fill={C.blue} textAnchor="middle" fontWeight={700}>×{fx(100 - v.sp, 1)}%</text>
                </g>
              )}
            </g>
          );
        })}
        <text x={BCOL.x0} y={BCOL.top + BCOL.h + 64} fontSize={12} fill={C.muted} textAnchor="end" dx={-6}>有病機率</text>
        <text x={280} y={422} fontSize={12} fill={C.muted} textAnchor="middle">每一欄都畫成一樣高，只看紅、藍各占多少比例</text>
      </g>
    );
  },
  readout: (v) => {
    const cols = bayesChain(v);
    const k = Math.round(v.k);
    const c = cols[k];
    const prior = k === 0 ? v.p / 100 : cols[k - 1].s / (cols[k - 1].s + cols[k - 1].h);
    const post = c.s / (c.s + c.h);
    const out = [
      { label: '目前', value: k === 0 ? '還沒檢驗' : `連續 ${k} 次陽性` },
      { label: '一萬人裡剩下', value: `有病 ${people(c.s)} 人、沒病 ${people(c.h)} 人` },
      { label: '真的有病的機率', value: pct(post, 1), strong: true },
    ];
    if (k > 0) {
      out.push({
        label: '用上一次當事前機率',
        value: `⟦${fx(prior, 3)} × ${fx(v.se / 100, 3)}|${fx(prior, 3)} × ${fx(v.se / 100, 3)} + ${fx(1 - prior, 3)} × ${fx(1 - v.sp / 100, 3)}⟧ ≈ ${fx(post, 3)}`,
      });
    }
    return out;
  },
  onDrag: (px, py, _v, start) => {
    if (!start) return null;
    for (let j = 0; j < 4; j++) {
      if (px >= bcx(j) && px <= bcx(j) + BCOL.w && py >= 14 && py <= BCOL.top + BCOL.h) return { k: j };
    }
    return null;
  },
  dragHint: '點上面的「1 次陽性」「2 次陽性」，一次一次往下驗',
  mistakes: [
    '第二次檢驗還用盛行率 1% 當事前機率。第二次的對象是第一次陽性的人，事前機率要換成 16.7%。',
    '以為兩次陽性的機率就是敏感度乘兩次 99% × 99%。題目問的是「陽性的人有病的機率」，要和偽陽性的人數一起比。',
    '忘了兩次檢驗要互相獨立才能直接相乘。同一個人重複驗同一種會出錯的檢驗，誤判可能會重複出現。',
  ],
  faq: [
    { q: '兩次篩檢都陽性，有病的機率怎麼算？', a: '把第一次陽性後的機率當成新的事前機率，再用一次貝氏定理。本題 P(病 | 一次陽性) ≈ 16.7%，再驗一次陽性後變成約 79.8%。' },
    { q: '為什麼第二次陽性差這麼多？', a: '沒病的人要連續兩次被誤判，機率是 5% × 5% = 0.25%，偽陽性大幅減少；有病的人兩次都驗出的機率還有 98%。' },
  ],
};

/* ═════════ 圓錐曲線：拋物線，到焦點和到準線一樣遠 ═════════ */

const PF: Frame = { l: 30, r: 470, t: 30, b: 390, x0: -7, x1: 7, y0: -3.5, y1: 8 };
const xMax = (c: number) => Math.min(6.8, Math.sqrt(4 * c * 7.8));

const parabolaFocus: ToolDef = {
  slug: 'parabola-focus-directrix',
  title: '拋物線：到焦點和到準線一樣遠',
  short: '拖曲線上的點 P，PF 和 P 到準線的距離永遠相等；拖焦點，開口跟著變寬變窄。',
  book: '第四冊',
  chapter: '圓錐曲線',
  track: '高二下・數B',
  seoTitle: '拋物線定義互動圖解｜到焦點與準線等距，x² = 4cy 的 c 是什麼',
  seoDescription:
    '拖動拋物線 x² = 4cy 上的點 P，看 PF 和 P 到準線的距離永遠相等；拖動焦點 F 改變 c，看開口寬窄和焦點、準線的關係。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '拋物線 x² = 8y 的焦點和準線是什麼？曲線上的點 P(4, 2) 到焦點的距離是多少？',
  params: [
    { key: 'c', label: '焦距 c（焦點到頂點）', min: 0.5, max: 3, step: 0.25 },
    { key: 'px', label: 'P 的 x 坐標', min: -6.8, max: 6.8, step: 0.1, maxFn: (v) => xMax(v.c) },
  ],
  steps: [
    { title: '找焦點和準線', text: 'x² = 8y 寫成 x² = 4cy，4c = 8，c = 2。焦點 F(0, 2)，準線 y = −2。', values: { c: 2, px: 0 } },
    { title: 'P(4, 2) 到兩邊的距離', text: 'P 到準線是 2 − (−2) = 4；PF = √⟨4² + 0²⟩ = 4。一樣遠。', values: { c: 2, px: 4 } },
    { title: '拖 P 沿著曲線走', text: '不管 P 在哪，PF 都等於 P 到準線的距離 y + c。所以算焦半徑不用開根號，直接 y + c。', values: { c: 2, px: -5 } },
    { title: '焦點靠近頂點', text: 'c = 0.5，x² = 2y。焦點和準線都貼近頂點，曲線變得很窄。', values: { c: 0.5, px: 2 } },
    { title: '焦點遠離頂點', text: 'c = 3，x² = 12y，開口變寬。c 越大，拋物線越平。', values: { c: 3, px: 5 } },
  ],
  viewBox: [500, 420],
  render: (v) => {
    const c = v.c;
    const m = xMax(c);
    const px = clamp(v.px, -m, m);
    const py = (px * px) / (4 * c);
    const pts: [number, number][] = [];
    for (let x = -m; x <= m + 1e-9; x += m / 60) pts.push([X(PF, x), Y(PF, (x * x) / (4 * c))]);
    const P: [number, number] = [X(PF, px), Y(PF, py)];
    const F: [number, number] = [X(PF, 0), Y(PF, c)];
    const D: [number, number] = [X(PF, px), Y(PF, -c)];
    const d = py + c;
    return (
      <g>
        <Plane F={PF} />
        <line x1={PF.l} y1={Y(PF, -c)} x2={PF.r} y2={Y(PF, -c)} stroke={C.green} strokeWidth={2.2} strokeDasharray="8 5" />
        <text x={PF.r - 4} y={Y(PF, -c) + 16} fontSize={13} fill={C.green} fontWeight={700} textAnchor="end">準線 y = {fx(-c, 2)}</text>
        <polyline points={polyline(pts)} fill="none" stroke={C.blue} strokeWidth={2.6} />
        <line x1={P[0]} y1={P[1]} x2={F[0]} y2={F[1]} stroke={C.accent} strokeWidth={2.6} />
        <line x1={P[0]} y1={P[1]} x2={D[0]} y2={D[1]} stroke={C.red} strokeWidth={2.6} strokeDasharray="6 4" />
        <text x={(P[0] + F[0]) / 2 + (px >= 0 ? -8 : 8)} y={(P[1] + F[1]) / 2 - 6} fontSize={13} fill="#b86a10" fontWeight={700} textAnchor={px >= 0 ? 'end' : 'start'} stroke="#fff" strokeWidth={4} paintOrder="stroke">PF = {fx(d, 2)}</text>
        <text x={D[0] + (px >= 0 ? 8 : -8)} y={D[1] - 10} fontSize={13} fill={C.red} fontWeight={700} textAnchor={px >= 0 ? 'start' : 'end'} stroke="#fff" strokeWidth={4} paintOrder="stroke">到準線 {fx(d, 2)}</text>
        <circle cx={D[0]} cy={D[1]} r={4} fill={C.red} />
        <Handle x={F[0]} y={F[1]} label="F" dx={-12} dy={4} />
        <Handle x={P[0]} y={P[1]} label="P" dx={px >= 0 ? 12 : -12} />
      </g>
    );
  },
  readout: (v) => {
    const c = v.c;
    const m = xMax(c);
    const px = clamp(v.px, -m, m);
    const py = (px * px) / (4 * c);
    return [
      { label: '拋物線', value: `x² = ${fx(4 * c, 2)}y` },
      { label: '焦點 F、準線', value: `F(0, ${fx(c, 2)})，y = ${fx(-c, 2)}` },
      { label: 'P', value: `(${fx(px, 2)}, ${fx(py, 2)})` },
      { label: 'PF', value: `√⟨${px < 0 ? `(${fx(px, 2)})` : fx(px, 2)}² + (${fx(py, 2)} − ${fx(c, 2)})²⟩ = ${fx(Math.hypot(px, py - c), 2)}`, strong: true },
      { label: 'P 到準線', value: `${fx(py, 2)} + ${fx(c, 2)} = ${fx(py + c, 2)}`, strong: true },
    ];
  },
  onDrag: (px, py, v, start): Values => {
    const c = v.c;
    if (start) {
      const m = xMax(c);
      const x = clamp(v.px, -m, m);
      return { _g: nearest(px, py, [[X(PF, x), Y(PF, (x * x) / (4 * c))], [X(PF, 0), Y(PF, c)]]) };
    }
    if (v._g === 1) {
      const nc = clamp(Math.round(invY(PF, py) * 4) / 4, 0.5, 3);
      return { c: nc, px: clamp(v.px, -xMax(nc), xMax(nc)) };
    }
    const m = xMax(c);
    return { px: clamp(Math.round(invX(PF, px) * 10) / 10, -m, m) };
  },
  dragHint: '拖橘色的 P 沿曲線走，拖 F 上下移動改變開口',
  mistakes: [
    '把 x² = 8y 的焦點寫成 (0, 8)。要先寫成 x² = 4cy，4c = 8，焦點是 (0, 2)。',
    '準線寫成 y = 2。準線在焦點的另一側，和焦點對稱於頂點：y = −c。',
    '算焦半徑時硬開根號。P 到焦點的距離等於 P 到準線的距離，直接 y + c 就好。',
  ],
  faq: [
    { q: '拋物線的定義是什麼？', a: '平面上到一個定點（焦點）和到一條定直線（準線）距離相等的點所成的圖形。' },
    { q: 'x² = 4cy 的焦點和準線？', a: '焦點 (0, c)，準線 y = −c，頂點在原點。c > 0 開口向上，c < 0 開口向下。y² = 4cx 則是焦點 (c, 0)、準線 x = −c。' },
  ],
};

/* ═════════ 圓錐曲線：光學性質，從焦點發出的光 ═════════ */

const OF: Frame = { l: 20, r: 540, t: 70, b: 410, x0: -7, x1: 9, y0: -5.23, y1: 5.23 };
type Ray = { S: [number, number]; Q: [number, number]; E: [number, number]; back?: [number, number] };
const SHAPES = ['拋物線', '橢圓', '雙曲線'];

function mirror(shape: number) {
  const curve: [number, number][] = [];
  const rays: Ray[] = [];
  let F: [number, number];
  let F2: [number, number] | null = null;
  if (shape === 0) {
    // y² = 8(x + 4)，焦點 (−2, 0)
    F = [-2, 0];
    for (let y = -5; y <= 5.001; y += 0.1) curve.push([-4 + (y * y) / 8, y]);
    for (const y of [-4.2, -2.8, -1.4, 1.4, 2.8, 4.2]) {
      const Q: [number, number] = [-4 + (y * y) / 8, y];
      rays.push({ S: F, Q, E: [9, y] });
    }
  } else if (shape === 1) {
    // x²/25 + y²/9 = 1，焦點 (±4, 0)
    F = [-4, 0];
    F2 = [4, 0];
    for (let t = 0; t <= Math.PI * 2 + 1e-9; t += Math.PI / 60) curve.push([5 * Math.cos(t), 3 * Math.sin(t)]);
    for (const t of [0.5, 1.1, 1.7, 2.4, 3.9, 4.6, 5.3]) {
      rays.push({ S: F, Q: [5 * Math.cos(t), 3 * Math.sin(t)], E: F2 });
    }
  } else {
    // x²/4 − y²/12 = 1 的右支，光源在 (4, 0)
    F = [4, 0];
    F2 = [-4, 0];
    const b = Math.sqrt(12);
    for (let u = -1.3; u <= 1.3001; u += 0.05) curve.push([2 * Math.cosh(u), b * Math.sinh(u)]);
    for (const u of [-1, -0.6, -0.25, 0.25, 0.6, 1]) {
      const Q: [number, number] = [2 * Math.cosh(u), b * Math.sinh(u)];
      const d = [Q[0] - F2[0], Q[1] - F2[1]];
      const l = Math.hypot(d[0], d[1]);
      rays.push({ S: F, Q, E: [Q[0] + (d[0] / l) * 5, Q[1] + (d[1] / l) * 5], back: F2 });
    }
  }
  return { curve, rays, F, F2 };
}

const len = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const lerp = (a: [number, number], b: [number, number], t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

const OPT_BTN = { y: 14, w: 120, h: 36, gap: 16, x0: 82 };
const optBtnX = (i: number) => OPT_BTN.x0 + i * (OPT_BTN.w + OPT_BTN.gap);

const conicOptics: ToolDef = {
  slug: 'conic-reflection-property',
  title: '光學性質：從焦點發出的光',
  short: '點選拋物線、橢圓、雙曲線，按播放看焦點發出的光反射後往哪裡走。',
  book: '第四冊',
  chapter: '圓錐曲線',
  track: '高二下・數B',
  seoTitle: '圓錐曲線光學性質互動圖解｜拋物面天線、橢圓聚焦、雙曲線反射',
  seoDescription:
    '點選三種圓錐曲線，播放從焦點發出的光線：拋物線反射後變成平行光，橢圓反射後全部聚到另一個焦點，雙曲線反射後像是從另一個焦點發出來。附生活應用與常見錯誤，老師可投影或嵌入上課使用。',
  question: '手電筒的反光罩、衛星天線為什麼做成拋物面？燈泡或接收器要放在哪裡？',
  params: [
    { key: 'shape', label: '鏡面形狀', min: 0, max: 2, step: 1, smooth: false, hidden: true },
    { key: 't', label: '光走的進度', min: 0, max: 1, step: 0.01, play: 3, fmt: (n) => `${Math.round(n * 100)}%` },
  ],
  steps: [
    { title: '拋物線：變成平行光', text: '燈泡放在焦點 F，光打到拋物線反射後全部和對稱軸平行。手電筒、車燈就是這樣把光聚成一束。', values: { shape: 0, t: 1 } },
    { title: '光路倒過來走：衛星天線', text: '光路可以倒過來走：平行射進來的訊號，反射後會沿同一條路線回到焦點。衛星天線的接收器就放在焦點。', values: { shape: 0, t: 1 } },
    { title: '橢圓：聚到另一個焦點', text: '從 F 發出的光反射後全部經過 F′。按播放看：每條光走的總長都是 2a = 10，所以同時到達。', values: { shape: 1, t: 1 } },
    { title: '雙曲線：像從另一個焦點發出', text: '光源放在 F，打到雙曲線反射後散開，往回延長的虛線全部交在 F′，好像光是從 F′ 發出來的。', values: { shape: 2, t: 1 } },
    { title: '先停在半路猜一猜', text: '把進度停在 40%，先猜反射後會往哪走，再按播放看結果。', values: { shape: 1, t: 0.4 } },
  ],
  viewBox: [560, 420],
  render: (v) => {
    const shape = Math.round(v.shape);
    const { curve, rays, F, F2 } = mirror(shape);
    const P = (q: [number, number]): [number, number] => [X(OF, q[0]), Y(OF, q[1])];
    const D = Math.max(...rays.map((r) => len(r.S, r.Q) + len(r.Q, r.E)));
    const dist = v.t * D;
    return (
      <g>
        <defs>
          <clipPath id="op-clip">
            <rect x={OF.l} y={OF.t} width={OF.r - OF.l} height={OF.b - OF.t} />
          </clipPath>
        </defs>
        {SHAPES.map((name, i) => (
          <g key={name} style={{ cursor: 'pointer' }}>
            <rect x={optBtnX(i)} y={OPT_BTN.y} width={OPT_BTN.w} height={OPT_BTN.h} rx={8} fill={i === shape ? C.navy : '#fff'} stroke={C.navy} strokeWidth={1.5} />
            <text x={optBtnX(i) + OPT_BTN.w / 2} y={OPT_BTN.y + 23} fontSize={14} fontWeight={700} textAnchor="middle" fill={i === shape ? '#fff' : C.navy}>{name}</text>
          </g>
        ))}
        <rect x={OF.l} y={OF.t} width={OF.r - OF.l} height={OF.b - OF.t} fill="#fbfaf7" stroke={C.grid} />
        <line x1={OF.l} y1={Y(OF, 0)} x2={OF.r} y2={Y(OF, 0)} stroke={C.grid} strokeWidth={1.2} />
        <g clipPath="url(#op-clip)">
          <polyline points={polyline(curve.map(P))} fill="none" stroke={C.navy} strokeWidth={4} />
          {rays.map((r, i) => {
            const l1 = len(r.S, r.Q);
            const l2 = len(r.Q, r.E);
            const a = P(r.S);
            const q = P(r.Q);
            const hit = dist >= l1;
            const end1 = hit ? q : P(lerp(r.S, r.Q, dist / l1));
            const end2 = hit ? P(lerp(r.Q, r.E, Math.min(1, (dist - l1) / l2))) : null;
            return (
              <g key={i}>
                <line x1={a[0]} y1={a[1]} x2={end1[0]} y2={end1[1]} stroke={C.accent} strokeWidth={2.2} />
                {end2 && <line x1={q[0]} y1={q[1]} x2={end2[0]} y2={end2[1]} stroke={C.accent} strokeWidth={2.2} />}
                {end2 && r.back && (() => {
                  const b = P(r.back);
                  return <line x1={q[0]} y1={q[1]} x2={b[0]} y2={b[1]} stroke={C.blue} strokeWidth={1.8} strokeDasharray="6 4" />;
                })()}
                {!hit && dist > 0 && <circle cx={end1[0]} cy={end1[1]} r={3.5} fill={C.accent} />}
              </g>
            );
          })}
        </g>
        {(() => {
          const f = P(F);
          return (
            <g>
              <circle cx={f[0]} cy={f[1]} r={7} fill={C.accent} stroke="#fff" strokeWidth={2} />
              <text x={f[0]} y={f[1] + 24} fontSize={14} fill={C.navy} fontWeight={700} textAnchor="middle" stroke="#fbfaf7" strokeWidth={5} paintOrder="stroke">F（光源）</text>
            </g>
          );
        })()}
        {F2 && (() => {
          const f = P(F2);
          return (
            <g>
              <circle cx={f[0]} cy={f[1]} r={6} fill="#fff" stroke={C.blue} strokeWidth={2.5} />
              <text x={f[0]} y={f[1] + 24} fontSize={14} fill={C.blue} fontWeight={700} textAnchor="middle" stroke="#fbfaf7" strokeWidth={5} paintOrder="stroke">F′</text>
            </g>
          );
        })()}
      </g>
    );
  },
  readout: (v) => {
    const shape = Math.round(v.shape);
    const rows = [
      { label: '鏡面', value: ['拋物線 y² = 8(x + 4)', '橢圓 ⟦x²|25⟧ + ⟦y²|9⟧ = 1', '雙曲線 ⟦x²|4⟧ − ⟦y²|12⟧ = 1'][shape] },
      { label: '反射後', value: ['全部和對稱軸平行', '全部經過另一個焦點 F′', '散開，延長線交在 F′'][shape], strong: true },
      { label: '生活中的例子', value: ['手電筒、車燈、衛星天線', '碎腎結石的震波儀、耳語廊', '卡塞格林望遠鏡的副鏡'][shape] },
    ];
    if (shape === 1) rows.push({ label: '每條光走的總長', value: 'FQ + QF′ = 2a = 10，所以同時到達 F′' });
    if (shape === 2) rows.push({ label: '為什麼像從 F′ 發出', value: 'QF′ − QF = 2a = 4，反射線就在 F′Q 的延長線上' });
    return rows;
  },
  onDrag: (px, py, _v, start) => {
    if (!start || py < OPT_BTN.y || py > OPT_BTN.y + OPT_BTN.h) return null;
    for (let i = 0; i < 3; i++) if (px >= optBtnX(i) && px <= optBtnX(i) + OPT_BTN.w) return { shape: i, t: 0 };
    return null;
  },
  dragHint: '點上面的按鈕換鏡面，再按「光走的進度」旁的播放鍵',
  mistakes: [
    '以為拋物線反射後的光會聚在一起。從焦點發出的光反射後是平行光；平行光射進來才會聚到焦點。',
    '橢圓的光學性質只記得「經過另一個焦點」，忘了理由：切線和兩條焦半徑的夾角相等，所以入射角等於反射角。',
    '雙曲線反射後以為會聚到 F′。光是往外散開，只有往回延長的線才交在 F′。',
  ],
  faq: [
    { q: '拋物線的光學性質是什麼？', a: '從焦點發出的光經拋物線反射後，會平行於對稱軸射出；反過來，平行於對稱軸射入的光反射後會聚到焦點。' },
    { q: '橢圓的光學性質是什麼？', a: '從一個焦點發出的光經橢圓反射後，一定經過另一個焦點，而且每條路徑的長度都等於長軸 2a。' },
  ],
};

export const MATH_BOOK4_TOOLS: ToolDef[] = [markov, detLines, independence, bayesTwice, parabolaFocus, conicOptics];
