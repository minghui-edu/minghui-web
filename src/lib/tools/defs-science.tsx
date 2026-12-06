import type { ToolDef, Values } from './types';
import { C } from './types';

/* 物理、化學的互動圖解。數學的在 defs.tsx。 */

const minus = (s: string) => s.replace(/-/g, '−');
/** 最多一位小數，整數不帶 .0，負號用全形減號 */
const f1 = (n: number) => {
  const r = Math.round(n * 10) / 10;
  return minus(Number.isInteger(r) ? String(r === 0 ? 0 : r) : r.toFixed(1));
};
const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const sup = (n: number) => String(n).split('').map((c) => SUP[c] ?? c).join('');

/** 挑 1、2、5 乘 10 的次方當刻度間距 */
function niceStep(range: number, maxTicks = 8) {
  const raw = range / maxTicks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  for (const n of [1, 2, 5, 10]) if (n * mag >= raw) return n * mag;
  return 10 * mag;
}

/* ═════════ 物理：等加速度運動與 v-t 圖（基礎物理 物體的運動） ═════════ */

const VT = { l: 52, r: 430, t: 128, b: 372, tMax: 10 };
const vtX = (t: number) => VT.l + (t / VT.tMax) * (VT.r - VT.l);
/** 縱軸範圍只看初速和加速度，拉時間時不會跳 */
function vScale(v0: number, a: number) {
  const ends = [0, v0, v0 + a * VT.tMax];
  let lo = Math.min(...ends);
  let hi = Math.max(...ends);
  if (hi - lo < 10) hi = lo + 10;
  const step = niceStep(hi - lo, 6);
  lo = Math.floor(lo / step) * step;
  hi = Math.ceil(hi / step) * step;
  const y = (q: number) => VT.b - ((q - lo) / (hi - lo)) * (VT.b - VT.t);
  return { lo, hi, step, y };
}
const TR = { l: 40, r: 420, y: 62 };

function motion(v: Values) {
  const { v0, a, t } = v;
  const vel = v0 + a * t;
  const x = v0 * t + 0.5 * a * t * t;
  // 速度在 0～t 之間變號的時刻
  const ts = a !== 0 ? -v0 / a : null;
  const turn = ts !== null && ts > 0 && ts < t ? ts : null;
  const xAt = (s: number) => v0 * s + 0.5 * a * s * s;
  const dist = turn !== null ? Math.abs(xAt(turn)) + Math.abs(x - xAt(turn)) : Math.abs(x);
  return { vel, x, turn, dist, xAt };
}

