import type { ToolDef } from './types';
import { C } from './types';
import { fx, clamp, X, Y, invX, invY, Plane, Handle, polyline, minus, type Frame } from './defs-math-chapters';
import { frac, HALO } from './defs-math-book4c';

/* 第三冊補齊（上）：三角函數 6 支，另附三角、π 刻度的共用小工具 */

const BOOK = '第三冊';
const TRACK = '高二上・數A／數B';
const TRACK_A = '高二上・數A';
type P2 = [number, number];
const PI = Math.PI;

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

/** 弧度寫成 ⟦kπ|m⟧（角度是整數度時），否則寫小數 */
function piText(rad: number) {
  const deg = (rad * 180) / PI;
  const d = Math.round(deg);
  if (Math.abs(deg - d) > 1e-6) return fx(rad, 3);
  if (d === 0) return '0';
  const g = gcd(Math.abs(d), 180);
  const num = d / g;
  const den = 180 / g;
  if (den > 12) return fx(rad, 3);
  const sgn = num < 0 ? '−' : '';
  const a = Math.abs(num);
  const top = a === 1 ? 'π' : `${a}π`;
  return den === 1 ? `${sgn}${top}` : `${sgn}⟦${top}|${den}⟧`;
}

/** 平方是整數的數寫成根號，例如 1.732 → √⟨3⟩ */
function surdText(n: number) {
  const sq = n * n;
  const r = Math.round(sq);
  if (Math.abs(sq - r) > 1e-6) return fx(n, 3);
  const s = Math.round(Math.sqrt(r));
  if (s * s === r) return minus(String(Math.round(n)));
  // 化簡 √r = k√m
  let k = 1;
  let m = r;
  for (let f = 2; f * f <= m; f++) while (m % (f * f) === 0) {
    m /= f * f;
    k *= f;
  }
  return `${n < 0 ? '−' : ''}${k === 1 ? '' : k}√⟨${m}⟩`;
}

/** SVG 裡的上下分數（刻度用） */
function SFrac({ x, y, num, den, col = C.muted, size = 10, sign = '' }: { x: number; y: number; num: string; den: string; col?: string; size?: number; sign?: string }) {
  const w = Math.max(num.length, den.length) * size * 0.62 + 2;
  return (
    <g>
      {sign && <text x={x - w / 2 - 1} y={y + size * 0.35} fontSize={size} fill={col} textAnchor="end">{sign}</text>}
      <text x={x} y={y - 2} fontSize={size} fill={col} textAnchor="middle">{num}</text>
      <line x1={x - w / 2} y1={y} x2={x + w / 2} y2={y} stroke={col} strokeWidth={0.9} />
      <text x={x} y={y + size} fontSize={size} fill={col} textAnchor="middle">{den}</text>
    </g>
  );
}

/** x 軸標 ⟦π|2⟧ 的倍數 */
function PiTick({ x, y, k }: { x: number; y: number; k: number }) {
  if (k === 0) return <text x={x - 6} y={y + 4} fontSize={11} fill={C.muted} textAnchor="middle">O</text>;
  if (k % 2 === 0) {
    const n = k / 2;
    return <text x={x} y={y + 4} fontSize={11} fill={C.muted} textAnchor="middle">{n === 1 ? 'π' : n === -1 ? '−π' : `${minus(String(n))}π`}</text>;
  }
  const a = Math.abs(k);
  return <SFrac x={x} y={y} num={a === 1 ? 'π' : `${a}π`} den="2" sign={k < 0 ? '−' : ''} />;
}

/** 橫軸是弧度的坐標平面：直格線在 ⟦π|2⟧ 的倍數 */
function PiAxes({ F, yStep = 1, yLabel = 1, xName = 'x', yName = 'y', half = true }: { F: Frame; yStep?: number; yLabel?: number; xName?: string; yName?: string; half?: boolean }) {
  const ks: number[] = [];
  const unit = half ? PI / 2 : PI;
  for (let k = Math.ceil(F.x0 / unit); k * unit <= F.x1 + 1e-9; k++) ks.push(half ? k : 2 * k);
  const ys: number[] = [];
  for (let y = Math.ceil(F.y0 / yStep) * yStep; y <= F.y1 + 1e-9; y += yStep) ys.push(Number(y.toFixed(6)));
  const ax = clamp(Y(F, 0), F.t, F.b);
  const ay = clamp(X(F, 0), F.l, F.r);
  return (
    <g>
      {ks.map((k) => <line key={`gx${k}`} x1={X(F, (k * PI) / 2)} y1={F.t} x2={X(F, (k * PI) / 2)} y2={F.b} stroke={C.grid} />)}
      {ys.map((y) => <line key={`gy${y}`} x1={F.l} y1={Y(F, y)} x2={F.r} y2={Y(F, y)} stroke={C.grid} />)}
      <line x1={F.l} y1={ax} x2={F.r} y2={ax} stroke={C.axis} strokeWidth={1.3} />
      <line x1={ay} y1={F.t} x2={ay} y2={F.b} stroke={C.axis} strokeWidth={1.3} />
      <text x={F.r + 4} y={ax + 4} fontSize={13} fill={C.axis}>{xName}</text>
      <text x={ay + 5} y={F.t - 4} fontSize={13} fill={C.axis}>{yName}</text>
      {ks.map((k) => <PiTick key={`t${k}`} x={X(F, (k * PI) / 2) + (k === 0 ? 0 : 0)} y={ax + 15} k={k} />)}
      {ys.filter((y) => Math.abs(y) > 1e-9 && Math.abs(y / yLabel - Math.round(y / yLabel)) < 1e-6).map((y) => (
        <text key={`ly${y}`} x={ay - 5} y={Y(F, y) + 4} fontSize={11} fill={C.muted} textAnchor="end">{minus(String(y))}</text>
      ))}
    </g>
  );
}

const curve = (F: Frame, f: (x: number) => number, from = F.x0, to = F.x1, dx = 0.02, lim = 3) => {
  const pts: P2[] = [];
  for (let x = from; x <= to + 1e-9; x += dx) pts.push([X(F, x), Y(F, clamp(f(x), F.y0 - lim, F.y1 + lim))]);
  return polyline(pts);
};
const snapPi = (x: number, n = 12) => {
  const s = Math.round((x * n) / PI) * (PI / n);
  return Math.abs(s - x) < 0.06 ? s : Math.round(x * 100) / 100;
};
const coefText = (a: number) => (a === 1 ? '' : a === -1 ? '−' : fx(a, 2));

/* ═════════ 三角函數：y = a sin(bx + c) + d ═════════ */

const SN: Frame = { l: 40, r: 500, t: 20, b: 330, x0: -3.3, x1: 7, y0: -5, y1: 5 };

