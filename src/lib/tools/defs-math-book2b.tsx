import type { ToolDef, Values } from './types';
import { C } from './types';
import { fx, clamp, X, nearest, polyline, minus } from './defs-math-chapters';

/* 第二冊第 2 波第二批：把每章補到 5 題 */

const deg = (r: number) => (r * 180) / Math.PI;
const rad = (d: number) => (d * Math.PI) / 180;
const pct = (n: number, d = 1) => `${fx(n * 100, d)}%`;
const sup = (n: number) => String(n).split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]).join('');
const sub = (n: number) => String(n).split('').map((c) => '₀₁₂₃₄₅₆₇₈₉'[Number(c)]).join('');

/* ═════════ 三角比：仰角測高，兩次觀測算塔高 ═════════ */

const TG = { base: 60, ground: 360, s: 6 };
const tgx = (m: number) => TG.base + m * TG.s;
const tgy = (m: number) => TG.ground - m * TG.s;
const SQ3 = Math.sqrt(3);

function towerAngles(v: Values) {
  const far = Math.max(v.xa, v.xb);
  const near = Math.min(v.xa, v.xb);
  return { far, near, al: deg(Math.atan(v.h / far)), be: deg(Math.atan(v.h / near)), d: far - near };
}

function AngleArc({ x, y, r, a, label, color }: { x: number; y: number; r: number; a: number; label: string; color: string }) {
  // 從地面往左（朝塔）量到視線
  const ex = x - r * Math.cos(rad(a));
  const ey = y - r * Math.sin(rad(a));
  return (
    <g>
      <path d={`M${x - r},${y} A${r},${r} 0 0 1 ${ex},${ey}`} fill="none" stroke={color} strokeWidth={2} />
      <text x={x - (r + 22) * Math.cos(rad(a / 2))} y={y - (r + 14) * Math.sin(rad(a / 2)) + 4} fontSize={13} fill={color} fontWeight={700} textAnchor="middle" stroke="#fff" strokeWidth={4} paintOrder="stroke">{label}</text>
    </g>
  );
}

const towerHeight: ToolDef = {
  slug: 'angle-of-elevation-tower-height',
  title: '仰角測高：兩次觀測算塔高',
  short: '拖動兩個觀測點和塔頂，看兩個仰角和距離怎麼決定塔高，公式 h = d ÷ (cot α − cot β) 從這裡來。',
  book: '第二冊',
  chapter: '三角比',
  track: '高一下',
  seoTitle: '仰角測高互動圖解｜兩次觀測、走近 d 公尺，用三角比算塔高',
  seoDescription:
    '站在 A 點測得塔頂仰角 30°，往塔走 20 公尺到 B 點測得 45°，塔有多高？拖動觀測點與塔頂，即時看兩個仰角、距離與塔高的關係，理解 h = d ÷ (cot α − cot β) 怎麼來。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '小明在 A 點測得塔頂的仰角是 30°，朝塔走 20 公尺到 B 點，測得仰角是 45°。塔高多少公尺？',
  params: [
    { key: 'h', label: '塔高', min: 5, max: 50, step: 0.01, hidden: true },
    { key: 'xa', label: 'A 到塔的距離', min: 2, max: 72, step: 0.01, hidden: true },
    { key: 'xb', label: 'B 到塔的距離', min: 2, max: 72, step: 0.01, hidden: true },
  ],
  steps: [
    { title: '題目的兩次觀測', text: '在 A 測得仰角 30°，走近 20 公尺到 B 測得 45°。塔高 h 和 B 到塔的距離 x 都不知道。', values: { h: 10 * (SQ3 + 1), xa: 10 * (SQ3 + 1) + 20, xb: 10 * (SQ3 + 1) } },
    { title: '列兩條式子', text: '在 B：tan 45° = ⟦h|x⟧，所以 h = x。在 A：tan 30° = ⟦h|x + 20⟧，所以 √⟨3⟩h = x + 20 = h + 20，解出 h = ⟦20|√⟨3⟩ − 1⟧ = 10(√⟨3⟩ + 1) ≈ 27.3 公尺。', values: { h: 10 * (SQ3 + 1), xa: 10 * (SQ3 + 1) + 20, xb: 10 * (SQ3 + 1) } },
    { title: '一般的公式', text: 'x + d = h cot α、x = h cot β，相減得 d = h(cot α − cot β)，所以 h = ⟦d|cot α − cot β⟧。', values: { h: 10 * (SQ3 + 1), xa: 10 * (SQ3 + 1) + 20, xb: 10 * (SQ3 + 1) } },
    { title: '換一組角度', text: '仰角 30° 和 60°、相距 20 公尺：h = ⟦20|√⟨3⟩ − ⟦1|√⟨3⟩⟧⟧ = 10√⟨3⟩ ≈ 17.3 公尺。', values: { h: 10 * SQ3, xa: 30, xb: 10 } },
    { title: '兩點太近會怎樣', text: 'A、B 只差不到 2 公尺，兩個仰角幾乎一樣，分母 cot α − cot β 很小。角度量差一點，算出來的塔高就差很多，所以實際測量要拉開距離。', values: { h: 10 * (SQ3 + 1), xa: 29, xb: 10 * (SQ3 + 1) } },
  ],
  viewBox: [520, 400],
  render: (v) => {
    const { al, be, d, far, near } = towerAngles(v);
    const T: [number, number] = [tgx(0), tgy(v.h)];
    const A: [number, number] = [tgx(v.xa), TG.ground];
    const B: [number, number] = [tgx(v.xb), TG.ground];
    const aFar = v.xa >= v.xb;
    return (
      <g>
        <rect x={0} y={TG.ground} width={520} height={40} fill="#efe9dc" />
        <line x1={0} y1={TG.ground} x2={520} y2={TG.ground} stroke={C.axis} strokeWidth={1.5} />
        <rect x={TG.base - 9} y={T[1]} width={18} height={TG.ground - T[1]} fill={C.navyLight} opacity={0.85} />
        <line x1={TG.base + 22} y1={T[1]} x2={TG.base + 22} y2={TG.ground} stroke={C.navy} strokeDasharray="4 3" />
        <text x={TG.base + 28} y={(T[1] + TG.ground) / 2} fontSize={14} fill={C.navy} fontWeight={700}>h = {fx(v.h, 1)}</text>
        <line x1={A[0]} y1={A[1]} x2={T[0]} y2={T[1]} stroke={C.blue} strokeWidth={2} />
        <line x1={B[0]} y1={B[1]} x2={T[0]} y2={T[1]} stroke={C.accent} strokeWidth={2} />
        <AngleArc x={A[0]} y={A[1]} r={46} a={deg(Math.atan(v.h / v.xa))} label={`${fx(deg(Math.atan(v.h / v.xa)), 1)}°`} color={aFar ? C.blue : '#b86a10'} />
        <AngleArc x={B[0]} y={B[1]} r={34} a={deg(Math.atan(v.h / v.xb))} label={`${fx(deg(Math.atan(v.h / v.xb)), 1)}°`} color={aFar ? '#b86a10' : C.blue} />
        <line x1={tgx(near)} y1={TG.ground + 18} x2={tgx(far)} y2={TG.ground + 18} stroke={C.navy} strokeWidth={1.4} />
        <text x={(tgx(near) + tgx(far)) / 2} y={TG.ground + 34} fontSize={13} fill={C.navy} fontWeight={700} textAnchor="middle">d = {fx(d, 1)}</text>
        <circle cx={T[0]} cy={T[1]} r={8} fill={C.accent} stroke="#fff" strokeWidth={2} />
        <circle cx={A[0]} cy={A[1]} r={8} fill={C.accent} stroke="#fff" strokeWidth={2} />
        <circle cx={B[0]} cy={B[1]} r={8} fill={C.accent} stroke="#fff" strokeWidth={2} />
        <text x={A[0]} y={A[1] - 14} fontSize={14} fill={C.navy} fontWeight={700} textAnchor="middle">A</text>
        <text x={B[0]} y={B[1] - 14} fontSize={14} fill={C.navy} fontWeight={700} textAnchor="middle">B</text>
        <text x={16} y={24} fontSize={12} fill={C.muted}>遠的觀測點仰角 α = {fx(al, 1)}°，近的觀測點仰角 β = {fx(be, 1)}°</text>
      </g>
    );
  },
  readout: (v) => {
    const { al, be, d } = towerAngles(v);
    const ca = 1 / Math.tan(rad(al));
    const cb = 1 / Math.tan(rad(be));
    return [
      { label: '遠點仰角 α、近點仰角 β', value: `${fx(al, 1)}°、${fx(be, 1)}°` },
      { label: '兩點距離 d', value: `${fx(d, 2)} 公尺` },
      { label: '塔高 h', value: d < 0.05 ? '兩點重合，算不出來' : `⟦d|cot α − cot β⟧ = ⟦${fx(d, 2)}|${fx(ca, 3)} − ${fx(cb, 3)}⟧ ≈ ${fx(d / (ca - cb), 2)}`, strong: true },
      { label: '分母 cot α − cot β', value: `${fx(ca - cb, 3)}${ca - cb < 0.2 ? '（很小，誤差會被放大）' : ''}` },
    ];
  },
  onDrag: (px, py, v, start): Values | null => {
    const pts: [number, number][] = [[tgx(v.xa), TG.ground], [tgx(v.xb), TG.ground], [tgx(0), tgy(v.h)]];
    if (start) return { _g: nearest(px, py, pts) };
    if (v._g === 2) return { h: clamp(Math.round(((TG.ground - py) / TG.s) * 2) / 2, 5, 50) };
    const m = clamp(Math.round(((px - TG.base) / TG.s) * 2) / 2, 2, 72);
    return v._g === 0 ? { xa: m } : { xb: m };
  },
  dragHint: '拖 A、B 兩個觀測點或塔頂',
  mistakes: [
    '把 tan 寫反成 ⟦鄰邊|對邊⟧。仰角的 tan 是 ⟦塔高|水平距離⟧。',
    '在 A 列式時用了 20 公尺當水平距離。A 到塔的距離是 x + 20，不是 20。',
    '把仰角量在塔頂。仰角是從觀測者的水平線往上量到視線的角。',
  ],
  faq: [
    { q: '兩次仰角測塔高的公式？', a: '遠點仰角 α、近點仰角 β、兩點相距 d，塔高 h = ⟦d|cot α − cot β⟧ = ⟦d tan α tan β|tan β − tan α⟧。' },
    { q: '為什麼要量兩次？', a: '只量一次仰角，不知道到塔底的水平距離就算不出高度。量兩次多了一條式子，就能把未知的距離消掉。' },
  ],
};

