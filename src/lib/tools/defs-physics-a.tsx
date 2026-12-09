import type { ToolDef, Values } from './types';
import { C } from './types';
import { fx, clamp, X, Y, Handle, polyline, type Frame } from './defs-math-chapters';
import { T, r1, rad, deg, rev } from './defs-earth';

/* 物理互動圖解（一）：基礎物理 5 支、選修物理Ⅰ 力學一 5 支。 */

const BASIC = '基礎物理';
const P1 = '選修物理Ⅰ';
const EXAM = '分科測驗';

/** 箭頭：線段加三角形頭 */
function Arrow({ x1, y1, x2, y2, col, w = 2.5, label, lx = 6, ly = -6 }: { x1: number; y1: number; x2: number; y2: number; col: string; w?: number; label?: string; lx?: number; ly?: number }) {
  const L = Math.hypot(x2 - x1, y2 - y1);
  if (L < 2) return null;
  const ux = (x2 - x1) / L;
  const uy = (y2 - y1) / L;
  const h = Math.min(11, L * 0.5);
  const bx = x2 - ux * h;
  const by = y2 - uy * h;
  const pts = `${r1(x2)},${r1(y2)} ${r1(bx - uy * h * 0.45)},${r1(by + ux * h * 0.45)} ${r1(bx + uy * h * 0.45)},${r1(by - ux * h * 0.45)}`;
  return (
    <g>
      <line x1={r1(x1)} y1={r1(y1)} x2={r1(bx)} y2={r1(by)} stroke={col} strokeWidth={w} />
      <polygon points={pts} fill={col} />
      {label && (
        <T x={x2 + lx} y={y2 + ly} color={col} size={12} bold>
          {label}
        </T>
      )}
    </g>
  );
}

/** 波長（nm）轉顏色，可見光以外給灰紫 */
function waveColor(nm: number) {
  if (nm < 380) return '#8e6bd1';
  if (nm > 750) return '#9a5b5b';
  const stops: [number, number, number, number][] = [
    [380, 130, 0, 200],
    [440, 40, 40, 255],
    [490, 0, 190, 255],
    [530, 40, 200, 60],
    [580, 240, 220, 0],
    [620, 255, 120, 0],
    [750, 200, 0, 0],
  ];
  for (let i = 0; i < stops.length - 1; i++) {
    const [a, r, g, b] = stops[i];
    const [a2, r2, g2, b2] = stops[i + 1];
    if (nm <= a2) {
      const k = (nm - a) / (a2 - a);
      return `rgb(${Math.round(r + (r2 - r) * k)},${Math.round(g + (g2 - g) * k)},${Math.round(b + (b2 - b) * k)})`;
    }
  }
  return '#c00';
}
const bandName = (nm: number) => (nm < 380 ? '紫外線' : nm > 750 ? '紅外線' : nm < 450 ? '紫光' : nm < 495 ? '藍光' : nm < 570 ? '綠光' : nm < 590 ? '黃光' : nm < 620 ? '橙光' : '紅光');

/** 固定種子的亂數（伺服器和瀏覽器算出來一樣） */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/* ═════════ 基礎物理 1：光電效應 ═════════ */

const METALS = [
  { n: '鈉', W: 2.3 },
  { n: '鋅', W: 4.3 },
];
const PE: Frame = { l: 330, r: 520, t: 40, b: 230, x0: 3, x1: 12, y0: 0, y1: 2.6 };