const sinusoid: ToolDef = {
  slug: 'sinusoid-amplitude-period-phase',
  title: 'y = a sin(bx + c) + d：四個數各管什麼',
  short: '調振幅、週期，拖起點平移，看 a、b、c、d 各自把正弦曲線伸縮或搬到哪裡。',
  book: BOOK,
  chapter: '三角函數',
  track: TRACK,
  seoTitle: '正弦函數圖形變換互動圖解｜y = 2sin(2x + π/3) + 1 的週期、振幅、最大最小值',
  seoDescription:
    '從 y = sin x 出發，調整 a 改振幅、b 改週期 2π/b、拖曳起點做左右平移、d 改中線高度，週期、振幅、最大值、最小值即時算出。特別標出 sin(2x + π/3) 只往左移 π/6 的常見陷阱。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '求 y = 2 sin(2x + ⟦π|3⟧) + 1 的週期、最大值與最小值，並說明它的圖形由 y = sin x 怎麼變換得到。',
  params: [
    { key: 'a', label: '振幅 a', min: -3, max: 3, step: 0.5 },
    { key: 'b', label: 'b（週期 = 2π ÷ b）', min: 0.5, max: 3, step: 0.5 },
    { key: 'd', label: '中線 d', min: -2, max: 2, step: 0.5, hidden: true },
    { key: 'h', label: '起點', min: -3.15, max: 3.15, step: 0.01, hidden: true },
  ],
  steps: [
    { title: '從 y = sin x 開始', text: '振幅 1、週期 2π、中線是 x 軸。橘色的點是一個週期的起點，曲線從這裡往上穿過中線。', values: { a: 1, b: 1, d: 0, h: 0 } },
    { title: 'a：上下伸縮', text: 'a = 2，最高 2、最低 −2，振幅是 |a| = 2。a 是負的時候曲線上下翻面。', values: { a: 2, b: 1, d: 0, h: 0 } },
    { title: 'b：左右伸縮', text: 'b = 2，x 跑一半的路 2x 就跑完一圈，週期變成 ⟦2π|2⟧ = π。', values: { a: 2, b: 2, d: 0, h: 0 } },
    { title: 'c：平移，要先提出 b', text: 'sin(2x + ⟦π|3⟧) = sin 2(x + ⟦π|6⟧)，所以是往左移 ⟦π|6⟧，不是 ⟦π|3⟧。起點從 0 搬到 −⟦π|6⟧。', values: { a: 2, b: 2, d: 0, h: -PI / 6 } },
    { title: 'd：整條上下搬', text: '加 1，中線變成 y = 1。最大值 1 + 2 = 3，最小值 1 − 2 = −1，週期 π。', values: { a: 2, b: 2, d: 1, h: -PI / 6 } },
  ],
  viewBox: [520, 360],
  render: (v) => {
    const { a, b, d, h } = v;
    const f = (x: number) => a * Math.sin(b * (x - h)) + d;
    const P = 2 * PI / b;
    const yb = d - Math.abs(a) - 0.6;
    const xq = h + P / 4;
    return (
      <g>
        <defs>
          <clipPath id="sn-clip"><rect x={SN.l} y={SN.t} width={SN.r - SN.l} height={SN.b - SN.t} /></clipPath>
          <marker id="sn-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill={C.green} /></marker>
        </defs>
        <PiAxes F={SN} />
        <g clipPath="url(#sn-clip)">
          <polyline points={curve(SN, Math.sin)} fill="none" stroke={C.muted} strokeWidth={1.5} strokeDasharray="5 4" />
          <line x1={SN.l} y1={Y(SN, d)} x2={SN.r} y2={Y(SN, d)} stroke={C.blue} strokeDasharray="6 4" />
          <polyline points={curve(SN, f)} fill="none" stroke={C.navy} strokeWidth={2.8} />
          {/* 一個週期 */}
          <line x1={X(SN, h)} y1={Y(SN, yb)} x2={X(SN, h + P)} y2={Y(SN, yb)} stroke={C.green} strokeWidth={1.8} markerStart="url(#sn-ar)" markerEnd="url(#sn-ar)" />
          <text x={X(SN, h + P / 2)} y={Y(SN, yb) + 16} fontSize={13} fontWeight={700} fill={C.green} textAnchor="middle" {...HALO}>一個週期</text>
          {/* 振幅 */}
          <line x1={X(SN, xq)} y1={Y(SN, d)} x2={X(SN, xq)} y2={Y(SN, d + a)} stroke={C.accent} strokeWidth={3} />
          <text x={X(SN, xq) + 6} y={Y(SN, d + a / 2) + 4} fontSize={13} fontWeight={700} fill={C.accent} {...HALO}>振幅</text>
        </g>
        <text x={SN.r - 4} y={Y(SN, d) - 6} fontSize={12} fill={C.blue} textAnchor="end" {...HALO}>中線 y = {fx(d, 1)}</text>
        <Handle x={X(SN, h)} y={Y(SN, d)} />
      </g>
    );
  },
  readout: (v) => {
    const { a, b, d, h } = v;
    const c = -b * h;
    const inner = `${b === 1 ? '' : fx(b, 1)}x${Math.abs(c) < 1e-9 ? '' : ` ${c > 0 ? '+' : '−'} ${piText(Math.abs(c))}`}`;
    const fn = `y = ${coefText(a)} sin(${inner})${d === 0 ? '' : ` ${d > 0 ? '+' : '−'} ${fx(Math.abs(d), 1)}`}`;
    return [
      { label: '函數', value: fn, strong: true },
      { label: '振幅、週期', value: `${fx(Math.abs(a), 1)}、⟦2π|${fx(b, 1)}⟧ = ${piText(2 * PI / b)}` },
      { label: '左右平移', value: Math.abs(h) < 1e-9 ? '沒有平移' : `往${h < 0 ? '左' : '右'} ${piText(Math.abs(h))}（= ⟦∣c∣|b⟧）` },
      { label: '最大值、最小值', value: `${fx(d + Math.abs(a), 1)}、${fx(d - Math.abs(a), 1)}`, strong: true },
    ];
  },
  onDrag: (px, py) => ({ h: clamp(snapPi(invX(SN, px)), -3.15, 3.15), d: clamp(Math.round(invY(SN, py) * 2) / 2, -2, 2) }),
  dragHint: '拖橘色的起點左右平移、上下改中線；拉桿調 a、b',
  mistakes: [
    'sin(2x + ⟦π|3⟧) 看成往左移 ⟦π|3⟧。要先提出 2 變成 sin 2(x + ⟦π|6⟧)，平移量是 ⟦c|b⟧。',
    '週期寫成 2πb。b 越大圖形擠得越密，週期是 ⟦2π|b⟧。',
    '振幅寫成 a。a 是負數時振幅是 |a|，最大值是 d + |a|。',
  ],
  faq: [
    { q: 'cos 的圖形也一樣變換嗎？', a: '一樣。y = a cos(bx + c) + d 的振幅 |a|、週期 ⟦2π|b⟧、中線 y = d，平移量 ⟦c|b⟧，只是起點換成最高點。' },
    { q: 'tan 的週期呢？', a: 'y = tan(bx) 的週期是 ⟦π|b⟧，因為 tan x 本身的週期是 π。' },
  ],
};

/* ═════════ 三角函數：弧度、弧長與扇形面積 ═════════ */

const RD = { cx: 190, cy: 185, R: 130 };