/* ═════════ 三角比：三角形面積 ½bc sin A ═════════ */

const TA0: [number, number] = [240, 270];
const TS = 24;
const AF = { l: 70, r: 510, t: 330, b: 420 };

const triArea: ToolDef = {
  slug: 'triangle-area-half-ab-sin',
  title: '三角形面積 = ½bc sin A',
  short: '固定兩邊長，拉動夾角，看高 b sin A 怎麼變，夾角 90° 時面積最大。',
  book: '第二冊',
  chapter: '三角比',
  track: '高一下',
  seoTitle: '三角形面積公式互動圖解｜½bc sin A 怎麼來、夾角多少面積最大',
  seoDescription:
    '兩邊長 6 和 8，夾角變大面積會一直變大嗎？拉動夾角 A，看三角形的高 b sin A 和面積 ½bc sin A 同步變化，夾角 90° 時最大，30° 和 150° 面積一樣。下方附面積隨角度變化的曲線，老師可投影或嵌入上課使用。',
  question: '三角形兩邊長為 6 和 8。夾角是 30° 時面積多少？夾角多少時面積最大？',
  params: [
    { key: 'b', label: '邊長 b（AC）', min: 2, max: 8, step: 0.5 },
    { key: 'c', label: '邊長 c（AB）', min: 2, max: 10, step: 0.5 },
    { key: 'A', label: '夾角 A', min: 0, max: 180, step: 1, fmt: (n) => `${n}°` },
  ],
  steps: [
    { title: '夾角 30°', text: '高 = b sin A = 6 × ⟦1|2⟧ = 3，面積 = ⟦1|2⟧ × 8 × 3 = 12。', values: { b: 6, c: 8, A: 30 } },
    { title: '夾角 90°：最大', text: 'sin 90° = 1，高就是整條 b = 6，面積 = ⟦1|2⟧ × 6 × 8 = 24，是最大值。', values: { b: 6, c: 8, A: 90 } },
    { title: '夾角 150°：和 30° 一樣大', text: 'sin 150° = sin 30° = ⟦1|2⟧，高又變回 3，面積還是 12。高的垂足跑到 AB 的延長線上。', values: { b: 6, c: 8, A: 150 } },
    { title: '夾角 180°：壓扁', text: 'C 落在直線上，高為 0，面積 0，三角形不存在。', values: { b: 6, c: 8, A: 180 } },
    { title: '正三角形', text: '邊長 6、夾角 60°：面積 = ⟦1|2⟧ × 6 × 6 × ⟦√⟨3⟩|2⟧ = 9√⟨3⟩ ≈ 15.59。', values: { b: 6, c: 6, A: 60 } },
  ],
  viewBox: [560, 440],
  render: (v) => {
    const A = TA0;
    const B: [number, number] = [A[0] + v.c * TS, A[1]];
    const Cp: [number, number] = [A[0] + v.b * TS * Math.cos(rad(v.A)), A[1] - v.b * TS * Math.sin(rad(v.A))];
    const H: [number, number] = [Cp[0], A[1]];
    const area = 0.5 * v.b * v.c * Math.sin(rad(v.A));
    const maxA = 0.5 * v.b * v.c;
    const curve: [number, number][] = [];
    for (let t = 0; t <= 180; t += 2) curve.push([AF.l + (t / 180) * (AF.r - AF.l), AF.b - (Math.sin(rad(t)) * (AF.b - AF.t))]);
    const cx = AF.l + (v.A / 180) * (AF.r - AF.l);
    const cy = AF.b - (area / maxA) * (AF.b - AF.t);
    const ext = H[0] < A[0] || H[0] > B[0];
    return (
      <g>
        <line x1={Math.min(A[0], H[0]) - 10} y1={A[1]} x2={Math.max(B[0], H[0]) + 10} y2={A[1]} stroke={C.grid} strokeWidth={1.5} strokeDasharray={ext ? '5 4' : undefined} />
        <polygon points={polyline([A, B, Cp])} fill={C.accentSoft} stroke={C.navy} strokeWidth={2} />
        {area > 1e-6 && <line x1={Cp[0]} y1={Cp[1]} x2={H[0]} y2={H[1]} stroke={C.red} strokeWidth={2} strokeDasharray="6 4" />}
        {area > 1e-6 && <rect x={H[0] - (H[0] >= A[0] ? 8 : 0)} y={H[1] - 8} width={8} height={8} fill="none" stroke={C.red} strokeWidth={1.2} />}
        {area > 1e-6 && <text x={H[0] + (H[0] < A[0] ? -8 : 8)} y={(Cp[1] + H[1]) / 2} fontSize={13} fill={C.red} fontWeight={700} textAnchor={H[0] < A[0] ? 'end' : 'start'} stroke="#fff" strokeWidth={4} paintOrder="stroke">高 = b sin A = {fx(v.b * Math.sin(rad(v.A)), 2)}</text>}
        <path d={`M${A[0] + 30},${A[1]} A30,30 0 ${v.A > 180 ? 1 : 0} 0 ${A[0] + 30 * Math.cos(rad(v.A))},${A[1] - 30 * Math.sin(rad(v.A))}`} fill="none" stroke={C.blue} strokeWidth={2} />
        <text x={A[0] - 10} y={A[1] + 18} fontSize={14} fill={C.navy} fontWeight={700} textAnchor="end">A</text>
        <text x={B[0] + 8} y={B[1] + 18} fontSize={14} fill={C.navy} fontWeight={700}>B</text>
        <text x={Cp[0]} y={Cp[1] - 10} fontSize={14} fill={C.navy} fontWeight={700} textAnchor="middle">C</text>
        <text x={(A[0] + B[0]) / 2} y={A[1] + 20} fontSize={13} fill={C.navy} textAnchor="middle">c = {fx(v.c, 1)}</text>
        {(() => {
          const mx = (A[0] + Cp[0]) / 2;
          const my = (A[1] + Cp[1]) / 2;
          const dx = Cp[0] - A[0];
          const dy = Cp[1] - A[1];
          const l = Math.hypot(dx, dy) || 1;
          let nx = -dy / l;
          let ny = dx / l;
          if (nx * (B[0] - mx) + ny * (B[1] - my) > 0) {
            nx = -nx;
            ny = -ny;
          }
          return <text x={mx + nx * 16} y={my + ny * 16 + 4} fontSize={13} fill={C.navy} textAnchor="middle" stroke="#fff" strokeWidth={4} paintOrder="stroke">b = {fx(v.b, 1)}</text>;
        })()}
        <text x={A[0] + 36} y={A[1] - 8} fontSize={13} fill={C.blue} fontWeight={700}>{v.A}°</text>
        {/* 面積對夾角的曲線 */}
        <line x1={AF.l} y1={AF.b} x2={AF.r} y2={AF.b} stroke={C.axis} />
        <line x1={AF.l} y1={AF.t} x2={AF.l} y2={AF.b} stroke={C.axis} />
        {[0, 90, 180].map((t) => (
          <text key={t} x={AF.l + (t / 180) * (AF.r - AF.l)} y={AF.b + 14} fontSize={11} fill={C.muted} textAnchor="middle">{t}°</text>
        ))}
        <text x={AF.l - 6} y={AF.t + 4} fontSize={11} fill={C.muted} textAnchor="end">{fx(maxA, 1)}</text>
        <text x={AF.r} y={AF.t - 4} fontSize={11} fill={C.muted} textAnchor="end">面積隨夾角 A 的變化</text>
        <polyline points={polyline(curve)} fill="none" stroke={C.blue} strokeWidth={2} />
        <circle cx={cx} cy={cy} r={6} fill={C.accent} stroke="#fff" strokeWidth={1.5} />
      </g>
    );
  },
  readout: (v) => {
    const s = Math.sin(rad(v.A));
    const area = 0.5 * v.b * v.c * s;
    return [
      { label: 'sin A', value: `sin ${v.A}° ≈ ${fx(s, 4)}` },
      { label: '高 b sin A', value: fx(v.b * s, 3) },
      { label: '面積 ½bc sin A', value: `⟦1|2⟧ × ${fx(v.b, 1)} × ${fx(v.c, 1)} × ${fx(s, 4)} ≈ ${fx(area, 2)}`, strong: true },
      { label: '這兩邊能圍出的最大面積', value: `${fx(0.5 * v.b * v.c, 2)}（夾角 90°）` },
    ];
  },
  mistakes: [
    '用了不是夾角的角。公式 ⟦1|2⟧bc sin A 裡，A 必須是 b、c 兩邊夾住的角。',
    '以為夾角越大面積越大。過了 90° 面積反而變小，sin 150° = sin 30°。',
    '鈍角時不知道高在哪裡。高的垂足落在底邊的延長線上，長度一樣是 b sin A。',
  ],
  faq: [
    { q: '三角形面積公式 ½ab sin C 怎麼來？', a: '以 a 為底，對應的高是 b sin C，面積 = ⟦1|2⟧ × 底 × 高 = ⟦1|2⟧ab sin C。' },
    { q: '兩邊長固定，什麼時候面積最大？', a: '夾角 90° 時 sin 值等於 1 最大，面積最大值是兩邊乘積的一半。' },
  ],
};