const kinematics: ToolDef = {
  subject: '物理',
  slug: 'velocity-time-graph',
  title: '等加速度運動與 v-t 圖',
  short: '調初速和加速度，看 v-t 圖下的面積怎麼變成位移，剎車、倒退一次看懂。',
  book: '基礎物理',
  chapter: '物體的運動',
  track: '學測範圍',
  seoTitle: '等加速度運動互動圖解｜v-t 圖面積就是位移，斜率就是加速度',
  seoDescription:
    '拉初速、加速度和時間，車子在跑道上移動，v-t 圖同步畫出來：面積就是位移，斜率就是加速度，剎車距離和速度變負的倒退一次看懂。老師可投影或嵌入上課使用。',
  question: '一輛車以 20 m/s 行駛，剎車後以 4 m/s² 等減速。幾秒後停下？停下前滑行了多遠？',
  params: [
    { key: 'v0', label: '初速 v₀', min: -10, max: 20, step: 1, fmt: (n) => `${f1(n)} m/s` },
    { key: 'a', label: '加速度 a', min: -4, max: 4, step: 0.5, fmt: (n) => `${f1(n)} m/s²` },
    { key: 't', label: '時間 t', min: 0, max: 10, step: 0.1, fmt: (n) => `${n.toFixed(1)} s` },
  ],
  steps: [
    { title: '等速度：面積是長方形', text: '加速度 0，v-t 圖是一條水平線。5 秒內的位移就是長方形面積 10 × 5 = 50 m。', values: { v0: 10, a: 0, t: 5 } },
    { title: '從靜止開始加速：面積是三角形', text: '斜率就是加速度 2 m/s²。6 秒時速度 12 m/s，位移是三角形面積 ⟦1|2⟧ × 6 × 12 = 36 m。', values: { v0: 0, a: 2, t: 6 } },
    { title: '剎車停下', text: '20 m/s、每秒少 4 m/s，5 秒後停下。滑行距離是三角形面積 ⟦1|2⟧ × 5 × 20 = 50 m。初速變 2 倍，三角形的底和高都變 2 倍，滑行距離變 4 倍。', values: { v0: 20, a: -4, t: 5 } },
    { title: '速度變負：開始倒退', text: '如果一直維持同樣的加速度，5 秒時停下，之後速度變負，車子往回走。橫軸下方的面積算負的：位移 = 25 − 9 = 16 m，但實際走的路程是 25 + 9 = 34 m。', values: { v0: 10, a: -2, t: 8 } },
    { title: '先往左再往右', text: '初速 −10 m/s 表示一開始往左。加速度向右，5 秒時停下再往右走。10 秒時上下兩塊面積一樣大，位移 0，車子回到出發點，路程是 50 m。', values: { v0: -10, a: 2, t: 10 } },
  ],
  viewBox: [460, 400],
  render: (v) => {
    const m = motion(v);
    const { v0, a, t } = v;
    // 跑道範圍：只看初速和加速度決定，拉時間時跑道不會跳
    let lo = 0;
    let hi = 0;
    for (let s = 0; s <= VT.tMax + 1e-9; s += 0.25) {
      const p = v0 * s + 0.5 * a * s * s;
      lo = Math.min(lo, p);
      hi = Math.max(hi, p);
    }
    if (hi - lo < 20) hi = lo + 20;
    const step = niceStep(hi - lo, 6);
    lo = Math.floor(lo / step) * step;
    hi = Math.ceil(hi / step) * step;
    const tx = (p: number) => TR.l + ((p - lo) / (hi - lo)) * (TR.r - TR.l);
    const ticks: number[] = [];
    for (let p = lo; p <= hi + 1e-9; p += step) ticks.push(p);

    const vs = vScale(v0, a);
    const vtY = vs.y;
    // v-t 圖的面積：在速度變號處切開
    const cut = m.turn !== null ? [0, m.turn, t] : [0, t];
    const areas = cut.slice(0, -1).map((s0, i) => {
      const s1 = cut[i + 1];
      const pts = [
        [vtX(s0), vtY(0)],
        [vtX(s0), vtY(v0 + a * s0)],
        [vtX(s1), vtY(v0 + a * s1)],
        [vtX(s1), vtY(0)],
      ];
      const mid = v0 + a * ((s0 + s1) / 2);
      return { d: pts.map((p) => p.join(',')).join(' '), pos: mid >= 0 };
    });

    const vTicks: number[] = [];
    for (let q = vs.lo; q <= vs.hi + 1e-9; q += vs.step) vTicks.push(q);
    const strobe: number[] = [];
    for (let s = 0; s <= t + 1e-9; s += 1) strobe.push(s);
    const carX = tx(m.x);
    const dir = m.vel > 0.05 ? 1 : m.vel < -0.05 ? -1 : 0;

    return (
      <g>
        <defs>
          <clipPath id="vt-clip">
            <rect x={VT.l} y={VT.t} width={VT.r - VT.l} height={VT.b - VT.t} />
          </clipPath>
        </defs>

        {/* 跑道 */}
        <text x={TR.l} y={20} fontSize={12} fill={C.axis}>位置 x（m），向右為正，每秒拍一張</text>
        <line x1={TR.l} y1={TR.y} x2={TR.r} y2={TR.y} stroke={C.axis} strokeWidth={2} />
        {ticks.map((p) => (
          <g key={p}>
            <line x1={tx(p)} y1={TR.y} x2={tx(p)} y2={TR.y + (p === 0 ? 9 : 5)} stroke={p === 0 ? C.navy : C.axis} strokeWidth={p === 0 ? 2 : 1} />
            <text x={tx(p)} y={TR.y + 22} fontSize={11} fill={p === 0 ? C.navy : C.muted} fontWeight={p === 0 ? 700 : 400} textAnchor="middle">{f1(p)}</text>
          </g>
        ))}
        {strobe.map((s) => (
          <circle key={s} cx={tx(m.xAt(s))} cy={TR.y} r={3.5} fill={C.accent} opacity={0.35} />
        ))}
        <g transform={`translate(${carX}, ${TR.y - 6})`}>
          <rect x={-16} y={-14} width={32} height={14} rx={4} fill={C.navy} />
          <circle cx={-9} cy={1} r={4} fill={C.axis} />
          <circle cx={9} cy={1} r={4} fill={C.axis} />
          {dir !== 0 && (
            <path d={dir > 0 ? 'M 20 -7 L 32 -7 M 27 -12 L 32 -7 L 27 -2' : 'M -20 -7 L -32 -7 M -27 -12 L -32 -7 L -27 -2'} stroke={C.accent} strokeWidth={2.5} fill="none" strokeLinecap="round" />
          )}
        </g>

        {/* v-t 圖 */}
        <text x={VT.l} y={VT.t - 10} fontSize={12} fill={C.axis}>速度 v（m/s）</text>
        <text x={VT.r} y={VT.b + 26} fontSize={12} fill={C.axis} textAnchor="end">時間 t（s）</text>
        {vTicks.map((q) => (
          <g key={q}>
            <line x1={VT.l} y1={vtY(q)} x2={VT.r} y2={vtY(q)} stroke={C.grid} />
            {<text x={VT.l - 6} y={vtY(q) + 4} fontSize={11} fill={q === 0 ? C.navy : C.muted} fontWeight={q === 0 ? 700 : 400} textAnchor="end">{f1(q)}</text>}
          </g>
        ))}
        {Array.from({ length: VT.tMax + 1 }, (_, s) => (
          <g key={s}>
            <line x1={vtX(s)} y1={VT.t} x2={vtX(s)} y2={VT.b} stroke={C.grid} />
            {s % 2 === 0 && s > 0 && <text x={vtX(s)} y={vtY(0) + 15} fontSize={11} fill={C.muted} textAnchor="middle">{s}</text>}
          </g>
        ))}
        <line x1={VT.l} y1={VT.t} x2={VT.l} y2={VT.b} stroke={C.axis} strokeWidth={1.5} />
        <line x1={VT.l} y1={vtY(0)} x2={VT.r} y2={vtY(0)} stroke={C.navy} strokeWidth={2} />
        <g clipPath="url(#vt-clip)">
          {areas.map((ar, i) => (
            <polygon key={i} points={ar.d} fill={ar.pos ? C.accentSoft : C.blueSoft} stroke="none" />
          ))}
          <line x1={vtX(0)} y1={vtY(v0)} x2={vtX(VT.tMax)} y2={vtY(v0 + a * VT.tMax)} stroke={C.navy} strokeWidth={1.2} strokeDasharray="4 4" opacity={0.5} />
          <line x1={vtX(0)} y1={vtY(v0)} x2={vtX(t)} y2={vtY(m.vel)} stroke={C.navy} strokeWidth={3} />
        </g>
        <line x1={vtX(t)} y1={VT.t} x2={vtX(t)} y2={VT.b} stroke={C.accent} strokeWidth={1.2} strokeDasharray="3 3" />
        {m.vel >= vs.lo && m.vel <= vs.hi && <circle cx={vtX(t)} cy={vtY(m.vel)} r={7} fill={C.accent} stroke="#fff" strokeWidth={2} />}
        {vs.hi > 0 && <text x={VT.r - 4} y={VT.t + 16} fontSize={12} fill={C.accent} textAnchor="end" fontWeight={700}>橘色面積：往右的位移</text>}
        {vs.lo < 0 && <text x={VT.r - 4} y={VT.b - 8} fontSize={12} fill={C.blue} textAnchor="end" fontWeight={700}>藍色面積：往左的位移</text>}
      </g>
    );
  },
  readout: (v) => {
    const m = motion(v);
    const { v0, a, t } = v;
    const tt = f1(t);
    const aS = a < 0 ? `(${f1(a)})` : f1(a);
    return [
      { label: '位移（面積加起來）', value: `${f1(m.x)} m`, strong: true },
      { label: '計算', value: `${f1(v0)} × ${tt} + ⟦1|2⟧ × ${aS} × ${tt}² = ${f1(m.x)}`, strong: true },
      { label: '此刻速度 v = v₀ + at', value: `${f1(m.vel)} m/s` },
      { label: '實際走的路程', value: `${f1(m.dist)} m` },
    ];
  },
  onDrag: (x, y, v) => {
    if (y < VT.t - 10 || x < VT.l - 10) return null;
    const t = Math.round(Math.min(VT.tMax, Math.max(0, ((x - VT.l) / (VT.r - VT.l)) * VT.tMax)) * 10) / 10;
    return { ...v, t };
  },
  mistakes: [
    '把 v-t 圖的面積直接當成路程。速度變負以後，橫軸下方的面積要算負的：位移是上方面積減下方面積，路程才是兩塊加起來。',
    '以為速度是 0 的瞬間，加速度也是 0。剎車停下那一刻，如果加速度沒有消失，下一刻就會往回走。',
    '看到加速度是負的，就說物體在減速。要看速度和加速度是不是同號：初速是負的時候，負的加速度會讓它往左越跑越快。',
  ],
  faq: [
    { q: 'v-t 圖的斜率和面積各代表什麼？', a: '斜率 = ⟦速度變化|經過時間⟧，就是加速度。圖形和橫軸圍出的面積是位移，橫軸上方算正、下方算負。' },
    { q: '剎車距離和初速有什麼關係？', a: '減速度相同時，停下來的時間和初速成正比，v-t 圖是一個三角形。初速變 2 倍，三角形的底和高都變 2 倍，面積變 4 倍，所以剎車距離和初速的平方成正比。' },
  ],
};