const radian: ToolDef = {
  slug: 'radian-arc-length-sector-area',
  title: '弧度：弧長和半徑一樣長是 1 弧度',
  short: '拖圓上的點改圓心角，弧上每段半徑長的刻度就是 1 弧度，弧長、扇形面積同時算出來。',
  book: BOOK,
  chapter: '三角函數',
  track: TRACK,
  seoTitle: '弧度互動圖解｜1 弧度是多大、弧長 rθ、扇形面積 ½r²θ',
  seoDescription:
    '拖動圓上的點改變圓心角，弧上每隔一個半徑的長度標一個刻度，看出 1 弧度就是弧長等於半徑的角，半圓剛好 π 弧度。調整半徑，弧長 rθ 與扇形面積 ½r²θ 即時算出。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '半徑 6 公分、圓心角 ⟦2π|3⟧ 的扇形，求弧長與面積。',
  params: [
    { key: 'th', label: '圓心角 θ（弧度）', min: 0.05, max: 6.28, step: 0.01, fmt: (n) => fx(n, 2) },
    { key: 'r', label: '半徑 r', min: 1, max: 10, step: 1 },
  ],
  steps: [
    { title: '1 弧度', text: '從 A 沿著圓走一段和半徑一樣長的弧，對應的圓心角就是 1 弧度，大約 57.3°。', values: { th: 1, r: 6 } },
    { title: '半圓是 π 弧度', text: '半圓的弧長是 πr，等於 π 個半徑，所以 180° = π 弧度。弧上剛好放得下 3 段多一點。', values: { th: PI, r: 6 } },
    { title: '題目：120° 的扇形、r = 6', text: '弧長 = rθ = 6 × ⟦2π|3⟧ = 4π。扇形面積 = ⟦1|2⟧r²θ = ⟦1|2⟧ × 36 × ⟦2π|3⟧ = 12π。', values: { th: (2 * PI) / 3, r: 6 } },
    { title: '面積也可以用比例想', text: '扇形是整個圓的 ⟦θ|2π⟧，面積 = πr² × ⟦θ|2π⟧ = ⟦1|2⟧r²θ。弧長同理是 2πr × ⟦θ|2π⟧ = rθ。', values: { th: (2 * PI) / 3, r: 6 } },
    { title: '一整圈', text: '2π 弧度，弧長就是圓周長 2πr。', values: { th: 2 * PI - 0.01, r: 6 } },
  ],
  viewBox: [480, 370],
  render: (v) => {
    const { th } = v;
    const { cx, cy, R } = RD;
    const P = (t: number): P2 => [cx + R * Math.cos(t), cy - R * Math.sin(t)];
    const [px, py] = P(th);
    const big = th > PI ? 1 : 0;
    const marks = Array.from({ length: Math.floor(th + 1e-9) }, (_, i) => i + 1);
    const lab = P(th / 2);
    return (
      <g>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.grid} strokeWidth={2} />
        <path d={`M ${cx} ${cy} L ${cx + R} ${cy} A ${R} ${R} 0 ${big} 0 ${px} ${py} Z`} fill={C.accentSoft} />
        <path d={`M ${cx + R} ${cy} A ${R} ${R} 0 ${big} 0 ${px} ${py}`} fill="none" stroke={C.accent} strokeWidth={5} />
        <line x1={cx} y1={cy} x2={cx + R} y2={cy} stroke={C.navy} strokeWidth={2} />
        <line x1={cx} y1={cy} x2={px} y2={py} stroke={C.navy} strokeWidth={2} />
        <text x={cx + R / 2} y={cy + 18} fontSize={13} fontWeight={700} fill={C.navy} textAnchor="middle">r</text>
        <path d={`M ${cx + 26} ${cy} A 26 26 0 ${big} 0 ${cx + 26 * Math.cos(th)} ${cy - 26 * Math.sin(th)}`} fill="none" stroke={C.navy} />
        <text x={cx + 38 * Math.cos(th / 2)} y={cy - 38 * Math.sin(th / 2) + 5} fontSize={14} fontWeight={700} fill={C.navy} textAnchor="middle" {...HALO}>θ</text>
        {marks.map((k) => {
          const [mx, my] = P(k);
          const [ox, oy] = [cx + (R + 14) * Math.cos(k), cy - (R + 14) * Math.sin(k)];
          return (
            <g key={k}>
              <line x1={cx + (R - 9) * Math.cos(k)} y1={cy - (R - 9) * Math.sin(k)} x2={cx + (R + 9) * Math.cos(k)} y2={cy - (R + 9) * Math.sin(k)} stroke={C.navy} strokeWidth={2} />
              <text x={ox + 8 * Math.cos(k)} y={oy - 8 * Math.sin(k) + 4} fontSize={12} fontWeight={700} fill={C.navy} textAnchor="middle">{k}</text>
              <circle cx={mx} cy={my} r={0} />
            </g>
          );
        })}
        <text x={lab[0] + 22 * Math.cos(th / 2)} y={lab[1] - 22 * Math.sin(th / 2)} fontSize={13} fontWeight={700} fill={C.accent} textAnchor="middle" {...HALO}>弧長</text>
        <circle cx={cx + R} cy={cy} r={4} fill={C.navy} />
        <text x={cx + R + 8} y={cy + 16} fontSize={13} fontWeight={700} fill={C.navy}>A</text>
        <Handle x={px} y={py} />
        <text x={14} y={24} fontSize={13} fill={C.muted}>弧上的刻度：每一段弧長都等於半徑</text>
      </g>
    );
  },
  readout: (v) => {
    const { th, r } = v;
    return [
      { label: '圓心角', value: `${piText(th)} 弧度 ≈ ${fx((th * 180) / PI, 1)}°`, strong: true },
      { label: '弧長 rθ', value: `${r} × ${piText(th)} = ${piText(r * th)}${piText(r * th).includes('π') ? ` ≈ ${fx(r * th, 2)}` : ''}`, strong: true },
      { label: '扇形面積 ½r²θ', value: `${piText((r * r * th) / 2)}${piText((r * r * th) / 2).includes('π') ? ` ≈ ${fx((r * r * th) / 2, 2)}` : ''}` },
    ];
  },
  onDrag: (px, py) => {
    let t = Math.atan2(RD.cy - py, px - RD.cx);
    if (t < 0.03) t += 2 * PI;
    return { th: clamp(snapPi(t), 0.05, 2 * PI - 0.01) };
  },
  dragHint: '沿著圓拖橘色的點',
  mistakes: [
    '弧長公式用角度代。rθ 的 θ 一定要用弧度，用 120 代進去會差了 ⟦180|π⟧ 倍。',
    '扇形面積寫成 r²θ。是 ⟦1|2⟧r²θ，可以想成弧長 × 半徑 ÷ 2，像三角形底乘高除以 2。',
    '以為 1 弧度很小。1 弧度約 57.3°，比 1° 大很多；π 弧度才是 180°。',
  ],
  faq: [
    { q: '為什麼要用弧度？', a: '用弧度時弧長就是 rθ，公式最乾淨；到了微積分，sin x 的導數是 cos x 也只在弧度下成立。' },
    { q: '角度和弧度怎麼換？', a: '180° = π 弧度。角度乘 ⟦π|180⟧ 變弧度，弧度乘 ⟦180|π⟧ 變角度，例如 60° = ⟦π|3⟧。' },
  ],
};

/* ═════════ 三角函數：疊合 a sin x + b cos x ═════════ */

const SI: Frame = { l: 20, r: 190, t: 80, b: 250, x0: -4.5, x1: 4.5, y0: -4.5, y1: 4.5 };
const SG: Frame = { l: 232, r: 520, t: 25, b: 300, x0: 0, x1: 2 * PI, y0: -5.5, y1: 5.5 };