/* ═════════ 數列與級數：遞迴與長期趨勢 ═════════ */

const RF = { l: 70, r: 530, t: 30, b: 330 };
function recSeq(v: Values) {
  const xs = [v.a0];
  for (let i = 0; i < 20; i++) xs.push(v.r * xs[i] + v.k);
  return xs;
}
function niceMax(m: number) {
  const steps = [200, 400, 600, 800, 1000, 1200, 1600, 2000, 3000, 4000, 6000, 8000, 10000];
  return steps.find((s) => s >= m) ?? Math.ceil(m / 10000) * 10000;
}

const recursionTrend: ToolDef = {
  slug: 'recursive-sequence-long-term',
  title: '遞迴與長期趨勢：每天吃藥，體內藥量會一直變多嗎',
  short: '按播放看 aₙ₊₁ = 0.8aₙ + 100 一天天算下去，藥量會停在 500，不會無限變大。',
  book: '第二冊',
  chapter: '數列與級數',
  track: '高一下',
  seoTitle: '遞迴數列互動圖解｜aₙ₊₁ = r aₙ + k 的長期趨勢與穩定值',
  seoDescription:
    '每天服藥 100 毫克、身體每天代謝掉 20%，體內藥量會無限累積嗎？按播放看遞迴數列 aₙ₊₁ = 0.8aₙ + 100 一項項算出，最後穩定在 500。調整留存比例與每天的量，看什麼時候會穩定、什麼時候會一直變大。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '某人每天早上服藥 100 毫克，經過一天身體會代謝掉 20%。第一天服藥後體內有 100 毫克，長期下來每天服藥後體內的藥量會趨近多少？',
  params: [
    { key: 'r', label: '一天後留下的比例 r', min: 0.1, max: 1.2, step: 0.05, fmt: (n) => pct(n, 0) },
    { key: 'k', label: '每天加進來的量 k', min: 0, max: 200, step: 10 },
    { key: 'a0', label: '一開始的量 a₀', min: 0, max: 1000, step: 50 },
    { key: 'n', label: '第幾天', min: 0, max: 20, step: 1, smooth: false, play: 6, fmt: (n) => `第 ${n} 天` },
  ],
  steps: [
    { title: '寫成遞迴式', text: '今天的量 = 昨天的量留下 80%，再加 100：aₙ₊₁ = 0.8aₙ + 100。a₀ = 100，所以 a₁ = 0.8 × 100 + 100 = 180。', values: { r: 0.8, k: 100, a0: 100, n: 1 } },
    { title: '一直算下去', text: '按播放：180、244、295.2…，增加得越來越慢，最後貼著綠線 500。', values: { r: 0.8, k: 100, a0: 100, n: 20 } },
    { title: '穩定值怎麼算', text: '穩定時今天和昨天一樣：L = 0.8L + 100，解出 L = ⟦100|1 − 0.8⟧ = 500。每天代謝掉的 20% × 500 = 100，剛好等於吃進去的量。', values: { r: 0.8, k: 100, a0: 100, n: 20 } },
    { title: '從上面往下走', text: '一開始體內有 1000，每天還是越來越接近 500，只是從上方往下降。和穩定值的差每天乘 0.8。', values: { r: 0.8, k: 100, a0: 1000, n: 20 } },
    { title: 'r = 1：完全不代謝', text: '每天多 100，變成等差數列 aₙ = 100 + 100n，會一直變大，沒有穩定值。r ≥ 1 都不會停。', values: { r: 1, k: 100, a0: 100, n: 20 } },
  ],
  viewBox: [560, 380],
  render: (v) => {
    const xs = recSeq(v);
    const n = Math.round(v.n);
    const stable = v.r < 1;
    const L = stable ? v.k / (1 - v.r) : NaN;
    const top = niceMax(Math.max(...xs, stable ? L : 0, 1) * 1.05);
    const px = (i: number) => RF.l + (i / 20) * (RF.r - RF.l);
    const py = (y: number) => RF.b - (clamp(y, 0, top) / top) * (RF.b - RF.t);
    const shown = xs.slice(0, n + 1).map((y, i) => [px(i), py(y)] as [number, number]);
    return (
      <g>
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <g key={f}>
            <line x1={RF.l} y1={py(top * f)} x2={RF.r} y2={py(top * f)} stroke={C.grid} />
            <text x={RF.l - 6} y={py(top * f) + 4} fontSize={11} fill={C.muted} textAnchor="end">{fx(top * f, 0)}</text>
          </g>
        ))}
        <line x1={RF.l} y1={RF.b} x2={RF.r} y2={RF.b} stroke={C.axis} />
        {[0, 5, 10, 15, 20].map((i) => (
          <text key={i} x={px(i)} y={RF.b + 16} fontSize={11} fill={C.muted} textAnchor="middle">{i}</text>
        ))}
        <text x={RF.r} y={RF.b + 32} fontSize={11} fill={C.muted} textAnchor="end">第 n 天</text>
        {stable && (
          <g>
            <line x1={RF.l} y1={py(L)} x2={RF.r} y2={py(L)} stroke={C.green} strokeWidth={2.4} strokeDasharray="7 5" />
            <text x={RF.r} y={RF.t - 12} fontSize={12} fill={C.green} fontWeight={700} textAnchor="end">綠色虛線：穩定值 {fx(L, 1)}</text>
          </g>
        )}
        <polyline points={polyline(shown)} fill="none" stroke={C.blue} strokeWidth={1.6} />
        {shown.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i === n ? 7 : 4} fill={i === n ? C.accent : C.blue} stroke="#fff" strokeWidth={i === n ? 2 : 0} />
        ))}
        <text x={shown[n][0]} y={shown[n][1] - 14} fontSize={13} fill={C.navy} fontWeight={700} textAnchor={n > 15 ? 'end' : 'middle'} stroke="#fff" strokeWidth={4} paintOrder="stroke">a{sub(n)} = {fx(xs[n], 1)}</text>
      </g>
    );
  },
  readout: (v) => {
    const xs = recSeq(v);
    const n = Math.round(v.n);
    const stable = v.r < 1;
    const L = v.k / (1 - v.r);
    return [
      { label: '遞迴式', value: `aₙ₊₁ = ${fx(v.r, 2)}aₙ + ${fx(v.k, 0)}，a₀ = ${fx(v.a0, 0)}` },
      { label: `第 ${n} 天`, value: fx(xs[n], 2), strong: true },
      { label: '穩定值 L', value: stable ? `⟦${fx(v.k, 0)}|1 − ${fx(v.r, 2)}⟧ = ${fx(L, 2)}` : 'r ≥ 1，沒有穩定值', strong: true },
      { label: '和穩定值的差', value: stable ? `aₙ − L = ${fx(v.r, 2)}ⁿ × (a₀ − L) = ${fx(xs[n] - L, 2)}` : '—' },
    ];
  },
  mistakes: [
    '以為每天都吃就會無限累積。只要每天留下的比例 r < 1，量會停在 ⟦k|1 − r⟧。',
    '解穩定值時把 r 和 1 − r 搞混。留下 80% 就是 r = 0.8，代謝的 20% 才是 1 − r。',
    '以為穩定值和一開始的量有關。穩定值只看 r 和 k，起點只影響怎麼走過去。',
  ],
  faq: [
    { q: 'aₙ₊₁ = r aₙ + k 的穩定值怎麼求？', a: '令 aₙ₊₁ = aₙ = L，得 L = rL + k，所以 L = ⟦k|1 − r⟧。當 ∣r∣ < 1 時數列會趨近這個值。' },
    { q: '一般項怎麼寫？', a: '令 bₙ = aₙ − L，則 bₙ₊₁ = r bₙ 是等比數列，所以 aₙ = L + rⁿ(a₀ − L)。' },
  ],
};