/* ═════════ 化學：pH、稀釋與指示劑（基礎化學 酸鹼） ═════════ */

const PH = { l: 30, r: 430, y: 44, h: 26 };
const phX = (p: number) => PH.l + (p / 14) * (PH.r - PH.l);

type Rgb = [number, number, number];
const hex = (c: Rgb) => `#${c.map((n) => Math.round(n).toString(16).padStart(2, '0')).join('')}`;
const mix = (a: Rgb, b: Rgb, k: number): Rgb => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * k) as Rgb;

type Indicator = { name: string; lo: number; hi: number; from: Rgb; to: Rgb; via?: Rgb; fromName: string; toName: string };
const INDICATORS: Indicator[] = [
  { name: '甲基橙', lo: 3.1, hi: 4.4, from: [215, 48, 39], to: [244, 196, 48], fromName: '紅', toName: '黃' },
  { name: '石蕊', lo: 4.5, hi: 8.3, from: [200, 50, 60], to: [58, 95, 205], via: [120, 60, 150], fromName: '紅', toName: '藍' },
  { name: '溴瑞香草酚藍', lo: 6.0, hi: 7.6, from: [232, 200, 50], to: [47, 95, 179], via: [58, 154, 91], fromName: '黃', toName: '藍' },
  { name: '酚酞', lo: 8.2, hi: 10.0, from: [252, 252, 252], to: [224, 66, 142], fromName: '無色', toName: '粉紅' },
];