const superpose: ToolDef = {
  slug: 'sine-cosine-superposition-max',
  title: '疊合：a sin x + b cos x 的最大值',
  short: '拖點 (a, b)，它到原點的距離就是疊合後的振幅，夾角就是平移量。',
  book: BOOK,
  chapter: '三角函數',
  track: TRACK_A,
  seoTitle: '三角函數疊合互動圖解｜sin x + √3 cos x 的最大值，化成 r sin(x + φ)',
  seoDescription:
    '把 a sin x + b cos x 的係數畫成點 (a, b)，它到原點的距離 √(a² + b²) 就是疊合後的振幅，和 x 軸的夾角 φ 就是平移量。拖動點 (a, b)，右邊兩條波和它們的和同時變化，最大值、最小值與取得位置即時算出。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '把 y = sin x + √3 cos x 化成 r sin(x + φ) 的形式，並求最大值、最小值。',
  params: [
    { key: 'a', label: 'a（sin x 的係數）', min: -4, max: 4, step: 0.5, hidden: true },
    { key: 'b', label: 'b（cos x 的係數）', min: -4, max: 4, step: 0.5, hidden: true },
  ],
  steps: [
    { title: '把係數畫成一個點', text: 'sin x + √3 cos x 的係數是 (1, √3)。這個點到原點的距離 r = √⟨1 + 3⟩ = 2，和 x 軸的夾角 φ = ⟦π|3⟧。', values: { a: 1, b: Math.sqrt(3) } },
    { title: '提出 r', text: 'sin x + √3 cos x = 2(⟦1|2⟧ sin x + ⟦√⟨3⟩|2⟧ cos x) = 2(sin x cos ⟦π|3⟧ + cos x sin ⟦π|3⟧) = 2 sin(x + ⟦π|3⟧)。', values: { a: 1, b: Math.sqrt(3) } },
    { title: '最大值 2、最小值 −2', text: '兩條波（藍、綠）加起來還是一條正弦波，振幅 2。最大值在 x + ⟦π|3⟧ = ⟦π|2⟧，也就是 x = ⟦π|6⟧。', values: { a: 1, b: Math.sqrt(3) } },
    { title: '3 sin x + 4 cos x', text: 'r = √⟨9 + 16⟩ = 5，最大值 5、最小值 −5。φ 不是特別角也沒關係，只要知道 cos φ = ⟦3|5⟧、sin φ = ⟦4|5⟧。', values: { a: 3, b: 4 } },
    { title: '係數有負的', text: 'sin x − cos x：點在 (1, −1)，r = √⟨2⟩，φ = −⟦π|4⟧，所以 = √⟨2⟩ sin(x − ⟦π|4⟧)。', values: { a: 1, b: -1 } },
  ],
  viewBox: [540, 330],
  render: (v) => {
    const { a, b } = v;
    const R = Math.hypot(a, b);
    const phi = Math.atan2(b, a);
    const s = (SI.r - SI.l) / (SI.x1 - SI.x0);
    const xm = (((PI / 2 - phi) % (2 * PI)) + 2 * PI) % (2 * PI);
    return (
      <g>
        <defs>
          <marker id="su-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill={C.accent} /></marker>
        </defs>
        {/* 左：係數平面 */}
        <rect x={SI.l} y={SI.t} width={SI.r - SI.l} height={SI.b - SI.t} fill="#fff" stroke={C.grid} />
        <line x1={SI.l} y1={Y(SI, 0)} x2={SI.r} y2={Y(SI, 0)} stroke={C.axis} />
        <line x1={X(SI, 0)} y1={SI.t} x2={X(SI, 0)} y2={SI.b} stroke={C.axis} />
        <text x={SI.r - 2} y={Y(SI, 0) - 4} fontSize={11} fill={C.axis} textAnchor="end">a</text>
        <text x={X(SI, 0) + 4} y={SI.t + 12} fontSize={11} fill={C.axis}>b</text>
        <circle cx={X(SI, 0)} cy={Y(SI, 0)} r={R * s} fill="none" stroke={C.accent} strokeDasharray="4 3" />
        <line x1={X(SI, a)} y1={Y(SI, 0)} x2={X(SI, a)} y2={Y(SI, b)} stroke={C.green} strokeDasharray="3 3" />
        <line x1={X(SI, 0)} y1={Y(SI, 0)} x2={X(SI, a)} y2={Y(SI, 0)} stroke={C.blue} strokeWidth={2} />
        {R > 0.05 && <line x1={X(SI, 0)} y1={Y(SI, 0)} x2={X(SI, a)} y2={Y(SI, b)} stroke={C.accent} strokeWidth={2.6} markerEnd="url(#su-ar)" />}
        {R > 0.05 && <path d={`M ${X(SI, 0) + 18} ${Y(SI, 0)} A 18 18 0 0 ${phi > 0 ? 0 : 1} ${X(SI, 0) + 18 * Math.cos(phi)} ${Y(SI, 0) - 18 * Math.sin(phi)}`} fill="none" stroke={C.navy} />}
        <text x={X(SI, 0) + 26 * Math.cos(phi / 2) + 2} y={Y(SI, 0) - 26 * Math.sin(phi / 2) + 4} fontSize={12} fontWeight={700} fill={C.navy}>φ</text>
        <text x={X(SI, a / 2) - 6} y={Y(SI, b / 2) - 6} fontSize={13} fontWeight={700} fill={C.accent} textAnchor="end" {...HALO}>r</text>
        <Handle x={X(SI, a)} y={Y(SI, b)} label="(a, b)" dx={8} dy={b >= 0 ? -10 : 20} />
        <text x={SI.l} y={SI.t - 12} fontSize={13} fontWeight={700} fill={C.navy}>係數 (a, b)</text>
        {/* 右：波形 */}
        <PiAxes F={SG} yStep={1} yLabel={2} />
        <polyline points={curve(SG, (x) => a * Math.sin(x))} fill="none" stroke={C.blue} strokeWidth={1.4} opacity={0.7} />
        <polyline points={curve(SG, (x) => b * Math.cos(x))} fill="none" stroke={C.green} strokeWidth={1.4} opacity={0.7} />
        <polyline points={curve(SG, (x) => a * Math.sin(x) + b * Math.cos(x))} fill="none" stroke={C.accent} strokeWidth={3} />
        {R > 0.05 && (
          <g>
            <line x1={SG.l} y1={Y(SG, R)} x2={SG.r} y2={Y(SG, R)} stroke={C.accent} strokeDasharray="4 4" opacity={0.6} />
            <circle cx={X(SG, xm)} cy={Y(SG, R)} r={5} fill={C.accent} />
            <text x={X(SG, xm)} y={Y(SG, R) - 9} fontSize={12} fontWeight={700} fill={C.accent} textAnchor="middle" {...HALO}>最大 {fx(R, 2)}</text>
          </g>
        )}
        <text x={SG.r} y={SG.b + 26} fontSize={12} textAnchor="end">
          <tspan fill={C.blue} fontWeight={700}>a sin x</tspan>
          <tspan fill={C.muted}>　+　</tspan>
          <tspan fill={C.green} fontWeight={700}>b cos x</tspan>
          <tspan fill={C.muted}>　=　</tspan>
          <tspan fill={C.accent} fontWeight={700}>兩者的和</tspan>
        </text>
      </g>
    );
  },
  readout: (v) => {
    const { a, b } = v;
    const R = Math.hypot(a, b);
    if (R < 1e-9) return [{ label: '函數', value: 'a、b 都是 0，y = 0' }];
    const phi = Math.atan2(b, a);
    const term = (n: number, t: string, first: boolean) => (Math.abs(n) < 1e-9 ? '' : `${first ? (n < 0 ? '−' : '') : n < 0 ? ' − ' : ' + '}${Math.abs(Math.abs(n) - 1) < 1e-9 ? '' : surdText(Math.abs(n))}${t}`);
    const pt = piText(phi);
    const exact = pt.includes('π') || pt === '0';
    return [
      { label: '函數', value: `y = ${term(a, 'sin x', true)}${term(b, 'cos x', Math.abs(a) < 1e-9)}` },
      { label: '振幅 r', value: `√⟨a² + b²⟩ = ${surdText(R)}` },
      { label: 'φ', value: exact ? pt : `cos φ = ${fx(a / R, 3)}、sin φ = ${fx(b / R, 3)}（φ ≈ ${fx((phi * 180) / PI, 1)}°）` },
      { label: '疊合後', value: `y = ${surdText(R)} sin(x ${phi < 0 ? '−' : '+'} ${exact ? piText(Math.abs(phi)) : 'φ'})`, strong: true },
      { label: '最大值、最小值', value: `${surdText(R)}、−${surdText(R)}`.replace('−−', ''), strong: true },
    ];
  },
  onDrag: (px, py) => {
    if (px > SI.r + 10 || py < SI.t - 10 || py > SI.b + 10) return null;
    return { a: clamp(Math.round(invX(SI, px) * 2) / 2, -4, 4), b: clamp(Math.round(invY(SI, py) * 2) / 2, -4, 4) };
  },
  dragHint: '在左邊的小平面拖點 (a, b)',
  mistakes: [
    '最大值寫成 a + b。sin x 和 cos x 不會在同一個 x 同時等於 1，最大值是 √⟨a² + b²⟩。',
    'φ 的象限判斷錯。cos φ = ⟦a|r⟧、sin φ = ⟦b|r⟧ 兩個都要看，只用 tan φ = ⟦b|a⟧ 會分不出 (1, −1) 和 (−1, 1)。',
    '有定義域限制時直接寫 ±r。例如 0 ≤ x ≤ ⟦π|2⟧，x + φ 只走一段，要看這段裡 sin 的範圍。',
  ],
  faq: [
    { q: '也可以化成 cos 嗎？', a: '可以，a sin x + b cos x = r cos(x − θ)，其中 cos θ = ⟦b|r⟧、sin θ = ⟦a|r⟧。振幅一樣是 r，只是平移量不同。' },
    { q: '和向量有什麼關係？', a: 'a sin x + b cos x 是向量 (a, b) 和 (sin x, cos x) 的內積，後者長度是 1，所以內積最大就是 (a, b) 的長度 √⟨a² + b²⟩，這也是柯西不等式。' },
  ],
};

/* ═════════ 三角函數：疊合前、疊合後（播放動畫） ═════════ */

/** g 是疊合後的寫法；d 有給時，g 後面接分數 π/d 再補右括號 */
const SA_EX: { a: number; b: number; f: string; g: string; d?: string }[] = [
  { a: 1, b: Math.sqrt(3), f: 'sin x + √3 cos x', g: '2 sin(x + ', d: '3' },
  { a: Math.sqrt(3), b: -1, f: '√3 sin x − cos x', g: '2 sin(x − ', d: '6' },
  { a: 1, b: -1, f: 'sin x − cos x', g: '√2 sin(x − ', d: '4' },
  { a: 3, b: 4, f: '3 sin x + 4 cos x', g: '5 sin(x + φ)' },
];
const saStage = (k: number) => (k < 0.15 ? 0 : k < 0.6 ? 1 : 2);
const SA_STAGE = ['疊合前：兩條波分開畫', '疊合中：把綠色的波一段一段加到藍色上', '疊合後：變成一條波'];