/* ═════════ 數列與級數：平方和的方塊堆疊 ═════════ */

const ISO = { ox: 200, oy: 205, s: 24 };
const iso = (x: number, y: number, z: number): [number, number] => [ISO.ox + (x - y) * 0.866 * ISO.s, ISO.oy + (x + y) * 0.5 * ISO.s - z * ISO.s];
const LAYER = ['#2f6fd6', '#e89027', '#2e8b57', '#d2453b', '#7a5cc4', '#1c9aa8', '#b8862b'];
function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.round(k >= 0 ? c + (255 - c) * k : c * (1 + k)));
  return `rgb(${ch.join(',')})`;
}
const sqSum = (n: number) => (n * (n + 1) * (2 * n + 1)) / 6;

const squarePyramid: ToolDef = {
  slug: 'sum-of-squares-pyramid',
  title: '平方和：把方塊一層層疊成金字塔',
  short: '按播放一層一層加上 1²、2²、3²…個方塊，數一數總數，和公式 n(n+1)(2n+1) ÷ 6 對照。',
  book: '第二冊',
  chapter: '數列與級數',
  track: '高一下',
  seoTitle: '平方和公式互動圖解｜1² + 2² + … + n² 疊成方塊金字塔',
  seoDescription:
    '1² + 2² + 3² + … + n² 等於多少？按播放把每一層 k × k 個方塊疊成金字塔，即時數出方塊總數，和平方和公式 ⟦n(n+1)(2n+1)|6⟧ 對照。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '用小方塊疊金字塔，最上層 1 個、第二層 2 × 2 個、第三層 3 × 3 個……疊到第 7 層（7 × 7）共要幾個方塊？',
  params: [{ key: 'n', label: '疊到第幾層', min: 1, max: 7, step: 1, smooth: false, play: 5, fmt: (n) => `${n} 層` }],
  steps: [
    { title: '只有一層', text: '最上面 1 個方塊，1² = 1。', values: { n: 1 } },
    { title: '兩層', text: '底下墊一層 2 × 2，共 1 + 4 = 5 個。', values: { n: 2 } },
    { title: '三層', text: '再墊 3 × 3，共 1 + 4 + 9 = 14 個。公式 ⟦3 × 4 × 7|6⟧ = 14。', values: { n: 3 } },
    { title: '五層', text: '1 + 4 + 9 + 16 + 25 = 55，公式 ⟦5 × 6 × 11|6⟧ = 55。', values: { n: 5 } },
    { title: '七層', text: '共 ⟦7 × 8 × 15|6⟧ = 140 個。層數多了一個個加很累，公式一次算完。', values: { n: 7 } },
  ],
  viewBox: [540, 420],
  render: (v) => {
    const n = Math.round(v.n);
    const cubes: { x: number; y: number; z: number }[] = [];
    for (let z = 0; z < n; z++) {
      const m = n - z;
      for (let x = 0; x < m; x++) for (let y = 0; y < m; y++) cubes.push({ x, y, z });
    }
    cubes.sort((a, b) => a.x + a.y + a.z - (b.x + b.y + b.z) || a.z - b.z);
    const off = (7 - n) * 0.5;
    const P = (x: number, y: number, z: number) => iso(x + off, y + off, z);
    return (
      <g>
        {cubes.map(({ x, y, z }, i) => {
          const col = LAYER[(n - 1 - z) % LAYER.length];
          const top = [P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)];
          const fx1 = [P(x + 1, y, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x + 1, y, z + 1)];
          const fy1 = [P(x, y + 1, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)];
          return (
            <g key={i} stroke="#fff" strokeWidth={0.8}>
              <polygon points={polyline(fx1)} fill={shade(col, -0.15)} />
              <polygon points={polyline(fy1)} fill={shade(col, -0.35)} />
              <polygon points={polyline(top)} fill={shade(col, 0.35)} />
            </g>
          );
        })}
        <text x={400} y={40} fontSize={14} fill={C.navy} fontWeight={700}>由上往下每一層</text>
        {Array.from({ length: n }, (_, i) => i + 1).map((k) => (
          <g key={k}>
            <rect x={400} y={52 + (k - 1) * 30} width={14} height={14} fill={LAYER[(k - 1) % LAYER.length]} />
            <text x={422} y={64 + (k - 1) * 30} fontSize={14} fill={C.navy}>{k}² = {k * k}</text>
          </g>
        ))}
        <text x={400} y={70 + n * 30} fontSize={15} fill={C.navy} fontWeight={700}>共 {sqSum(n)} 個</text>
      </g>
    );
  },
  readout: (v) => {
    const n = Math.round(v.n);
    const terms = Array.from({ length: n }, (_, i) => `${(i + 1) * (i + 1)}`).join(' + ');
    return [
      { label: '逐層相加', value: `${terms} = ${sqSum(n)}` },
      { label: '公式', value: `⟦n(n + 1)(2n + 1)|6⟧ = ⟦${n} × ${n + 1} × ${2 * n + 1}|6⟧ = ${sqSum(n)}`, strong: true },
      { label: '用 Σ 寫', value: `Σ k²（k = 1 到 ${n}）= ${sqSum(n)}`, strong: true },
    ];
  },
  mistakes: [
    '以為 1² + 2² + … + n² = (1 + 2 + … + n)²。前者是 ⟦n(n+1)(2n+1)|6⟧，後者是 ⟦n(n+1)|2⟧ 的平方，n = 3 時一個 14、一個 36。',
    '公式分母寫成 2 或 3。平方和的分母是 6。',
    '用公式算 5² 到 10² 時直接代 n = 10 再減 n = 5。要減的是到 4² 為止的和：385 − 30 = 355。',
  ],
  faq: [
    { q: '平方和公式是什麼？', a: '1² + 2² + … + n² = ⟦n(n + 1)(2n + 1)|6⟧。可以用數學歸納法證明。' },
    { q: '1² 到 10² 的和是多少？', a: '⟦10 × 11 × 21|6⟧ = 385。' },
  ],
};