const photoelectric: ToolDef = {
  subject: '物理',
  slug: 'photoelectric-effect-threshold-frequency',
  title: '光電效應：再亮的紅光也打不出電子',
  short: '調光的頻率和亮度，看金屬板會不會射出電子。頻率不夠，光再亮也沒用；頻率夠了，再暗也有。先猜再揭曉。',
  book: BASIC,
  chapter: '量子現象',
  track: '學測範圍',
  seoTitle: '光電效應互動圖解｜底限頻率、功函數、光子能量 E = hf，亮度只影響電子數量',
  seoDescription:
    '用不同頻率與亮度的光照射鈉、鋅金屬板，看有沒有光電子射出、最大動能多少。頻率低於底限頻率時光再強也沒有電子，頻率夠時亮度只決定電子數量。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '紅光照在鈉板上打不出電子。把紅光調亮 10 倍會怎樣？改用很暗的紫光呢？',
  guess: { prompt: '紅光打不出電子，把紅光調亮 10 倍會？', options: ['會打出電子', '還是打不出來', '照久一點就會打出來'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'f', label: '光的頻率（10¹⁴ Hz）', min: 3, max: 12, step: 0.1, play: 8, fmt: (n) => `${fx(n, 1)}，${bandName(3000 / n)}` },
    { key: 'I', label: '光的亮度', min: 1, max: 10, step: 1 },
    { key: 'm', label: '金屬', min: 0, max: 1, step: 1, smooth: false, ticks: [0, 1], tickLabel: (n) => METALS[n].n, fmt: (n) => METALS[n].n },
    rev,
  ],
  steps: [
    { title: '先猜', text: '紅光（頻率約 4.3 × 10¹⁴ Hz）照在鈉板上，一個電子都沒有。先選答案。', values: { f: 4.3, I: 2, m: 0, rev: 0 } },
    { title: '調亮也沒用', text: '亮度調到 10 倍，還是沒有電子。每個光子的能量 hf 不夠把電子拉出來，光子再多也一樣。', values: { f: 4.3, I: 10, m: 0, rev: 1 } },
    { title: '換成紫光', text: '紫光頻率約 7.3 × 10¹⁴ Hz，一個光子的能量就超過鈉的功函數，再暗也立刻有電子射出。', values: { f: 7.3, I: 1, m: 0, rev: 1 } },
    { title: '亮度只改電子數量', text: '頻率不變、亮度調高，射出的電子變多，但每個電子的最大動能不變。最大動能只看頻率：hf − W。', values: { f: 7.3, I: 8, m: 0, rev: 1 } },
    { title: '換成鋅板', text: '鋅的功函數比較大（約 4.3 eV），紫光也打不出電子，要用紫外線。', values: { f: 7.3, I: 8, m: 1, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const M = METALS[v.m];
    const E = 0.4136 * v.f;
    const K = E - M.W;
    const nm = 3000 / v.f;
    const col = waveColor(nm);
    const emit = K > 0;
    const r = rng(7);
    const n = emit ? v.I * 2 : 0;
    const len = emit ? 20 + Math.sqrt(K) * 40 : 0;
    const line: [number, number][] = [];
    for (let f = 3; f <= 12; f += 0.1) line.push([X(PE, f), Y(PE, clamp(0.4136 * f - M.W, 0, 2.6))]);
    return (
      <g>
        <rect x={60} y={170} width={180} height={22} fill="#9aa3ad" />
        <T x={150} y={210} anchor="middle" bold>
          {M.n}板（功函數 {M.W} eV）
        </T>
        {Array.from({ length: Math.min(v.I, 10) }, (_, i) => (
          <line key={i} x1={20 + i * 10} y1={20} x2={90 + i * 12} y2={168} stroke={col} strokeWidth={2} opacity={0.35 + v.I * 0.05} />
        ))}
        <T x={20} y={16} color={col} size={12} bold>
          {bandName(nm)}，波長 {fx(nm, 0)} nm
        </T>
        {Array.from({ length: n }, (_, i) => {
          const x = 80 + r() * 140;
          const a = rad(50 + r() * 80);
          return <Arrow key={i} x1={x} y1={168} x2={x + Math.cos(a) * len} y2={168 - Math.sin(a) * len} col={C.blue} w={1.6} />;
        })}
        {!emit && (
          <T x={150} y={232} anchor="middle" color={C.red} bold>
            沒有電子射出
          </T>
        )}
        <line x1={PE.l} y1={PE.b} x2={PE.r} y2={PE.b} stroke={C.axis} />
        <line x1={PE.l} y1={PE.t} x2={PE.l} y2={PE.b} stroke={C.axis} />
        {[4, 6, 8, 10, 12].map((k) => (
          <T key={k} x={X(PE, k)} y={PE.b + 15} anchor="middle" size={10} color={C.muted}>
            {k}
          </T>
        ))}
        <T x={PE.r} y={PE.b + 30} anchor="end" size={11} color={C.muted}>
          頻率（10¹⁴ Hz）
        </T>
        <T x={PE.l} y={PE.t - 10} size={11} color={C.muted}>
          電子最大動能（eV）
        </T>
        <polyline points={polyline(line)} fill="none" stroke={C.blue} strokeWidth={2} />
        <line x1={r1(X(PE, M.W / 0.4136))} y1={PE.t} x2={r1(X(PE, M.W / 0.4136))} y2={PE.b} stroke={C.red} strokeDasharray="4 3" />
        <T x={X(PE, M.W / 0.4136) + 4} y={PE.t + 12} size={10} color={C.red}>
          底限頻率
        </T>
        <circle cx={r1(X(PE, v.f))} cy={r1(Y(PE, clamp(K, 0, 2.6)))} r={6} fill={C.accent} />
      </g>
    );
  },
  readout: (v) => {
    const M = METALS[v.m];
    const E = 0.4136 * v.f;
    const K = E - M.W;
    return [
      { label: '一個光子的能量', value: `E = hf ≈ ${fx(E, 2)} eV` },
      { label: '電子最大動能', value: K > 0 ? `hf − W = ${fx(E, 2)} − ${M.W} = ${fx(K, 2)} eV` : `${fx(E, 2)} eV 小於功函數 ${M.W} eV，打不出電子`, strong: true },
      { label: '紅光調亮', value: v.rev ? '還是打不出來：亮度只決定光子數量' : '先猜再揭曉', strong: true },
    ];
  },
  mistakes: [
    '以為光夠亮就能打出電子。能不能打出電子只看單一光子能量 hf 是否大於功函數。',
    '以為亮度越大電子動能越大。亮度只影響電子數量（光電流），最大動能由頻率決定。',
    '以為照久一點能量累積就夠。光電效應幾乎沒有延遲，頻率不夠照多久都沒有。',
  ],
  faq: [
    { q: '光電效應證明了什麼？', a: '光的能量是一份一份的光子，每份能量 E = hf。波動說預測「光夠亮、照夠久就能打出電子」，和實驗不合。' },
    { q: 'eV 是多大的能量？', a: '1 eV 是一個電子經過 1 伏特電位差得到的能量，約 1.6 × 10⁻¹⁹ 焦耳。' },
  ],
};

/* ═════════ 基礎物理 2：都卜勒效應 ═════════ */

const DP = { y: 150, s: 95, x0: 230 };

const doppler: ToolDef = {
  subject: '物理',
  slug: 'doppler-effect-moving-source-wavefronts',
  title: '都卜勒效應：救護車開過來聲音變高',
  short: '按播放讓聲源一邊走一邊發出聲波，前方的波擠在一起、後方的拉開。拉聲源速度，看兩邊的人聽到的頻率。',
  book: BASIC,
  chapter: '波動與光',
  track: '學測範圍',
  seoTitle: '都卜勒效應互動圖解｜聲源靠近頻率變高、遠離變低，波前擠壓的原因',
  seoDescription:
    '聲源一邊移動一邊發出聲波，前方的波前擠在一起、波長變短，靠近的人聽到較高的頻率；後方波長變長、頻率變低。拉動聲源速度與時間，看兩側觀察者聽到的頻率。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '救護車鳴笛 500 Hz，以聲速的 0.2 倍開向你。你聽到的聲音比 500 Hz 高還是低？開過去以後呢？',
  guess: { prompt: '救護車開向你時，你聽到的頻率？', options: ['比 500 Hz 高', '剛好 500 Hz', '比 500 Hz 低'], answer: 0, reveal: 'rev' },
  params: [
    { key: 't', label: '時間', min: 0, max: 2, step: 0.02, play: 6, fmt: (n) => `${fx(n, 2)}` },
    { key: 'u', label: '聲源速度（聲速的幾倍）', min: 0, max: 0.8, step: 0.05 },
    rev,
  ],
  steps: [
    { title: '先猜', text: '聲源停著時，每一圈聲波以它為圓心均勻擴散，左右兩人聽到的頻率一樣。先選答案。', values: { t: 2, u: 0, rev: 0 } },
    { title: '聲源往右走', text: '聲源每發一圈就往右移一點，右邊的波前擠在一起、波長變短，右邊的人每秒收到的波比較多，頻率變高。', values: { t: 2, u: 0.2, rev: 1 } },
    { title: '後面拉長', text: '左邊的波前被拉開，波長變長，聽到的頻率變低。救護車開過去後聲音突然變低就是這樣。', values: { t: 2, u: 0.5, rev: 1 } },
    { title: '波速不變', text: '聲波一離開聲源，速度只看空氣，每一圈仍是以發出時的位置為圓心的圓。改變的是波長和頻率，波速不變。', values: { t: 1, u: 0.5, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const Tp = 0.2;
    const k = Math.floor(v.t / Tp + 1e-9);
    const circles = Array.from({ length: k + 1 }, (_, i) => {
      const te = i * Tp;
      return { cx: DP.x0 + v.u * DP.s * te * 1.0, r: DP.s * (v.t - te) };
    });
    const sx = DP.x0 + v.u * DP.s * v.t;
    return (
      <g>
        <defs>
          <clipPath id="dp-clip">
            <rect x={10} y={10} width={520} height={280} />
          </clipPath>
        </defs>
        <g clipPath="url(#dp-clip)">
          {circles.map((c, i) => (
            <circle key={i} cx={r1(c.cx)} cy={DP.y} r={r1(Math.max(c.r, 0))} fill="none" stroke={C.blue} strokeWidth={1.4} opacity={0.75} />
          ))}
        </g>
        <rect x={r1(sx - 16)} y={DP.y - 10} width={32} height={20} rx={5} fill={C.red} />
        <T x={sx} y={DP.y + 30} anchor="middle" size={12} bold>
          聲源
        </T>
        {v.u > 0 && <Arrow x1={sx + 18} y1={DP.y} x2={sx + 18 + 30 + v.u * 40} y2={DP.y} col={C.red} w={2} />}
        <circle cx={500} cy={DP.y} r={10} fill={C.accent} />
        <T x={500} y={DP.y - 18} anchor="middle" size={12} bold>
          右邊的人
        </T>
        <circle cx={40} cy={DP.y} r={10} fill={C.green} />
        <T x={40} y={DP.y - 18} anchor="middle" size={12} bold>
          左邊的人
        </T>
      </g>
    );
  },
  readout: (v) => {
    const fR = 500 / (1 - v.u);
    const fL = 500 / (1 + v.u);
    return [
      { label: '右邊（聲源靠近）', value: `f = ⟦500|1 − ${fx(v.u, 2)}⟧ ≈ ${fx(fR, 0)} Hz`, strong: true },
      { label: '左邊（聲源遠離）', value: `f = ⟦500|1 + ${fx(v.u, 2)}⟧ ≈ ${fx(fL, 0)} Hz` },
      { label: '開向你時', value: v.rev ? '頻率比 500 Hz 高' : '先猜再揭曉', strong: true },
    ];
  },
  mistakes: [
    '以為聲源靠近時聲音越來越大聲就是頻率變高。響度和頻率是兩回事，都卜勒效應改變的是音調。',
    '以為聲源跑得快，聲波也跑得快。聲波速度由介質決定，改變的是波長。',
    '以為靠近時頻率會越來越高。等速靠近時聽到的頻率固定偏高，經過身邊時才突然變低。',
  ],
  faq: [
    { q: '光也有都卜勒效應嗎？', a: '有。遠離我們的星系光譜線往紅色偏移（紅移），靠近的往藍色偏移，天文學用它量星體速度。' },
    { q: '聲源速度超過聲速會怎樣？', a: '波前全部擠在聲源後方疊成錐形，形成震波，飛機突破音障時的音爆就是這樣。' },
  ],
};

/* ═════════ 基礎物理 3：冷次定律 ═════════ */

const LZ = { coilX: 380, y: 150 };
const lzDist = (p: number) => 0.12 + 0.88 * Math.abs(2 * p - 1);
const flux = (d: number) => 1 / (1 + Math.pow(d / 0.25, 3));
const emfAt = (p: number) => -(flux(lzDist(p + 0.002)) - flux(lzDist(p - 0.002))) / 0.004;

const lenz: ToolDef = {
  subject: '物理',
  slug: 'lenz-law-magnet-coil-induced-current',
  title: '冷次定律：磁鐵靠近線圈會被推開',
  short: '拖磁鐵靠近、離開線圈，看檢流計指針往哪偏、線圈那端變成 N 極還是 S 極。切換磁鐵方向再試一次。',
  book: BASIC,
  chapter: '電磁現象',
  track: '學測範圍',
  seoTitle: '冷次定律互動圖解｜磁鐵靠近線圈產生感應電流，感應磁場反抗磁通量變化',
  seoDescription:
    '把磁棒的 N 極推向線圈，線圈靠近磁鐵那端感應成 N 極把它推開；拉走時變成 S 極把它拉住。拖動或播放磁鐵，看檢流計指針與感應電流方向，可切換磁極。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '磁棒的 N 極推向線圈時，線圈靠近磁棒那一端會變成什麼極？把磁棒拉走時呢？',
  guess: { prompt: 'N 極推向線圈時，線圈靠近磁鐵那端變成？', options: ['N 極', 'S 極', '不會變成磁鐵'], answer: 0, reveal: 'rev' },
  params: [
    { key: 'p', label: '時間（先靠近再離開）', min: 0, max: 1, step: 0.01, play: 6 },
    { key: 'pole', label: '磁鐵朝線圈的是 S 極', min: 0, max: 1, step: 1, kind: 'toggle' },
    rev,
  ],
  steps: [
    { title: '先猜', text: '磁棒 N 極朝右，正要推向線圈。先選答案。', values: { p: 0.3, pole: 0, rev: 0 } },
    { title: '靠近：推開', text: '穿過線圈往右的磁通量變多，線圈產生感應電流，在靠近磁鐵那端形成 N 極，把磁鐵推開，反抗磁通量增加。', values: { p: 0.35, pole: 0, rev: 1 } },
    { title: '停住：沒有電流', text: '磁鐵停在最近的地方不動，磁通量不變，就沒有感應電流，指針回到零。', values: { p: 0.5, pole: 0, rev: 1 } },
    { title: '離開：拉住', text: '磁鐵往外拉，磁通量變少，線圈那端變成 S 極把磁鐵拉住，電流方向和靠近時相反。', values: { p: 0.65, pole: 0, rev: 1 } },
    { title: '換成 S 極', text: '改用 S 極靠近，線圈那端變成 S 極推開它。規則一樣：感應電流的磁場永遠反抗磁通量的變化。', values: { p: 0.35, pole: 1, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const d = lzDist(v.p);
    const mx = LZ.coilX - 40 - d * 250;
    const e = emfAt(v.p) * (v.p < 0.5 ? 1 : 1) * (v.pole ? -1 : 1);
    const needle = clamp(e * 18, -60, 60);
    const near = Math.abs(e) < 0.05 ? '' : (e > 0) === true ? 'N' : 'S';
    const face = v.pole ? 'S' : 'N';
    const back = v.pole ? 'N' : 'S';
    return (
      <g>
        <rect x={r1(mx - 110)} y={LZ.y - 18} width={55} height={36} fill={v.pole ? C.red : C.blue} />
        <rect x={r1(mx - 55)} y={LZ.y - 18} width={55} height={36} fill={v.pole ? C.blue : C.red} />
        <T x={mx - 82} y={LZ.y + 5} anchor="middle" color="#ffffff" bold>
          {back}
        </T>
        <T x={mx - 27} y={LZ.y + 5} anchor="middle" color="#ffffff" bold>
          {face}
        </T>
        <circle cx={r1(mx)} cy={LZ.y} r={10} fill={C.accent} opacity={0.3} style={{ cursor: 'grab' }} />
        {Array.from({ length: 8 }, (_, i) => (
          <ellipse key={i} cx={LZ.coilX + i * 12} cy={LZ.y} rx={8} ry={42} fill="none" stroke="#b86b1e" strokeWidth={3} />
        ))}
        {near && (
          <g>
            <T x={LZ.coilX - 14} y={LZ.y - 52} anchor="middle" color={near === 'N' ? C.red : C.blue} size={16} bold>
              {near}
            </T>
            <T x={LZ.coilX + 96} y={LZ.y - 52} anchor="middle" color={near === 'N' ? C.blue : C.red} size={16} bold>
              {near === 'N' ? 'S' : 'N'}
            </T>
          </g>
        )}
        <line x1={LZ.coilX} y1={LZ.y + 42} x2={LZ.coilX} y2={250} stroke={C.navy} strokeWidth={2} />
        <line x1={LZ.coilX + 84} y1={LZ.y + 42} x2={LZ.coilX + 84} y2={250} stroke={C.navy} strokeWidth={2} />
        <line x1={LZ.coilX} y1={250} x2={LZ.coilX + 84} y2={250} stroke={C.navy} strokeWidth={2} />
        <circle cx={LZ.coilX + 42} cy={250} r={30} fill="#ffffff" stroke={C.navy} strokeWidth={2} />
        <line x1={LZ.coilX + 42} y1={250} x2={r1(LZ.coilX + 42 + 24 * Math.sin(rad(needle)))} y2={r1(250 - 24 * Math.cos(rad(needle)))} stroke={C.red} strokeWidth={2.5} />
        <T x={LZ.coilX + 42} y={292} anchor="middle" size={11} color={C.muted}>
          檢流計
        </T>
        <T x={20} y={40} size={12} color={C.muted}>
          {v.p < 0.48 ? '磁鐵靠近中' : v.p > 0.52 ? '磁鐵離開中' : '磁鐵停住'}
        </T>
      </g>
    );
  },
  readout: (v) => {
    const e = emfAt(v.p) * (v.pole ? -1 : 1);
    const near = Math.abs(e) < 0.05 ? '' : e > 0 ? 'N' : 'S';
    return [
      { label: '磁通量', value: v.p < 0.48 ? '變多' : v.p > 0.52 ? '變少' : '不變' },
      { label: '線圈靠近磁鐵那端', value: near ? `${near} 極，${v.p < 0.5 ? '推開' : '拉住'}磁鐵` : '沒有感應電流', strong: true },
      { label: 'N 極靠近時', value: v.rev ? '那端變成 N 極，反抗磁通量增加' : '先猜再揭曉', strong: true },
    ];
  },
  onDrag: (px, _py, v) => {
    const d = clamp((LZ.coilX - 40 - px) / 250, 0.12, 1);
    const half = (d - 0.12) / 0.88 / 2;
    return { p: Math.round((v.p <= 0.5 ? 0.5 - half : 0.5 + half) * 100) / 100 };
  },
  dragHint: '左右拖磁鐵，或按播放看靠近再離開',
  mistakes: [
    '以為磁鐵停在線圈裡也有感應電流。只有磁通量在變化時才有。',
    '以為感應電流的磁場一定和磁鐵磁場相反。感應磁場反抗的是「變化」：增加時相反、減少時同向。',
    '以為線圈會把靠近的磁鐵吸進去。冷次定律說會推開，否則能量會憑空增加。',
  ],
  faq: [
    { q: '為什麼叫反抗變化？', a: '如果感應電流幫忙增加磁通量，磁鐵會被越吸越快、電流越來越大，違反能量守恆。所以感應電流的方向一定是阻止變化。' },
    { q: '磁鐵推得越快會怎樣？', a: '磁通量變化越快，感應電動勢越大，檢流計指針偏得越多。' },
  ],
};

/* ═════════ 基礎物理 4：半衰期 ═════════ */

const HL: Frame = { l: 300, r: 520, t: 40, b: 240, x0: 0, x1: 5, y0: 0, y1: 1 };
const LIFE = (() => {
  const r = rng(2026);
  return Array.from({ length: 100 }, () => -Math.log2(1 - r() * 0.999));
})();

const halfLife: ToolDef = {
  subject: '物理',
  slug: 'radioactive-decay-half-life',
  title: '半衰期：每過一段時間剩一半',
  short: '按播放讓 100 個原子核隨機衰變，數一數剩下幾個，跟理論曲線比較。先猜三個半衰期後剩多少。',
  book: BASIC,
  chapter: '物質與基本交互作用',
  track: '學測範圍',
  seoTitle: '半衰期互動圖解｜放射性衰變每經過一個半衰期剩一半，碳 14 定年',
  seoDescription:
    '100 個放射性原子核隨機衰變，每經過一個半衰期約剩一半，三個半衰期剩八分之一。播放時間看衰變過程與剩餘比例曲線，換算碳 14 定年的年代。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '碳 14 的半衰期約 5730 年。一塊木頭的碳 14 剩原來的八分之一，大約過了多少年？',
  guess: { prompt: '經過 3 個半衰期，剩下原來的幾分之幾？', options: ['三分之一', '六分之一', '八分之一', '全部衰變完'], answer: 2, reveal: 'rev' },
  params: [{ key: 't', label: '經過幾個半衰期', min: 0, max: 5, step: 0.05, play: 10, fmt: (n) => `${fx(n, 2)} 個（碳 14 約 ${fx(n * 5730, 0)} 年）` }, rev],
  steps: [
    { title: '先猜', text: '100 個原子核，每一個什麼時候衰變是隨機的。先選答案。', values: { t: 0, rev: 0 } },
    { title: '一個半衰期', text: '過了一個半衰期，大約剩一半。是「大約」，因為每個原子核衰變是隨機的，數量越多越接近一半。', values: { t: 1, rev: 1 } },
    { title: '三個半衰期', text: '一半的一半的一半，剩 ⟦1|8⟧。碳 14 剩八分之一，約 3 × 5730 ≈ 17000 年。', values: { t: 3, rev: 1 } },
    { title: '不會剛好歸零', text: '每過一個半衰期剩一半，理論上永遠不會變成 0。但剩下的數量很少時，隨機性很明顯。', values: { t: 5, rev: 1 } },
  ],
  viewBox: [540, 280],
  render: (v) => {
    const curve: [number, number][] = [];
    for (let i = 0; i <= 100; i++) {
      const t = (i / 100) * 5;
      curve.push([X(HL, t), Y(HL, Math.pow(0.5, t))]);
    }
    const left = LIFE.filter((x) => x > v.t).length;
    const pts: [number, number][] = [];
    for (let i = 0; i <= 50; i++) {
      const t = (i / 50) * v.t;
      pts.push([X(HL, t), Y(HL, LIFE.filter((x) => x > t).length / 100)]);
    }
    return (
      <g>
        {LIFE.map((life, i) => {
          const x = 30 + (i % 10) * 24;
          const y = 40 + Math.floor(i / 10) * 22;
          const alive = life > v.t;
          return <circle key={i} cx={x} cy={y} r={8} fill={alive ? C.accent : '#e3e1dc'} stroke={alive ? '#b86b1e' : C.grid} />;
        })}
        <T x={30} y={270} size={12} bold>
          剩下 {left} 個
        </T>
        <line x1={HL.l} y1={HL.b} x2={HL.r} y2={HL.b} stroke={C.axis} />
        <line x1={HL.l} y1={HL.t} x2={HL.l} y2={HL.b} stroke={C.axis} />
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <T key={k} x={X(HL, k)} y={HL.b + 15} anchor="middle" size={10} color={C.muted}>
            {k}
          </T>
        ))}
        {[0.25, 0.5, 1].map((k) => (
          <g key={k}>
            <line x1={HL.l} y1={r1(Y(HL, k))} x2={HL.r} y2={r1(Y(HL, k))} stroke={C.grid} />
            <T x={HL.l - 4} y={Y(HL, k) + 4} anchor="end" size={10} color={C.muted}>
              {k === 1 ? '1' : k === 0.5 ? '1/2' : '1/4'}
            </T>
          </g>
        ))}
        <T x={HL.r} y={HL.b + 30} anchor="end" size={11} color={C.muted}>
          半衰期的個數
        </T>
        <polyline points={polyline(curve)} fill="none" stroke={C.blue} strokeWidth={2} strokeDasharray="5 3" />
        <polyline points={polyline(pts)} fill="none" stroke={C.accent} strokeWidth={2.4} />
        <T x={HL.r} y={HL.t + 10} anchor="end" size={11} color={C.blue}>
          虛線：理論（1/2 的 t 次方）
        </T>
        <T x={HL.r} y={HL.t + 26} anchor="end" size={11} color={C.accent}>
          實線：這 100 個實際剩下
        </T>
      </g>
    );
  },
  readout: (v) => {
    const left = LIFE.filter((x) => x > v.t).length;
    return [
      { label: '實際剩下', value: `${left} 個（${left}%）`, strong: true },
      { label: '理論剩下', value: `(⟦1|2⟧) 的 ${fx(v.t, 2)} 次方 ≈ ${fx(Math.pow(0.5, v.t) * 100, 1)}%` },
      { label: '三個半衰期', value: v.rev ? '剩八分之一，碳 14 約 17000 年' : '先猜再揭曉', strong: true },
    ];
  },
  mistakes: [
    '以為兩個半衰期就全部衰變完。兩個半衰期剩四分之一，不是零。',
    '以為加熱或加壓可以改變半衰期。半衰期由原子核決定，和溫度、壓力、化學狀態無關。',
    '以為可以預測某一個原子核什麼時候衰變。單一原子核是隨機的，半衰期只對大量原子核有意義。',
  ],
  faq: [
    { q: '碳 14 定年怎麼做？', a: '生物活著時體內碳 14 比例和大氣相同，死後不再補充，碳 14 依半衰期 5730 年衰減。量出剩下比例，就能推算死亡多久。' },
    { q: '半衰期越短代表什麼？', a: '衰變越快，放射性越強，但也越快消失。' },
  ],
};

/* ═════════ 基礎物理 5：氫原子能階與光譜 ═════════ */

const LV = { l: 140, r: 400, t: 40, b: 250 };
const En = (n: number) => -13.6 / (n * n);
const LV_Y = [0, 250, 150, 106, 80, 62, 46];
const lvY = (n: number) => LV_Y[Math.round(clamp(n, 1, 6))];
const SERIES = ['', '萊曼系（紫外線）', '巴耳末系（可見光）', '帕申系（紅外線）', '布拉克系（紅外線）', '蒲芬德系（紅外線）'];

const hydrogen: ToolDef = {
  subject: '物理',
  slug: 'hydrogen-energy-levels-spectrum-lines',
  title: '氫原子能階：電子往下跳放出一顆光子',
  short: '點左邊選電子從哪一層跳、點右邊選跳到哪一層，看放出的光子能量、波長和顏色。巴耳末系四條可見光一次湊齊。',
  book: BASIC,
  chapter: '量子現象',
  track: '學測範圍',
  seoTitle: '氫原子能階互動圖解｜E = −13.6/n² eV，能階差決定光子波長，巴耳末系可見光',
  seoDescription:
    '氫原子能階 En = −13.6/n² eV，電子從高能階躍遷到低能階放出一顆光子，能量等於能階差。點選起點與終點能階，看光子能量、波長與顏色，以及萊曼、巴耳末、帕申系。老師可投影或嵌入上課使用。',
  question: '氫原子的電子從 n = 3 跳到 n = 2，放出的光子能量是多少 eV？是什麼顏色？',
  params: [
    { key: 'hi', label: '從第幾層', min: 2, max: 6, step: 1, smooth: false },
    { key: 'lo', label: '跳到第幾層', min: 1, max: 5, step: 1, smooth: false, maxFn: (v) => v.hi - 1 },
  ],
  steps: [
    { title: '3 → 2：紅光', text: '能階差 = −1.51 − (−3.40) = 1.89 eV，波長約 656 nm，是紅光。氫原子光譜最亮的那條紅線就是它。', values: { hi: 3, lo: 2 } },
    { title: '4 → 2：藍綠光', text: '能階差 2.55 eV，波長約 486 nm。跳到 n = 2 的這一系都在可見光，叫巴耳末系。', values: { hi: 4, lo: 2 } },
    { title: '2 → 1：紫外線', text: '跳到 n = 1 的能階差都很大（10.2 eV 以上），光子是紫外線，叫萊曼系，眼睛看不到。', values: { hi: 2, lo: 1 } },
    { title: '4 → 3：紅外線', text: '跳到 n = 3 的能階差很小，光子是紅外線，叫帕申系。', values: { hi: 4, lo: 3 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const dE = En(v.hi) - En(v.lo);
    const nm = 1240 / dE;
    const col = waveColor(nm);
    const y1 = lvY(v.hi);
    const y2 = lvY(v.lo);
    return (
      <g>
        <T x={60} y={24} anchor="middle" size={12} color={C.muted} bold>
          點這邊選起點
        </T>
        <T x={480} y={24} anchor="middle" size={12} color={C.muted} bold>
          點這邊選終點
        </T>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <g key={n}>
            <line x1={LV.l} y1={r1(lvY(n))} x2={LV.r} y2={r1(lvY(n))} stroke={n === v.hi || n === v.lo ? C.navy : C.muted} strokeWidth={n === v.hi || n === v.lo ? 2.5 : 1.2} />
            <T x={LV.l - 8} y={lvY(n) + 4} anchor="end" size={11} color={C.muted}>
              n = {n}，{fx(En(n), 2)} eV
            </T>
            {n >= 2 && <rect x={20} y={r1(lvY(n) - 7)} width={20} height={14} rx={3} fill={n === v.hi ? C.accent : '#ffffff'} stroke={C.accent} style={{ cursor: 'pointer' }} />}
            {n <= 5 && <rect x={470} y={r1(lvY(n) - 7)} width={20} height={14} rx={3} fill={n === v.lo ? C.blue : '#ffffff'} stroke={C.blue} style={{ cursor: 'pointer' }} />}
          </g>
        ))}
        <Arrow x1={270} y1={y1} x2={270} y2={y2} col={C.navy} w={2.5} />
        <circle cx={270} cy={r1(y1)} r={6} fill={C.accent} />
        <path d={`M 290 ${r1((y1 + y2) / 2)} q 10 -10 20 0 t 20 0 t 20 0 t 20 0`} fill="none" stroke={col} strokeWidth={3} />
        <T x={300} y={(y1 + y2) / 2 - 14} color={col} size={12} bold>
          光子 {fx(dE, 2)} eV
        </T>
        <T x={LV.r} y={262} anchor="end" size={10} color={C.muted}>
          能階間距為示意，未按比例
        </T>
        <rect x={140} y={270} width={260} height={18} fill="#0e1430" />
        {[656, 486, 434, 410].map((w) => (
          <line key={w} x1={r1(140 + ((w - 380) / 370) * 260)} y1={270} x2={r1(140 + ((w - 380) / 370) * 260)} y2={288} stroke={waveColor(w)} strokeWidth={2} opacity={0.35} />
        ))}
        {nm >= 380 && nm <= 750 && <line x1={r1(140 + ((nm - 380) / 370) * 260)} y1={266} x2={r1(140 + ((nm - 380) / 370) * 260)} y2={292} stroke={col} strokeWidth={4} />}
        <T x={408} y={283} size={10} color={C.muted}>
          可見光譜
        </T>
      </g>
    );
  },
  readout: (v) => {
    const dE = En(v.hi) - En(v.lo);
    const nm = 1240 / dE;
    return [
      { label: '光子能量', value: `${fx(En(v.hi), 2)} − (${fx(En(v.lo), 2)}) = ${fx(dE, 2)} eV`, strong: true },
      { label: '波長', value: `λ = ⟦1240|${fx(dE, 2)}⟧ ≈ ${fx(nm, 0)} nm，${bandName(nm)}`, strong: true },
      { label: '屬於', value: SERIES[v.lo] },
    ];
  },
  onDrag: (px, py, v, start): Values | null => {
    if (!start) return null;
    let best = 1;
    for (let n = 1; n <= 6; n++) if (Math.abs(lvY(n) - py) < Math.abs(lvY(best) - py)) best = n;
    if (px < 120 && best >= 2) return { hi: best, lo: Math.min(v.lo, best - 1) };
    if (px > 420 && best <= 5) return { lo: best, hi: Math.max(v.hi, best + 1) };
    return null;
  },
  dragHint: '點左邊橘色方塊選起點能階，點右邊藍色方塊選終點能階',
  mistakes: [
    '能階是負的就以為能量差也是負的。放出的光子能量取高減低，一定是正的。',
    '以為能階差越大波長越長。能量越大頻率越高、波長越短，λ = ⟦hc|E⟧。',
    '以為所有躍遷都看得到。只有跳到 n = 2 的巴耳末系有四條在可見光，其他系是紫外線或紅外線。',
  ],
  faq: [
    { q: '1240 是怎麼來的？', a: '光子能量 E = ⟦hc|λ⟧。用 eV 和 nm 當單位時，hc ≈ 1240 eV·nm，所以 λ（nm）= ⟦1240|E（eV）⟧。' },
    { q: '為什麼光譜是一條一條的線？', a: '原子的能階是不連續的，能階差只有幾種固定值，放出的光子能量也只有那幾種，所以是線狀光譜。' },
  ],
};

/* ═════════ 選修物理Ⅰ 1：拋體運動 ═════════ */

const PJ: Frame = { l: 50, r: 520, t: 20, b: 270, x0: 0, x1: 95, y0: 0, y1: 50 };
const G = 10;

const projectile: ToolDef = {
  subject: '物理',
  slug: 'projectile-motion-launch-angle-range',
  title: '斜向拋射：幾度丟得最遠',
  short: '拖初速向量改速度和仰角，按播放看拋物線。45° 最遠，30° 和 60° 落在同一點。先猜再揭曉。',
  book: P1,
  chapter: '平面運動',
  track: EXAM,
  seoTitle: '斜向拋射互動圖解｜水平等速、鉛直等加速，射程 R = v² sin 2θ / g，45° 最遠',
  seoDescription:
    '拖動初速向量改變速率與仰角，播放拋體飛行，看水平距離、最大高度與飛行時間。水平方向等速、鉛直方向等加速度，45° 射程最遠，互餘角射程相同。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '同樣以 20 m/s 丟出，仰角 30° 和 60° 哪一個丟得比較遠？幾度最遠？（g = 10 m/s²）',
  guess: { prompt: '同樣初速，仰角幾度丟最遠？', options: ['30°', '45°', '60°', '越高越遠'], answer: 1, reveal: 'rev' },
  params: [
    { key: 't', label: '飛行時間比例', min: 0, max: 1, step: 0.01, play: 4 },
    { key: 'v', label: '初速（m/s）', min: 10, max: 30, step: 1 },
    { key: 'th', label: '仰角', min: 5, max: 85, step: 5, fmt: (n) => `${n}°` },
    rev,
  ],
  steps: [
    { title: '先猜', text: '初速 20 m/s、仰角 30°。拖箭頭可以改速度和角度。先選答案。', values: { t: 1, v: 20, th: 30, rev: 0 } },
    { title: '45° 最遠', text: 'R = ⟦v² sin 2θ|g⟧，sin 2θ 在 θ = 45° 時最大等於 1，射程 ⟦400|10⟧ = 40 m。', values: { t: 1, v: 20, th: 45, rev: 1 } },
    { title: '60° 和 30° 一樣遠', text: 'sin 120° = sin 60°，互餘的兩個角射程相同。60° 飛得比較高、比較久，30° 比較低、比較快落地。', values: { t: 1, v: 20, th: 60, rev: 1 } },
    { title: '最高點速度不是零', text: '最高點鉛直速度為零，但水平速度 v cos θ 一直不變，所以速度不是零。', values: { t: 0.5, v: 20, th: 60, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const th = rad(v.th);
    const vx = v.v * Math.cos(th);
    const vy = v.v * Math.sin(th);
    const tf = (2 * vy) / G;
    const path = (vv: number, a: number) => {
      const ax = vv * Math.cos(a);
      const ay = vv * Math.sin(a);
      const tt = (2 * ay) / G;
      const o: [number, number][] = [];
      for (let i = 0; i <= 60; i++) {
        const t = (i / 60) * tt;
        o.push([X(PJ, ax * t), Y(PJ, ay * t - 0.5 * G * t * t)]);
      }
      return polyline(o);
    };
    const t = v.t * tf;
    const bx = vx * t;
    const by = vy * t - 0.5 * G * t * t;
    const ox = X(PJ, 0);
    const oy = Y(PJ, 0);
    const tip = [ox + vx * 3, oy - vy * 3];
    return (
      <g>
        <line x1={PJ.l} y1={PJ.b} x2={PJ.r} y2={PJ.b} stroke={C.axis} />
        {[20, 40, 60, 80].map((k) => (
          <g key={k}>
            <line x1={r1(X(PJ, k))} y1={PJ.t} x2={r1(X(PJ, k))} y2={PJ.b} stroke={C.grid} />
            <T x={X(PJ, k)} y={PJ.b + 15} anchor="middle" size={10} color={C.muted}>
              {k} m
            </T>
          </g>
        ))}
        {v.rev === 1 && v.th !== 45 && <polyline points={path(v.v, rad(90 - v.th))} fill="none" stroke={C.green} strokeWidth={1.5} strokeDasharray="5 4" />}
        {v.rev === 1 && <polyline points={path(v.v, rad(45))} fill="none" stroke={C.muted} strokeWidth={1} strokeDasharray="2 4" />}
        <polyline points={path(v.v, th)} fill="none" stroke={C.blue} strokeWidth={2.2} />
        <circle cx={r1(X(PJ, bx))} cy={r1(Y(PJ, by))} r={7} fill={C.navy} />
        <Arrow x1={X(PJ, bx)} y1={Y(PJ, by)} x2={X(PJ, bx) + vx * 2} y2={Y(PJ, by)} col={C.green} w={2} />
        <Arrow x1={X(PJ, bx)} y1={Y(PJ, by)} x2={X(PJ, bx)} y2={Y(PJ, by) - (vy - G * t) * 2} col={C.red} w={2} />
        <Arrow x1={ox} y1={oy} x2={tip[0]} y2={tip[1]} col={C.accent} w={2.5} />
        <Handle x={r1(tip[0])} y={r1(tip[1])} label={`${v.v} m/s、${v.th}°`} />
        {v.rev === 1 && v.th !== 45 && (
          <T x={X(PJ, (v.v * v.v * Math.sin(2 * th)) / G)} y={PJ.b - 8} anchor="middle" size={11} color={C.green}>
            {90 - v.th}° 也落在這
          </T>
        )}
      </g>
    );
  },
  readout: (v) => {
    const th = rad(v.th);
    const R = (v.v * v.v * Math.sin(2 * th)) / G;
    const H = Math.pow(v.v * Math.sin(th), 2) / (2 * G);
    return [
      { label: '射程', value: `R = ⟦${v.v}² × sin ${2 * v.th}°|10⟧ = ${fx(R, 1)} m`, strong: true },
      { label: '最大高度', value: `${fx(H, 1)} m，飛行時間 ${fx((2 * v.v * Math.sin(th)) / G, 2)} s` },
      { label: '最遠的角度', value: v.rev ? '45°，互餘的兩角射程相同' : '先猜再揭曉', strong: true },
    ];
  },
  onDrag: (px, py) => {
    const dx = px - X(PJ, 0);
    const dy = Y(PJ, 0) - py;
    return { v: Math.round(clamp(Math.hypot(dx, dy) / 3, 10, 30)), th: Math.round(clamp(deg(Math.atan2(dy, dx)), 5, 85) / 5) * 5 };
  },
  dragHint: '拖橘色箭頭改初速與仰角，按播放看飛行',
  mistakes: [
    '以為最高點速度為零。只有鉛直速度為零，水平速度一直保持 v cos θ。',
    '以為仰角越大丟越遠。太高會花太多速度往上，45° 最遠（忽略空氣阻力）。',
    '水平方向也用加速度算。拋體只受重力，水平方向等速度。',
  ],
  faq: [
    { q: '為什麼互餘角射程相同？', a: '射程正比於 sin 2θ，而 sin 2θ = sin (180° − 2θ) = sin 2(90° − θ)，所以 θ 和 90° − θ 的射程一樣。' },
    { q: '從高處水平丟出怎麼算？', a: '水平等速 x = vt，鉛直自由落體 h = ½gt²。先用高度求時間，再算水平距離。' },
  ],
};

/* ═════════ 選修物理Ⅰ 2：渡河問題 ═════════ */

const RV: Frame = { l: 60, r: 500, t: 40, b: 260, x0: -60, x1: 140, y0: 0, y1: 100 };

const river: ToolDef = {
  subject: '物理',
  slug: 'relative-velocity-river-crossing-boat',
  title: '渡河：船頭朝哪最快、朝哪路線最短',
  short: '調船頭方向和水流速度，按播放看船被水沖到哪裡。船頭正對岸最快，偏上游才能直直過河。先猜再揭曉。',
  book: P1,
  chapter: '平面運動',
  track: EXAM,
  seoTitle: '渡河問題互動圖解｜相對速度向量合成，最短時間船頭垂直河岸、最短路徑偏上游',
  seoDescription:
    '船相對水的速度加上水流速度就是船對岸的速度。調整船頭角度與水流速度，播放渡河過程，看渡河時間與下游偏移。船頭垂直河岸時間最短，偏向上游可以直達正對岸。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '河寬 100 m，水流 3 m/s，船在靜水中 5 m/s。要最快到對岸，船頭該朝哪？要直直到正對岸呢？',
  guess: { prompt: '要最快到對岸，船頭該朝哪？', options: ['正對著對岸', '偏向上游', '偏向下游'], answer: 0, reveal: 'rev' },
  params: [
    { key: 't', label: '時間比例', min: 0, max: 1, step: 0.01, play: 5 },
    { key: 'a', label: '船頭偏向上游的角度', min: -40, max: 60, step: 1, fmt: (n) => (n === 0 ? '0°（正對岸）' : n > 0 ? `偏上游 ${n}°` : `偏下游 ${-n}°`) },
    { key: 'u', label: '水流速度（m/s）', min: 0, max: 4, step: 0.5 },
    rev,
  ],
  steps: [
    { title: '先猜', text: '河寬 100 m、水流 3 m/s 往右，船在靜水中 5 m/s。先選答案。', values: { t: 1, a: 0, u: 3, rev: 0 } },
    { title: '正對岸：最快', text: '船頭垂直河岸時，5 m/s 全部用來過河，100 ÷ 5 = 20 s，最快。但被沖到下游 3 × 20 = 60 m。', values: { t: 1, a: 0, u: 3, rev: 1 } },
    { title: '偏上游 37°：直達對岸', text: '船頭偏上游，讓 5 sin θ = 3，θ = 37°。往上游的分量剛好抵消水流，直直到正對岸，過河分量 4 m/s，要 25 s。', values: { t: 1, a: 37, u: 3, rev: 1 } },
    { title: '偏下游：又慢又遠', text: '船頭偏下游，過河的分量變小、時間變長，還被沖得更遠。', values: { t: 1, a: -30, u: 3, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const a = rad(v.a);
    const vy = 5 * Math.cos(a);
    const vx = -5 * Math.sin(a) + v.u;
    const tf = 100 / vy;
    const t = v.t * tf;
    const bx = vx * t;
    const by = vy * t;
    const P = (x: number, y: number) => [X(RV, x), Y(RV, y)] as const;
    const [px, py] = P(bx, by);
    const [ox, oy] = P(0, 0);
    return (
      <g>
        <rect x={RV.l} y={RV.t} width={RV.r - RV.l} height={RV.b - RV.t} fill="#d9ebfa" />
        <rect x={RV.l} y={RV.t - 18} width={RV.r - RV.l} height={18} fill="#9bbf73" />
        <rect x={RV.l} y={RV.b} width={RV.r - RV.l} height={18} fill="#9bbf73" />
        {[60, 130, 200].map((y) =>
          [0, 1, 2, 3].map((i) => <Arrow key={`${y}${i}`} x1={RV.l + 30 + i * 120} y1={y} x2={RV.l + 30 + i * 120 + v.u * 10} y2={y} col="#8fb3d9" w={1.5} />),
        )}
        <line x1={r1(ox)} y1={RV.t} x2={r1(ox)} y2={RV.b} stroke={C.muted} strokeDasharray="4 4" />
        <T x={ox + 4} y={RV.t - 4} size={10} color={C.muted}>
          正對岸
        </T>
        <line x1={r1(ox)} y1={r1(oy)} x2={r1(P(vx * tf, 100)[0])} y2={r1(P(vx * tf, 100)[1])} stroke={C.accent} strokeWidth={1.5} strokeDasharray="6 4" />
        <Arrow x1={px} y1={py} x2={px - 5 * Math.sin(a) * 9} y2={py - vy * 9} col={C.blue} label="船頭" />
        <Arrow x1={px} y1={py} x2={px + v.u * 9} y2={py} col={C.green} />
        <Arrow x1={px} y1={py} x2={px + vx * 9} y2={py - vy * 9} col={C.accent} w={3} />
        <rect x={r1(px - 8)} y={r1(py - 5)} width={16} height={10} rx={3} fill={C.navy} transform={`rotate(${r1(-v.a)} ${r1(px)} ${r1(py)})`} />
      </g>
    );
  },
  readout: (v) => {
    const a = rad(v.a);
    const vy = 5 * Math.cos(a);
    const vx = -5 * Math.sin(a) + v.u;
    const tf = 100 / vy;
    return [
      { label: '渡河時間', value: `⟦100|5 cos ${v.a}°⟧ = ${fx(tf, 1)} s`, strong: true },
      { label: '到對岸時', value: Math.abs(vx * tf) < 0.5 ? '剛好在正對岸' : `往${vx > 0 ? '下' : '上'}游偏 ${fx(Math.abs(vx * tf), 1)} m` },
      { label: '最快的船頭方向', value: v.rev ? '正對對岸；直達正對岸要偏上游' : '先猜再揭曉', strong: true },
    ];
  },
  mistakes: [
    '以為要最快就要對準正對岸「走直線」。最快是船頭垂直河岸，路線會斜向下游。',
    '把船對水的速度和船對岸的速度混為一談。船對岸 = 船對水 + 水對岸，要用向量相加。',
    '水流比船速快也想直達正對岸。水流大於船速時，無論怎麼偏都會被沖向下游。',
  ],
  faq: [
    { q: '水流會讓渡河變慢嗎？', a: '船頭垂直河岸時不會。水流和河岸平行，不影響過河方向的速度，只讓船偏向下游。' },
    { q: '最短路徑時船頭怎麼偏？', a: '船速大於水流時，偏上游 θ，滿足 v 船 sin θ = v 水，可以直達正對岸。' },
  ],
};

/* ═════════ 選修物理Ⅰ 3：等速圓周運動 ═════════ */

const CM = { cx: 200, cy: 155, s: 40 };

const circular: ToolDef = {
  subject: '物理',
  slug: 'uniform-circular-motion-centripetal-string-cut',
  title: '等速圓周運動：繩子斷了球往哪飛',
  short: '拖球繞圈，看速度沿切線、加速度指向圓心。打開「剪斷繩子」再按播放，球沿切線直直飛出去。先猜再揭曉。',
  book: P1,
  chapter: '圓周運動',
  track: EXAM,
  seoTitle: '等速圓周運動互動圖解｜向心加速度 a = v²/r，繩子斷了沿切線飛出',
  seoDescription:
    '做等速圓周運動的球，速度方向沿切線、加速度指向圓心，大小 a = v²/r。拖動球的位置、調整速率與半徑，剪斷繩子後播放，看球沿切線等速飛出。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '用繩子甩著球做等速圓周運動。繩子在某一瞬間斷掉，球會往哪個方向飛？',
  guess: { prompt: '繩子斷掉的瞬間，球往哪飛？', options: ['沿半徑往外', '沿切線直直飛出', '繼續繞圓', '畫螺旋往外'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'a', label: '球的位置', min: 0, max: 360, step: 5, fmt: (n) => `${n}°` },
    { key: 'v', label: '速率（m/s）', min: 1, max: 6, step: 0.5 },
    { key: 'r', label: '半徑（m）', min: 1, max: 3, step: 0.5 },
    { key: 'cut', label: '剪斷繩子', min: 0, max: 1, step: 1, kind: 'toggle' },
    { key: 's', label: '剪斷後經過的時間', min: 0, max: 1, step: 0.02, play: 3 },
    rev,
  ],
  steps: [
    { title: '先猜', text: '球在最上方往左走，繩子拉著它轉。先選答案。', values: { a: 90, v: 3, r: 2, cut: 0, s: 0, rev: 0 } },
    { title: '沿切線飛出', text: '繩子斷了就沒有向心力，球不再轉彎，以斷掉瞬間的速度沿切線等速直線前進（慣性）。', values: { a: 90, v: 3, r: 2, cut: 1, s: 1, rev: 1 } },
    { title: '加速度指向圓心', text: '速率不變但方向一直在變，所以有加速度，指向圓心，大小 ⟦v²|r⟧ = ⟦9|2⟧ = 4.5 m/s²。', values: { a: 30, v: 3, r: 2, cut: 0, s: 0, rev: 1 } },
    { title: '速度加倍', text: '速率變 2 倍，向心加速度變 4 倍，繩子要拉得更用力。', values: { a: 30, v: 6, r: 2, cut: 0, s: 0, rev: 1 } },
  ],
  viewBox: [540, 310],
  render: (v) => {
    const R = v.r * CM.s;
    const a = rad(v.a);
    const bx = CM.cx + R * Math.cos(a);
    const by = CM.cy - R * Math.sin(a);
    const tx = -Math.sin(a);
    const ty = -Math.cos(a);
    const fly = v.cut ? v.s * v.v * 40 : 0;
    const fx2 = bx + tx * fly;
    const fy2 = by + ty * fly;
    const ac = (v.v * v.v) / v.r;
    return (
      <g>
        <circle cx={CM.cx} cy={CM.cy} r={r1(R)} fill="none" stroke={C.grid} strokeWidth={2} strokeDasharray="5 4" />
        <circle cx={CM.cx} cy={CM.cy} r={4} fill={C.navy} />
        {!v.cut && <line x1={CM.cx} y1={CM.cy} x2={r1(bx)} y2={r1(by)} stroke={C.navy} strokeWidth={1.5} />}
        {v.cut === 1 && (
          <g>
            <line x1={CM.cx} y1={CM.cy} x2={r1(CM.cx + (bx - CM.cx) * 0.4)} y2={r1(CM.cy + (by - CM.cy) * 0.4)} stroke={C.navy} strokeWidth={1.5} />
            <line x1={r1(bx)} y1={r1(by)} x2={r1(fx2)} y2={r1(fy2)} stroke={C.accent} strokeDasharray="4 3" />
          </g>
        )}
        <Arrow x1={fx2} y1={fy2} x2={fx2 + tx * v.v * 12} y2={fy2 + ty * v.v * 12} col={C.green} label="速度" />
        {!v.cut && <Arrow x1={bx} y1={by} x2={bx + (CM.cx - bx) / R * Math.min(ac * 6, R - 10)} y2={by + (CM.cy - by) / R * Math.min(ac * 6, R - 10)} col={C.red} label="加速度" lx={-60} />}
        <Handle x={r1(fx2)} y={r1(fy2)} />
        <rect x={400} y={40} width={130} height={90} rx={10} fill="#ffffff" stroke={C.grid} />
        <T x={410} y={62} size={12} bold>
          a = v² ÷ r
        </T>
        <T x={410} y={86} size={12} color={C.red} bold>
          {fx(ac, 2)} m/s²
        </T>
        <T x={410} y={110} size={11} color={C.muted}>
          {v.cut ? '繩斷：不再轉彎' : '繩子提供向心力'}
        </T>
      </g>
    );
  },
  readout: (v) => {
    const ac = (v.v * v.v) / v.r;
    return [
      { label: '向心加速度', value: `a = ⟦${fx(v.v, 1)}²|${fx(v.r, 1)}⟧ = ${fx(ac, 2)} m/s²`, strong: true },
      { label: '週期', value: `T = ⟦2π × ${fx(v.r, 1)}|${fx(v.v, 1)}⟧ ≈ ${fx((2 * Math.PI * v.r) / v.v, 2)} s` },
      { label: '繩子斷掉', value: v.rev ? '沿切線等速直線飛出' : '先猜再揭曉', strong: true },
    ];
  },
  onDrag: (px, py, v) => {
    if (v.cut) return null;
    let a = deg(Math.atan2(CM.cy - py, px - CM.cx));
    if (a < 0) a += 360;
    return { a: Math.round(a / 5) * 5 };
  },
  dragHint: '拖球繞圈；打開剪斷繩子再按播放',
  mistakes: [
    '以為有「離心力」把球往外甩，所以繩斷時沿半徑飛出。地面上看沒有離心力，球是因為慣性沿切線前進。',
    '以為等速圓周運動沒有加速度。速率不變但方向一直變，加速度指向圓心。',
    '以為向心力是另外多出來的一種力。向心力是繩子張力、重力、摩擦力等提供的合力。',
  ],
  faq: [
    { q: '汽車轉彎時誰提供向心力？', a: '平路上是輪胎和地面的靜摩擦力。速度太快需要的向心力超過最大靜摩擦力，車子就會打滑。' },
    { q: '向心加速度還能怎麼寫？', a: 'a = ⟦v²|r⟧ = rω² = ⟦4π²r|T²⟧，ω 是角速度、T 是週期。' },
  ],
};

/* ═════════ 選修物理Ⅰ 4：斜面與摩擦力 ═════════ */

const IN = { ox: 60, oy: 260, L: 300 };

const incline: ToolDef = {
  subject: '物理',
  slug: 'inclined-plane-static-friction-critical-angle',
  title: '斜面上的木塊：多陡才會滑下來',
  short: '拖斜面頂端把坡變陡，看重力分量和最大靜摩擦力誰大。超過臨界角 tan θ = μ 就開始滑。先猜再揭曉。',
  book: P1,
  chapter: '牛頓運動定律',
  track: EXAM,
  seoTitle: '斜面摩擦力互動圖解｜靜摩擦力隨外力變化，臨界角 tan θ = μs，滑動後的加速度',
  seoDescription:
    '木塊放在斜面上，重力沿斜面分量 mg sin θ 由靜摩擦力抵消，最大靜摩擦力 μs mg cos θ。拖動斜面角度與摩擦係數，看木塊何時開始滑、靜摩擦力大小與滑動加速度。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '木塊和斜面的靜摩擦係數 0.5。斜面要傾斜到大約幾度，木塊才會開始下滑？',
  guess: { prompt: 'μs = 0.5 時，斜面約幾度開始滑？', options: ['20°', '27°', '35°', '45°'], answer: (v) => [20, 27, 35, 45].reduce((b, x, i, arr) => (Math.abs(x - deg(Math.atan(v.mu))) < Math.abs(arr[b] - deg(Math.atan(v.mu))) ? i : b), 0), reveal: 'rev' },
  params: [
    { key: 'th', label: '斜面角度', min: 0, max: 60, step: 1, fmt: (n) => `${n}°` },
    { key: 'mu', label: '靜摩擦係數 μs', min: 0.1, max: 1, step: 0.05 },
    rev,
  ],
  steps: [
    { title: '先猜', text: '2 kg 木塊，μs = 0.5、動摩擦係數 0.4。斜面先放 15°，木塊不動。先選答案。', values: { th: 15, mu: 0.5, rev: 0 } },
    { title: '靜摩擦力會變', text: '還沒滑時，靜摩擦力剛好等於 mg sin θ，坡越陡它越大，不是固定等於 μN。', values: { th: 20, mu: 0.5, rev: 1 } },
    { title: '臨界角', text: 'mg sin θ = μs mg cos θ，tan θ = 0.5，θ ≈ 27°。再陡一點就滑。', values: { th: 27, mu: 0.5, rev: 1 } },
    { title: '滑動以後', text: '滑動後改成動摩擦力 μk mg cos θ，合力 = mg sin θ − μk mg cos θ，木塊加速下滑。', values: { th: 40, mu: 0.5, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const th = rad(v.th);
    const tx = IN.ox + IN.L * Math.cos(th);
    const ty = IN.oy - IN.L * Math.sin(th);
    const slide = Math.tan(th) > v.mu + 1e-9;
    const bx = IN.ox + IN.L * 0.55 * Math.cos(th);
    const by = IN.oy - IN.L * 0.55 * Math.sin(th);
    const nx = -Math.sin(th);
    const ny = -Math.cos(th);
    const cx = bx + nx * 18;
    const cy = by + ny * 18;
    const k = 4.5;
    const mg = 20;
    const down = mg * Math.sin(th);
    const N = mg * Math.cos(th);
    const fmax = v.mu * N;
    const f = slide ? v.mu * 0.8 * N : down;
    const ux = -Math.cos(th);
    const uy = Math.sin(th);
    return (
      <g>
        <polygon points={`${IN.ox},${IN.oy} ${r1(tx)},${r1(ty)} ${r1(tx)},${IN.oy}`} fill="#e9dcc0" stroke={C.axis} />
        <path d={`M ${IN.ox + 40} ${IN.oy} A 40 40 0 0 0 ${r1(IN.ox + 40 * Math.cos(th))} ${r1(IN.oy - 40 * Math.sin(th))}`} fill="none" stroke={C.muted} />
        <T x={IN.ox + 46} y={IN.oy - 6} size={11} color={C.muted}>
          {v.th}°
        </T>
        <rect x={r1(cx - 18)} y={r1(cy - 18)} width={36} height={36} fill={slide ? C.accent : C.navyLight} transform={`rotate(${r1(-v.th)} ${r1(cx)} ${r1(cy)})`} />
        <Arrow x1={cx} y1={cy} x2={cx} y2={cy + mg * k} col={C.navy} label="mg" />
        <Arrow x1={cx} y1={cy} x2={cx + nx * N * k} y2={cy + ny * N * k} col={C.blue} label="N" />
        <Arrow x1={cx} y1={cy} x2={cx - ux * f * k} y2={cy - uy * f * k} col={C.red} label={slide ? '動摩擦' : '靜摩擦'} />
        {slide && <Arrow x1={cx + nx * 30} y1={cy + ny * 30} x2={cx + nx * 30 + ux * 40} y2={cy + ny * 30 + uy * 40} col={C.accent} w={3} label="滑下" />}
        <Handle x={r1(tx)} y={r1(ty)} />
        <rect x={380} y={30} width={150} height={110} rx={10} fill="#ffffff" stroke={C.grid} />
        <T x={390} y={52} size={11}>
          下滑分量 {fx(down, 1)} N
        </T>
        <rect x={390} y={58} width={r1(down * 6)} height={10} fill={C.navy} />
        <T x={390} y={88} size={11} color={C.red}>
          最大靜摩擦 {fx(fmax, 1)} N
        </T>
        <rect x={390} y={94} width={r1(Math.min(fmax * 6, 130))} height={10} fill={C.red} />
        <T x={390} y={128} size={12} color={slide ? C.accent : C.green} bold>
          {slide ? '會滑下來' : '不會滑'}
        </T>
      </g>
    );
  },
  readout: (v) => {
    const th = rad(v.th);
    const slide = Math.tan(th) > v.mu + 1e-9;
    const a = slide ? 10 * (Math.sin(th) - 0.8 * v.mu * Math.cos(th)) : 0;
    return [
      { label: '摩擦力', value: slide ? `動摩擦 μk N = ${fx(0.8 * v.mu * 20 * Math.cos(th), 1)} N` : `靜摩擦 = mg sin θ = ${fx(20 * Math.sin(th), 1)} N`, strong: true },
      { label: '加速度', value: slide ? `${fx(a, 2)} m/s²（沿斜面向下）` : '0，靜止' },
      { label: '臨界角', value: v.rev ? `tan θ = ${fx(v.mu, 2)}，θ ≈ ${fx(deg(Math.atan(v.mu)), 1)}°` : '先猜再揭曉', strong: true },
    ];
  },
  onDrag: (px, py) => ({ th: Math.round(clamp(deg(Math.atan2(IN.oy - py, px - IN.ox)), 0, 60)) }),
  dragHint: '拖斜面頂端改角度（動摩擦係數設為靜摩擦的 0.8 倍）',
  mistakes: [
    '以為靜摩擦力永遠等於 μs N。μs N 是「最大」靜摩擦力，沒滑時靜摩擦力只等於需要抵消的外力。',
    '正向力直接寫 mg。在斜面上正向力是 mg cos θ。',
    '以為臨界角和質量有關。mg 兩邊消掉，臨界角只看 tan θ = μs。',
  ],
  faq: [
    { q: '為什麼動摩擦係數比靜摩擦係數小？', a: '開始滑動後接觸面的微小凹凸來不及咬合，阻力變小，所以推動前最費力，動起來後比較省力。' },
    { q: '量 μs 最簡單的方法？', a: '慢慢抬高斜面，記下木塊剛開始滑的角度，μs = tan θ。' },
  ],
};

/* ═════════ 選修物理Ⅰ 5：阿特午機 ═════════ */

const AT = { cx: 270, cy: 50, r: 30 };

const atwood: ToolDef = {
  subject: '物理',
  slug: 'atwood-machine-tension-acceleration',
  title: '阿特午機：繩子張力是多少',
  short: '調兩邊質量，按播放看誰往下掉、加速度多大。繩子張力介於兩邊重量之間。先猜再揭曉。',
  book: P1,
  chapter: '牛頓運動定律',
  track: EXAM,
  seoTitle: '阿特午機互動圖解｜連體運動 a = (m₂ − m₁)g/(m₁ + m₂)，繩子張力怎麼算',
  seoDescription:
    '兩個物體用繩子跨過滑輪相連，把兩者當成一個系統求加速度，再對單一物體求張力。調整兩邊質量並播放，看加速度、張力與位移。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '3 kg 和 5 kg 的物體掛在滑輪兩邊，忽略摩擦與繩重。繩子張力多大？（g = 10 m/s²）',
  guess: { prompt: '3 kg 和 5 kg 掛兩邊，繩子張力是？', options: ['30 N', '37.5 N', '40 N', '50 N'], answer: 1, reveal: 'rev' },
  params: [
    { key: 't', label: '時間（s）', min: 0, max: 1.5, step: 0.02, play: 3 },
    { key: 'm1', label: '左邊 m₁（kg）', min: 1, max: 10, step: 1 },
    { key: 'm2', label: '右邊 m₂（kg）', min: 1, max: 10, step: 1 },
    rev,
  ],
  steps: [
    { title: '先猜', text: '左 3 kg、右 5 kg。先選答案。', values: { t: 0, m1: 3, m2: 5, rev: 0 } },
    { title: '整個系統', text: '把兩個物體加繩子當一個系統：淨力 = 50 − 30 = 20 N，總質量 8 kg，a = 2.5 m/s²。', values: { t: 1, m1: 3, m2: 5, rev: 1 } },
    { title: '張力', text: '只看左邊 3 kg：T − 30 = 3 × 2.5，T = 37.5 N。介於 30 N 和 50 N 之間。', values: { t: 1.5, m1: 3, m2: 5, rev: 1 } },
    { title: '一樣重', text: '兩邊都 4 kg，淨力為零，靜止或等速；張力剛好等於 40 N。', values: { t: 1.5, m1: 4, m2: 4, rev: 1 } },
  ],
  viewBox: [540, 330],
  render: (v) => {
    const a = ((v.m2 - v.m1) * 10) / (v.m1 + v.m2);
    const s = clamp(0.5 * a * v.t * v.t, -1.3, 1.3);
    const py = 60;
    const y1 = 180 - s * py;
    const y2 = 180 + s * py;
    const box = (x: number, y: number, m: number) => {
      const h = 18 + m * 3;
      return (
        <g>
          <rect x={x - 22} y={r1(y)} width={44} height={h} fill={C.navyLight} />
          <T x={x} y={y + h / 2 + 5} anchor="middle" color="#ffffff" size={12} bold>
            {m} kg
          </T>
        </g>
      );
    };
    const Tn = (2 * v.m1 * v.m2 * 10) / (v.m1 + v.m2);
    return (
      <g>
        <line x1={200} y1={20} x2={340} y2={20} stroke={C.axis} strokeWidth={3} />
        <line x1={AT.cx} y1={20} x2={AT.cx} y2={AT.cy} stroke={C.axis} strokeWidth={2} />
        <circle cx={AT.cx} cy={AT.cy} r={AT.r} fill="#e3e1dc" stroke={C.axis} strokeWidth={2} />
        <line x1={AT.cx - AT.r} y1={AT.cy} x2={AT.cx - AT.r} y2={r1(y1)} stroke={C.navy} strokeWidth={1.5} />
        <line x1={AT.cx + AT.r} y1={AT.cy} x2={AT.cx + AT.r} y2={r1(y2)} stroke={C.navy} strokeWidth={1.5} />
        {box(AT.cx - AT.r, y1, v.m1)}
        {box(AT.cx + AT.r, y2, v.m2)}
        <Arrow x1={AT.cx - AT.r - 40} y1={y1 + 10} x2={AT.cx - AT.r - 40} y2={y1 + 10 - Tn * 1.2} col={C.blue} label="T" lx={-18} />
        <Arrow x1={AT.cx - AT.r - 40} y1={y1 + 10} x2={AT.cx - AT.r - 40} y2={y1 + 10 + v.m1 * 10 * 1.2} col={C.red} label="m₁g" lx={-34} ly={14} />
        <Arrow x1={AT.cx + AT.r + 40} y1={y2 + 10} x2={AT.cx + AT.r + 40} y2={y2 + 10 - Tn * 1.2} col={C.blue} label="T" />
        <Arrow x1={AT.cx + AT.r + 40} y1={y2 + 10} x2={AT.cx + AT.r + 40} y2={y2 + 10 + v.m2 * 10 * 1.2} col={C.red} label="m₂g" ly={14} />
        <T x={20} y={300} size={12} color={C.muted}>
          {a === 0 ? '兩邊一樣重，不會加速' : `${a > 0 ? '右' : '左'}邊往下，a = ${fx(Math.abs(a), 2)} m/s²`}
        </T>
      </g>
    );
  },
  readout: (v) => {
    const a = ((v.m2 - v.m1) * 10) / (v.m1 + v.m2);
    const Tn = (2 * v.m1 * v.m2 * 10) / (v.m1 + v.m2);
    return [
      { label: '加速度', value: `a = ⟦(${v.m2} − ${v.m1}) × 10|${v.m1} + ${v.m2}⟧ = ${fx(Math.abs(a), 2)} m/s²`, strong: true },
      { label: '張力', value: v.rev ? `T = ⟦2 × ${v.m1} × ${v.m2} × 10|${v.m1} + ${v.m2}⟧ = ${fx(Tn, 2)} N` : '先猜再揭曉', strong: true },
      { label: '檢查', value: `張力介於 ${v.m1 * 10} N 和 ${v.m2 * 10} N 之間` },
    ];
  },
  mistakes: [
    '以為繩子張力等於較重那邊的重量。重的那邊在加速往下，張力一定比它的重量小。',
    '把整個系統的加速度用單一物體的質量去算。求加速度用總質量，求張力才拆開看單一物體。',
    '以為兩邊質量相等時繩子張力為零。張力等於各自的重量 mg。',
  ],
  faq: [
    { q: '為什麼張力是 ⟦2m₁m₂g|m₁ + m₂⟧？', a: '對 m₁：T − m₁g = m₁a；把 a = ⟦(m₂ − m₁)g|m₁ + m₂⟧ 代入整理，就得到 T = ⟦2m₁m₂g|m₁ + m₂⟧。' },
    { q: '阿特午機以前拿來做什麼？', a: '用兩個接近的質量讓加速度變小，自由落體太快量不準，放慢後就能測重力加速度 g。' },
  ],
};

export const PHYSICS_A_TOOLS: ToolDef[] = [photoelectric, doppler, lenz, halfLife, hydrogen, projectile, river, circular, incline, atwood];
export { Arrow, waveColor, bandName, rng };