const superposeAnim: ToolDef = {
  slug: 'sine-cosine-superposition-animation',
  title: '疊合動畫：兩條波變一條波',
  short: '按播放，看 a sin x 和 b cos x 一點一點加起來，最後變成一條 r sin(x + φ)。',
  book: BOOK,
  chapter: '三角函數',
  track: TRACK_A,
  seoTitle: '三角函數疊合動畫｜sin x + √3 cos x 疊合前、疊合後，變成 2 sin(x + π/3)',
  seoDescription:
    '按播放看三角函數疊合的過程：疊合前是 a sin x 與 b cos x 兩條波，疊合中把 cos 波逐點加到 sin 波上，疊合後變成一條振幅 √(a² + b²)、向左平移 φ 的正弦波 r sin(x + φ)。內建 sin x + √3 cos x、√3 sin x − cos x、sin x − cos x、3 sin x + 4 cos x 四個例子，附常見錯誤，老師可投影或嵌入上課使用。',
  question: 'y = sin x + √3 cos x 疊合前是兩條波，疊合後是哪一條波？振幅和平移量各是多少？',
  params: [
    { key: 'k', label: '疊合進度', min: 0, max: 1, step: 0.01, play: 6, ticks: [0, 0.6, 1], tickLabel: (n) => (n === 0 ? '疊合前' : n === 1 ? '疊合後' : '加完'), fmt: (n) => ['疊合前', '疊合中', '疊合後'][saStage(n)] },
    { key: 'ex', label: '例子', min: 0, max: 3, step: 1, smooth: false, ticks: [0, 1, 2, 3], tickLabel: (n) => ['sin+√3cos', '√3sin−cos', 'sin−cos', '3sin+4cos'][n] ?? '' },
  ],
  steps: [
    { title: '疊合前', text: 'y = sin x + √⟨3⟩ cos x 是兩條波相加：藍色 sin x 振幅 1，綠色 √⟨3⟩ cos x 振幅 √⟨3⟩。兩條波的高峰不在同一個地方。', values: { k: 0, ex: 0 } },
    { title: '一點一點加上去', text: '每個 x 都把綠色的高度加到藍色上（綠色箭頭）。綠色是負的地方，橘色曲線就往下拉。', values: { k: 0.4, ex: 0 } },
    { title: '疊合後', text: '加完還是一條正弦波：y = 2 sin(x + ⟦π|3⟧)。振幅 √⟨1 + 3⟩ = 2，比 1 + √⟨3⟩ 小；整條波比 2 sin x（虛線）往左移 ⟦π|3⟧。', values: { k: 1, ex: 0 } },
    { title: '係數有負的', text: '√⟨3⟩ sin x − cos x = 2 sin(x − ⟦π|6⟧)。φ 是負的，波往右移 ⟦π|6⟧。按播放再看一次。', values: { k: 0, ex: 1 } },
    { title: 'φ 不是特別角', text: '3 sin x + 4 cos x = 5 sin(x + φ)，cos φ = ⟦3|5⟧、sin φ = ⟦4|5⟧，φ ≈ 53°。最大值是 5，不是 7。', values: { k: 1, ex: 3 } },
  ],
  viewBox: [540, 350],
  render: (v) => {
    const k = clamp(v.k, 0, 1);
    const e = SA_EX[clamp(Math.round(v.ex), 0, 3)];
    const { a, b } = e;
    const R = Math.hypot(a, b);
    const phi = Math.atan2(b, a);
    const lim = Math.ceil(R) + 1;
    const F: Frame = { l: 42, r: 515, t: 60, b: 300, x0: 0, x1: 2 * PI, y0: -lim, y1: lim };
    const st = saStage(k);
    const t = st === 0 ? 0 : st === 1 ? (k - 0.15) / 0.45 : 1;
    const u = st === 2 ? (k - 0.6) / 0.4 : 0;
    const partOp = 1 - 0.8 * u;
    const xs: number[] = [];
    for (let i = 1; i < 16; i++) xs.push((i * PI) / 8);
    const xm = (((PI / 2 - phi) % (2 * PI)) + 2 * PI) % (2 * PI);
    const yTop = Y(F, R) - 14;
    return (
      <g>
        <defs>
          <marker id="sa-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill={C.green} /></marker>
          <marker id="sa-ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill={C.navy} /></marker>
        </defs>
        <text x={F.l} y={22} fontSize={15} fontWeight={700} fill={C.navy}>{SA_STAGE[st]}</text>
        {st < 2 ? (
          <text x={F.l} y={44} fontSize={13} fill={C.text}><tspan fill={C.muted}>y = </tspan><tspan fontWeight={700}>{e.f}</tspan></text>
        ) : (
          <g>
            <text x={F.l} y={44} fontSize={13} fontWeight={700} fill={C.accent}>{`y = ${e.g}`}</text>
            {e.d && <SFrac x={F.l + (e.g.length + 4) * 5.9 + 6} y={40} num="π" den={e.d} col={C.accent} size={12} />}
            {e.d && <text x={F.l + (e.g.length + 4) * 5.9 + 13} y={44} fontSize={13} fontWeight={700} fill={C.accent}>)</text>}
            <text x={F.l + (e.g.length + 4) * 5.9 + (e.d ? 24 : 4)} y={44} fontSize={12} fill={C.muted}>{`（原本是 ${e.f}）`}</text>
          </g>
        )}
        <PiAxes F={F} yStep={1} yLabel={lim > 4 ? 2 : 1} />
        {/* 疊合後：r sin x 當參考，顯示平移 */}
        {u > 0 && <polyline points={curve(F, (x) => R * Math.sin(x))} fill="none" stroke={C.navy} strokeWidth={1.4} strokeDasharray="5 4" opacity={0.55 * u} />}
        {/* 兩條原本的波 */}
        <polyline points={curve(F, (x) => a * Math.sin(x))} fill="none" stroke={C.blue} strokeWidth={st === 0 ? 2.6 : 1.6} opacity={partOp} />
        <polyline points={curve(F, (x) => b * Math.cos(x))} fill="none" stroke={C.green} strokeWidth={st === 0 ? 2.6 : 1.6} opacity={partOp} />
        {/* 疊合中：綠色高度加到藍色上 */}
        {st === 1 && xs.map((x) => {
          const y0 = a * Math.sin(x);
          const d = t * b * Math.cos(x);
          if (Math.abs(d) < 0.08) return null;
          return <line key={x} x1={X(F, x)} y1={Y(F, y0)} x2={X(F, x)} y2={Y(F, y0 + d)} stroke={C.green} strokeWidth={1.8} markerEnd="url(#sa-ar)" />;
        })}
        {st >= 1 && <polyline points={curve(F, (x) => a * Math.sin(x) + t * b * Math.cos(x))} fill="none" stroke={C.accent} strokeWidth={3.2} />}
        {/* 疊合後：振幅與平移 */}
        {u > 0.3 && (
          <g opacity={Math.min(1, (u - 0.3) / 0.4)}>
            <line x1={F.l} y1={Y(F, R)} x2={F.r} y2={Y(F, R)} stroke={C.accent} strokeDasharray="4 4" opacity={0.6} />
            <line x1={F.l} y1={Y(F, -R)} x2={F.r} y2={Y(F, -R)} stroke={C.accent} strokeDasharray="4 4" opacity={0.6} />
            <circle cx={X(F, xm)} cy={Y(F, R)} r={5} fill={C.accent} />
            <circle cx={X(F, PI / 2)} cy={Y(F, R)} r={4} fill="#fff" stroke={C.navy} strokeWidth={1.5} />
            {Math.abs(X(F, PI / 2) - X(F, xm)) > 12 && <line x1={X(F, PI / 2)} y1={yTop} x2={X(F, xm) + (xm < PI / 2 ? 4 : -4)} y2={yTop} stroke={C.navy} strokeWidth={1.6} markerEnd="url(#sa-ar2)" />}
            <text x={(X(F, PI / 2) + X(F, xm)) / 2} y={yTop - 6} fontSize={12} fontWeight={700} fill={C.navy} textAnchor="middle" {...HALO}>{phi > 0 ? '往左移 φ' : '往右移 |φ|'}</text>
            <text x={F.r - 2} y={Y(F, R) - 5} fontSize={12} fontWeight={700} fill={C.accent} textAnchor="end" {...HALO}>{`最大 ${fx(R, 3)}`}</text>
            <text x={F.r - 2} y={Y(F, -R) + 15} fontSize={12} fontWeight={700} fill={C.accent} textAnchor="end" {...HALO}>{`最小 −${fx(R, 3)}`}</text>
          </g>
        )}
        <text x={F.r} y={F.b + 38} fontSize={12} textAnchor="end">
          <tspan fill={C.blue} fontWeight={700}>a sin x</tspan>
          <tspan fill={C.muted}>　+　</tspan>
          <tspan fill={C.green} fontWeight={700}>b cos x</tspan>
          <tspan fill={C.muted}>　=　</tspan>
          <tspan fill={C.accent} fontWeight={700}>r sin(x + φ)</tspan>
          {u > 0 && <tspan fill={C.navy}>　虛線：r sin x</tspan>}
        </text>
      </g>
    );
  },
  readout: (v) => {
    const e = SA_EX[clamp(Math.round(v.ex), 0, 3)];
    const R = Math.hypot(e.a, e.b);
    const phi = Math.atan2(e.b, e.a);
    const pt = piText(phi);
    const exact = pt.includes('π');
    const st = saStage(v.k);
    return [
      { label: '目前', value: ['疊合前', '疊合中', '疊合後'][st] },
      { label: '疊合前', value: `y = ${e.f}` },
      { label: '振幅 r', value: `√⟨a² + b²⟩ = ${surdText(R)}` },
      { label: '平移 φ', value: exact ? `${pt}（${phi > 0 ? '往左' : '往右'}移 ${piText(Math.abs(phi))}）` : `cos φ = ${fx(e.a / R, 3)}、sin φ = ${fx(e.b / R, 3)}（φ ≈ ${fx((phi * 180) / PI, 1)}°）` },
      { label: '疊合後', value: `y = ${surdText(R)} sin(x ${phi < 0 ? '−' : '+'} ${exact ? piText(Math.abs(phi)) : 'φ'})`, strong: true },
    ];
  },
  mistakes: [
    '以為疊合後振幅是 a + b。兩條波的高峰在不同位置，加起來的最高點是 √⟨a² + b²⟩，例如 sin x + √⟨3⟩ cos x 最大是 2，不是 1 + √⟨3⟩。',
    '平移方向弄反。sin(x + φ) 是把 sin x 往左移 φ，φ 是負的才往右移。',
    '以為加起來會變成奇怪的形狀。同週期的 sin 和 cos 相加，結果一定還是同週期的正弦波，只是振幅和位置變了。',
  ],
  faq: [
    { q: '週期會變嗎？', a: '不會。sin x 和 cos x 週期都是 2π，加起來週期還是 2π。如果是 sin x + cos 2x 這種週期不同的，就不能疊合成一條正弦波。' },
    { q: '要求最大值時一定要疊合嗎？', a: '題目只問最大值、最小值時，直接用 ±√⟨a² + b²⟩ 就可以；要找取得最大值的 x，或定義域有限制時，就要寫出 r sin(x + φ) 再看範圍。' },
  ],
};