/* ═════════ 數據分析：資料平移伸縮，平均數和標準差怎麼變 ═════════ */

const DATA5 = [48, 56, 60, 64, 72]; // 平均 60、標準差 8
const SF = { l: 40, r: 520, x0: -80, x1: 160 };
const sx = (x: number) => SF.l + ((x - SF.x0) / (SF.x1 - SF.x0)) * (SF.r - SF.l);

function NumberLine({ y, data, color, name, mu, sd }: { y: number; data: number[]; color: string; name: string; mu: number; sd: number }) {
  const ticks: number[] = [];
  for (let t = SF.x0; t <= SF.x1; t += 20) ticks.push(t);
  return (
    <g>
      <line x1={SF.l} y1={y} x2={SF.r} y2={y} stroke={C.axis} />
      {ticks.map((t) => (
        <g key={t}>
          <line x1={sx(t)} y1={y - 4} x2={sx(t)} y2={y + 4} stroke={C.axis} />
          <text x={sx(t)} y={y + 18} fontSize={10} fill={C.muted} textAnchor="middle">{minus(String(t))}</text>
        </g>
      ))}
      <rect x={sx(mu - sd)} y={y - 44} width={Math.max(0, sx(mu + sd) - sx(mu - sd))} height={8} fill={color} opacity={0.25} />
      <line x1={sx(mu - sd)} y1={y - 40} x2={sx(mu + sd)} y2={y - 40} stroke={color} strokeWidth={2} />
      {data.map((d, i) => (
        <circle key={i} cx={sx(d)} cy={y - 14} r={5} fill={color} stroke="#fff" strokeWidth={1} />
      ))}
      <path d={`M${sx(mu)},${y - 2} l-7,12 h14 z`} fill={C.navy} />
      <text x={SF.l} y={y - 58} fontSize={13} fill={color} fontWeight={700}>{name}</text>
      <text x={SF.r} y={y - 58} fontSize={12} fill={C.navy} textAnchor="end">平均 {fx(mu, 1)}，標準差 {fx(sd, 2)}（色帶是平均 ± 1 個標準差）</text>
    </g>
  );
}

const shiftScale: ToolDef = {
  slug: 'data-linear-transform-mean-sd',
  title: '資料平移伸縮，平均數和標準差怎麼變',
  short: '把全班分數 y = ax + b 調分，看平均數跟著 a、b 走，標準差只乘上 ∣a∣、加分完全不影響。',
  book: '第二冊',
  chapter: '數據分析',
  track: '高一下',
  seoTitle: '資料線性變換互動圖解｜y = ax + b 後平均數、標準差怎麼變',
  seoDescription:
    '老師把每個人的分數加 10 分或乘 1.5 倍，平均和標準差會怎麼變？拉動 y = ax + b 的 a、b，看兩條數線上的資料同步移動：平均數變成 aμ + b，標準差變成 ∣a∣σ，加減常數不影響分散程度。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '五位同學的分數是 48、56、60、64、72，平均 60 分、標準差 8 分。老師把每個人的分數調成 y = 0.8x + 20，新的平均和標準差各是多少？',
  params: [
    { key: 'a', label: '倍數 a', min: -1, max: 2, step: 0.1 },
    { key: 'b', label: '加分 b', min: -40, max: 60, step: 5 },
  ],
  steps: [
    { title: '每人加 10 分', text: 'y = x + 10：整排往右平移 10，平均變 70；每個人之間的距離沒變，標準差還是 8。', values: { a: 1, b: 10 } },
    { title: '每人乘 1.5', text: 'y = 1.5x：平均 90，資料被拉開，標準差變 1.5 × 8 = 12。', values: { a: 1.5, b: 0 } },
    { title: '題目的調分', text: 'y = 0.8x + 20：平均 0.8 × 60 + 20 = 68，標準差 0.8 × 8 = 6.4。乘 0.8 讓分數擠在一起，加 20 只是平移。', values: { a: 0.8, b: 20 } },
    { title: '乘上負數', text: 'y = −x + 60：順序整個反過來，平均 0；標準差是 ∣−1∣ × 8 = 8，不會變成負的。', values: { a: -1, b: 60 } },
    { title: '全部乘 0', text: 'a = 0 時每個人都變成 b，完全沒有差異，標準差 0。', values: { a: 0, b: 50 } },
  ],
  viewBox: [560, 330],
  render: (v) => {
    const ys = DATA5.map((x) => v.a * x + v.b);
    return (
      <g>
        {DATA5.map((x, i) => (
          <line key={i} x1={sx(x)} y1={120} x2={sx(clamp(ys[i], SF.x0, SF.x1))} y2={256} stroke={C.muted} strokeDasharray="3 4" opacity={0.6} />
        ))}
        <NumberLine y={130} data={DATA5} color={C.blue} name="原始分數 x" mu={60} sd={8} />
        <NumberLine y={290} data={ys.map((y) => clamp(y, SF.x0, SF.x1))} color={C.accent} name={`調整後 y = ${fx(v.a, 1)}x ${v.b < 0 ? '−' : '+'} ${Math.abs(v.b)}`} mu={v.a * 60 + v.b} sd={Math.abs(v.a) * 8} />
      </g>
    );
  },
  readout: (v) => [
    { label: '調整後的資料', value: DATA5.map((x) => fx(v.a * x + v.b, 1)).join('、') },
    { label: '新平均 = a × 原平均 + b', value: `${fx(v.a, 1)} × 60 + ${minus(String(v.b))} = ${fx(v.a * 60 + v.b, 1)}`, strong: true },
    { label: '新標準差 = ∣a∣ × 原標準差', value: `∣${fx(v.a, 1)}∣ × 8 = ${fx(Math.abs(v.a) * 8, 2)}`, strong: true },
    { label: '新變異數 = a² × 原變異數', value: `${fx(v.a * v.a, 2)} × 64 = ${fx(v.a * v.a * 64, 2)}` },
  ],
  mistakes: [
    '以為加分也會讓標準差變大。加減常數只是整體平移，資料之間的距離不變，標準差不變。',
    '把標準差寫成 aσ + b。標準差只乘上 ∣a∣，和 b 無關。',
    '倍數是負數時標準差寫成負的。標準差一定 ≥ 0，要乘的是 ∣a∣；變異數則乘 a²。',
  ],
  faq: [
    { q: '資料 y = ax + b 之後平均數怎麼變？', a: '新平均 = a × 原平均 + b。' },
    { q: '資料 y = ax + b 之後標準差怎麼變？', a: '新標準差 = ∣a∣ × 原標準差，變異數 = a² × 原變異數，加的常數 b 沒有影響。' },
  ],
};

/* ═════════ 數據分析：百分位數與盒狀圖 ═════════ */

const PKEYS = Array.from({ length: 11 }, (_, i) => `p${i}`);
const BF = { l: 40, r: 520 };
const bx = (x: number) => BF.l + (x / 100) * (BF.r - BF.l);
const AXY = 330;

/** 課本的百分位數：n·k/100 是整數取該項與下一項平均，否則無條件進位取該項 */
function percentile(sorted: number[], k: number) {
  const pos = (sorted.length * k) / 100;
  if (Math.abs(pos - Math.round(pos)) < 1e-9) {
    const m = Math.round(pos);
    return m >= sorted.length ? sorted[sorted.length - 1] : (sorted[m - 1] + sorted[m]) / 2;
  }
  return sorted[Math.ceil(pos) - 1];
}