function indicatorColor(ind: Indicator, ph: number) {
  if (ph <= ind.lo) return hex(ind.from);
  if (ph >= ind.hi) return hex(ind.to);
  const k = (ph - ind.lo) / (ind.hi - ind.lo);
  if (!ind.via) return hex(mix(ind.from, ind.to, k));
  return hex(k < 0.5 ? mix(ind.from, ind.via, k * 2) : mix(ind.via, ind.to, (k - 0.5) * 2));
}

const KW = 1e-14;
/** 把起始 pH 當成強酸或強鹼溶液，加水稀釋 10^k 倍後的 pH（有算進水本身解離的 H⁺） */
function dilute(ph0: number, k: number) {
  const h0 = 10 ** -ph0;
  const oh0 = KW / h0;
  const factor = 10 ** k;
  if (h0 >= oh0) {
    const ca = (h0 - oh0) / factor;
    const h = ca / 2 + Math.sqrt((ca * ca) / 4 + KW);
    return -Math.log10(h);
  }
  const cb = (oh0 - h0) / factor;
  const oh = cb / 2 + Math.sqrt((cb * cb) / 4 + KW);
  return 14 + Math.log10(oh);
}

/** 1.0 × 10⁻³ 這種寫法 */
function sci(x: number) {
  const e = Math.floor(Math.log10(x) + 1e-9);
  const mnt = x / 10 ** e;
  const ms = mnt.toFixed(1);
  if (e === 0 && ms !== '10.0') return ms;
  if (ms === '10.0') return `1.0 × 10${sup(e + 1)}`;
  return `${ms} × 10${sup(e)}`;
}