/* ═════════ 三角函數：摩天輪的高度 ═════════ */

const FW = { cx: 115, ground: 315, k: 2.2 };
const FG: Frame = { l: 262, r: 515, t: 30, b: 315, x0: 0, x1: 30, y0: 0, y1: 120 };
const fwH = (t: number, T: number) => 60 - 50 * Math.cos((2 * PI * t) / T);

const ferris: ToolDef = {
  slug: 'ferris-wheel-height-periodic-model',
  title: '摩天輪的高度：週期函數建模',
  short: '按播放讓車廂轉一圈，高度畫成 cos 曲線，標出一圈裡高過 85 公尺的時間。',
  book: BOOK,
  chapter: '三角函數',
  track: TRACK,
  seoTitle: '摩天輪三角函數建模互動圖解｜h(t) = 60 − 50cos(πt/10)，一圈有多久高於 85 公尺',
  seoDescription:
    '半徑 50 公尺、中心離地 60 公尺、20 分鐘轉一圈的摩天輪，從最低點上車。按播放看車廂轉動，同時畫出高度 h(t) = 60 − 50cos(2πt/T)，標出高於 85 公尺的時段，算出一圈中有三分之一的時間在 85 公尺以上。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '摩天輪半徑 50 公尺，中心離地 60 公尺，每 20 分鐘轉一圈，從最低點上車。寫出 t 分鐘後的高度 h(t)，並求一圈中高於 85 公尺的時間有多久。',
  params: [
    { key: 't', label: '時間 t（分鐘）', min: 0, max: 30, step: 0.1, play: 15 },
    { key: 'T', label: '轉一圈幾分鐘', min: 10, max: 30, step: 5, smooth: false },
  ],
  steps: [
    { title: '從最低點上車', text: 't = 0 時車廂在最低點，高度 60 − 50 = 10 公尺。', values: { t: 0, T: 20 } },
    { title: '轉四分之一圈', text: 't = 5 分鐘轉了 90°，車廂和中心一樣高，60 公尺。', values: { t: 5, T: 20 } },
    { title: '最高點', text: 't = 10 分鐘轉半圈，到最高點 110 公尺。轉過的角度是 ⟦2πt|20⟧ = ⟦πt|10⟧，所以 h(t) = 60 − 50 cos ⟦πt|10⟧。', values: { t: 10, T: 20 } },
    { title: '高於 85 公尺的時段', text: '60 − 50 cos θ > 85，cos θ < −⟦1|2⟧，θ 在 ⟦2π|3⟧ 到 ⟦4π|3⟧ 之間，佔一圈的 ⟦1|3⟧。20 分鐘裡有 ⟦20|3⟧ ≈ 6.7 分鐘高於 85 公尺。', values: { t: 8, T: 20 } },
    { title: '轉慢一點', text: '30 分鐘轉一圈，週期變長，曲線拉寬；高於 85 公尺的時間還是一圈的 ⟦1|3⟧，變成 10 分鐘。按播放看看。', values: { t: 0, T: 30 } },
  ],
  viewBox: [540, 350],
  render: (v) => {
    const { t, T } = v;
    const { cx, ground, k } = FW;
    const cy = ground - 60 * k;
    const R = 50 * k;
    const ang = (2 * PI * t) / T;
    const car: P2 = [cx + R * Math.sin(ang), cy + R * Math.cos(ang)];
    const h = fwH(t, T);
    const hiY = ground - 85 * k;
    const pts: P2[] = [];
    for (let s = 0; s <= t + 1e-9; s += 0.1) pts.push([X(FG, s), Y(FG, fwH(s, T))]);
    const ghost: P2[] = [];
    for (let s = 0; s <= 30; s += 0.1) ghost.push([X(FG, s), Y(FG, fwH(s, T))]);
    // 高於 85 的時段：每圈從 T/3 到 2T/3
    const bands: [number, number][] = [];
    for (let n = 0; n * T < 30; n++) bands.push([n * T + T / 3, Math.min(30, n * T + (2 * T) / 3)]);
    const spokes = Array.from({ length: 12 }, (_, i) => (i * PI) / 6 + ang);
    return (
      <g>
        {/* 摩天輪 */}
        <line x1={10} y1={ground} x2={240} y2={ground} stroke={C.axis} strokeWidth={2} />
        <line x1={cx - 40} y1={ground} x2={cx} y2={cy} stroke={C.muted} strokeWidth={3} />
        <line x1={cx + 40} y1={ground} x2={cx} y2={cy} stroke={C.muted} strokeWidth={3} />
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.navy} strokeWidth={2} />
        <path d={`M ${cx - R * Math.sin(PI / 3)} ${cy - R * Math.cos(PI / 3)} A ${R} ${R} 0 0 1 ${cx + R * Math.sin(PI / 3)} ${cy - R * Math.cos(PI / 3)}`} fill="none" stroke={C.red} strokeWidth={6} opacity={0.35} />
        {spokes.map((s, i) => <line key={i} x1={cx} y1={cy} x2={cx + R * Math.sin(s)} y2={cy + R * Math.cos(s)} stroke={C.grid} />)}
        <line x1={10} y1={hiY} x2={240} y2={hiY} stroke={C.red} strokeDasharray="5 4" />
        <text x={12} y={hiY - 5} fontSize={11} fill={C.red}>85 公尺</text>
        <line x1={cx} y1={cy} x2={car[0]} y2={car[1]} stroke={C.navy} strokeWidth={1.5} />
        <rect x={car[0] - 9} y={car[1] - 7} width={18} height={14} rx={3} fill={C.accent} stroke="#fff" strokeWidth={1.5} />
        <line x1={car[0] + 14} y1={car[1]} x2={car[0] + 14} y2={ground} stroke={C.accent} strokeDasharray="3 3" />
        <text x={car[0] + 18} y={(car[1] + ground) / 2} fontSize={12} fontWeight={700} fill={C.accent} {...HALO}>{fx(h, 1)} m</text>
        <circle cx={cx} cy={cy} r={4} fill={C.navy} />
        {/* 高度圖 */}
        <Plane F={FG} step={5} label={10} xName="t" yName="h" />
        {bands.map(([p, q], i) => <rect key={i} x={X(FG, p)} y={FG.t} width={X(FG, q) - X(FG, p)} height={FG.b - FG.t} fill={C.red} opacity={0.08} />)}
        <line x1={FG.l} y1={Y(FG, 85)} x2={FG.r} y2={Y(FG, 85)} stroke={C.red} strokeDasharray="5 4" />
        <polyline points={polyline(ghost)} fill="none" stroke={C.grid} strokeWidth={2} />
        <polyline points={polyline(pts)} fill="none" stroke={C.accent} strokeWidth={2.8} />
        <circle cx={X(FG, t)} cy={Y(FG, h)} r={5} fill={C.accent} />
      </g>
    );
  },
  readout: (v) => {
    const { t, T } = v;
    return [
      { label: '高度函數', value: `h(t) = 60 − 50 cos ⟦2πt|${T}⟧`, strong: true },
      { label: `t = ${fx(t, 1)} 分鐘`, value: `${fx(fwH(t, T), 2)} 公尺` },
      { label: '一圈中高於 85 公尺', value: `⟦${T}|3⟧ ≈ ${fx(T / 3, 2)} 分鐘`, strong: true },
    ];
  },
  mistakes: [
    '用 sin 卻沒有平移。從最低點出發時高度一開始最小，用 −cos 最直接；用 sin 要寫成 60 + 50 sin(θ − ⟦π|2⟧)。',
    '把週期 20 分鐘直接放進 cos 20t。轉過的角度是 ⟦2π|20⟧ × t，週期 T 要放在分母。',
    '只算出一個時間點就當答案。高於 85 公尺是一段時間，要找出 cos θ < −⟦1|2⟧ 的整段角度。',
  ],
  faq: [
    { q: '這種建模還能用在哪裡？', a: '潮汐高度、一年的日照長度、交流電壓、心跳，任何規律重複的現象都可以用 a cos(bt) + d 或 a sin(bt) + d 描述，中線、振幅、週期從資料裡讀出來。' },
    { q: '中線和振幅怎麼從最高最低點求？', a: '中線 = ⟦最高 + 最低|2⟧ = ⟦110 + 10|2⟧ = 60，振幅 = ⟦最高 − 最低|2⟧ = 50。' },
  ],
};