function boxLayout(v: Values) {
  const vals = PKEYS.map((k) => v[k]);
  const order = vals.map((x, i) => ({ x, i })).sort((a, b) => a.x - b.x);
  const pos: [number, number][] = new Array(vals.length);
  const used: { x: number; lvl: number }[] = [];
  for (const { x, i } of order) {
    let lvl = 0;
    while (used.some((u) => u.lvl === lvl && Math.abs(bx(u.x) - bx(x)) < 15)) lvl++;
    used.push({ x, lvl });
    pos[i] = [bx(x), AXY - 12 - lvl * 16];
  }
  return { vals, sorted: order.map((o) => o.x), pos };
}

const BOX_DEFAULT = { p0: 35, p1: 42, p2: 50, p3: 55, p4: 58, p5: 62, p6: 65, p7: 70, p8: 74, p9: 80, p10: 88 };

const boxPlot: ToolDef = {
  slug: 'percentile-box-plot',
  title: '百分位數與盒狀圖',
  short: '拖動 11 個分數，看四分位數和盒子怎麼跟著動，極端值只拉長鬍鬚、盒子不動。',
  book: '第二冊',
  chapter: '數據分析',
  track: '高一下',
  seoTitle: '百分位數與盒狀圖互動圖解｜四分位數怎麼算、四分位距 IQR',
  seoDescription:
    '在數線上拖動 11 位同學的分數，即時算出第一四分位數、中位數、第三四分位數與四分位距，盒狀圖同步更新。另可拉動 k 找第 k 百分位數，照課本的定義一步步定位。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '11 位同學的分數：35、42、50、55、58、62、65、70、74、80、88。求第一四分位數 Q₁、中位數、第三四分位數 Q₃ 與第 90 百分位數。',
  params: [
    ...PKEYS.map((key) => ({ key, label: key, min: 0, max: 100, step: 1, hidden: true })),
    { key: 'k', label: '第 k 百分位數', min: 1, max: 99, step: 1 },
  ],
  steps: [
    { title: '四分位數', text: 'n = 11。Q₁：11 × 0.25 = 2.75，進位取第 3 個 = 50。中位數：11 × 0.5 = 5.5，取第 6 個 = 62。Q₃：11 × 0.75 = 8.25，取第 9 個 = 74。', values: { ...BOX_DEFAULT, k: 25 } },
    { title: '最高分拉到 100', text: '最高分從 88 變 100，右邊的鬍鬚變長，可是盒子（Q₁ 到 Q₃）一點都沒動。盒狀圖的盒子不受極端值影響。', values: { ...BOX_DEFAULT, p10: 100, k: 75 } },
    { title: '最低分拉到 5', text: '最低分從 35 變 5，左邊鬍鬚變長，Q₁ 還是第 3 個 = 50。', values: { ...BOX_DEFAULT, p0: 5, p10: 100, k: 25 } },
    { title: '分數擠在一起', text: '中間的人分數都很接近，盒子變窄，四分位距 IQR = Q₃ − Q₁ 變小，代表中間一半的人差距小。', values: { p0: 35, p1: 55, p2: 57, p3: 58, p4: 60, p5: 61, p6: 62, p7: 63, p8: 64, p9: 66, p10: 88, k: 50 } },
    { title: '第 90 百分位數', text: '11 × 0.9 = 9.9，進位取第 10 個 = 80。代表大約 90% 的人分數不超過 80。', values: { ...BOX_DEFAULT, k: 90 } },
  ],
  viewBox: [560, 380],
  render: (v) => {
    const { sorted, pos } = boxLayout(v);
    const q1 = percentile(sorted, 25);
    const q2 = percentile(sorted, 50);
    const q3 = percentile(sorted, 75);
    const pk = percentile(sorted, v.k);
    const lo = sorted[0];
    const hi = sorted[sorted.length - 1];
    const by = 90;
    return (
      <g>
        {/* 盒狀圖 */}
        <line x1={bx(lo)} y1={by} x2={bx(q1)} y2={by} stroke={C.navy} strokeWidth={2} />
        <line x1={bx(q3)} y1={by} x2={bx(hi)} y2={by} stroke={C.navy} strokeWidth={2} />
        <line x1={bx(lo)} y1={by - 14} x2={bx(lo)} y2={by + 14} stroke={C.navy} strokeWidth={2} />
        <line x1={bx(hi)} y1={by - 14} x2={bx(hi)} y2={by + 14} stroke={C.navy} strokeWidth={2} />
        <rect x={bx(q1)} y={by - 26} width={bx(q3) - bx(q1)} height={52} fill={C.blueSoft} stroke={C.blue} strokeWidth={2} />
        <line x1={bx(q2)} y1={by - 26} x2={bx(q2)} y2={by + 26} stroke={C.red} strokeWidth={3} />
        {[
          { x: lo, t: '最小' },
          { x: q1, t: 'Q₁' },
          { x: q2, t: '中位數' },
          { x: q3, t: 'Q₃' },
          { x: hi, t: '最大' },
        ].map(({ x, t }, i) => (
          <g key={t}>
            <text x={bx(x)} y={i % 2 === 0 ? by - 36 : by + 44} fontSize={12} fill={C.navy} fontWeight={700} textAnchor="middle">{t}</text>
            <text x={bx(x)} y={i % 2 === 0 ? by - 50 : by + 58} fontSize={12} fill={C.muted} textAnchor="middle">{fx(x, 1)}</text>
          </g>
        ))}
        {[25, 50, 75].map((k, i) => (
          <line key={k} x1={bx([q1, q2, q3][i])} y1={by + 26} x2={bx([q1, q2, q3][i])} y2={AXY} stroke={C.grid} strokeDasharray="3 4" />
        ))}
        {/* 數線 */}
        <line x1={BF.l} y1={AXY} x2={BF.r} y2={AXY} stroke={C.axis} strokeWidth={1.3} />
        {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((t) => (
          <g key={t}>
            <line x1={bx(t)} y1={AXY - 4} x2={bx(t)} y2={AXY + 4} stroke={C.axis} />
            <text x={bx(t)} y={AXY + 18} fontSize={11} fill={C.muted} textAnchor="middle">{t}</text>
          </g>
        ))}
        <line x1={bx(pk)} y1={AXY - 110} x2={bx(pk)} y2={AXY + 6} stroke={C.green} strokeWidth={2} />
        <text x={bx(pk)} y={AXY - 116} fontSize={12} fill={C.green} fontWeight={700} textAnchor="middle" stroke="#fff" strokeWidth={4} paintOrder="stroke">P{sub(v.k)} = {fx(pk, 1)}</text>
        {pos.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={7} fill={C.accent} stroke="#fff" strokeWidth={1.5} style={{ cursor: 'grab' }} />
        ))}
      </g>
    );
  },
  readout: (v) => {
    const { sorted } = boxLayout(v);
    const q1 = percentile(sorted, 25);
    const q3 = percentile(sorted, 75);
    const pos = (11 * v.k) / 100;
    const isInt = Math.abs(pos - Math.round(pos)) < 1e-9;
    return [
      { label: '由小到大', value: sorted.join('、') },
      { label: 'Q₁、中位數、Q₃', value: `${fx(q1, 1)}、${fx(percentile(sorted, 50), 1)}、${fx(q3, 1)}`, strong: true },
      { label: '四分位距 IQR = Q₃ − Q₁', value: fx(q3 - q1, 1), strong: true },
      { label: `第 ${v.k} 百分位數`, value: `11 × ${fx(v.k / 100, 2)} = ${fx(pos, 2)}，${isInt ? `取第 ${pos} 和第 ${pos + 1} 個的平均` : `進位取第 ${Math.ceil(pos)} 個`} = ${fx(percentile(sorted, v.k), 1)}` },
      { label: '全距', value: fx(sorted[10] - sorted[0], 1) },
    ];
  },
  onDrag: (px, py, v, start): Values | null => {
    const { pos } = boxLayout(v);
    if (start) {
      const g = nearest(px, py, pos);
      return Math.hypot(pos[g][0] - px, pos[g][1] - py) < 30 ? { _g: g } : { _g: -1 };
    }
    if (v._g === undefined || v._g < 0) return null;
    return { [PKEYS[v._g]]: clamp(Math.round(((px - BF.l) / (BF.r - BF.l)) * 100), 0, 100) };
  },
  dragHint: '左右拖動數線上的橘點改分數；拉桿找第 k 百分位數',
  mistakes: [
    '沒有先排序就找位置。百分位數一定要先把資料由小到大排好。',
    'n × ⟦k|100⟧ 是整數時直接取那一個。課本的規則是取第 m 個和第 m + 1 個的平均。',
    '以為極端值會讓盒子變大。盒子是 Q₁ 到 Q₃，極端值只影響鬍鬚的長度。',
  ],
  faq: [
    { q: '第 k 百分位數怎麼求？', a: '資料由小到大排好，算 n × ⟦k|100⟧。不是整數就無條件進位，取那一個；是整數 m 就取第 m 個和第 m + 1 個的平均。' },
    { q: '盒狀圖怎麼畫？', a: '在數線上標出最小值、Q₁、中位數、Q₃、最大值。Q₁ 到 Q₃ 畫成盒子，中位數畫一條線，兩端用線段連到最小值和最大值。' },
  ],
};