const big = (n: number) => (n >= 100 ? Math.round(n).toLocaleString('en-US') : String(Math.round(n * 10) / 10));

const phTool: ToolDef = {
  subject: '化學',
  slug: 'ph-dilution-indicators',
  title: 'pH、稀釋與指示劑',
  short: '加水稀釋酸或鹼，看 pH 一格差 10 倍、為什麼酸永遠稀釋不成鹼，四種指示劑同時變色。',
  book: '基礎化學',
  chapter: '酸鹼',
  track: '學測範圍',
  seoTitle: 'pH 與指示劑互動圖解｜pH 差 1 濃度差 10 倍，稀釋酸為什麼不會變鹼',
  seoDescription:
    '拉起始 pH 和稀釋倍數，看 [H⁺] 怎麼變、pH 差幾就是濃度差 10 的幾次方，酸加再多水也只會趨近 pH 7；甲基橙、石蕊、溴瑞香草酚藍、酚酞四種指示劑同步變色。老師可投影或嵌入上課使用。',
  question: 'pH = 5 的鹽酸加水稀釋 1000 倍，pH 會變成 8 嗎？加入酚酞會變紅嗎？',
  params: [
    { key: 'ph0', label: '起始 pH（強酸或強鹼溶液）', min: 0, max: 14, step: 0.1, labelStep: 2, tickStep: 1, fmt: (n) => n.toFixed(1) },
    { key: 'k', label: '加水稀釋', min: 0, max: 6, step: 1, smooth: false, fmt: (n) => (n === 0 ? '不稀釋' : `${(10 ** n).toLocaleString('en-US')} 倍`) },
  ],
  steps: [
    { title: 'pH 1 的鹽酸', text: '[H⁺] = 10⁻¹ M。甲基橙呈紅色、石蕊紅色、溴瑞香草酚藍黃色，酚酞無色。', values: { ph0: 1, k: 0 } },
    { title: '稀釋 10 倍：pH 只差 1', text: '[H⁺] 變成原本的 ⟦1|10⟧，pH 從 1 變 2。pH 每差 1，[H⁺] 就差 10 倍。', values: { ph0: 1, k: 1 } },
    { title: '稀釋 1000 倍：pH 4', text: 'pH 差 3，[H⁺] 差 10³ = 1000 倍。pH 4 落在甲基橙的變色範圍 3.1～4.4 裡，顏色介於紅和黃之間，呈橙色。', values: { ph0: 1, k: 3 } },
    { title: '酸稀釋不成鹼', text: 'pH 5 的鹽酸稀釋 1000 倍，算出來不是 pH 8。水本身就有 [H⁺] = 10⁻⁷ M，酸越稀，pH 只會越來越接近 7，加酚酞仍然無色。', values: { ph0: 5, k: 3 } },
    { title: '鹼也一樣', text: 'pH 12 的氫氧化鈉稀釋 100 倍，[OH⁻] 變成原本的 ⟦1|100⟧，pH 從 12 降到 10。酚酞的變色範圍是 8.2～10.0，這時仍是粉紅色。', values: { ph0: 12, k: 2 } },
  ],
  viewBox: [460, 400],
  render: (v) => {
    const ph1 = dilute(v.ph0, v.k);
    const stops: [number, string][] = [
      [0, '#c62828'], [2, '#e8501e'], [4, '#f2a51a'], [6, '#e2d12a'], [7, '#58b24a'], [8, '#2e9a6b'], [10, '#2f6fd6'], [12, '#4b3fb0'], [14, '#5a2a86'],
    ];
    const tubes = INDICATORS.map((ind, i) => ({ ind, x: 70 + i * 107, color: indicatorColor(ind, ph1) }));
    const tri = (p: number, solid: boolean, label: string, up: boolean) => {
      const x = phX(p);
      const y = up ? PH.y - 4 : PH.y + PH.h + 4;
      const d = up ? `M ${x} ${y} l -7 -11 l 14 0 z` : `M ${x} ${y} l -7 11 l 14 0 z`;
      return (
        <g>
          <path d={d} fill={solid ? C.navy : '#fff'} stroke={C.navy} strokeWidth={1.8} />
          <text x={x} y={up ? y - 15 : y + 26} fontSize={12} fill={C.navy} fontWeight={700} textAnchor="middle">{label}</text>
        </g>
      );
    };
    return (
      <g>
        <defs>
          <linearGradient id="ph-grad" x1="0" x2="1" y1="0" y2="0">
            {stops.map(([p, c]) => <stop key={p} offset={p / 14} stopColor={c} />)}
          </linearGradient>
        </defs>
        <rect x={PH.l} y={PH.y} width={PH.r - PH.l} height={PH.h} rx={6} fill="url(#ph-grad)" />
        {Array.from({ length: 15 }, (_, p) => (
          <g key={p}>
            <line x1={phX(p)} y1={PH.y + PH.h - (p === 7 ? 26 : 7)} x2={phX(p)} y2={PH.y + PH.h} stroke="#fff" strokeWidth={p === 7 ? 2 : 1} opacity={0.85} />
          </g>
        ))}
        {tri(v.ph0, false, `原本 ${v.ph0.toFixed(1)}`, true)}
        {v.k > 0 && tri(ph1, true, `稀釋後 ${ph1.toFixed(2)}`, false)}

        {/* pH 與 [H⁺] 對照 */}
        <text x={PH.l - 4} y={128} fontSize={11} fill={C.axis} textAnchor="end">pH</text>
        <text x={PH.l - 4} y={146} fontSize={11} fill={C.axis} textAnchor="end">[H⁺]</text>
        {Array.from({ length: 8 }, (_, i) => i * 2).map((p) => (
          <g key={p}>
            <text x={phX(p)} y={128} fontSize={12} fill={p === 0 ? C.navy : C.axis} fontWeight={p === 0 ? 700 : 400} textAnchor="middle">{p}</text>
            <text x={phX(p)} y={146} fontSize={11} fill={C.muted} textAnchor="middle">{p === 0 ? '1' : `10${sup(-p)}`}</text>
          </g>
        ))}
        <text x={phX(7)} y={128} fontSize={12} fill={C.green} fontWeight={700} textAnchor="middle">7 中性</text>
        <text x={PH.l} y={166} fontSize={11} fill={C.red}>← 酸性：[H⁺] 越大</text>
        <text x={PH.r} y={166} fontSize={11} fill={C.blue} textAnchor="end">鹼性：[OH⁻] 越大 →</text>

        {/* 四支試管 */}
        <text x={PH.l} y={196} fontSize={12} fill={C.axis}>稀釋後的溶液，分別滴入四種指示劑</text>
        {tubes.map(({ ind, x, color }) => (
          <g key={ind.name}>
            <path d={`M ${x - 18} 212 L ${x - 18} 318 A 18 18 0 0 0 ${x + 18} 318 L ${x + 18} 212`} fill="#f7f6f2" stroke={C.axis} strokeWidth={1.5} />
            <path d={`M ${x - 16} 244 L ${x - 16} 318 A 16 16 0 0 0 ${x + 16} 318 L ${x + 16} 244 Z`} fill={color} stroke={color === '#fcfcfc' ? C.grid : 'none'} />
            <line x1={x - 24} y1={212} x2={x + 24} y2={212} stroke={C.axis} strokeWidth={2} />
            <text x={x} y={358} fontSize={13} fill={C.navy} fontWeight={700} textAnchor="middle">{ind.name}</text>
            <text x={x} y={376} fontSize={11} fill={C.muted} textAnchor="middle">{ind.lo}～{ind.hi.toFixed(1)}</text>
            <text x={x} y={392} fontSize={11} fill={C.muted} textAnchor="middle">{ind.fromName} → {ind.toName}</text>
          </g>
        ))}
      </g>
    );
  },
  readout: (v) => {
    const ph1 = dilute(v.ph0, v.k);
    // 酸看 [H⁺]，鹼看 [OH⁻]
    const base = v.ph0 > 7;
    const ion = base ? '[OH⁻]' : '[H⁺]';
    const c0 = base ? 10 ** (v.ph0 - 14) : 10 ** -v.ph0;
    const c1 = base ? 10 ** (ph1 - 14) : 10 ** -ph1;
    const ratio = c0 / c1;
    const exact = Math.abs(Math.log10(ratio) - Math.round(Math.log10(ratio))) < 0.002;
    const n = exact ? 10 ** Math.round(Math.log10(ratio)) : Math.round(ratio);
    let change: string;
    if (v.k === 0 || Math.abs(Math.log10(ratio)) < 0.005) change = '沒有改變';
    else change = `${exact ? '' : '約'}變成原本的 ⟦1|${big(n)}⟧`;
    return [
      { label: '稀釋後 pH', value: ph1.toFixed(2), strong: true },
      { label: `${ion} 的變化`, value: change, strong: true },
      { label: `原本 ${ion}（M）`, value: sci(c0) },
      { label: `稀釋後 ${ion}（M）`, value: sci(c1) },
    ];
  },
  onDrag: (x, y, v) => {
    if (y > PH.y + PH.h + 30) return null;
    const p = Math.round(Math.min(14, Math.max(0, ((x - PH.l) / (PH.r - PH.l)) * 14)) * 10) / 10;
    return { ...v, ph0: p };
  },
  mistakes: [
    '以為 pH 差 2 就是濃度差 2 倍。pH 是取對數，差 2 是 10² = 100 倍。',
    '以為酸一直加水，pH 會一路升過 7 變成鹼性。水本身就會解離出 H⁺，酸越稀只會越接近 pH 7。',
    '加酚酞沒變色，就說溶液是酸性。酚酞要到 pH 8.2 以上才開始變色，pH 7.5 的弱鹼性溶液加酚酞也是無色。',
  ],
  faq: [
    { q: 'pH 是怎麼定義的？', a: 'pH = −log[H⁺]。[H⁺] = 10⁻³ M 時 pH = 3。25°C 時 [H⁺][OH⁻] = 10⁻¹⁴，所以 pH + pOH = 14。' },
    { q: '為什麼要用好幾種指示劑？', a: '每種指示劑只在自己的變色範圍內改變顏色，範圍外顏色固定。同時用幾種指示劑，看哪些變了、哪些沒變，就能把溶液的 pH 夾在一個小區間裡。' },
  ],
};

export const SCIENCE_TOOLS: ToolDef[] = [kinematics, phTool];