/* ═════════ 三角函數：tan 是切線上的高度 ═════════ */

const TU = { cx: 110, cy: 165, R: 62 };
const TG: Frame = { l: 245, r: 520, t: 20, b: 310, x0: -1.75, x1: 4.85, y0: -4, y1: 4 };

const tangent: ToolDef = {
  slug: 'tangent-function-graph-unit-circle',
  title: 'tan θ：單位圓切線上的高度',
  short: '拖動角度，射線打到切線 x = 1 的高度就是 tan θ；轉半圈打回同一點，所以週期是 π。',
  book: BOOK,
  chapter: '三角函數',
  track: TRACK,
  seoTitle: '正切函數圖形互動圖解｜y = tan x 的週期為什麼是 π、漸近線在哪裡',
  seoDescription:
    '在單位圓右邊畫切線 x = 1，角 θ 的終邊延長後打到切線的高度就是 tan θ。拖動角度，右邊同步畫出 y = tan x：靠近 π/2 時高度衝向無限大，形成漸近線；θ 加 π 時射線反向卻打到同一點，所以週期是 π。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '說明 y = tan x 的週期為什麼是 π，以及圖形的漸近線在哪裡。',
  params: [{ key: 'th', label: '角度 θ', min: -1.5, max: 4.64, step: 0.01, hidden: true }],
  steps: [
    { title: 'tan θ 是切線上的高度', text: '終邊和切線 x = 1 交於 (1, tan θ)，因為終邊斜率是 ⟦sin θ|cos θ⟧ = tan θ。θ = ⟦π|4⟧ 時高度是 1。', values: { th: PI / 4 } },
    { title: 'θ = 60°', text: 'tan ⟦π|3⟧ = √⟨3⟩ ≈ 1.73，比 ⟦π|4⟧ 高很多，tan 越來越陡。', values: { th: PI / 3 } },
    { title: '靠近 90°：衝向無限大', text: '終邊快要垂直，和切線幾乎平行，交點跑到很高的地方。θ = ⟦π|2⟧ 時沒有交點，tan 沒有定義，圖形在 x = ⟦π|2⟧ 有漸近線。', values: { th: 1.48 } },
    { title: '轉半圈打回同一點', text: 'θ = ⟦5π|4⟧ 時終邊指向左下，往反方向延長，還是打到 (1, 1)。所以 tan(θ + π) = tan θ，週期是 π。', values: { th: (5 * PI) / 4 } },
    { title: '第二象限是負的', text: 'θ = ⟦3π|4⟧：終邊反向延長打到 (1, −1)，tan ⟦3π|4⟧ = −1。', values: { th: (3 * PI) / 4 } },
  ],
  viewBox: [540, 340],
  render: (v) => {
    const th = v.th;
    const { cx, cy, R } = TU;
    const t = Math.tan(th);
    const ok = Math.abs(Math.cos(th)) > 0.02;
    const tc = clamp(t, -2.4, 2.4);
    const P: P2 = [cx + R * Math.cos(th), cy - R * Math.sin(th)];
    const back = Math.cos(th) < 0;
    const segs: string[] = [];
    for (let k = -1; k <= 2; k++) {
      const lo = -PI / 2 + k * PI + 0.03;
      const hi = PI / 2 + k * PI - 0.03;
      const from = Math.max(lo, TG.x0);
      const to = Math.min(hi, TG.x1);
      if (to > from) segs.push(curve(TG, Math.tan, from, to, 0.01, 1));
    }
    return (
      <g>
        <defs>
          <clipPath id="tg-clip"><rect x={TG.l} y={TG.t} width={TG.r - TG.l} height={TG.b - TG.t} /></clipPath>
          <clipPath id="tu-clip"><rect x={10} y={10} width={220} height={310} /></clipPath>
        </defs>
        {/* 單位圓 */}
        <line x1={cx - R - 30} y1={cy} x2={cx + R + 50} y2={cy} stroke={C.axis} />
        <line x1={cx} y1={20} x2={cx} y2={310} stroke={C.axis} />
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.navy} strokeWidth={1.5} />
        <line x1={cx + R} y1={20} x2={cx + R} y2={310} stroke={C.green} strokeWidth={1.6} />
        <text x={cx + R + 4} y={32} fontSize={12} fill={C.green} fontWeight={700}>x = 1</text>
        {ok && (
          <g clipPath="url(#tu-clip)">
            <line x1={back ? P[0] : cx} y1={back ? P[1] : cy} x2={cx + R} y2={cy - R * tc} stroke={C.navy} strokeWidth={1.4} strokeDasharray={back ? '5 4' : undefined} />
            <line x1={cx + R} y1={cy} x2={cx + R} y2={cy - R * tc} stroke={C.accent} strokeWidth={5} />
            {Math.abs(t) < 2.4 && <circle cx={cx + R} cy={cy - R * t} r={5} fill={C.accent} />}
          </g>
        )}
        <line x1={cx} y1={cy} x2={P[0]} y2={P[1]} stroke={C.navy} strokeWidth={2.2} />
        <Handle x={P[0]} y={P[1]} />
        <text x={cx + R + 8} y={cy - R * clamp(tc, -2.2, 2.2) / 2 + 4} fontSize={12} fontWeight={700} fill={C.accent} {...HALO}>tan θ</text>
        {/* 圖形 */}
        <PiAxes F={TG} />
        {[-PI / 2, PI / 2, (3 * PI) / 2].map((a) => <line key={a} x1={X(TG, a)} y1={TG.t} x2={X(TG, a)} y2={TG.b} stroke={C.red} strokeDasharray="6 4" />)}
        <g clipPath="url(#tg-clip)">
          {segs.map((p, i) => <polyline key={i} points={p} fill="none" stroke={C.navy} strokeWidth={2.4} />)}
          {ok && Math.abs(t) < 4.5 && <circle cx={X(TG, th)} cy={Y(TG, t)} r={5.5} fill={C.accent} stroke="#fff" strokeWidth={2} />}
        </g>
      </g>
    );
  },
  readout: (v) => {
    const th = v.th;
    const ok = Math.abs(Math.cos(th)) > 0.02;
    return [
      { label: 'θ', value: `${piText(th)}（${fx((th * 180) / PI, 1)}°）` },
      { label: 'tan θ', value: ok ? `⟦sin θ|cos θ⟧ = ${surdText(Math.tan(th))}` : '沒有定義（cos θ = 0）', strong: true },
      { label: 'tan(θ + π)', value: ok ? `${surdText(Math.tan(th + PI))}，和 tan θ 一樣` : '沒有定義' },
    ];
  },
  onDrag: (px, py) => {
    let t = Math.atan2(TU.cy - py, px - TU.cx);
    if (px > 235) t = invX(TG, px);
    if (t < -1.5) t += 2 * PI;
    return { th: clamp(snapPi(t), -1.5, 4.64) };
  },
  dragHint: '沿著單位圓拖橘色的點，或在右邊的圖上左右拖',
  mistakes: [
    '以為 tan 的週期和 sin、cos 一樣是 2π。終邊轉半圈時 sin、cos 都變號，比值不變，所以週期是 π。',
    '把漸近線畫在 x = π。tan 沒有定義的地方是 cos x = 0，也就是 x = ⟦π|2⟧ + kπ。',
    '以為 tan 有最大值。tan 的值域是全體實數，靠近漸近線時要多大有多大。',
  ],
  faq: [
    { q: '為什麼叫「正切」？', a: '因為它是單位圓切線上的一段長度，英文 tangent 也是切線的意思。' },
    { q: 'tan 圖形有什麼對稱？', a: 'tan(−x) = −tan x，圖形對原點對稱，是奇函數；每一段都長得一樣，相隔 π 重複一次。' },
  ],
};

/* ═════════ 三角函數：三角方程式有幾個解 ═════════ */

const EU = { cx: 100, cy: 165, R: 70 };
const EG: Frame = { l: 218, r: 520, t: 30, b: 300, x0: -0.15, x1: 2 * PI + 0.15, y0: -1.5, y1: 1.5 };
function eqSols(k: number, m: number) {
  if (Math.abs(k) > 1 + 1e-9) return [] as number[];
  const al = Math.asin(clamp(k, -1, 1));
  const base = Math.abs(Math.abs(k) - 1) < 1e-9 ? [al] : [al, PI - al];
  const out: number[] = [];
  base.forEach((b0) => {
    const b = ((b0 % (2 * PI)) + 2 * PI) % (2 * PI);
    for (let j = 0; j < m; j++) {
      const x = (b + 2 * PI * j) / m;
      if (x < 2 * PI - 1e-9) out.push(x);
    }
  });
  return out.sort((a, b) => a - b);
}