/* ═════════ 排列組合與機率：「至少一次」用餘事件 ═════════ */

const LF = { l: 60, r: 520, t: 30, b: 330, x0: 0, x1: 60, y0: 0, y1: 1.3 };
const lx = (n: number) => X(LF, n);
const ly = (p: number) => LF.b - (clamp(p, 0, LF.y1) / LF.y1) * (LF.b - LF.t);
const atLeast = (p: number, n: number) => 1 - (1 - p) ** n;
const halfN = (p: number) => Math.ceil(Math.log(0.5) / Math.log(1 - p) - 1e-9);

const atLeastOnce: ToolDef = {
  slug: 'at-least-once-complement',
  title: '「至少一次」用餘事件：抽幾次才有一半機會',
  short: '每次中獎機率 3%，抽 33 次一定中嗎？拉桿看「至少中一次」的機率曲線，和直接相加的錯誤算法比一比。',
  book: '第二冊',
  chapter: '排列組合',
  track: '高一下',
  seoTitle: '至少一次的機率互動圖解｜1 − (1 − p)ⁿ 餘事件、抽卡要抽幾次',
  seoDescription:
    '抽卡中獎機率 3%，抽 10 次至少中一次的機率是多少？要抽幾次才超過一半？用餘事件 1 − (1 − p)ⁿ 畫出機率曲線，和「直接相加 n × p」的錯誤算法對照，看為什麼抽 ⟦1|p⟧ 次也不保證中。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '某抽卡遊戲每抽一次中大獎的機率是 3%，每次獨立。抽 10 次至少中一次的機率是多少？至少要抽幾次，機率才超過 50%？',
  params: [
    { key: 'p', label: '每次中的機率 p', min: 0.5, max: 50, step: 0.5, fmt: (n) => `${n}%` },
    { key: 'n', label: '抽幾次 n', min: 1, max: 60, step: 1 },
  ],
  steps: [
    { title: '抽 10 次', text: '至少中一次的反面是「10 次全沒中」：0.97¹⁰ ≈ 0.737。所以至少一次 = 1 − 0.737 ≈ 26.3%。', values: { p: 3, n: 10 } },
    { title: '抽 23 次才過半', text: '1 − 0.97²³ ≈ 50.4%。藍色曲線剛好跨過 50% 的虛線。', values: { p: 3, n: 23 } },
    { title: '抽 33 次，以為一定中', text: '很多人以為抽 33 次「一定會中」，其實只有 1 − 0.97³³ ≈ 63.4%，還有三成多的人一次都沒中。', values: { p: 3, n: 33 } },
    { title: '直接相加的錯誤', text: '抽 40 次如果用 40 × 3% = 120%，機率超過 1，一看就不對。正確是 1 − 0.97⁴⁰ ≈ 70.4%。紅色虛線就是錯誤算法。', values: { p: 3, n: 40 } },
    { title: '擲硬幣 5 次', text: '至少一次正面：1 − (⟦1|2⟧)⁵ = ⟦31|32⟧ ≈ 96.9%。機率大的事件，很快就接近 1。', values: { p: 50, n: 5 } },
  ],
  viewBox: [560, 380],
  render: (v) => {
    const p = v.p / 100;
    const curve: [number, number][] = [];
    for (let n = 0; n <= 60; n++) curve.push([lx(n), ly(atLeast(p, n))]);
    const naiveEnd = Math.min(60, LF.y1 / p);
    const cur = atLeast(p, v.n);
    return (
      <g>
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <g key={t}>
            <line x1={LF.l} y1={ly(t)} x2={LF.r} y2={ly(t)} stroke={t === 0.5 ? C.navy : C.grid} strokeDasharray={t === 0.5 ? '6 4' : undefined} opacity={t === 0.5 ? 0.6 : 1} />
            <text x={LF.l - 6} y={ly(t) + 4} fontSize={11} fill={C.muted} textAnchor="end">{t * 100}%</text>
          </g>
        ))}
        <line x1={LF.l} y1={LF.b} x2={LF.r} y2={LF.b} stroke={C.axis} />
        {[0, 10, 20, 30, 40, 50, 60].map((n) => (
          <text key={n} x={lx(n)} y={LF.b + 16} fontSize={11} fill={C.muted} textAnchor="middle">{n}</text>
        ))}
        <text x={LF.r} y={LF.b + 32} fontSize={11} fill={C.muted} textAnchor="end">抽的次數 n</text>
        <line x1={lx(0)} y1={ly(0)} x2={lx(naiveEnd)} y2={ly(naiveEnd * p)} stroke={C.red} strokeWidth={2} strokeDasharray="6 5" />
        <line x1={LF.l + 12} y1={LF.t + 10} x2={LF.l + 36} y2={LF.t + 10} stroke={C.red} strokeWidth={2} strokeDasharray="6 5" />
        <text x={LF.l + 42} y={LF.t + 14} fontSize={12} fill={C.red} fontWeight={700}>錯誤：直接相加 n × p</text>
        <line x1={LF.l + 12} y1={LF.t + 30} x2={LF.l + 36} y2={LF.t + 30} stroke={C.blue} strokeWidth={2.6} />
        <text x={LF.l + 42} y={LF.t + 34} fontSize={12} fill={C.blue} fontWeight={700}>正確：1 − (1 − p)ⁿ</text>
        <polyline points={polyline(curve)} fill="none" stroke={C.blue} strokeWidth={2.6} />
        <line x1={lx(v.n)} y1={LF.b} x2={lx(v.n)} y2={ly(cur)} stroke={C.accent} strokeDasharray="4 3" />
        <circle cx={lx(v.n)} cy={ly(cur)} r={7} fill={C.accent} stroke="#fff" strokeWidth={2} />
        <text x={lx(v.n) + 10} y={ly(cur) - 10} fontSize={13} fill={C.navy} fontWeight={700} stroke="#fff" strokeWidth={4} paintOrder="stroke">{pct(cur)}</text>
      </g>
    );
  },
  readout: (v) => {
    const p = v.p / 100;
    const none = (1 - p) ** v.n;
    return [
      { label: `${v.n} 次全沒中`, value: `(1 − ${fx(p, 3)})${sup(v.n)} ≈ ${fx(none, 4)}` },
      { label: '至少中一次', value: `1 − ${fx(none, 4)} ≈ ${pct(1 - none)}`, strong: true },
      { label: '錯誤算法 n × p', value: `${v.n} × ${fx(p, 3)} = ${pct(v.n * p)}${v.n * p > 1 ? '（超過 100%，不可能）' : ''}` },
      { label: '要超過 50% 至少抽', value: `${halfN(p)} 次`, strong: true },
    ];
  },
  mistakes: [
    '把每次的機率直接相加。n × p 會重複計算中好幾次的情形，次數一多還會超過 1。',
    '以為抽 ⟦1|p⟧ 次就一定中。機率 3% 抽 33 次，還有約 36.6% 的機率一次都沒中。',
    '「至少一次」用直接分類去算：中 1 次 + 中 2 次 + …。可以算但很麻煩，用餘事件「一次都沒有」最快。',
  ],
  faq: [
    { q: '至少發生一次的機率怎麼算？', a: '用餘事件：1 − P(一次都沒發生) = 1 − (1 − p)ⁿ，前提是每次獨立、機率都是 p。' },
    { q: '機率 3% 要抽幾次才超過一半？', a: '解 1 − 0.97ⁿ > 0.5，即 0.97ⁿ < 0.5，n > ⟦log 0.5|log 0.97⟧ ≈ 22.8，所以至少 23 次。' },
  ],
};

