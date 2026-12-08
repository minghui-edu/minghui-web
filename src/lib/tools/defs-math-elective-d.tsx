import type { ToolDef, Values } from './types';
import { C } from './types';
import { fx, clamp, X, Y, invX, invY, Plane, Handle, polyline, type Frame } from './defs-math-chapters';
import { Axes, Clip, seq, Label, curve, type P2 } from './defs-math-elective-a';
import { powi, Bars, C2, zs, arg, ComplexAxes, Vec, snapC, CP } from './defs-math-elective-b';

/* 選修數乙下：複數、多項式方程式、線性規劃、隨機變數 10 支 */

const BOOK = '選修數乙下';
const TRACK = '高三下・數乙';

/* ═════════ 1. 共軛複數與絕對值 ═════════ */

const conjugate: ToolDef = {
  slug: 'complex-conjugate-modulus-reflection',
  title: '共軛複數：對實軸翻過去，z × z̄ = |z|²',
  short: '拖動 z，z̄ 是它對實軸的鏡像，|z| 是到原點的距離；z 乘 z̄ 一定是實數 |z|²，分母有理化就靠這個。',
  book: BOOK,
  chapter: '複數',
  track: TRACK,
  seoTitle: '共軛複數互動圖解｜z̄ 是對實軸的對稱點、|z| = √(a² + b²)、z × z̄ = |z|²',
  seoDescription:
    '拖動複數 z = a + bi，看共軛複數 z̄ = a − bi 是對實軸的鏡像，|z| = √(a² + b²) 是到原點的距離。z + z̄ = 2a 在實軸上、z × z̄ = a² + b² = |z|²，用來把 1/(3 + 4i) 化成 a + bi 的形式。附常見錯誤，老師可投影或嵌入上課使用。',
  question: 'z = 3 + 4i，求 z̄、|z|、z × z̄，並把 ⟦1|z⟧ 化成 a + bi 的形式。',
  params: [
    { key: 'x', label: '實部 a', min: -4, max: 4, step: 0.5, hidden: true },
    { key: 'y', label: '虛部 b', min: -4, max: 4, step: 0.5, hidden: true },
  ],
  steps: [
    { title: 'z = 3 + 4i', text: '對應點 (3, 4)，到原點距離 |z| = √⟨9 + 16⟩ = 5。', values: { x: 3, y: 4 } },
    { title: 'z̄ = 3 − 4i', text: '虛部變號，點對實軸翻到 (3, −4)，長度一樣是 5。', values: { x: 3, y: 4 } },
    { title: 'z × z̄ = 25', text: '(3 + 4i)(3 − 4i) = 9 − 16i² = 9 + 16 = 25 = |z|²，虛部消失。', values: { x: 3, y: 4 } },
    { title: '分母有理化', text: '⟦1|3 + 4i⟧ = ⟦3 − 4i|(3 + 4i)(3 − 4i)⟧ = ⟦3|25⟧ − ⟦4|25⟧i。', values: { x: 3, y: 4 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { x, y } = v;
    return (
      <g>
        <Clip id="cj-c" F={CP} />
        <ComplexAxes />
        <g clipPath="url(#cj-c)">
          <line x1={X(CP, x)} y1={Y(CP, y)} x2={X(CP, x)} y2={Y(CP, -y)} stroke={C.muted} strokeDasharray="4 3" />
          <circle cx={X(CP, 0)} cy={Y(CP, 0)} r={X(CP, Math.hypot(x, y)) - X(CP, 0)} fill="none" stroke={C.green} strokeDasharray="5 4" />
          <Vec x={x} y={-y} col={C.red} />
          <Vec x={x} y={y} col={C.blue} w={2.8} />
        </g>
        <Handle x={X(CP, x)} y={Y(CP, y)} label="z" />
        <Label x={X(CP, x) + 8} y={Y(CP, -y) + 16} color={C.red}>z̄</Label>
        <Label x={CP.l + 6} y={CP.t + 16} color={C.green}>綠圓：半徑 |z|</Label>
      </g>
    );
  },
  readout: (v) => {
    const { x, y } = v;
    const m2 = x * x + y * y;
    return [
      { label: 'z、z̄', value: `${zs(x, y)}、${zs(x, -y)}` },
      { label: '|z|', value: `√⟨${fx(x * x, 2)} + ${fx(y * y, 2)}⟩ = ${fx(Math.sqrt(m2), 3)}`, strong: true },
      { label: 'z × z̄', value: `${fx(m2, 2)}（實數）`, strong: true },
      { label: 'z 的倒數', value: m2 < 1e-9 ? 'z = 0 沒有倒數' : `⟦z̄|${fx(m2, 2)}⟧ = ${zs(x / m2, -y / m2)}` },
    ];
  },
  onDrag: (px, py) => {
    const [x, y] = snapC(px, py);
    return { x, y };
  },
  dragHint: '拖藍色的 z',
  mistakes: [
    '把 |3 + 4i| 算成 3 + 4 = 7。絕對值是到原點的距離，√⟨3² + 4²⟩ = 5。',
    '(3 + 4i)(3 − 4i) 展開成 9 − 16 = −7，忘了 i² = −1 會把減號變加號。',
  ],
  faq: [
    { q: 'z̄ 有哪些運算性質？', a: '和的共軛 = 共軛的和，積的共軛 = 共軛的積，|z̄| = |z|，z + z̄ = 2 × 實部。' },
    { q: '什麼時候 z = z̄？', a: '虛部為 0，也就是 z 是實數，點在實軸上。' },
  ],
};

/* ═════════ 2. 極式與幅角 ═════════ */

const polar: ToolDef = {
  slug: 'complex-polar-form-modulus-argument',
  title: '極式：用長度和角度描述複數',
  short: '拖動 z，讀出長度 r 與幅角 θ，寫成 r(cos θ + i sin θ)。特別角 1 + i、−1 + √3 i 這類一定要會換。',
  book: BOOK,
  chapter: '複數',
  track: TRACK,
  seoTitle: '複數極式互動圖解｜a + bi 化成 r(cos θ + i sin θ)，1 + √3 i = 2(cos 60° + i sin 60°)',
  seoDescription:
    '拖動複數 z，看它到原點的距離 r 與和正實軸的夾角 θ（主幅角在 0° 到 360°）。cos θ = a/r、sin θ = b/r，把 1 + √3 i、−1 − i 等常見複數化成極式。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '把 1 + √⟨3⟩i 與 −1 − i 化成極式。',
  params: [
    { key: 'r', label: '長度 r', min: 0.5, max: 4, step: 0.0001, hidden: true },
    { key: 'th', label: '幅角 θ（度）', min: 0, max: 345, step: 15, hidden: true },
  ],
  steps: [
    { title: '1 + √3 i', text: 'r = √⟨1 + 3⟩ = 2，cos θ = ⟦1|2⟧、sin θ = ⟦√⟨3⟩|2⟧，θ = 60°。1 + √⟨3⟩i = 2(cos 60° + i sin 60°)。', values: { r: 2, th: 60 } },
    { title: '−1 − i', text: 'r = √⟨2⟩，點在第三象限，θ = 225°，不是 45°。', values: { r: Math.SQRT2, th: 225 } },
    { title: '純虛數', text: '3i：r = 3、θ = 90°。−2：r = 2、θ = 180°。', values: { r: 3, th: 90 } },
    { title: '第四象限', text: '√⟨3⟩ − i：r = 2，θ = 330°（也可寫 −30°）。', values: { r: 2, th: 330 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { r, th } = v;
    const t = (th * Math.PI) / 180;
    const x = r * Math.cos(t);
    const y = r * Math.sin(t);
    const ar = 0.9;
    return (
      <g>
        <Clip id="pl-c" F={CP} />
        <ComplexAxes />
        <g clipPath="url(#pl-c)">
          <path d={`M ${X(CP, ar)} ${Y(CP, 0)} A ${X(CP, ar) - X(CP, 0)} ${X(CP, ar) - X(CP, 0)} 0 ${th > 180 ? 1 : 0} 0 ${X(CP, ar * Math.cos(t))} ${Y(CP, ar * Math.sin(t))}`} fill="none" stroke={C.green} strokeWidth={2.2} />
          <line x1={X(CP, x)} y1={Y(CP, y)} x2={X(CP, x)} y2={Y(CP, 0)} stroke={C.muted} strokeDasharray="3 3" />
          <line x1={X(CP, x)} y1={Y(CP, y)} x2={X(CP, 0)} y2={Y(CP, y)} stroke={C.muted} strokeDasharray="3 3" />
          <Vec x={x} y={y} col={C.blue} w={2.8} />
        </g>
        <Handle x={X(CP, x)} y={Y(CP, y)} label={`r = ${Math.abs(r - Math.SQRT2) < 0.001 ? '√2' : fx(r, 1)}`} />
        <Label x={X(CP, 1.1 * Math.cos(t / 2))} y={Y(CP, 1.1 * Math.sin(t / 2))} color={C.green}>θ = {th}°</Label>
      </g>
    );
  },
  readout: (v) => {
    const { r, th } = v;
    const t = (th * Math.PI) / 180;
    return [
      { label: 'a + bi', value: zs(r * Math.cos(t), r * Math.sin(t)), strong: true },
      { label: '極式', value: `${Math.abs(r - Math.SQRT2) < 0.001 ? '√⟨2⟩' : fx(r, 1)}(cos ${th}° + i sin ${th}°)`, strong: true },
      { label: 'cos θ、sin θ', value: `⟦a|r⟧ = ${fx(Math.cos(t), 3)}、⟦b|r⟧ = ${fx(Math.sin(t), 3)}` },
    ];
  },
  onDrag: (px, py) => {
    const x = invX(CP, px);
    const y = invY(CP, py);
    const d = Math.hypot(x, y);
    const r = Math.abs(d - Math.SQRT2) < 0.15 ? Math.SQRT2 : clamp(Math.round(d * 2) / 2, 0.5, 4);
    let th = Math.round(arg(x, y) / 15) * 15;
    if (th >= 360) th = 0;
    return { r, th };
  },
  dragHint: '拖藍色的點，長度每 0.5、角度每 15° 吸附',
  mistakes: [
    '用 tan θ = ⟦b|a⟧ 直接按計算機，沒看象限。−1 − i 的 tan θ = 1，但角度是 225° 不是 45°。',
    '把 2(cos 60° − i sin 60°) 當成極式。標準極式中間一定是加號，這個要改寫成 2(cos 300° + i sin 300°)。',
  ],
  faq: [
    { q: '極式有什麼好處？', a: '乘除和次方變簡單：長度相乘、角度相加，n 次方用棣美弗定理。' },
    { q: '幅角一定要在 0° 到 360° 嗎？', a: '主幅角規定在 0 ≤ θ < 2π；寫成其他角度加減 360° 也表示同一個複數。' },
  ],
};

/* ═════════ 3. i 的次方：每 4 次一循環 ═════════ */

const IP: Frame = { l: 120, r: 420, t: 30, b: 330, x0: -1.6, x1: 1.6, y0: -1.6, y1: 1.6 };

const powersI: ToolDef = {
  slug: 'powers-of-i-cycle-every-four',
  title: 'i 的次方：每乘一次 i 轉 90°，四次回到原點',
  short: '按播放看 i、i²、i³、i⁴⋯在單位圓上一格一格轉，每 4 次一循環。先猜 i²⁰²⁷ 是多少。',
  book: BOOK,
  chapter: '複數',
  track: TRACK,
  seoTitle: 'i 的次方互動圖解｜i、−1、−i、1 每四次循環，i²⁰²⁷ 怎麼算',
  seoDescription:
    '每乘一次 i 就在複數平面逆時針轉 90°：i¹ = i、i² = −1、i³ = −i、i⁴ = 1，然後重複。按播放看次方在單位圓的四個點之間轉動，用指數除以 4 的餘數算 i²⁰²⁷ = −i。先猜再揭曉，附常見錯誤，老師可投影或嵌入上課使用。',
  question: '求 i²⁰²⁷ 與 1 + i + i² + ⋯ + i²⁰²⁷。',
  guess: { prompt: 'i²⁰²⁷ 等於多少？', options: ['1', 'i', '−1', '−i'], answer: 3, reveal: 'rev' },
  params: [
    { key: 'n', label: '次方 n', min: 0, max: 12, step: 1, play: 6, smooth: false },
    { key: 'rev', label: '揭曉', min: 0, max: 1, step: 1, kind: 'toggle', hidden: true },
  ],
  steps: [
    { title: '先猜', text: '2027 很大，不可能一個個乘。先選答案。', values: { n: 1, rev: 0 } },
    { title: 'i² = −1', text: '乘第二次 i，從 i 轉到 −1。', values: { n: 2, rev: 0 } },
    { title: 'i⁴ = 1：回到起點', text: '四次轉了 360°。之後每 4 次重複一次。', values: { n: 4, rev: 0 } },
    { title: 'i²⁰²⁷', text: '2027 = 4 × 506 + 3，i²⁰²⁷ = i³ = −i。', values: { n: 7, rev: 1 } },
    { title: '連續四項和為 0', text: 'i + i² + i³ + i⁴ = i − 1 − i + 1 = 0。1 + i + ⋯ + i²⁰²⁷ 共 2028 項，剛好 507 組，和為 0。', values: { n: 12, rev: 1 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { n } = v;
    const pts: P2[] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    const names = ['1', 'i', '−1', '−i'];
    const cur = n % 4;
    const arcs: P2[] = [];
    for (let s = 0; s <= n; s += 0.05) arcs.push([X(IP, (1 + s * 0.04) * Math.cos((s * Math.PI) / 2) * 0.55), Y(IP, (1 + s * 0.04) * Math.sin((s * Math.PI) / 2) * 0.55)]);
    return (
      <g>
        <Plane F={IP} step={1} label={1} xName="實軸" yName="虛軸" />
        <circle cx={X(IP, 0)} cy={Y(IP, 0)} r={X(IP, 1) - X(IP, 0)} fill="none" stroke={C.muted} strokeDasharray="4 3" />
        {n > 0 && <polyline points={polyline(arcs)} fill="none" stroke={C.green} strokeWidth={2} />}
        {pts.map(([x, y], i) => (
          <g key={i}>
            <circle cx={X(IP, x)} cy={Y(IP, y)} r={i === cur ? 9 : 6} fill={i === cur ? C.accent : C.navy} />
            <text x={X(IP, x * 1.3)} y={Y(IP, y * 1.3) + 5} fontSize={15} fontWeight={700} fill={C.navy} textAnchor="middle">{names[i]}</text>
          </g>
        ))}
        <Label x={IP.r + 10} y={IP.t + 30} size={15}>i 的 {n} 次方</Label>
        <Label x={IP.r + 10} y={IP.t + 54} size={15} color={C.accent}>= {names[cur]}</Label>
      </g>
    );
  },
  readout: (v) => {
    const { n, rev } = v;
    const names = ['1', 'i', '−1', '−i'];
    return [
      { label: `i 的 ${n} 次方`, value: `${n} ÷ 4 餘 ${n % 4}，等於 ${names[n % 4]}`, strong: true },
      { label: 'i²⁰²⁷', value: rev ? '2027 ÷ 4 餘 3，i²⁰²⁷ = i³ = −i' : '先猜再揭曉', strong: true },
    ];
  },
  mistakes: [
    '把 i²⁰²⁷ 的餘數當成次方以外的東西，例如算成 2027 ÷ 4 的商。看的是餘數。',
    '以為 i⁰ 沒有意義。任何非零數的 0 次方都是 1，i⁰ = 1。',
  ],
  faq: [
    { q: '負次方呢？', a: 'i⁻¹ = ⟦1|i⟧ = −i，相當於順時針轉 90°。一樣每 4 次循環。' },
    { q: '(1 + i)ⁿ 怎麼算？', a: '先算 (1 + i)² = 2i，再用這個往上乘，例如 (1 + i)⁸ = (2i)⁴ = 16。' },
  ],
};

/* ═════════ 4. 三次方程式的三個根 ═════════ */

const CU: Frame = { l: 40, r: 270, t: 30, b: 330, x0: -3, x1: 3, y0: -6, y1: 6 };
const CC: Frame = { l: 305, r: 525, t: 70, b: 290, x0: -3, x1: 3, y0: -3, y1: 3 };
const cbrt = (t: number) => Math.sign(t) * Math.abs(t) ** (1 / 3);
function cubicRoots(k: number): P2[] {
  // x³ − 3x + k = 0
  if (Math.abs(k) <= 2) {
    const phi = Math.acos(-k / 2);
    return [0, 1, 2].map((m) => [2 * Math.cos(phi / 3 - (2 * Math.PI * m) / 3), 0] as P2);
  }
  const s = Math.sqrt((k * k) / 4 - 1);
  const u = cbrt(-k / 2 + s);
  const w = cbrt(-k / 2 - s);
  return [[u + w, 0], [-(u + w) / 2, (Math.sqrt(3) / 2) * (u - w)], [-(u + w) / 2, -(Math.sqrt(3) / 2) * (u - w)]];
}

const cubicComplex: ToolDef = {
  slug: 'cubic-equation-real-and-complex-roots',
  title: '三次方程式一定有三個根：看不見的兩個跑到虛數',
  short: '左邊 y = x³ − 3x + k，右邊三個根畫在複數平面。拉 k 讓圖形上下移，兩個實根撞在一起後分開成一對共軛虛根。',
  book: BOOK,
  chapter: '多項式方程式',
  track: TRACK,
  seoTitle: '三次方程式的根互動圖解｜x³ − 3x + k = 0 三實根、重根、一實根兩虛根',
  seoDescription:
    '把 y = x³ − 3x + k 和它的三個根並排。−2 < k < 2 時圖形和 x 軸交三點，三個實根；k = ±2 時有重根；|k| > 2 時只交一點，另外兩根變成共軛虛根，在複數平面上下對稱。代數基本定理保證三次方程式恰有三個根。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '討論 x³ − 3x + k = 0 的實根個數，並說明 |k| > 2 時其餘的根在哪裡。',
  params: [{ key: 'k', label: '常數 k', min: -4, max: 4, step: 0.1 }],
  steps: [
    { title: 'k = 0：三個實根', text: 'x³ − 3x = x(x² − 3) = 0，根 0、±√⟨3⟩，都在實軸上。', values: { k: 0 } },
    { title: 'k = 2：重根', text: '極小值剛好碰到 x 軸，(x − 1)²(x + 2) = 0，1 是重根。', values: { k: 2 } },
    { title: 'k = 3：一實兩虛', text: '圖形只和 x 軸交一次，另外兩根變成 a ± bi，在複數平面上下對稱。', values: { k: 3 } },
    { title: '根的和永遠是 0', text: 'x² 的係數是 0，三根和 = 0。右圖三點的重心一直在原點。', values: { k: -3 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { k } = v;
    const roots = cubicRoots(k);
    return (
      <g>
        <Clip id="cu-c" F={CU} />
        <Plane F={CU} step={1} label={2} />
        <g clipPath="url(#cu-c)">
          <polyline points={curve(CU, (x) => x * x * x - 3 * x + k)} fill="none" stroke={C.navy} strokeWidth={2.6} />
          {roots.filter(([, y]) => Math.abs(y) < 1e-6).map(([x], i) => <circle key={i} cx={X(CU, x)} cy={Y(CU, 0)} r={5.5} fill={C.accent} />)}
        </g>
        <text x={(CU.l + CU.r) / 2} y={CU.t - 10} fontSize={13} fontWeight={700} fill={C.navy} textAnchor="middle">y = x³ − 3x {k < 0 ? '−' : '+'} {fx(Math.abs(k), 1)}</text>
        <Plane F={CC} step={1} label={1} xName="實" yName="虛" />
        <text x={(CC.l + CC.r) / 2} y={CC.t - 14} fontSize={13} fontWeight={700} fill={C.navy} textAnchor="middle">三個根在複數平面</text>
        {roots.map(([x, y], i) => <circle key={i} cx={X(CC, x)} cy={Y(CC, y)} r={6} fill={Math.abs(y) < 1e-6 ? C.accent : C.blue} />)}
      </g>
    );
  },
  readout: (v) => {
    const roots = cubicRoots(v.k);
    const nReal = roots.filter(([, y]) => Math.abs(y) < 1e-6).length;
    return [
      { label: '三個根', value: roots.map(([x, y]) => zs(Number(x.toFixed(3)), Number(y.toFixed(3)))).join('、'), strong: true },
      { label: '實根個數', value: Math.abs(Math.abs(v.k) - 2) < 1e-6 ? '3 個（有重根）' : `${nReal} 個`, strong: true },
      { label: '根與係數', value: '三根和 = 0，三根積 = −k' },
    ];
  },
  mistakes: [
    '說「|k| > 2 時方程式只有一個根」。在實數裡只有一個，在複數裡永遠有三個。',
    '忘了重根要算兩次。k = 2 時根是 1、1、−2。',
  ],
  faq: [
    { q: '實係數三次方程式一定有實根嗎？', a: '一定有。虛根成對出現，三個根裡最多兩個虛根，至少剩一個實根。' },
    { q: '判別實根個數的捷徑？', a: '看極大值與極小值的正負：異號有三實根，其中一個為 0 有重根，同號只有一實根。' },
  ],
};

/* ═════════ 5. 有理根檢驗 ═════════ */

const RR: Frame = { l: 40, r: 500, t: 20, b: 300, x0: -2.5, x1: 2.5, y0: -6, y1: 6 };
const CANDS = [-2, -1, -0.5, 0.5, 1, 2];
const pR = (x: number) => 2 * x * x * x - 3 * x * x - 3 * x + 2;
const candText = (c: number) => (Number.isInteger(c) ? `${c < 0 ? '−' : ''}${Math.abs(c)}` : `${c < 0 ? '−' : ''}⟦1|2⟧`);

const rationalRoot: ToolDef = {
  slug: 'rational-root-theorem-test-candidates',
  title: '有理根檢驗：先列候選，再一個個代',
  short: '2x³ − 3x² − 3x + 2 = 0 的有理根只可能是 ±1、±2、±0.5。拉桿一個個試，f(c) = 0 的就是根，打勾的會留在圖上。',
  book: BOOK,
  chapter: '多項式方程式',
  track: TRACK,
  seoTitle: '有理根檢驗互動圖解｜2x³ − 3x² − 3x + 2 = 0 的候選根 ±1、±2、±1/2',
  seoDescription:
    '整係數方程式的有理根 q/p，p 整除首項係數、q 整除常數項。2x³ − 3x² − 3x + 2 = 0 的候選是 ±1、±2、±1/2，一個個代進去，f(−1) = 0、f(2) = 0、f(1/2) = 0，三個根全部找到，再用因式分解驗證。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '解方程式 2x³ − 3x² − 3x + 2 = 0。',
  params: [{ key: 'i', label: '試第幾個候選', min: 0, max: 5, step: 1, smooth: false, ticks: [0, 1, 2, 3, 4, 5], tickLabel: (n) => ['−2', '−1', '−½', '½', '1', '2'][n] ?? '' }],
  steps: [
    { title: '列候選', text: '首項係數 2 的因數 1、2，常數 2 的因數 1、2。有理根只可能是 ±1、±2、±⟦1|2⟧。', values: { i: 0 } },
    { title: '試 −1', text: 'f(−1) = −2 − 3 + 3 + 2 = 0，−1 是根，x + 1 是因式。', values: { i: 1 } },
    { title: '試 1', text: 'f(1) = 2 − 3 − 3 + 2 = −2 ≠ 0，不是根。', values: { i: 4 } },
    { title: '試 2 和二分之一', text: 'f(2) = 16 − 12 − 6 + 2 = 0，f(⟦1|2⟧) = 0。所以 2x³ − 3x² − 3x + 2 = (x + 1)(x − 2)(2x − 1)。', values: { i: 5 } },
  ],
  viewBox: [540, 330],
  render: (v) => {
    const c = CANDS[v.i];
    const y = pR(c);
    return (
      <g>
        <Clip id="rr-c" F={RR} />
        <Plane F={RR} step={0.5} label={1} />
        <g clipPath="url(#rr-c)">
          <polyline points={curve(RR, pR)} fill="none" stroke={C.navy} strokeWidth={2.6} />
          <line x1={X(RR, c)} y1={Y(RR, 0)} x2={X(RR, c)} y2={Y(RR, y)} stroke={Math.abs(y) < 1e-9 ? C.green : C.red} strokeWidth={2.4} strokeDasharray="4 3" />
        </g>
        {CANDS.map((t) => (
          <g key={t}>
            <circle cx={X(RR, t)} cy={Y(RR, 0)} r={4} fill={Math.abs(pR(t)) < 1e-9 && CANDS.indexOf(t) <= v.i ? C.green : C.muted} />
          </g>
        ))}
        <Handle x={X(RR, c)} y={Y(RR, clamp(y, -5.8, 5.8))} label={`f(${c}) = ${fx(y, 2)}`} dx={c > 1 ? -110 : 12} />
        <Label x={RR.l + 10} y={RR.t + 18} color={Math.abs(y) < 1e-9 ? C.green : C.red}>{Math.abs(y) < 1e-9 ? `x = ${c} 是根` : `x = ${c} 不是根`}</Label>
      </g>
    );
  },
  readout: (v) => {
    const c = CANDS[v.i];
    return [
      { label: '候選', value: '±1、±2、±⟦1|2⟧' },
      { label: `f(${candText(c)})`, value: `${fx(pR(c), 3)}${Math.abs(pR(c)) < 1e-9 ? '，是根' : '，不是根'}`, strong: true },
      { label: '因式分解', value: '(x + 1)(x − 2)(2x − 1)', strong: true },
    ];
  },
  onDrag: (px) => {
    const x = invX(RR, px);
    let best = 0;
    CANDS.forEach((c, i) => {
      if (Math.abs(c - x) < Math.abs(CANDS[best] - x)) best = i;
    });
    return { i: best };
  },
  dragHint: '左右拖，會吸到最近的候選',
  mistakes: [
    '候選只列正的。正負都要試，這題 −1 就是根。',
    '把分母、分子放反：有理根 ⟦q|p⟧ 的分子 q 整除常數項、分母 p 整除首項係數。',
  ],
  faq: [
    { q: '找到一個根之後呢？', a: '用綜合除法除掉那個一次因式，剩下二次式再用公式解或十字交乘。' },
    { q: '候選都不是根怎麼辦？', a: '表示沒有有理根，根可能是無理數或虛數，要用勘根定理估位置或其他方法。' },
  ],
};

/* ═════════ 線性規劃共用 ═════════ */

const LP: Frame = { l: 50, r: 380, t: 20, b: 340, x0: -0.5, x1: 9.5, y0: -0.5, y1: 9.5 };
const lineThrough = (F: Frame, a: number, b: number, c: number, col: string, w = 2) => {
  // ax + by = c
  const pts: P2[] = [];
  if (Math.abs(b) > 1e-9) {
    pts.push([F.x0, (c - a * F.x0) / b], [F.x1, (c - a * F.x1) / b]);
  } else {
    pts.push([c / a, F.y0], [c / a, F.y1]);
  }
  return <line x1={X(F, pts[0][0])} y1={Y(F, pts[0][1])} x2={X(F, pts[1][0])} y2={Y(F, pts[1][1])} stroke={col} strokeWidth={w} />;
};

/* ═════════ 6. 頂點法 ═════════ */

const VX: P2[] = [[0, 0], [6, 0], [4, 2], [0, 4]];

const vertexMethod: ToolDef = {
  slug: 'linear-programming-vertex-method-table',
  title: '線性規劃頂點法：最大值一定在頂點',
  short: '可行解區域是四邊形，拉目標函數 ax + by 的係數，右邊列表算每個頂點的值，最大的那個就是答案；係數比改變，最佳頂點會換。',
  book: BOOK,
  chapter: '線性規劃',
  track: TRACK,
  seoTitle: '線性規劃頂點法互動圖解｜x + y ≤ 6、x + 2y ≤ 8 的可行解區域，目標函數 3x + 4y 的最大值',
  seoDescription:
    '限制條件 x ≥ 0、y ≥ 0、x + y ≤ 6、x + 2y ≤ 8 圍出四邊形可行解區域，頂點 (0, 0)、(6, 0)、(4, 2)、(0, 4)。調整目標函數 ax + by 的係數，表格列出每個頂點的值，最大值出現在頂點；目標線和某條邊平行時，整條邊都是最佳解。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '在 x ≥ 0、y ≥ 0、x + y ≤ 6、x + 2y ≤ 8 的條件下，求 3x + 4y 的最大值。',
  params: [
    { key: 'a', label: 'x 的係數 a', min: 0, max: 6, step: 1, smooth: false },
    { key: 'b', label: 'y 的係數 b', min: 0, max: 6, step: 1, smooth: false },
  ],
  steps: [
    { title: '畫可行解區域', text: '四條不等式圍成四邊形，頂點 (0, 0)、(6, 0)、(4, 2)、(0, 4)。(4, 2) 是 x + y = 6 與 x + 2y = 8 的交點。', values: { a: 3, b: 4 } },
    { title: '3x + 4y：代頂點', text: '0、18、20、16。最大 20 在 (4, 2)。', values: { a: 3, b: 4 } },
    { title: '1x + 3y', text: 'y 的係數變大，最佳頂點換成 (0, 4)，值 12。', values: { a: 1, b: 3 } },
    { title: '和邊平行', text: 'x + y 在 (6, 0) 和 (4, 2) 都是 6，整條邊上每一點都是最大值。', values: { a: 1, b: 1 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { a, b } = v;
    const vals = VX.map(([x, y]) => a * x + b * y);
    const mx = Math.max(...vals);
    return (
      <g>
        <Clip id="vm-c" F={LP} />
        <Plane F={LP} step={1} label={2} />
        <g clipPath="url(#vm-c)">
          <polygon points={polyline(VX.map(([x, y]) => [X(LP, x), Y(LP, y)]))} fill={C.blueSoft} stroke={C.blue} strokeWidth={1.6} />
          {lineThrough(LP, 1, 1, 6, C.muted, 1)}
          {lineThrough(LP, 1, 2, 8, C.muted, 1)}
          {(a || b) && lineThrough(LP, a, b, mx, C.accent, 2.4)}
        </g>
        {VX.map(([x, y], i) => <circle key={i} cx={X(LP, x)} cy={Y(LP, y)} r={vals[i] === mx ? 7 : 5} fill={vals[i] === mx ? C.accent : C.navy} />)}
        <text x={398} y={40} fontSize={14} fontWeight={700} fill={C.navy}>頂點代入 {a}x + {b}y</text>
        {VX.map(([x, y], i) => (
          <text key={i} x={398} y={70 + i * 28} fontSize={14} fontWeight={vals[i] === mx ? 700 : 400} fill={vals[i] === mx ? C.accent : C.navy}>
            ({x}, {y})：{vals[i]}{vals[i] === mx ? ' 最大' : ''}
          </text>
        ))}
        <Label x={X(LP, 6.3)} y={Y(LP, 0.2)} size={11} color={C.muted}>x + y = 6</Label>
        <Label x={X(LP, 0.3)} y={Y(LP, 4.4)} size={11} color={C.muted}>x + 2y = 8</Label>
      </g>
    );
  },
  readout: (v) => {
    const { a, b } = v;
    const vals = VX.map(([x, y]) => a * x + b * y);
    const mx = Math.max(...vals);
    const at = VX.filter((_, i) => vals[i] === mx).map(([x, y]) => `(${x}, ${y})`);
    return [
      { label: '最大值', value: `${mx}`, strong: true },
      { label: '發生在', value: at.length > 1 ? `${at.join('、')} 之間的整條邊` : at[0], strong: true },
      { label: '最小值', value: `${Math.min(...vals)}（在 (0, 0)）` },
    ];
  },
  mistakes: [
    '交點算錯就全錯。(4, 2) 要解聯立 x + y = 6、x + 2y = 8，不能用看的估。',
    '把不在可行區域裡的交點也拿來代，例如 x + 2y = 8 和 x 軸的交點 (8, 0) 不滿足 x + y ≤ 6。',
  ],
  faq: [
    { q: '為什麼最大值在頂點？', a: '目標函數是一次式，等值線是一組平行線，往外推最後離開區域時碰到的一定是頂點（或一整條邊）。' },
    { q: '可行解區域沒有封閉呢？', a: '可能沒有最大值。要看目標線往哪個方向推時區域是否無限延伸。' },
  ],
};

/* ═════════ 7. 整數解：最佳解不一定在頂點附近 ═════════ */

const IN: Frame = { l: 50, r: 380, t: 20, b: 340, x0: -0.5, x1: 6.5, y0: -0.5, y1: 6.5 };
const INV: P2[] = [[0, 0], [4, 0], [2.4, 2.4], [0, 4]];
const feasible = (x: number, y: number) => x >= 0 && y >= 0 && 2 * x + 3 * y <= 12 && 3 * x + 2 * y <= 12;

const integerLP: ToolDef = {
  slug: 'linear-programming-integer-solutions-lattice',
  title: '整數解的線性規劃：最佳整數點不一定在頂點旁邊',
  short: '只能用整數（例如人數、台數）時，最佳頂點 (2.4, 2.4) 不能用。按播放把目標線 5x + 4y = k 往外推，最後碰到的整數點才是答案。',
  book: BOOK,
  chapter: '線性規劃',
  track: TRACK,
  seoTitle: '線性規劃整數解互動圖解｜2x + 3y ≤ 12、3x + 2y ≤ 12，5x + 4y 的最大整數解',
  seoDescription:
    '可行解區域頂點 (0, 0)、(4, 0)、(2.4, 2.4)、(0, 4)，5x + 4y 的最大值 21.6 在 (2.4, 2.4)。題目要整數解時，把目標線 5x + 4y = k 往外推，看最後一個碰到的格子點：(4, 0) 得 20，比直接取 (2, 2) 的 18 還大。附常見錯誤，老師可投影或嵌入上課使用。',
  question: 'x、y 為非負整數，2x + 3y ≤ 12、3x + 2y ≤ 12，求 5x + 4y 的最大值。',
  params: [{ key: 'k', label: '目標線 5x + 4y = k', min: 0, max: 22, step: 0.1, play: 8 }],
  steps: [
    { title: '先不管整數', text: '頂點 (2.4, 2.4) 給 5 × 2.4 + 4 × 2.4 = 21.6，最大。', values: { k: 21.6 } },
    { title: '直接取整數', text: '把 (2.4, 2.4) 改成 (2, 2)，得到 18。這不一定最好。', values: { k: 18 } },
    { title: '把線往回拉', text: 'k 從 21.6 往下，第一個碰到的可行格子點是 (4, 0)，值 20。', values: { k: 20 } },
    { title: '檢查', text: '(3, 1)：19；(2, 2)：18；(1, 3)：17；(4, 0)：20。最大整數解是 20。', values: { k: 20 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { k } = v;
    const pts: { x: number; y: number; ok: boolean; val: number }[] = [];
    for (let x = 0; x <= 6; x++) for (let y = 0; y <= 6; y++) pts.push({ x, y, ok: feasible(x, y), val: 5 * x + 4 * y });
    const best = Math.max(...pts.filter((p) => p.ok).map((p) => p.val));
    return (
      <g>
        <Clip id="in-c" F={IN} />
        <Plane F={IN} step={1} label={1} />
        <g clipPath="url(#in-c)">
          <polygon points={polyline(INV.map(([x, y]) => [X(IN, x), Y(IN, y)]))} fill={C.blueSoft} stroke={C.blue} strokeWidth={1.6} />
          {lineThrough(IN, 5, 4, k, C.accent, 2.4)}
        </g>
        {pts.map((p) => (
          <circle key={`${p.x}-${p.y}`} cx={X(IN, p.x)} cy={Y(IN, p.y)} r={p.ok && p.val >= k - 1e-9 ? 7 : p.ok ? 4.5 : 2.5} fill={!p.ok ? C.muted : p.val === best && p.val >= k - 1e-9 ? C.green : p.val >= k - 1e-9 ? C.accent : C.navy} opacity={p.ok ? 1 : 0.4} />
        ))}
        <circle cx={X(IN, 2.4)} cy={Y(IN, 2.4)} r={5} fill="#fff" stroke={C.red} strokeWidth={2} />
        <Label x={X(IN, 2.4) + 8} y={Y(IN, 2.4) - 8} color={C.red} size={12}>(2.4, 2.4)</Label>
        <text x={398} y={40} fontSize={14} fontWeight={700} fill={C.navy}>可行的整數點</text>
        {[[4, 0], [3, 1], [2, 2], [1, 3], [0, 4]].map(([x, y], i) => (
          <text key={i} x={398} y={68 + i * 26} fontSize={14} fill={5 * x + 4 * y === best ? C.green : C.navy} fontWeight={5 * x + 4 * y === best ? 700 : 400}>
            ({x}, {y})：{5 * x + 4 * y}
          </text>
        ))}
      </g>
    );
  },
  readout: (v) => {
    const { k } = v;
    const on: string[] = [];
    for (let x = 0; x <= 6; x++) for (let y = 0; y <= 6; y++) if (feasible(x, y) && 5 * x + 4 * y >= k - 1e-9) on.push(`(${x}, ${y})`);
    return [
      { label: `5x + 4y ≥ ${fx(k, 1)} 的可行整數點`, value: on.length ? on.join('、') : '沒有了', strong: true },
      { label: '整數最大值', value: '20，在 (4, 0)', strong: true },
      { label: '不限整數的最大值', value: '21.6，在 (2.4, 2.4)' },
    ];
  },
  mistakes: [
    '把非整數頂點四捨五入或直接去掉小數就當答案。(2, 2) 只得 18，真正的最大整數解是 (4, 0) 的 20。',
    '四捨五入成 (2, 3) 卻沒檢查限制，2 × 2 + 3 × 3 = 13 > 12，根本不可行。',
  ],
  faq: [
    { q: '整數解怎麼找最快？', a: '從最佳頂點附近開始，把目標線往回平移，同時列出線附近的格子點一一代入比較。' },
    { q: '什麼題目要整數解？', a: '人數、車輛數、產品件數這類不能分割的量。' },
  ],
};

/* ═════════ 8. 最小成本：調配問題 ═════════ */

const MC: Frame = { l: 50, r: 380, t: 20, b: 340, x0: -0.5, x1: 10, y0: -0.5, y1: 10 };
const MCV: P2[] = [[0, 9], [2, 3], [8, 0]];

const minCost: ToolDef = {
  slug: 'linear-programming-minimum-cost-diet-mix',
  title: '最小成本調配：價格一變，最省的買法就換',
  short: '甲、乙兩種飼料要湊足蛋白質與維生素，可行區域往右上無限延伸。拉甲的單價，最省錢的頂點會從 (8, 0) 換到 (2, 3) 再換到 (0, 9)。',
  book: BOOK,
  chapter: '線性規劃',
  track: TRACK,
  seoTitle: '線性規劃最小成本互動圖解｜x + 2y ≥ 8、3x + y ≥ 9 的調配問題與價格改變',
  seoDescription:
    '甲飼料每包含蛋白質 1、維生素 3，乙飼料含蛋白質 2、維生素 1，至少需要蛋白質 8、維生素 9。可行解區域沒有上界，最小成本發生在頂點 (0, 9)、(2, 3)、(8, 0) 之一。拉動甲的單價，看最省的買法如何改變。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '甲飼料每包含蛋白質 1 單位、維生素 3 單位，乙飼料含蛋白質 2 單位、維生素 1 單位。至少需要蛋白質 8、維生素 9 單位。甲每包 3 元、乙每包 2 元，各買幾包最省？',
  params: [
    { key: 'p', label: '甲的單價（元）', min: 0.5, max: 8, step: 0.5 },
    { key: 'k', label: '成本線往外推', min: 0, max: 1, step: 0.01, play: 4, fmt: (n) => (n > 0.99 ? '碰到最省' : '推進中') },
  ],
  steps: [
    { title: '區域往右上延伸', text: 'x + 2y ≥ 8、3x + y ≥ 9 是「大於」，可行區在兩條線的右上方，沒有封閉。', values: { p: 3, k: 0.4 } },
    { title: '甲 3 元、乙 2 元', text: '成本 3x + 2y：(0, 9) 18、(2, 3) 12、(8, 0) 24。買甲 2 包、乙 3 包最省，12 元。', values: { p: 3, k: 1 } },
    { title: '甲變便宜', text: '甲 0.5 元：(8, 0) 只要 4 元，全部買甲最省。', values: { p: 0.5, k: 1 } },
    { title: '甲變很貴', text: '甲 8 元：(0, 9) 18 元最省，全部買乙。', values: { p: 8, k: 1 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const { p, k } = v;
    const vals = MCV.map(([x, y]) => p * x + 2 * y);
    const mn = Math.min(...vals);
    const level = mn * (0.3 + 0.7 * k);
    return (
      <g>
        <Clip id="mc-c" F={MC} />
        <Plane F={MC} step={1} label={2} />
        <g clipPath="url(#mc-c)">
          <polygon points={polyline([[X(MC, 0), Y(MC, 10)], [X(MC, 0), Y(MC, 9)], [X(MC, 2), Y(MC, 3)], [X(MC, 8), Y(MC, 0)], [X(MC, 10), Y(MC, 0)], [X(MC, 10), Y(MC, 10)]])} fill={C.blueSoft} stroke="none" />
          {lineThrough(MC, 1, 2, 8, C.blue, 1.6)}
          {lineThrough(MC, 3, 1, 9, C.blue, 1.6)}
          {lineThrough(MC, p, 2, level, C.accent, 2.4)}
        </g>
        {MCV.map(([x, y], i) => <circle key={i} cx={X(MC, x)} cy={Y(MC, y)} r={vals[i] === mn ? 7 : 5} fill={vals[i] === mn ? C.green : C.navy} />)}
        <text x={398} y={40} fontSize={14} fontWeight={700} fill={C.navy}>成本 {fx(p, 1)}x + 2y</text>
        {MCV.map(([x, y], i) => (
          <text key={i} x={398} y={70 + i * 28} fontSize={14} fill={vals[i] === mn ? C.green : C.navy} fontWeight={vals[i] === mn ? 700 : 400}>
            ({x}, {y})：{fx(vals[i], 1)} 元{vals[i] === mn ? ' 最省' : ''}
          </text>
        ))}
        <text x={398} y={170} fontSize={12} fill={C.muted}>x：甲的包數</text>
        <text x={398} y={188} fontSize={12} fill={C.muted}>y：乙的包數</text>
      </g>
    );
  },
  readout: (v) => {
    const { p } = v;
    const vals = MCV.map(([x, y]) => p * x + 2 * y);
    const mn = Math.min(...vals);
    const at = MCV.filter((_, i) => Math.abs(vals[i] - mn) < 1e-9).map(([x, y]) => `甲 ${x} 包、乙 ${y} 包`);
    return [
      { label: '最小成本', value: `${fx(mn, 1)} 元`, strong: true },
      { label: '買法', value: at.join(' 或 '), strong: true },
      { label: '限制', value: '蛋白質 x + 2y ≥ 8，維生素 3x + y ≥ 9' },
    ];
  },
  mistakes: [
    '把「至少」寫成 ≤，可行區域畫到另一邊。需要量至少多少，是 ≥。',
    '區域沒有封閉就以為沒有答案。求最小值時，成本線從原點往外推，第一個碰到的頂點就是答案。',
  ],
  faq: [
    { q: '價格比在什麼範圍時 (2, 3) 最省？', a: '成本線斜率要介於兩條限制線之間：⟦1|2⟧ ≤ ⟦p|2⟧ ≤ 3，也就是 1 ≤ p ≤ 6。' },
    { q: '這種題目的步驟？', a: '設變數、列限制不等式、畫可行區、找頂點、代入目標函數比較，最後檢查要不要整數。' },
  ],
};

/* ═════════ 9. 隨機變數的線性變換 ═════════ */

const LT: Frame = { l: 50, r: 500, t: 40, b: 300, x0: 0, x1: 110, y0: 0, y1: 0.5 };
const XS = [2, 4, 6, 8, 10];
const XP = [0.1, 0.2, 0.4, 0.2, 0.1];

const linearTransform: ToolDef = {
  slug: 'random-variable-linear-transformation-mean-variance',
  title: '隨機變數 aX + b：平均跟著變，標準差只乘 |a|',
  short: '小考成績 X 乘 a 再加 b 調分。拉 a、b，看長條圖平移與伸縮：E 變成 aE + b，σ 只乘 |a|，加分不改變分散程度。',
  book: BOOK,
  chapter: '隨機變數',
  track: TRACK,
  seoTitle: '隨機變數線性變換互動圖解｜E(aX + b) = aE(X) + b、Var(aX + b) = a²Var(X)，成績調分',
  seoDescription:
    '小考成績 X 取 2、4、6、8、10 分，E(X) = 6、σ = √4.8。調分成 Y = aX + b：拉 b 整個分布平移，平均加 b、標準差不變；拉 a 分布伸縮，平均乘 a、標準差乘 |a|。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '小考成績 X 的期望值 6、標準差 √⟨4.8⟩。調分 Y = 10X + 10，求 E(Y) 與 Y 的標準差。',
  params: [
    { key: 'a', label: '乘以 a', min: 1, max: 10, step: 0.5 },
    { key: 'b', label: '加上 b', min: 0, max: 40, step: 1 },
  ],
  steps: [
    { title: '原始成績', text: 'E(X) = 6，Var(X) = E(X²) − 36 = 40.8 − 36 = 4.8。', values: { a: 1, b: 0 } },
    { title: '每人加 20 分', text: '整個分布往右搬 20，平均 26，標準差不變。', values: { a: 1, b: 20 } },
    { title: '乘 10 再加 10', text: 'E(Y) = 10 × 6 + 10 = 70，σ_Y = 10 × √⟨4.8⟩ ≈ 21.9。', values: { a: 10, b: 10 } },
    { title: '變異數乘 a²', text: 'Var(Y) = 100 × 4.8 = 480，開根號就是 σ_Y。', values: { a: 10, b: 10 } },
  ],
  viewBox: [540, 330],
  render: (v) => {
    const { a, b } = v;
    const ys = XS.map((x) => a * x + b);
    const E = a * 6 + b;
    const sd = a * Math.sqrt(4.8);
    return (
      <g>
        <rect x={X(LT, clamp(E - sd, 0, 110))} y={LT.t} width={X(LT, clamp(E + sd, 0, 110)) - X(LT, clamp(E - sd, 0, 110))} height={Y(LT, 0) - LT.t} fill={C.green} opacity={0.1} />
        <Axes F={LT} xs={seq(0, 110, 10)} ys={[0.1, 0.2, 0.3, 0.4]} xName="分數" yName="機率" yFmt={(t) => fx(t, 1)} />
        {ys.map((y, i) => (
          <rect key={i} x={X(LT, y) - 8} y={Y(LT, XP[i])} width={16} height={Y(LT, 0) - Y(LT, XP[i])} fill={C.blue} opacity={0.85} />
        ))}
        <polygon points={`${X(LT, E)},${Y(LT, 0) + 2} ${X(LT, E) - 9},${Y(LT, 0) + 16} ${X(LT, E) + 9},${Y(LT, 0) + 16}`} fill={C.green} />
        <Label x={X(LT, E)} y={LT.t - 8} color={C.green} anchor="middle">E = {fx(E, 1)}，綠色寬度 ±σ</Label>
      </g>
    );
  },
  readout: (v) => {
    const { a, b } = v;
    return [
      { label: 'E(aX + b)', value: `${fx(a, 1)} × 6 + ${b} = ${fx(6 * a + b, 2)}`, strong: true },
      { label: 'Var(aX + b)', value: `${fx(a, 1)}² × 4.8 = ${fx(a * a * 4.8, 2)}` },
      { label: '標準差', value: `${fx(a, 1)} × √⟨4.8⟩ ≈ ${fx(a * Math.sqrt(4.8), 3)}`, strong: true },
    ];
  },
  mistakes: [
    '以為 Var(aX + b) = aVar(X) + b。加常數不影響變異數，乘 a 時變異數要乘 a²。',
    'a 是負數時標準差寫成負的。標準差乘 |a|，永遠不會是負的。',
  ],
  faq: [
    { q: '為什麼加 b 不影響標準差？', a: '每個值和平均都加了 b，彼此的差距沒變，離平均多遠也沒變。' },
    { q: 'X + Y 的期望值？', a: 'E(X + Y) = E(X) + E(Y) 永遠成立；變異數要 X、Y 獨立時才能直接相加。' },
  ],
};

/* ═════════ 10. 二項分布的累積機率：不良品 ═════════ */

const QC: Frame = { l: 50, r: 500, t: 40, b: 300, x0: -0.7, x1: 10.7, y0: 0, y1: 0.45 };

const defect: ToolDef = {
  slug: 'binomial-cumulative-probability-defective-items',
  title: '二項分布累積機率：抽 20 件，不良品不超過 k 件',
  short: '不良率 p、抽 20 件，拉 k 把 P(X ≤ k) 的長條塗色加總；看「至少 1 件不良」用 1 − P(X = 0) 算最快。',
  book: BOOK,
  chapter: '隨機變數',
  track: TRACK,
  seoTitle: '二項分布累積機率互動圖解｜不良率 5%、抽 20 件，P(X ≤ 1)、至少一件不良 1 − 0.95²⁰',
  seoDescription:
    '產品不良率 p，隨機抽 20 件，不良品件數 X ~ B(20, p)。拉動 k，塗色的長條加起來是 P(X ≤ k)；「至少一件不良」用餘事件 1 − 0.95²⁰ ≈ 0.64 計算。調整不良率看分布怎麼往右移。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '某工廠產品不良率 5%，隨機抽 20 件，求不良品至多 1 件的機率，以及至少 1 件不良的機率。',
  params: [
    { key: 'p', label: '不良率 p', min: 0.01, max: 0.3, step: 0.01, fmt: (n) => `${Math.round(n * 100)}%` },
    { key: 'k', label: '不超過 k 件', min: 0, max: 10, step: 1, smooth: false },
  ],
  steps: [
    { title: 'P(X = 0)', text: '20 件都良品：0.95²⁰ ≈ 0.358。', values: { p: 0.05, k: 0 } },
    { title: '至多 1 件', text: 'P(X ≤ 1) = 0.95²⁰ + 20 × 0.05 × 0.95¹⁹ ≈ 0.358 + 0.377 = 0.736。', values: { p: 0.05, k: 1 } },
    { title: '至少 1 件不良', text: '用餘事件：1 − P(X = 0) = 1 − 0.358 ≈ 0.642。', values: { p: 0.05, k: 0 } },
    { title: '不良率 15%', text: '分布往右移，P(X ≤ 1) 只剩約 0.18。', values: { p: 0.15, k: 1 } },
  ],
  viewBox: [540, 340],
  render: (v) => {
    const { p, k } = v;
    const ks = seq(0, 10, 1);
    const ps = ks.map((j) => C2(20, j) * powi(p, j) * powi(1 - p, 20 - j));
    return (
      <g>
        <Axes F={QC} xs={ks} ys={[0.1, 0.2, 0.3, 0.4]} xName="件" yName="P" yFmt={(t) => fx(t, 1)} yAt={-0.7} />
        <Bars F={QC} ks={ks} ps={ps} col={C.muted} hi={(j) => j <= k} />
        {ks.map((j, i) => (ps[i] > 0.02 ? <text key={j} x={X(QC, j)} y={Y(QC, ps[i]) - 6} fontSize={11} fill={C.navy} textAnchor="middle">{fx(ps[i], 3)}</text> : null))}
        <Label x={QC.r} y={QC.t - 10} color={C.accent} anchor="end">橘色加起來 = P(X ≤ {k})</Label>
      </g>
    );
  },
  readout: (v) => {
    const { p, k } = v;
    let cum = 0;
    for (let j = 0; j <= k; j++) cum += C2(20, j) * powi(p, j) * powi(1 - p, 20 - j);
    const p0 = powi(1 - p, 20);
    return [
      { label: `P(X ≤ ${k})`, value: fx(cum, 4), strong: true },
      { label: '至少 1 件不良', value: `1 − ${fx(1 - p, 2)}²⁰ = ${fx(1 - p0, 4)}`, strong: true },
      { label: '期望不良數', value: `np = ${fx(20 * p, 2)}` },
    ];
  },
  mistakes: [
    '「至少 1 件」去加 P(X = 1) 到 P(X = 20) 共 20 項。用 1 − P(X = 0) 一步就好。',
    '「至多 1 件」只算 P(X = 1)。至多 1 件包含 0 件和 1 件。',
  ],
  faq: [
    { q: '抽樣不放回也能用二項分布嗎？', a: '嚴格來說不行，但母體很大（例如整批上萬件）時，抽 20 件對機率影響很小，可以近似用二項分布。' },
    { q: '品管上怎麼用？', a: '設定「抽 20 件不良超過 k 件就退貨」，再用二項分布算出好批被誤退、壞批被放行的機率。' },
  ],
};

export const MATH_ELECTIVE_D_TOOLS: ToolDef[] = [conjugate, polar, powersI, cubicComplex, rationalRoot, vertexMethod, integerLP, minCost, linearTransform, defect];
export type { Values };