const trigEq: ToolDef = {
  slug: 'trigonometric-equation-number-of-solutions',
  title: '三角方程式：sin mx = k 在一圈裡有幾個解',
  short: '先猜 sin 2x = ½ 在 0 到 2π 有幾個解，再拖水平線，看單位圓和圖形上的交點怎麼對應。',
  book: BOOK,
  chapter: '三角函數',
  track: TRACK,
  seoTitle: '三角方程式互動圖解｜sin 2x = 1/2 在 0 ≤ x < 2π 有幾個解',
  seoDescription:
    '先猜 sin 2x = 1/2 在 0 ≤ x < 2π 有幾個解，再揭曉：2x 的範圍是 0 到 4π，在單位圓上轉兩圈，每圈碰到水平線 y = 1/2 兩次，一共 4 個解。拖動水平線 y = k、切換 sin x、sin 2x、sin 3x，看解的個數與位置。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '解方程式 sin 2x = ⟦1|2⟧，0 ≤ x < 2π。',
  params: [
    { key: 'k', label: 'k', min: -1.2, max: 1.2, step: 0.05, hidden: true },
    { key: 'm', label: 'sin mx 的 m', min: 1, max: 3, step: 1, smooth: false },
    { key: 'rev', label: '揭曉', min: 0, max: 1, step: 1, kind: 'toggle', hidden: true },
  ],
  guess: {
    prompt: 'sin 2x = ⟦1|2⟧ 在 0 ≤ x < 2π 有幾個解？',
    options: ['1 個', '2 個', '3 個', '4 個'],
    answer: 3,
    reveal: 'rev',
  },
  steps: [
    { title: '先猜', text: 'sin x = ⟦1|2⟧ 在一圈裡有兩個解。換成 sin 2x 呢？先選答案再揭曉。', values: { k: 0.5, m: 2, rev: 0 } },
    { title: 'sin x = 0.5：兩個解', text: '單位圓上高度 ⟦1|2⟧ 的點有兩個，角度 ⟦π|6⟧ 和 ⟦5π|6⟧。右邊水平線也剛好切過曲線兩次。', values: { k: 0.5, m: 1, rev: 1 } },
    { title: 'sin 2x：2x 跑兩圈', text: 'x 從 0 到 2π，2x 從 0 到 4π，在單位圓上轉兩圈。2x = ⟦π|6⟧、⟦5π|6⟧、⟦13π|6⟧、⟦17π|6⟧，除以 2 得 x = ⟦π|12⟧、⟦5π|12⟧、⟦13π|12⟧、⟦17π|12⟧，共 4 個。', values: { k: 0.5, m: 2, rev: 1 } },
    { title: 'k = 1：只碰一下', text: 'sin x = 1 時水平線碰到單位圓最上面一點，只有 x = ⟦π|2⟧ 一個解。', values: { k: 1, m: 1, rev: 1 } },
    { title: '|k| > 1：沒有解', text: 'sin 的值只在 −1 到 1 之間，水平線高過單位圓就碰不到。', values: { k: 1.2, m: 1, rev: 1 } },
  ],
  viewBox: [540, 330],
  render: (v) => {
    const { k } = v;
    const m = Math.round(v.m);
    const rev = v.rev === 1;
    const { cx, cy, R } = EU;
    const sols = eqSols(k, m);
    const ang = Math.abs(k) <= 1 ? (Math.abs(Math.abs(k) - 1) < 1e-9 ? [Math.asin(k)] : [Math.asin(k), PI - Math.asin(k)]) : [];
    return (
      <g>
        <defs>
          <clipPath id="eg-c"><rect x={EG.l} y={EG.t} width={EG.r - EG.l} height={EG.b - EG.t} /></clipPath>
        </defs>
        <line x1={cx - R - 18} y1={cy} x2={cx + R + 18} y2={cy} stroke={C.axis} />
        <line x1={cx} y1={cy - R - 18} x2={cx} y2={cy + R + 18} stroke={C.axis} />
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.navy} strokeWidth={1.5} />
        <line x1={cx - R - 18} y1={cy - R * k} x2={cx + R + 18} y2={cy - R * k} stroke={C.accent} strokeWidth={2} />
        {rev && ang.map((a, i) => (
          <g key={i}>
            <line x1={cx} y1={cy} x2={cx + R * Math.cos(a)} y2={cy - R * Math.sin(a)} stroke={C.blue} strokeWidth={1.5} />
            <circle cx={cx + R * Math.cos(a)} cy={cy - R * Math.sin(a)} r={5} fill={C.blue} />
          </g>
        ))}
        <text x={cx} y={cy + R + 40} fontSize={12} fill={C.muted} textAnchor="middle">單位圓上的角是 {m === 1 ? 'x' : `${m}x`}</text>
        {m > 1 && <text x={cx} y={cy + R + 56} fontSize={12} fill={C.muted} textAnchor="middle">x 走一圈，{m}x 轉 {m} 圈</text>}
        <Handle x={cx + R + 18} y={cy - R * k} />
        <PiAxes F={EG} yStep={0.5} yLabel={1} />
        <g clipPath="url(#eg-c)">
          <polyline points={curve(EG, (x) => Math.sin(m * x), 0, 2 * PI, 0.01)} fill="none" stroke={C.navy} strokeWidth={2.4} />
          <line x1={EG.l} y1={Y(EG, k)} x2={EG.r} y2={Y(EG, k)} stroke={C.accent} strokeWidth={2} />
          <line x1={X(EG, 2 * PI)} y1={EG.t} x2={X(EG, 2 * PI)} y2={EG.b} stroke={C.muted} strokeDasharray="4 3" />
          {rev && sols.map((x, i) => (
            <g key={i}>
              <line x1={X(EG, x)} y1={Y(EG, k)} x2={X(EG, x)} y2={Y(EG, 0)} stroke={C.blue} strokeDasharray="3 3" />
              <circle cx={X(EG, x)} cy={Y(EG, k)} r={5.5} fill={C.blue} stroke="#fff" strokeWidth={2} />
            </g>
          ))}
        </g>
        <text x={EG.r} y={EG.t - 10} fontSize={13} fontWeight={700} fill={C.navy} textAnchor="end">y = sin {m === 1 ? 'x' : `${m}x`}</text>
      </g>
    );
  },
  readout: (v) => {
    const { k } = v;
    const m = Math.round(v.m);
    const kt = Number.isInteger(k * 20) ? frac(Math.round(k * 20), 20) : fx(k, 2);
    const rows = [{ label: '方程式', value: `sin ${m === 1 ? 'x' : `${m}x`} = ${kt}，0 ≤ x < 2π` }];
    if (v.rev !== 1) return [...rows, { label: '解', value: '先在上面選答案，再按揭曉' }];
    const sols = eqSols(k, m);
    return [
      ...rows,
      { label: '解的個數', value: `${sols.length} 個`, strong: true },
      { label: '解', value: sols.length ? sols.map((x) => piText(x)).join('、') : '無解（|k| > 1）', strong: true },
    ];
  },
  onDrag: (px, py) => {
    const k = px > 200 ? invY(EG, py) : (EU.cy - py) / EU.R;
    return { k: clamp(Math.round(k * 20) / 20, -1.2, 1.2) };
  },
  dragHint: '上下拖橘色的水平線 y = k',
  mistakes: [
    '只解出 2x = ⟦π|6⟧、⟦5π|6⟧ 就除以 2。2x 的範圍是 0 到 4π，要多寫一圈 ⟦13π|6⟧、⟦17π|6⟧ 再除。',
    '用計算機的 sin⁻¹ 只得到一個角。同一個高度在單位圓上通常有兩個點，第二個是 π − α。',
    '答案沒檢查範圍。最後的 x 要落在題目給的區間裡，超出的要刪掉。',
  ],
  faq: [
    { q: 'cos x = k 的兩個解怎麼找？', a: '換成鉛直線 x = k，和單位圓交於角度 α 和 −α（也就是 2π − α）兩點。' },
    { q: 'sin mx = k 一般有幾個解？', a: '0 < |k| < 1 時，0 ≤ x < 2π 裡有 2m 個解；k = ±1 時有 m 個；|k| > 1 時沒有解。k = 0 時也是 2m 個。' },
  ],
};

export const MATH_BOOK3B_TOOLS: ToolDef[] = [sinusoid, radian, superpose, superposeAnim, ferris, tangent, trigEq];

export { piText, surdText, SFrac, PiAxes, curve, snapPi, gcd };
export type { P2 };
export const BOOK3 = { BOOK, TRACK, TRACK_A };