/* ═════════ 排列組合與機率：期望值，這個遊戲公平嗎 ═════════ */

const ev = (v: Values) => (v.w6 + v.w5) / 6;

const fairGame: ToolDef = {
  slug: 'expected-value-fair-game',
  title: '期望值：這個遊戲公平嗎',
  short: '付錢擲一次骰子，擲出 6 和 5 有獎。先猜長期誰占便宜，再揭曉期望值和入場費的差。',
  book: '第二冊',
  chapter: '排列組合',
  track: '高一下',
  seoTitle: '期望值互動圖解｜夜市遊戲公平嗎、長期下來誰賺錢',
  seoDescription:
    '付 120 元擲一次骰子，擲出 6 得 500 元、擲出 5 得 100 元，這個遊戲對玩家公平嗎？先猜再揭曉：用期望值算出每局平均能拿回多少，和入場費比較。可調整獎金與費用，找出公平的價格。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '夜市攤位：付 120 元擲一顆公正骰子，擲出 6 點得 500 元，擲出 5 點得 100 元，其他點數沒有獎金。這個遊戲對玩家公平嗎？',
  params: [
    { key: 'fee', label: '玩一次的費用', min: 50, max: 200, step: 10, fmt: (n) => `${n} 元` },
    { key: 'w6', label: '擲出 6 的獎金', min: 0, max: 1000, step: 50, fmt: (n) => `${n} 元` },
    { key: 'w5', label: '擲出 5 的獎金', min: 0, max: 500, step: 50, fmt: (n) => `${n} 元` },
    { key: 'rev', label: '揭曉', min: 0, max: 1, step: 1, kind: 'toggle', hidden: true },
  ],
  guess: {
    prompt: '長期一直玩下去，誰會占便宜？',
    options: ['玩家', '老闆', '一樣（公平）'],
    answer: (v) => {
      const d = ev(v) - v.fee;
      return Math.abs(d) < 1e-9 ? 2 : d > 0 ? 0 : 1;
    },
    reveal: 'rev',
  },
  steps: [
    { title: '先猜', text: '付 120 元，有 ⟦1|6⟧ 的機會拿 500 元、⟦1|6⟧ 的機會拿 100 元。500 看起來很多，先選你的答案再揭曉。', values: { fee: 120, w6: 500, w5: 100, rev: 0 } },
    { title: '算期望值', text: '每局平均拿回 500 × ⟦1|6⟧ + 100 × ⟦1|6⟧ + 0 × ⟦4|6⟧ = 100 元，比 120 元少 20 元。玩 600 次平均虧 12,000 元，老闆占便宜。', values: { fee: 120, w6: 500, w5: 100, rev: 1 } },
    { title: '公平的價格', text: '費用改成 100 元，期望值剛好等於費用，長期不賺不賠，這叫公平的遊戲。', values: { fee: 100, w6: 500, w5: 100, rev: 1 } },
    { title: '獎金提高', text: '擲出 6 的獎金提高到 700 元，期望值 ⟦800|6⟧ ≈ 133.3 元，比 120 元多，換玩家占便宜，老闆不會這樣設計。', values: { fee: 120, w6: 700, w5: 100, rev: 1 } },
    { title: '為什麼看期望值', text: '只玩一次可能贏 380 元，也可能輸 120 元；期望值說的是玩很多次之後，平均每局的結果。', values: { fee: 120, w6: 500, w5: 100, rev: 1 } },
  ],
  viewBox: [560, 380],
  render: (v) => {
    const rev = v.rev === 1;
    const prizes = [0, 0, 0, 0, v.w5, v.w6];
    const E = ev(v);
    const maxV = Math.max(v.fee, E, 50) * 1.15;
    const bh = (x: number) => (x / maxV) * 160;
    const pip = (n: number, cx: number, cy: number) => {
      const o = 13;
      const map: Record<number, [number, number][]> = {
        1: [[0, 0]],
        2: [[-o, -o], [o, o]],
        3: [[-o, -o], [0, 0], [o, o]],
        4: [[-o, -o], [o, -o], [-o, o], [o, o]],
        5: [[-o, -o], [o, -o], [0, 0], [-o, o], [o, o]],
        6: [[-o, -o], [o, -o], [-o, 0], [o, 0], [-o, o], [o, o]],
      };
      return map[n].map(([dx, dy], i) => <circle key={i} cx={cx + dx} cy={cy + dy} r={4.5} fill={C.navy} />);
    };
    return (
      <g>
        {prizes.map((w, i) => {
          const cx = 60 + i * 88;
          return (
            <g key={i}>
              <rect x={cx - 30} y={20} width={60} height={60} rx={10} fill="#fff" stroke={w > 0 ? C.accent : C.navy} strokeWidth={w > 0 ? 3 : 1.5} />
              {pip(i + 1, cx, 50)}
              <text x={cx} y={102} fontSize={14} fill={w > 0 ? '#b86a10' : C.muted} fontWeight={700} textAnchor="middle">{w > 0 ? `+${w} 元` : '0 元'}</text>
              <text x={cx} y={120} fontSize={12} fill={C.muted} textAnchor="middle">機率 ⅙</text>
            </g>
          );
        })}
        <line x1={60} y1={340} x2={520} y2={340} stroke={C.axis} />
        <rect x={150} y={340 - bh(v.fee)} width={90} height={bh(v.fee)} fill={C.red} opacity={0.8} />
        <text x={195} y={360} fontSize={13} fill={C.navy} fontWeight={700} textAnchor="middle">每局付出</text>
        <text x={195} y={334 - bh(v.fee)} fontSize={14} fill={C.red} fontWeight={700} textAnchor="middle">{v.fee} 元</text>
        {rev ? (
          <g>
            <rect x={320} y={340 - bh(E)} width={90} height={bh(E)} fill={C.green} opacity={0.85} />
            <text x={365} y={334 - bh(E)} fontSize={14} fill={C.green} fontWeight={700} textAnchor="middle">{fx(E, 1)} 元</text>
          </g>
        ) : (
          <g>
            <rect x={320} y={340 - 120} width={90} height={120} fill="#fff" stroke={C.grid} strokeDasharray="5 4" />
            <text x={365} y={290} fontSize={30} fill={C.muted} textAnchor="middle">?</text>
          </g>
        )}
        <text x={365} y={360} fontSize={13} fill={C.navy} fontWeight={700} textAnchor="middle">每局平均拿回</text>
      </g>
    );
  },
  readout: (v) => {
    if (v.rev !== 1) return [{ label: '期望值', value: '先在上面選答案，再按揭曉' }];
    const E = ev(v);
    const d = E - v.fee;
    return [
      { label: '每局平均拿回（期望值）', value: `${v.w6} × ⟦1|6⟧ + ${v.w5} × ⟦1|6⟧ + 0 × ⟦4|6⟧ = ${fx(E, 2)} 元`, strong: true },
      { label: '扣掉費用', value: `${fx(E, 2)} − ${v.fee} = ${fx(d, 2)} 元` },
      { label: '玩 600 次平均', value: `${d >= 0 ? '玩家賺' : '玩家虧'} ${fx(Math.abs(d) * 600, 0)} 元`, strong: true },
      { label: '公平的費用', value: `${fx(E, 2)} 元` },
    ];
  },
  mistakes: [
    '只看最大獎金就覺得划算。要把每種結果乘上它的機率再相加，500 元只有 ⟦1|6⟧ 的機會。',
    '期望值忘了扣掉費用。拿回 100 元、付出 120 元，淨期望值是 −20 元。',
    '以為期望值是「玩一次會拿到的錢」。一局只可能拿 0、100、500 元，期望值 100 元是長期平均。',
  ],
  faq: [
    { q: '期望值怎麼算？', a: '每一種結果的值乘上它的機率，再全部加起來：E = x₁p₁ + x₂p₂ + … + xₙpₙ。' },
    { q: '什麼叫公平的遊戲？', a: '玩家的淨期望值等於 0，也就是平均拿回的錢剛好等於付出的費用，長期下來雙方都不賺不賠。' },
  ],
};

export const MATH_BOOK2B_TOOLS: ToolDef[] = [towerHeight, triArea, recursionTrend, squarePyramid, shiftScale, boxPlot, atLeastOnce, fairGame];
