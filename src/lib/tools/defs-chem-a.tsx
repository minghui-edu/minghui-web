import type { ToolDef, Values } from './types';
import { C } from './types';
import { fx, clamp, X, Y, polyline, type Frame } from './defs-math-chapters';
import { T, r1, rev } from './defs-earth';
import { Arrow, rng } from './defs-physics-a';

/* 化學互動圖解（一）：基礎化學 5 支、選修化學Ⅰ（物質與能量）5 支。 */

const BASIC = '基礎化學';
const CH1 = '選修化學Ⅰ';
const EXAM = '分科測驗';

/* ───── 共用：滴定的 pH（電荷平衡二分法，強酸 Ka 給 Infinity） ───── */
function titrPH(Ca: number, Va: number, Cb: number, Vb: number, Ka: number) {
  const V = Va + Vb;
  const ca = (Ca * Va) / V;
  const na = (Cb * Vb) / V;
  const f = (ph: number) => {
    const h = 10 ** -ph;
    const oh = 1e-14 / h;
    const a = Ka === Infinity ? ca : (ca * Ka) / (Ka + h);
    return h + na - oh - a;
  };
  let lo = 0;
  let hi = 14;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (f(m) > 0) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}

/** 兩色之間內插 */
function mix(c1: [number, number, number], c2: [number, number, number], k: number) {
  const t = clamp(k, 0, 1);
  return `rgb(${Math.round(c1[0] + (c2[0] - c1[0]) * t)},${Math.round(c1[1] + (c2[1] - c1[1]) * t)},${Math.round(c1[2] + (c2[2] - c1[2]) * t)})`;
}

const IND = [
  { n: '酚酞', lo: 8.2, hi: 10, a: [245, 245, 250] as [number, number, number], b: [226, 60, 140] as [number, number, number], ra: '無色', rb: '粉紅' },
  { n: '甲基橙', lo: 3.1, hi: 4.4, a: [220, 50, 40] as [number, number, number], b: [240, 200, 40] as [number, number, number], ra: '紅', rb: '黃' },
  { n: '溴瑞香草酚藍', lo: 6, hi: 7.6, a: [235, 210, 40] as [number, number, number], b: [40, 90, 200] as [number, number, number], ra: '黃', rb: '藍' },
];
const indColor = (i: number, ph: number) => mix(IND[i].a, IND[i].b, (ph - IND[i].lo) / (IND[i].hi - IND[i].lo));

/** 錐形瓶 */
function Flask({ x, y, fill, w = 90 }: { x: number; y: number; fill: string; w?: number }) {
  const h = w * 0.95;
  const neck = w * 0.18;
  const d = `M ${r1(x - neck)} ${r1(y)} L ${r1(x - neck)} ${r1(y + h * 0.3)} L ${r1(x - w / 2)} ${r1(y + h)} L ${r1(x + w / 2)} ${r1(y + h)} L ${r1(x + neck)} ${r1(y + h * 0.3)} L ${r1(x + neck)} ${r1(y)}`;
  const ly = y + h * 0.55;
  const lw = (w / 2 - neck) * ((ly - y - h * 0.3) / (h * 0.7)) + neck;
  return (
    <g>
      <path d={`M ${r1(x - lw)} ${r1(ly)} L ${r1(x - w / 2)} ${r1(y + h)} L ${r1(x + w / 2)} ${r1(y + h)} L ${r1(x + lw)} ${r1(ly)} Z`} fill={fill} opacity={0.9} />
      <path d={d} fill="none" stroke={C.axis} strokeWidth={2} />
    </g>
  );
}

/** 座標軸 */
function Axes({ F, xt, yt, xl, yl, xf = (n: number) => String(n), yf = (n: number) => String(n) }: { F: Frame; xt: number[]; yt: number[]; xl: string; yl: string; xf?: (n: number) => string; yf?: (n: number) => string }) {
  return (
    <g>
      <line x1={F.l} y1={F.b} x2={F.r} y2={F.b} stroke={C.axis} />
      <line x1={F.l} y1={F.t} x2={F.l} y2={F.b} stroke={C.axis} />
      {xt.map((k) => (
        <g key={`x${k}`}>
          <line x1={r1(X(F, k))} y1={F.b} x2={r1(X(F, k))} y2={F.b + 4} stroke={C.axis} />
          <T x={X(F, k)} y={F.b + 15} anchor="middle" size={10} color={C.muted}>
            {xf(k)}
          </T>
        </g>
      ))}
      {yt.map((k) => (
        <g key={`y${k}`}>
          <line x1={F.l} y1={r1(Y(F, k))} x2={F.r} y2={r1(Y(F, k))} stroke={C.grid} />
          <T x={F.l - 5} y={Y(F, k) + 4} anchor="end" size={10} color={C.muted}>
            {yf(k)}
          </T>
        </g>
      ))}
      <T x={F.r} y={F.b + 30} anchor="end" size={11} color={C.muted}>
        {xl}
      </T>
      <T x={F.l} y={F.t - 8} size={11} color={C.muted}>
        {yl}
      </T>
    </g>
  );
}

/* ═════════ 基礎化學 1：限量試劑 ═════════ */

function Mol({ x, y, kind }: { x: number; y: number; kind: 'H2' | 'O2' | 'H2O' }) {
  if (kind === 'H2')
    return (
      <g>
        <circle cx={r1(x - 6)} cy={r1(y)} r={7} fill="#fff" stroke={C.axis} />
        <circle cx={r1(x + 6)} cy={r1(y)} r={7} fill="#fff" stroke={C.axis} />
      </g>
    );
  if (kind === 'O2')
    return (
      <g>
        <circle cx={r1(x - 8)} cy={r1(y)} r={9} fill={C.red} />
        <circle cx={r1(x + 8)} cy={r1(y)} r={9} fill={C.red} />
      </g>
    );
  return (
    <g>
      <circle cx={r1(x - 10)} cy={r1(y + 7)} r={6} fill="#fff" stroke={C.axis} />
      <circle cx={r1(x + 10)} cy={r1(y + 7)} r={6} fill="#fff" stroke={C.axis} />
      <circle cx={r1(x)} cy={r1(y)} r={9} fill={C.red} />
    </g>
  );
}

const limitAns = (v: Values) => (v.h / 2 < v.o ? 0 : v.h / 2 > v.o ? 1 : 2);

const limiting: ToolDef = {
  subject: '化學',
  slug: 'limiting-reagent-hydrogen-oxygen-water',
  title: '限量試劑：誰先用完，誰決定產量',
  short: '調氫氣和氧氣的分子數，按播放讓它們一對一對反應成水。先猜哪一種會先用完，再看剩下什麼。',
  book: BASIC,
  chapter: '化學反應',
  track: '學測範圍',
  seoTitle: '限量試劑互動圖解｜2H₂ + O₂ → 2H₂O，係數比決定誰先用完',
  seoDescription:
    '用分子圖看 2H₂ + O₂ → 2H₂O：調整氫氣與氧氣分子數，播放反應過程，看哪一種反應物先用完、產生多少水、剩下多少過量試劑。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '8 個 H₂ 分子和 6 個 O₂ 分子反應，O₂ 比較少，所以 O₂ 會先用完嗎？',
  guess: { prompt: '8 個 H₂ 和 6 個 O₂，誰先用完？', options: ['H₂ 先用完', 'O₂ 先用完', '剛好都用完'], answer: limitAns, reveal: 'rev' },
  params: [
    { key: 'h', label: 'H₂ 分子數', min: 2, max: 12, step: 2, smooth: false },
    { key: 'o', label: 'O₂ 分子數', min: 1, max: 6, step: 1, smooth: false },
    { key: 'p', label: '反應進度', min: 0, max: 1, step: 0.01, play: 4, fmt: (n) => `${Math.round(n * 100)}%` },
    rev,
  ],
  steps: [
    { title: '先猜', text: '8 個 H₂、6 個 O₂。O₂ 的數量比較少，但係數比是 2 : 1，每 1 個 O₂ 要配 2 個 H₂。先選答案。', values: { h: 8, o: 6, p: 0, rev: 0 } },
    { title: '反應到底', text: '8 個 H₂ 只夠和 4 個 O₂ 反應，生成 8 個 H₂O，最後剩 2 個 O₂。先用完的 H₂ 是限量試劑。', values: { h: 8, o: 6, p: 1, rev: 1 } },
    { title: '剛好用完', text: '12 個 H₂ 配 6 個 O₂，比例剛好 2 : 1，兩種都用完，產生 12 個 H₂O。', values: { h: 12, o: 6, p: 1, rev: 1 } },
    { title: '換 O₂ 不夠', text: '12 個 H₂ 只配 3 個 O₂，O₂ 先用完，只能生成 6 個 H₂O，剩下 6 個 H₂。產量由限量試劑決定。', values: { h: 12, o: 3, p: 1, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const ext = Math.min(v.h / 2, v.o);
    const k = Math.floor(ext * v.p + 1e-9);
    const list: ('H2' | 'O2' | 'H2O')[] = [];
    for (let i = 0; i < 2 * k; i++) list.push('H2O');
    for (let i = 0; i < v.h - 2 * k; i++) list.push('H2');
    for (let i = 0; i < v.o - k; i++) list.push('O2');
    const bars: [string, number, string][] = [
      ['H₂', v.h - 2 * k, C.muted],
      ['O₂', v.o - k, C.red],
      ['H₂O', 2 * k, C.blue],
    ];
    return (
      <g>
        <rect x={20} y={30} width={310} height={240} rx={10} fill="#f6f4ef" stroke={C.grid} />
        {list.map((m, i) => (
          <Mol key={i} x={50 + (i % 6) * 50} y={62 + Math.floor(i / 6) * 55} kind={m} />
        ))}
        <T x={20} y={20} bold>
          2H₂ + O₂ → 2H₂O
        </T>
        {bars.map(([n, c, col], i) => (
          <g key={n}>
            <rect x={370 + i * 55} y={r1(250 - c * 16)} width={36} height={r1(c * 16)} fill={col} opacity={0.75} />
            <T x={388 + i * 55} y={244 - c * 16} anchor="middle" bold>
              {c}
            </T>
            <T x={388 + i * 55} y={266} anchor="middle">
              {n}
            </T>
          </g>
        ))}
        <line x1={360} y1={250} x2={530} y2={250} stroke={C.axis} />
        {v.rev === 1 && v.p > 0.99 && (
          <T x={445} y={36} anchor="middle" color={C.accent} bold>
            {limitAns(v) === 2 ? '剛好都用完' : `限量試劑：${limitAns(v) === 0 ? 'H₂' : 'O₂'}`}
          </T>
        )}
      </g>
    );
  },
  readout: (v) => {
    const ext = Math.min(v.h / 2, v.o);
    return [
      { label: 'H₂ 夠和幾個 O₂ 反應', value: `${v.h} ÷ 2 = ${v.h / 2} 個` },
      { label: '最多生成 H₂O', value: `${2 * ext} 個`, strong: true },
      { label: '反應完剩下', value: v.h / 2 > v.o ? `H₂ ${v.h - 2 * v.o} 個` : v.h / 2 < v.o ? `O₂ ${v.o - v.h / 2} 個` : '沒有剩' },
    ];
  },
  mistakes: [
    '看數量少的就說它是限量試劑。要先除以係數再比較，8 個 H₂ 只夠 4 個 O₂ 用。',
    '以為產物量由過量試劑決定。產量永遠由先用完的限量試劑決定。',
    '把莫耳數直接當質量比。題目給克數時，要先換成莫耳再用係數比。',
  ],
  faq: [
    { q: '題目給的是克數怎麼辦？', a: '先除以分子量換成莫耳數，再各自除以係數，數值小的就是限量試劑。' },
    { q: '理論產量和實際產量差在哪？', a: '理論產量是限量試劑完全反應算出來的量，實際產量通常比較少，兩者相除就是產率。' },
  ],
};

/* ═════════ 基礎化學 2：週期表與電子殼層 ═════════ */

const EL = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca'];
const ELN = ['氫', '氦', '鋰', '鈹', '硼', '碳', '氮', '氧', '氟', '氖', '鈉', '鎂', '鋁', '矽', '磷', '硫', '氯', '氬', '鉀', '鈣'];
const cell = (z: number): [number, number] => {
  if (z === 1) return [0, 0];
  if (z === 2) return [7, 0];
  if (z <= 10) return [z - 3, 1];
  if (z <= 18) return [z - 11, 2];
  return [z - 19, 3];
};
const shells = (z: number) => [Math.min(z, 2), clamp(z - 2, 0, 8), clamp(z - 10, 0, 8), Math.max(z - 18, 0)].filter((n, i) => n > 0 || i === 0);
const family = (z: number) => {
  const [c] = cell(z);
  if (z === 1) return '非金屬（第 1 族但不是鹼金屬）';
  if (c === 0) return '鹼金屬';
  if (c === 1) return '鹼土金屬';
  if (c === 6) return '鹵素';
  if (c === 7) return '鈍氣';
  return [0, 0, '第 13 族', '第 14 族', '第 15 族', '第 16 族'][c] as string;
};
const PT = { x: 300, y: 60, w: 28, h: 34 };

const shellTool: ToolDef = {
  subject: '化學',
  slug: 'periodic-table-electron-shells-valence',
  title: '週期表與電子殼層：同一族為什麼性質像',
  short: '點週期表上的元素，看電子一層一層填進去。同一直行的元素，最外層電子數一樣。',
  book: BASIC,
  chapter: '原子結構與週期表',
  track: '學測範圍',
  seoTitle: '電子排列與週期表互動圖解｜價電子、週期、族，前 20 個元素一點就看',
  seoDescription:
    '點選前 20 個元素，看電子依 2、8、8 的順序填入殼層，週期數等於殼層數、族決定價電子數。比較鋰、鈉、鉀同屬鹼金屬，氟、氯同屬鹵素。老師可投影或嵌入上課使用。',
  question: '鈉和鉀為什麼都會和水劇烈反應？從電子排列看，它們有什麼共同點？',
  params: [{ key: 'z', label: '原子序', min: 1, max: 20, step: 1, smooth: false, fmt: (n) => `${n}，${ELN[n - 1]}（${EL[n - 1]}）` }],
  steps: [
    { title: '氫', text: '原子序 1，只有 1 個電子，在第一層。', values: { z: 1 } },
    { title: '第一層最多 2 個', text: '氖原子序 10：第一層 2 個、第二層 8 個，兩層都填滿，所以很穩定，是鈍氣。', values: { z: 10 } },
    { title: '鈉：開新的一層', text: '原子序 11，第三層只有 1 個電子。最外層 1 個電子很容易失去，變成 Na⁺。', values: { z: 11 } },
    { title: '鉀：同一族', text: '鉀的電子排列 2、8、8、1，最外層也只有 1 個，和鋰、鈉同屬鹼金屬，性質相似。', values: { z: 19 } },
    { title: '氯：差一個就滿', text: '氯 2、8、7，最外層 7 個，容易得到 1 個電子變成 Cl⁻，和氟同屬鹵素。', values: { z: 17 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const z = v.z;
    const sh = shells(z);
    const cx = 140;
    const cy = 150;
    return (
      <g>
        <circle cx={cx} cy={cy} r={18} fill={C.accent} />
        <T x={cx} y={cy + 5} anchor="middle" color="#fff" bold>
          +{z}
        </T>
        {sh.map((n, i) => {
          const R = 38 + i * 28;
          const last = i === sh.length - 1;
          return (
            <g key={i}>
              <circle cx={cx} cy={cy} r={R} fill="none" stroke={last ? C.blue : C.grid} strokeWidth={last ? 2 : 1.5} />
              {Array.from({ length: n }, (_, j) => {
                const a = (j / n) * Math.PI * 2 - Math.PI / 2;
                return <circle key={j} cx={r1(cx + R * Math.cos(a))} cy={r1(cy + R * Math.sin(a))} r={5} fill={last ? C.blue : C.navy} />;
              })}
            </g>
          );
        })}
        <T x={20} y={24} bold>
          {ELN[z - 1]}（{EL[z - 1]}）：{sh.join('、')}
        </T>
        {EL.map((s, i) => {
          const [c, r] = cell(i + 1);
          const on = i + 1 === z;
          const same = cell(z)[0] === c && i + 1 !== z && !(z === 1 || i === 0);
          return (
            <g key={s} style={{ cursor: 'pointer' }}>
              <rect x={PT.x + c * PT.w} y={PT.y + r * PT.h} width={PT.w - 2} height={PT.h - 2} rx={3} fill={on ? C.accent : same ? C.accentSoft : '#f3f1ec'} stroke={C.grid} />
              <T x={PT.x + c * PT.w + 13} y={PT.y + r * PT.h + 21} anchor="middle" size={12} bold={on} color={on ? '#fff' : C.navy}>
                {s}
              </T>
            </g>
          );
        })}
        {[1, 2, 3, 4].map((p) => (
          <T key={p} x={PT.x - 6} y={PT.y + (p - 1) * PT.h + 21} anchor="end" size={10} color={C.muted}>
            {p}
          </T>
        ))}
        {['1', '2', '13', '14', '15', '16', '17', '18'].map((g, i) => (
          <T key={g} x={PT.x + i * PT.w + 13} y={PT.y - 8} anchor="middle" size={10} color={C.muted}>
            {g}
          </T>
        ))}
        <T x={PT.x} y={PT.y + 4 * PT.h + 22} size={11} color={C.muted}>
          淡橘色：和它同一族的元素
        </T>
      </g>
    );
  },
  readout: (v) => {
    const sh = shells(v.z);
    const val = sh[sh.length - 1];
    return [
      { label: '電子排列', value: sh.join('、') },
      { label: '週期（殼層數）', value: `第 ${sh.length} 週期` },
      { label: '最外層電子', value: v.z === 2 || v.z === 10 || v.z === 18 ? `${val} 個，已填滿` : `${val} 個`, strong: true },
      { label: '族', value: family(v.z) },
    ];
  },
  onDrag: (px, py, _v, start): Values | null => {
    if (!start) return null;
    const c = Math.floor((px - PT.x) / PT.w);
    const r = Math.floor((py - PT.y) / PT.h);
    for (let z = 1; z <= 20; z++) {
      const [cc, rr] = cell(z);
      if (cc === c && rr === r) return { z };
    }
    return null;
  },
  dragHint: '點右邊週期表上的元素',
  mistakes: [
    '以為第三層最多 8 個是規則。第三層其實最多 18 個，只是鉀、鈣的電子先進第四層，高中前 20 號才用 2、8、8。',
    '把週期和族搞反。橫列是週期（殼層數），直行是族（最外層電子數相近）。',
    '以為氫是鹼金屬。氫在第 1 族，但它是非金屬氣體。',
  ],
  faq: [
    { q: '價電子是什麼？', a: '最外層的電子，參與化學反應、決定元素的化學性質。同族元素價電子數相同，所以性質相似。' },
    { q: '氦只有 2 個電子，為什麼放在鈍氣那一行？', a: '氦的第一層 2 個就填滿了，和其他鈍氣一樣最外層全滿、很穩定。' },
  ],
};

/* ═════════ 基礎化學 3：強酸強鹼滴定 ═════════ */

const TT: Frame = { l: 260, r: 520, t: 30, b: 250, x0: 0, x1: 50, y0: 0, y1: 14 };

const titration: ToolDef = {
  subject: '化學',
  slug: 'strong-acid-strong-base-titration-curve',
  title: '酸鹼滴定：當量點前後 pH 一下跳好幾格',
  short: '用 0.1 M 氫氧化鈉滴定 25 mL 0.1 M 鹽酸，按播放一滴一滴加。換三種指示劑，看誰在當量點附近變色。',
  book: BASIC,
  chapter: '酸鹼',
  track: '學測範圍',
  seoTitle: '酸鹼滴定曲線互動圖解｜當量點、pH 突然跳躍、指示劑怎麼選',
  seoDescription:
    '0.1 M NaOH 滴定 25 mL 0.1 M HCl：播放加入鹼液，看 pH 在 24 到 26 mL 之間從 3 跳到 11，當量點 pH = 7。可換酚酞、甲基橙、溴瑞香草酚藍，看錐形瓶顏色何時改變。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '已經加了 24 mL 氫氧化鈉，只差 1 mL 就到當量點，這時 pH 大約是多少？',
  guess: { prompt: '加到 24 mL 時，pH 大約？', options: ['約 3，還很酸', '約 7', '約 5'], answer: 0, reveal: 'rev' },
  params: [
    { key: 'v', label: '加入 NaOH（mL）', min: 0, max: 50, step: 0.1, play: 10, fmt: (n) => fx(n, 1) },
    { key: 'i', label: '指示劑', min: 0, max: 2, step: 1, smooth: false, ticks: [0, 1, 2], tickLabel: (n) => IND[n].n, fmt: (n) => IND[n].n },
    rev,
  ],
  steps: [
    { title: '先猜', text: '25 mL 0.1 M 鹽酸，已加入 24 mL 0.1 M 氫氧化鈉。先選答案。', values: { v: 24, i: 0, rev: 0 } },
    { title: '還很酸', text: '剩下 0.1 mmol 的 H⁺ 分散在 49 mL 裡，[H⁺] ≈ 2 × 10⁻³ M，pH 約 2.7。前面 24 mL 幾乎看不出 pH 在動。', values: { v: 24, i: 0, rev: 1 } },
    { title: '當量點', text: '加到 25 mL，H⁺ 和 OH⁻ 剛好中和，pH = 7。從 24 到 26 mL，pH 從 2.7 跳到 11.3。', values: { v: 25, i: 2, rev: 1 } },
    { title: '酚酞也可以', text: '酚酞在 pH 8.2 到 10 變色，雖然不在 7，但落在陡升的那一段裡，多加不到一滴就變粉紅，誤差很小。', values: { v: 25.05, i: 0, rev: 1 } },
    { title: '過量的鹼', text: '加到 50 mL，多出 2.5 mmol OH⁻ 在 75 mL 裡，pH 約 12.5，之後只會慢慢上升。', values: { v: 50, i: 1, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const ph = titrPH(0.1, 25, 0.1, v.v, Infinity);
    const pts: [number, number][] = [];
    for (let x = 0; x <= 50.001; x += 0.25) pts.push([X(TT, x), Y(TT, titrPH(0.1, 25, 0.1, x, Infinity))]);
    const I = IND[v.i];
    const drop = (v.v * 10) % 1;
    return (
      <g>
        <rect x={102} y={20} width={16} height={130} fill="#eef3fb" stroke={C.axis} />
        <rect x={103} y={r1(21 + (v.v / 50) * 128)} width={14} height={r1(128 - (v.v / 50) * 128)} fill="#cfe0f7" />
        <line x1={110} y1={150} x2={110} y2={162} stroke={C.axis} strokeWidth={3} />
        {v.v > 0 && v.v < 50 && <circle cx={110} cy={r1(164 + drop * 14)} r={3} fill="#9cc0ef" />}
        <T x={124} y={40} size={11} color={C.muted}>
          NaOH 0.1 M
        </T>
        <Flask x={110} y={176} w={110} fill={indColor(v.i, ph)} />
        <T x={110} y={296} anchor="middle" size={11} color={C.muted}>
          HCl 25 mL 0.1 M ＋ {I.n}
        </T>
        <Axes F={TT} xt={[0, 10, 20, 25, 30, 40, 50]} yt={[0, 2, 4, 6, 7, 8, 10, 12, 14]} xl="加入 NaOH（mL）" yl="pH" />
        <rect x={TT.l} y={r1(Y(TT, I.hi))} width={TT.r - TT.l} height={r1(Y(TT, I.lo) - Y(TT, I.hi))} fill={indColor(v.i, (I.lo + I.hi) / 2)} opacity={0.18} />
        <T x={TT.r - 4} y={Y(TT, I.hi) - 3} anchor="end" size={10} color={C.muted}>
          {I.n}變色範圍
        </T>
        <polyline points={polyline(v.rev ? pts : pts.filter(([x]) => x <= X(TT, v.v) + 0.1))} fill="none" stroke={C.blue} strokeWidth={2.2} />
        <circle cx={r1(X(TT, v.v))} cy={r1(Y(TT, ph))} r={6} fill={C.accent} />
      </g>
    );
  },
  readout: (v) => {
    const ph = titrPH(0.1, 25, 0.1, v.v, Infinity);
    const I = IND[v.i];
    return [
      { label: 'H⁺ 與 OH⁻（mmol）', value: `${fx(2.5, 1)} 對 ${fx(0.1 * v.v, 2)}` },
      { label: 'pH', value: v.rev || v.v !== 24 ? fx(ph, 2) : '先猜再揭曉', strong: true },
      { label: `${I.n}顏色`, value: ph < I.lo ? I.ra : ph > I.hi ? I.rb : '變色中' },
    ];
  },
  mistakes: [
    '以為 pH 隨加入量平均上升。強酸強鹼在當量點前後 1 mL 內 pH 會跳 8 格左右。',
    '以為一定要用在 pH 7 變色的指示劑。只要變色範圍落在陡升段裡，酚酞、甲基橙都可以用。',
    '把當量點和終點當成同一件事。當量點是剛好中和，終點是指示劑變色的那一刻，兩者差一點點。',
  ],
  faq: [
    { q: '當量點的條件是什麼？', a: '酸放出的 H⁺ 莫耳數等於鹼放出的 OH⁻ 莫耳數：C酸 V酸 × 酸的價數 = C鹼 V鹼 × 鹼的價數。' },
    { q: '為什麼強酸強鹼的當量點 pH 是 7？', a: '生成的 NaCl 不會水解，溶液裡只剩水本身解離的 H⁺ 與 OH⁻，所以是中性。' },
  ],
};

/* ═════════ 基礎化學 4：同位素與平均原子量 ═════════ */

const IL = { l: 300, r: 510, y: 250 };
const ilX = (m: number) => IL.l + ((m - 35) / 2) * (IL.r - IL.l);

const isotope: ToolDef = {
  subject: '化學',
  slug: 'isotopes-average-atomic-mass-chlorine',
  title: '同位素：氯的原子量為什麼是 35.5',
  short: '100 個氯原子裡有氯-35 也有氯-37。拖比例看平均原子量怎麼移動，先猜哪一種比較多。',
  book: BASIC,
  chapter: '物質的組成',
  track: '學測範圍',
  seoTitle: '同位素與平均原子量互動圖解｜氯-35、氯-37 豐度與 35.5 的由來',
  seoDescription:
    '用 100 個氯原子的方格圖，拖動氯-35 所佔比例，看加權平均原子量在 35 到 37 之間移動；豐度約 75% 時平均為 35.5。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '週期表上氯的原子量是 35.5，可是沒有任何一個氯原子的質量數是 35.5，這是怎麼來的？',
  guess: { prompt: '氯的原子量 35.5，哪一種同位素比較多？', options: ['氯-35', '氯-37', '一樣多'], answer: 0, reveal: 'rev' },
  params: [{ key: 'a', label: '氯-35 佔的比例（%）', min: 0, max: 100, step: 1, fmt: (n) => `${n}%` }, rev],
  steps: [
    { title: '先猜', text: '天然的氯有質量數 35 和 37 兩種同位素，混在一起量出來的平均是 35.5。先選答案。', values: { a: 50, rev: 0 } },
    { title: '一半一半', text: '如果兩種各佔一半，平均原子量是 36，剛好在中間。和 35.5 不合。', values: { a: 50, rev: 1 } },
    { title: '四分之三是氯-35', text: '氯-35 約 75%、氯-37 約 25%：35 × 0.75 + 37 × 0.25 = 35.5。平均值靠近比較多的那一種。', values: { a: 75, rev: 1 } },
    { title: '試試看全是氯-37', text: '拉到 0%，平均就是 37。平均原子量一定落在兩種同位素的質量數之間。', values: { a: 0, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const n35 = Math.round(v.a);
    const avg = (35 * v.a + 37 * (100 - v.a)) / 100;
    return (
      <g>
        {Array.from({ length: 100 }, (_, i) => (
          <circle key={i} cx={40 + (i % 10) * 24} cy={50 + Math.floor(i / 10) * 24} r={i < n35 ? 8 : 9.5} fill={i < n35 ? C.blue : C.accent} />
        ))}
        <T x={30} y={30} bold>
          100 個氯原子
        </T>
        <circle cx={310} cy={60} r={8} fill={C.blue} />
        <T x={325} y={65}>
          氯-35：{n35} 個（17 質子＋18 中子）
        </T>
        <circle cx={310} cy={90} r={9.5} fill={C.accent} />
        <T x={325} y={95}>
          氯-37：{100 - n35} 個（17 質子＋20 中子）
        </T>
        <line x1={IL.l} y1={IL.y} x2={IL.r} y2={IL.y} stroke={C.axis} strokeWidth={2} />
        {[35, 35.5, 36, 36.5, 37].map((m) => (
          <g key={m}>
            <line x1={r1(ilX(m))} y1={IL.y - 5} x2={r1(ilX(m))} y2={IL.y + 5} stroke={C.axis} />
            <T x={ilX(m)} y={IL.y + 20} anchor="middle" size={11} color={C.muted}>
              {m}
            </T>
          </g>
        ))}
        <rect x={IL.l - 16} y={r1(IL.y - 40 - (v.a / 100) * 60)} width={32} height={r1((v.a / 100) * 60)} fill={C.blue} opacity={0.6} />
        <rect x={IL.r - 16} y={r1(IL.y - 40 - ((100 - v.a) / 100) * 60)} width={32} height={r1(((100 - v.a) / 100) * 60)} fill={C.accent} opacity={0.6} />
        <polygon points={`${r1(ilX(avg))},${IL.y - 6} ${r1(ilX(avg) - 9)},${IL.y - 26} ${r1(ilX(avg) + 9)},${IL.y - 26}`} fill={C.navy} />
        <T x={ilX(avg)} y={IL.y - 32} anchor="middle" bold>
          平均 {fx(avg, 2)}
        </T>
        {v.rev === 1 && (
          <line x1={r1(ilX(35.5))} y1={IL.y - 120} x2={r1(ilX(35.5))} y2={IL.y} stroke={C.green} strokeDasharray="4 3" />
        )}
        {v.rev === 1 && (
          <T x={ilX(35.5) + 4} y={IL.y - 110} size={11} color={C.green}>
            週期表 35.5
          </T>
        )}
      </g>
    );
  },
  readout: (v) => {
    const avg = (35 * v.a + 37 * (100 - v.a)) / 100;
    return [
      { label: '加權平均', value: `35 × ${fx(v.a / 100, 2)} + 37 × ${fx(1 - v.a / 100, 2)} = ${fx(avg, 2)}`, strong: true },
      { label: '哪一種比較多', value: v.rev ? '氯-35 約佔 75%' : '先猜再揭曉' },
    ];
  },
  onDrag: (px, py) => (py > 190 ? { a: Math.round(clamp(((IL.r - px) / (IL.r - IL.l)) * 100, 0, 100)) } : null),
  dragHint: '左右拖下方數線上的三角形，改氯-35 的比例',
  mistakes: [
    '以為同位素的化學性質不同。同位素質子數、電子數相同，化學性質幾乎一樣，差在中子數與質量。',
    '直接把兩個質量數相加除以 2。要用豐度加權平均。',
    '把質量數和原子量混用。質量數是整數（質子＋中子），原子量是加權平均，常常不是整數。',
  ],
  faq: [
    { q: '原子量的標準是什麼？', a: '以碳-12 的質量定為 12 作為基準，其他原子和它比較得到的相對質量。' },
    { q: '精確算要用 35 還是 34.97？', a: '精確計算要用同位素質量 34.97 與 36.97，高中題目常用質量數近似，兩種算法差不到 0.1。' },
  ],
};

/* ═════════ 基礎化學 5：鋅銅電池 ═════════ */

const CELLS = [
  { a: 'Zn', an: '鋅', c: 'Cu', cn: '銅', E: 1.1, ac: '#b9c2cc', cc: '#c87533', sa: '#eef1f4', sc: '#7fb2e5' },
  { a: 'Mg', an: '鎂', c: 'Cu', cn: '銅', E: 2.71, ac: '#d9dde2', cc: '#c87533', sa: '#eef1f4', sc: '#7fb2e5' },
  { a: 'Cu', an: '銅', c: 'Ag', cn: '銀', E: 0.46, ac: '#c87533', cc: '#d8dade', sa: '#7fb2e5', sc: '#eef1f4' },
];

const galvanic: ToolDef = {
  subject: '化學',
  slug: 'galvanic-cell-zinc-copper-electron-flow',
  title: '鋅銅電池：電子從哪一極流出',
  short: '按播放看電子從活潑的金屬經導線流到另一極，鹽橋的離子往兩邊補電荷。換一組金屬，連銅也能當負極。',
  book: BASIC,
  chapter: '氧化還原',
  track: '學測範圍',
  seoTitle: '鋅銅電池互動圖解｜負極氧化、正極還原、鹽橋作用與電子流向',
  seoDescription:
    '播放鋅銅電池：鋅失去電子溶解成 Zn²⁺，電子經導線流向銅極，Cu²⁺ 在銅極得到電子析出；鹽橋陰離子流向鋅杯、陽離子流向銅杯。可換鎂銅、銅銀電池比較電壓。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '鋅片放在硫酸鋅、銅片放在硫酸銅，用導線和鹽橋接起來。電子會從鋅流到銅，還是反過來？',
  guess: { prompt: '電子從哪一極流出？', options: ['比較活潑的金屬那一極', '比較不活潑的金屬那一極', '看哪一片比較大'], answer: 0, reveal: 'rev' },
  params: [
    { key: 'm', label: '電池組合', min: 0, max: 2, step: 1, smooth: false, ticks: [0, 1, 2], tickLabel: (n) => `${CELLS[n].a}–${CELLS[n].c}`, fmt: (n) => `${CELLS[n].an}／${CELLS[n].cn}` },
    { key: 't', label: '時間', min: 0, max: 1, step: 0.005, play: 8, fmt: (n) => `${Math.round(n * 100)}%` },
    rev,
  ],
  steps: [
    { title: '先猜', text: '鋅片泡在 ZnSO₄、銅片泡在 CuSO₄，接上導線、燈泡和鹽橋。先選答案。', values: { m: 0, t: 0, rev: 0 } },
    { title: '鋅是負極', text: '鋅比銅活潑，Zn → Zn²⁺ + 2e⁻ 發生氧化，電子從鋅片經導線流向銅片。鋅片慢慢變薄。', values: { m: 0, t: 0.5, rev: 1 } },
    { title: '銅是正極', text: 'Cu²⁺ 在銅片表面得到電子變成銅析出，銅片變厚，藍色的硫酸銅溶液變淡。', values: { m: 0, t: 1, rev: 1 } },
    { title: '鹽橋', text: '鋅杯陽離子變多、銅杯陽離子變少。鹽橋的陰離子流向鋅杯、陽離子流向銅杯，讓兩杯保持電中性，電流才能一直流。', values: { m: 0, t: 0.7, rev: 1 } },
    { title: '銅也能當負極', text: '銅和銀接在一起時，銅比較活潑，換銅失去電子當負極。正負極由兩種金屬的相對活性決定。', values: { m: 2, t: 0.6, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const K = CELLS[v.m];
    const t = v.t;
    const run = v.rev === 1;
    const wire = (s: number): [number, number] => {
      // 從左電極頂端 (130,90) 上到 (130,40) 橫到 (410,40) 下到 (410,90)
      const L = 50 + 280 + 50;
      const d = s * L;
      if (d < 50) return [130, 90 - d];
      if (d < 330) return [130 + (d - 50), 40];
      return [410, 40 + (d - 330)];
    };
    const thinA = run ? t * 10 : 0;
    const thickC = run ? t * 8 : 0;
    return (
      <g>
        <path d="M 60 130 L 60 260 L 200 260 L 200 130" fill="none" stroke={C.axis} strokeWidth={2} />
        <rect x={61} y={160} width={138} height={99} fill={K.sa} opacity={0.8} />
        <path d="M 340 130 L 340 260 L 480 260 L 480 130" fill="none" stroke={C.axis} strokeWidth={2} />
        <rect x={341} y={160} width={138} height={99} fill={mix([127, 178, 229], [240, 244, 248], K.sc === '#7fb2e5' && run ? t * 0.6 : K.sc === '#7fb2e5' ? 0 : 1)} opacity={0.8} />
        <rect x={r1(118 + thinA / 2)} y={90} width={r1(24 - thinA)} height={150} fill={K.ac} stroke={C.axis} />
        <rect x={r1(398 - thickC / 2)} y={90} width={r1(24 + thickC)} height={150} fill={K.cc} stroke={C.axis} />
        <path d="M 180 175 L 180 110 L 360 110 L 360 175" fill="none" stroke="#e8dcc0" strokeWidth={16} />
        <T x={270} y={104} anchor="middle" size={11} color={C.muted}>
          鹽橋（KNO₃）
        </T>
        <polyline points="130,90 130,40 410,40 410,90" fill="none" stroke={C.navy} strokeWidth={2} />
        <circle cx={270} cy={40} r={12} fill={run ? '#ffe680' : '#fff'} stroke={C.navy} />
        <T x={130} y={280} anchor="middle" bold>
          {K.an}（{run ? '負極' : '?'}）
        </T>
        <T x={410} y={280} anchor="middle" bold>
          {K.cn}（{run ? '正極' : '?'}）
        </T>
        {run &&
          Array.from({ length: 8 }, (_, i) => {
            const [x, y] = wire((t * 6 + i / 8) % 1);
            return (
              <g key={i}>
                <circle cx={r1(x)} cy={r1(y)} r={5} fill={C.blue} />
                <T x={x} y={y + 3.5} anchor="middle" size={8} color="#fff">
                  −
                </T>
              </g>
            );
          })}
        {run &&
          Array.from({ length: 3 }, (_, i) => {
            const s = (t * 5 + i / 3) % 1;
            return (
              <g key={`ion${i}`}>
                <T x={330 - s * 140} y={114} size={11} color={C.red} bold anchor="middle">
                  NO₃⁻
                </T>
                <T x={210 + s * 140} y={124} size={11} color={C.green} bold anchor="middle">
                  K⁺
                </T>
              </g>
            );
          })}
        {run && <Arrow x1={200} y1={28} x2={340} y2={28} col={C.blue} w={2} label="電子" lx={-80} ly={-6} />}
        {run && (
          <T x={60} y={150} size={11} color={C.navy}>
            {K.a} → {K.a}{K.a === 'Ag' ? '⁺' : '²⁺'} + 2e⁻
          </T>
        )}
        {run && (
          <T x={344} y={150} size={11} color={C.navy}>
            {K.c}{K.c === 'Ag' ? '⁺ + e⁻' : '²⁺ + 2e⁻'} → {K.c}
          </T>
        )}
      </g>
    );
  },
  readout: (v) => {
    const K = CELLS[v.m];
    return [
      { label: '負極（氧化）', value: v.rev ? `${K.an}失去電子` : '先猜再揭曉', strong: true },
      { label: '正極（還原）', value: v.rev ? `${K.cn}離子得到電子析出` : '先猜再揭曉' },
      { label: '標準電壓', value: `約 ${fx(K.E, 2)} V` },
    ];
  },
  mistakes: [
    '以為電子會經過鹽橋或溶液。電子只走導線，溶液和鹽橋裡移動的是離子。',
    '以為銅永遠是正極。正負極由兩種金屬的相對活性決定，銅遇到銀就變成負極。',
    '把負極叫陰極背成「得電子」。在電池裡，負極是陽極（氧化），正極是陰極（還原）。',
  ],
  faq: [
    { q: '拿掉鹽橋會怎樣？', a: '兩杯很快累積電荷，電流幾乎立刻停止。鹽橋讓離子流動、維持電中性。' },
    { q: '兩種金屬差越多，電壓越大嗎？', a: '是的。活性差距越大，標準電位差越大，鎂銅電池約 2.7 V，鋅銅約 1.1 V。' },
  ],
};

/* ═════════ 選修化學Ⅰ 1：道耳頓分壓 ═════════ */

const dalton: ToolDef = {
  subject: '化學',
  slug: 'dalton-partial-pressure-gas-mixing',
  title: '分壓定律：打開活栓，兩瓶氣體混在一起',
  short: '左瓶裝氮氣、右瓶裝氧氣，按播放打開活栓讓它們混合。改瓶子大小和壓力，看各自的分壓和總壓。先猜再揭曉。',
  book: CH1,
  chapter: '氣體',
  track: EXAM,
  seoTitle: '道耳頓分壓定律互動圖解｜混合氣體總壓等於各分壓之和、P₁V₁ = P₂V₂',
  seoDescription:
    '兩個容器分別裝氮氣與氧氣，打開活栓後各自擴散到整個體積，用 P₁V₁ = P₂V₂ 算出各自分壓，相加就是總壓。可調容器體積與起始壓力。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '2 L 的 2 atm 氮氣和 2 L 的 1 atm 氧氣用活栓相連，打開後總壓是 3 atm 嗎？',
  guess: { prompt: '兩瓶都是 2 L，2 atm 氮氣和 1 atm 氧氣混合後總壓？', options: ['3 atm', '1.5 atm', '2 atm'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'pa', label: '左瓶 N₂ 壓力（atm）', min: 1, max: 4, step: 0.5 },
    { key: 'pb', label: '右瓶 O₂ 壓力（atm）', min: 1, max: 4, step: 0.5 },
    { key: 'vb', label: '右瓶體積（L，左瓶固定 2 L）', min: 1, max: 4, step: 1, smooth: false },
    { key: 't', label: '打開活栓後', min: 0, max: 1, step: 0.01, play: 4, fmt: (n) => `${Math.round(n * 100)}%` },
    rev,
  ],
  steps: [
    { title: '先猜', text: '左瓶 2 L、2 atm 氮氣，右瓶 2 L、1 atm 氧氣，活栓關著。先選答案。', values: { pa: 2, pb: 1, vb: 2, t: 0, rev: 0 } },
    { title: '打開活栓', text: '每種氣體都擴散到 4 L。氮氣分壓 2 × 2 ÷ 4 = 1 atm，氧氣 1 × 2 ÷ 4 = 0.5 atm，總壓 1.5 atm。', values: { pa: 2, pb: 1, vb: 2, t: 1, rev: 1 } },
    { title: '右瓶變大', text: '右瓶 4 L：氮氣分壓 2 × 2 ÷ 6 ≈ 0.67 atm，氧氣 1 × 4 ÷ 6 ≈ 0.67 atm。分壓和分子數成正比，兩種分子數一樣多。', values: { pa: 2, pb: 1, vb: 4, t: 1, rev: 1 } },
    { title: '莫耳分率', text: '分壓 ÷ 總壓 = 莫耳分率。看圖數一數，藍點和紅點各佔一半，分壓也各佔一半。', values: { pa: 2, pb: 1, vb: 4, t: 1, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const wa = 140;
    const wb = 70 * v.vb;
    const xa = 30;
    const xb = xa + wa + 20;
    const top = 70;
    const H = 150;
    const na = Math.round(v.pa * 2 * 4);
    const nb = Math.round(v.pb * v.vb * 4);
    const r = rng(11);
    const open = v.rev === 1 ? v.t : 0;
    const dot = (inA: boolean, k: number) => {
      const sx = inA ? xa + 8 + r() * (wa - 16) : xb + 8 + r() * (wb - 16);
      const sy = top + 8 + r() * (H - 16);
      const tot = wa + wb;
      const u = r() * tot;
      const ex = u < wa ? xa + 8 + (u / wa) * (wa - 16) : xb + 8 + ((u - wa) / wb) * (wb - 16);
      const ey = top + 8 + r() * (H - 16);
      const e = open * open * (3 - 2 * open);
      return <circle key={`${inA ? 'a' : 'b'}${k}`} cx={r1(sx + (ex - sx) * e)} cy={r1(sy + (ey - sy) * e)} r={4.5} fill={inA ? C.blue : C.red} />;
    };
    const V = 2 + v.vb;
    return (
      <g>
        <rect x={xa} y={top} width={wa} height={H} rx={8} fill="#f6f4ef" stroke={C.axis} strokeWidth={2} />
        <rect x={xb} y={top} width={wb} height={H} rx={8} fill="#f6f4ef" stroke={C.axis} strokeWidth={2} />
        <rect x={xa + wa} y={top + 65} width={20} height={20} fill="#f6f4ef" />
        <line x1={xa + wa} y1={top + 65} x2={xb} y2={top + 65} stroke={C.axis} strokeWidth={2} />
        <line x1={xa + wa} y1={top + 85} x2={xb} y2={top + 85} stroke={C.axis} strokeWidth={2} />
        <rect x={xa + wa + 6} y={r1(top + 62 - open * 20)} width={8} height={26} fill={C.accent} />
        {Array.from({ length: na }, (_, k) => dot(true, k))}
        {Array.from({ length: nb }, (_, k) => dot(false, k))}
        <T x={xa} y={top - 12} bold color={C.blue}>
          N₂ 2 L，{fx(v.pa, 1)} atm
        </T>
        <T x={xb} y={top - 12} bold color={C.red}>
          O₂ {v.vb} L，{fx(v.pb, 1)} atm
        </T>
        {v.rev === 1 && v.t > 0.99 && (
          <T x={30} y={260} bold>
            混合後：P(N₂) = {fx((v.pa * 2) / V, 2)}，P(O₂) = {fx((v.pb * v.vb) / V, 2)}，總壓 {fx((v.pa * 2 + v.pb * v.vb) / V, 2)} atm
          </T>
        )}
      </g>
    );
  },
  readout: (v) => {
    const V = 2 + v.vb;
    const a = (v.pa * 2) / V;
    const b = (v.pb * v.vb) / V;
    return [
      { label: 'N₂ 分壓', value: `${fx(v.pa, 1)} × 2 ÷ ${V} = ${fx(a, 2)} atm` },
      { label: 'O₂ 分壓', value: `${fx(v.pb, 1)} × ${v.vb} ÷ ${V} = ${fx(b, 2)} atm` },
      { label: '總壓', value: v.rev ? `${fx(a + b, 2)} atm` : '先猜再揭曉', strong: true },
      { label: 'N₂ 莫耳分率', value: fx(a / (a + b), 2) },
    ];
  },
  mistakes: [
    '把兩瓶壓力直接相加。打開後體積變大，每種氣體的壓力都會下降。',
    '把兩瓶壓力取平均。要用 PV 加權：總壓 = (P₁V₁ + P₂V₂) ÷ (V₁ + V₂)。',
    '以為分壓和分子種類有關。理想氣體的分壓只和該氣體的莫耳數有關，和分子大小無關。',
  ],
  faq: [
    { q: '分壓和莫耳分率的關係？', a: '某氣體分壓 = 總壓 × 它的莫耳分率。' },
    { q: '溫度改變怎麼算？', a: '用 PV = nRT，若溫度也改變，要用 P₁V₁ ÷ T₁ = P₂V₂ ÷ T₂，溫度用絕對溫度。' },
  ],
};

/* ═════════ 選修化學Ⅰ 2：蒸氣壓與沸點 ═════════ */

const VP: Frame = { l: 60, r: 330, t: 30, b: 250, x0: 0, x1: 130, y0: 0, y1: 2 };
const LIQ = [
  { n: '水', B: 4895, bp: 100, col: C.blue },
  { n: '乙醇', B: 4643, bp: 78.4, col: C.green },
];
const vp = (i: number, T: number) => Math.exp(LIQ[i].B * (1 / (LIQ[i].bp + 273.15) - 1 / (T + 273.15)));
const bpAt = (i: number, P: number) => 1 / (1 / (LIQ[i].bp + 273.15) - Math.log(P) / LIQ[i].B) - 273.15;

const vapor: ToolDef = {
  subject: '化學',
  slug: 'vapor-pressure-boiling-point-altitude',
  title: '蒸氣壓與沸點：玉山頂上煮麵為什麼不容易熟',
  short: '拖外界壓力的水平線，看水和乙醇的沸點怎麼跟著變。蒸氣壓等於外界壓力時才沸騰。先猜再揭曉。',
  book: CH1,
  chapter: '液體與溶液',
  track: EXAM,
  seoTitle: '蒸氣壓與沸點互動圖解｜蒸氣壓曲線、外界壓力、高山沸點與壓力鍋',
  seoDescription:
    '水與乙醇的蒸氣壓隨溫度上升，等於外界壓力的那一點就是沸點。拖動外界壓力，看玉山頂約 0.64 atm 時水在約 88 °C 就沸騰，壓力鍋 2 atm 時超過 120 °C。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '在玉山頂（約 0.64 大氣壓）燒開水，水滾的時候是幾度？',
  guess: { prompt: '玉山頂水的沸點？', options: ['高於 100 °C', '剛好 100 °C', '低於 100 °C'], answer: 2, reveal: 'rev' },
  params: [
    { key: 'p', label: '外界壓力（atm）', min: 0.3, max: 2, step: 0.01, fmt: (n) => fx(n, 2) },
    { key: 'T', label: '加熱到的溫度（°C）', min: 20, max: 125, step: 0.5, play: 8, fmt: (n) => fx(n, 1) },
    rev,
  ],
  steps: [
    { title: '先猜', text: '平地 1 atm 時水在 100 °C 沸騰。到玉山頂，大氣壓只剩約 0.64 atm。先選答案。', values: { p: 0.64, T: 60, rev: 0 } },
    { title: '蒸氣壓追上外界壓力', text: '加熱時水的蒸氣壓沿著藍色曲線上升，碰到 0.64 atm 的水平線就沸騰，大約 88 °C。', values: { p: 0.64, T: 88, rev: 1 } },
    { title: '平地 1 atm', text: '外界壓力 1 atm 時，水 100 °C、乙醇 78 °C 沸騰。乙醇分子間作用力比較弱，蒸氣壓比較高。', values: { p: 1, T: 100, rev: 1 } },
    { title: '壓力鍋', text: '壓力鍋內約 2 atm，水要到約 120 °C 才沸騰，食物熟得比較快。', values: { p: 2, T: 120, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const boilW = v.T >= bpAt(0, v.p) - 0.01;
    const r = rng(5);
    return (
      <g>
        <Axes F={VP} xt={[0, 20, 40, 60, 80, 100, 120]} yt={[0, 0.5, 1, 1.5, 2]} xl="溫度（°C）" yl="蒸氣壓（atm）" />
        {LIQ.map((L, i) => {
          const pts: [number, number][] = [];
          for (let T = 0; T <= 130; T += 1) {
            const P = vp(i, T);
            if (P <= 2.05) pts.push([X(VP, T), Y(VP, P)]);
          }
          const b = bpAt(i, v.p);
          return (
            <g key={L.n}>
              <polyline points={polyline(pts)} fill="none" stroke={L.col} strokeWidth={2.2} />
              <T x={X(VP, i ? 70 : 108) + 4} y={Y(VP, vp(i, i ? 70 : 108)) - 6} size={11} color={L.col} bold>
                {L.n}
              </T>
              {(v.rev === 1 || i === 1) && b < 130 && (
                <g>
                  <line x1={r1(X(VP, b))} y1={r1(Y(VP, v.p))} x2={r1(X(VP, b))} y2={VP.b} stroke={L.col} strokeDasharray="3 3" />
                  <T x={X(VP, b)} y={VP.b - 6} anchor="middle" size={10} color={L.col} bold>
                    {fx(b, 1)}
                  </T>
                </g>
              )}
            </g>
          );
        })}
        <line x1={VP.l} y1={r1(Y(VP, v.p))} x2={VP.r} y2={r1(Y(VP, v.p))} stroke={C.accent} strokeWidth={3} />
        <circle cx={VP.r} cy={r1(Y(VP, v.p))} r={8} fill={C.accent} stroke="#fff" strokeWidth={2} />
        <T x={VP.r - 6} y={Y(VP, v.p) - 8} anchor="end" size={11} color={C.accent} bold>
          外界 {fx(v.p, 2)} atm
        </T>
        <line x1={r1(X(VP, v.T))} y1={VP.t} x2={r1(X(VP, v.T))} y2={VP.b} stroke={C.red} />
        <path d="M 380 150 L 380 250 L 500 250 L 500 150" fill="none" stroke={C.axis} strokeWidth={2.5} />
        <rect x={381} y={175} width={118} height={74} fill="#cfe0f7" />
        {boilW &&
          Array.from({ length: 12 }, (_, i) => (
            <circle key={i} cx={r1(390 + r() * 100)} cy={r1(185 + r() * 60)} r={r1(3 + r() * 4)} fill="#fff" stroke="#9cc0ef" />
          ))}
        <T x={440} y={140} anchor="middle" bold color={boilW ? C.red : C.navy}>
          水 {fx(v.T, 1)} °C {boilW ? '沸騰' : '還沒滾'}
        </T>
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M ${400 + i * 20} 270 q 4 -8 0 -14 q -4 -6 0 -12`} fill="none" stroke={C.red} strokeWidth={2} opacity={0.6} />
        ))}
      </g>
    );
  },
  readout: (v) => [
    { label: '水的沸點', value: v.rev ? `${fx(bpAt(0, v.p), 1)} °C` : '先猜再揭曉', strong: true },
    { label: '乙醇的沸點', value: `${fx(bpAt(1, v.p), 1)} °C` },
    { label: `${fx(v.T, 1)} °C 時水的蒸氣壓`, value: `${fx(vp(0, v.T), 3)} atm` },
  ],
  onDrag: (px, py, v, start): Values | null => {
    if (start) return { _g: Math.abs(py - Y(VP, v.p)) < 18 ? 0 : 1 };
    if (v._g === 0) return { p: Math.round(clamp(VP.y0 + ((VP.b - py) / (VP.b - VP.t)) * (VP.y1 - VP.y0), 0.3, 2) * 100) / 100 };
    return { T: Math.round(clamp(VP.x0 + ((px - VP.l) / (VP.r - VP.l)) * (VP.x1 - VP.x0), 20, 125) * 2) / 2 };
  },
  dragHint: '上下拖橘色的外界壓力線，左右拖紅線改加熱溫度',
  mistakes: [
    '以為沸點是固定的。沸點是蒸氣壓等於外界壓力時的溫度，外界壓力變，沸點就變。',
    '以為蒸氣壓和液體的量有關。蒸氣壓只和物質種類與溫度有關，和液體多少、容器大小無關。',
    '把蒸發和沸騰混為一談。蒸發任何溫度都會在表面發生，沸騰是液體內部也冒出氣泡。',
  ],
  faq: [
    { q: '正常沸點是什麼？', a: '外界壓力 1 atm 時的沸點，水是 100 °C。' },
    { q: '為什麼乙醇蒸氣壓比水高？', a: '水分子間氫鍵比較多、作用力比較強，分子比較難逃出液面，同溫度下蒸氣壓比較低。' },
  ],
};

/* ═════════ 選修化學Ⅰ 3：依數性質 ═════════ */

const SOL = [
  { n: '葡萄糖', f: 'C₆H₁₂O₆', i: 1 },
  { n: '食鹽', f: 'NaCl', i: 2 },
  { n: '氯化鈣', f: 'CaCl₂', i: 3 },
];

const colligative: ToolDef = {
  subject: '化學',
  slug: 'colligative-properties-boiling-elevation-freezing-depression',
  title: '依數性質：只看溶質粒子有幾顆',
  short: '在水裡溶進葡萄糖、食鹽或氯化鈣，調重量莫耳濃度，看沸點上升、凝固點下降多少。先猜誰的凝固點最低。',
  book: CH1,
  chapter: '液體與溶液',
  track: EXAM,
  seoTitle: '沸點上升與凝固點下降互動圖解｜ΔT = K × m × i，電解質粒子數加倍',
  seoDescription:
    '比較同濃度的葡萄糖、氯化鈉、氯化鈣水溶液：沸點上升 ΔTb = 0.512 × m × i，凝固點下降 ΔTf = 1.86 × m × i，i 是一個溶質解離出的粒子數。圖上直接畫出溶質粒子。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '同樣是 1 m 的葡萄糖水和食鹽水，哪一個凝固點比較低？差多少？',
  guess: { prompt: '同樣 1 m，哪個凝固點比較低？', options: ['食鹽水', '葡萄糖水', '一樣低'], answer: 0, reveal: 'rev' },
  params: [
    { key: 's', label: '溶質', min: 0, max: 2, step: 1, smooth: false, ticks: [0, 1, 2], tickLabel: (n) => SOL[n].n, fmt: (n) => `${SOL[n].n} ${SOL[n].f}` },
    { key: 'm', label: '重量莫耳濃度（m）', min: 0, max: 2, step: 0.1, fmt: (n) => fx(n, 1) },
    rev,
  ],
  steps: [
    { title: '先猜', text: '1 kg 水裡溶 1 mol 葡萄糖，凝固點約 −1.86 °C。換成 1 mol 食鹽呢？先選答案。', values: { s: 0, m: 1, rev: 0 } },
    { title: '葡萄糖不解離', text: '葡萄糖溶在水裡還是一個一個分子，i = 1：凝固點下降 1.86 × 1 × 1 = 1.86 °C。', values: { s: 0, m: 1, rev: 1 } },
    { title: '食鹽一顆變兩顆', text: 'NaCl → Na⁺ + Cl⁻，粒子數加倍，i = 2：凝固點下降 3.72 °C，沸點上升 1.02 °C。', values: { s: 1, m: 1, rev: 1 } },
    { title: '氯化鈣一顆變三顆', text: 'CaCl₂ → Ca²⁺ + 2Cl⁻，i = 3，下降 5.58 °C。冬天道路撒氯化鈣防結冰就是這個道理。', values: { s: 2, m: 1, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const S = SOL[v.s];
    const dTb = 0.512 * v.m * S.i;
    const dTf = 1.86 * v.m * S.i;
    const r = rng(3);
    const nmol = Math.round(v.m * 6);
    const thermo = (x: number, label: string, base: number, val: number, col: string, lo: number, hi: number) => {
      const yy = (t: number) => 250 - ((t - lo) / (hi - lo)) * 190;
      return (
        <g>
          <rect x={x - 8} y={50} width={16} height={205} rx={8} fill="#fff" stroke={C.axis} />
          <rect x={x - 5} y={r1(yy(val))} width={10} height={r1(253 - yy(val))} fill={col} />
          <line x1={x - 18} y1={r1(yy(base))} x2={x + 18} y2={r1(yy(base))} stroke={C.muted} strokeDasharray="3 2" />
          <T x={x + 22} y={yy(base) + 4} size={10} color={C.muted}>
            純水 {base}
          </T>
          <T x={x - 22} y={yy(val) + 4} size={11} anchor="end" bold color={col}>
            {fx(val, 2)}
          </T>
          <T x={x} y={40} anchor="middle" size={12} bold>
            {label}
          </T>
        </g>
      );
    };
    return (
      <g>
        <path d="M 30 110 L 30 260 L 210 260 L 210 110" fill="none" stroke={C.axis} strokeWidth={2.5} />
        <rect x={31} y={130} width={178} height={129} fill="#dbe9f9" />
        {Array.from({ length: nmol }, (_, k) => {
          const x = 45 + r() * 150;
          const y = 145 + r() * 100;
          if (S.i === 1) return <circle key={k} cx={r1(x)} cy={r1(y)} r={7} fill={C.green} />;
          return (
            <g key={k}>
              <circle cx={r1(x)} cy={r1(y)} r={S.i === 3 ? 7 : 6} fill={C.accent} />
              <circle cx={r1(x + 14)} cy={r1(y + 6)} r={5} fill={C.green} />
              {S.i === 3 && <circle cx={r1(x - 12)} cy={r1(y + 8)} r={5} fill={C.green} />}
            </g>
          );
        })}
        <T x={30} y={100} bold>
          {S.f}：{nmol} 顆溶進去 → {nmol * S.i} 個粒子
        </T>
        {v.rev === 1 ? thermo(300, '沸點', 100, 100 + dTb, C.red, 99, 104) : null}
        {v.rev === 1 ? thermo(440, '凝固點', 0, -dTf, C.blue, -12, 1) : null}
        {v.rev !== 1 && (
          <T x={370} y={150} anchor="middle" color={C.muted}>
            揭曉後顯示溫度計
          </T>
        )}
      </g>
    );
  },
  readout: (v) => {
    const S = SOL[v.s];
    return [
      { label: '凡特何夫因子 i', value: `${S.i}` },
      { label: '沸點上升', value: `0.512 × ${fx(v.m, 1)} × ${S.i} = ${fx(0.512 * v.m * S.i, 2)} °C` },
      { label: '凝固點下降', value: v.rev ? `1.86 × ${fx(v.m, 1)} × ${S.i} = ${fx(1.86 * v.m * S.i, 2)} °C` : '先猜再揭曉', strong: true },
    ];
  },
  mistakes: [
    '用體積莫耳濃度 M 代公式。依數性質公式用的是重量莫耳濃度 m（每公斤溶劑的溶質莫耳數）。',
    '忘了電解質要乘 i。NaCl 解離成兩個離子，效果是同濃度葡萄糖的兩倍。',
    '以為溶質種類會影響 K。Kb、Kf 由溶劑決定，水的 Kb = 0.512、Kf = 1.86。',
  ],
  faq: [
    { q: '為什麼叫依數性質？', a: '只和溶質粒子的「數目」有關，和溶質是什麼物質無關。蒸氣壓下降、沸點上升、凝固點下降、滲透壓都是。' },
    { q: '實際測到的 i 為什麼常比理論小？', a: '濃度高時陰陽離子會互相吸引成對，有效粒子數變少，稀溶液才接近理論值。' },
  ],
};

/* ═════════ 選修化學Ⅰ 4：赫斯定律 ═════════ */

const HESS = [
  {
    n: '碳燃燒',
    top: 'C(s) + O₂(g)',
    mid: 'CO(g) + ½O₂(g)',
    bot: 'CO₂(g)',
    h1: -110.5,
    h2: -283.0,
  },
  {
    n: '氫燃燒',
    top: 'H₂(g) + ½O₂(g)',
    mid: 'H₂O(g)',
    bot: 'H₂O(l)',
    h1: -241.8,
    h2: -44.0,
  },
];

const hess: ToolDef = {
  subject: '化學',
  slug: 'hess-law-enthalpy-diagram-two-paths',
  title: '赫斯定律：走一步或走兩步，放出的熱一樣',
  short: '在能量圖上選直接反應或分兩步走，按播放看小球往下掉。兩條路的總落差一樣，ΔH 只看起點和終點。',
  book: CH1,
  chapter: '化學反應熱',
  track: EXAM,
  seoTitle: '赫斯定律互動圖解｜反應熱與路徑無關，能量圖兩條路徑落差相同',
  seoDescription:
    '用能量圖比較碳直接燃燒成 CO₂ 與先生成 CO 再燃燒的兩條路徑，兩段 ΔH 相加等於直接反應的 ΔH。另附氫氣燃燒生成氣態水再凝結成液態水的例子。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '碳先燒成一氧化碳，再燒成二氧化碳。兩步加起來放出的熱，和一步直接燒成 CO₂ 比，哪個多？',
  guess: { prompt: '分兩步走放出的總熱量？', options: ['比較多', '一樣多', '比較少'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'r', label: '反應', min: 0, max: 1, step: 1, smooth: false, ticks: [0, 1], tickLabel: (n) => HESS[n].n, fmt: (n) => HESS[n].n },
    { key: 'w', label: '路徑', min: 0, max: 1, step: 1, smooth: false, ticks: [0, 1], tickLabel: (n) => (n ? '分兩步' : '一步到位'), fmt: (n) => (n ? '分兩步' : '一步到位') },
    { key: 't', label: '進度', min: 0, max: 1, step: 0.01, play: 4, fmt: (n) => `${Math.round(n * 100)}%` },
    rev,
  ],
  steps: [
    { title: '先猜', text: '碳直接燃燒：C + O₂ → CO₂，ΔH = −393.5 kJ。改成先生成 CO 再燒成 CO₂。先選答案。', values: { r: 0, w: 0, t: 1, rev: 0 } },
    { title: '第一步', text: 'C + ½O₂ → CO，ΔH₁ = −110.5 kJ。小球掉到中間那一層。', values: { r: 0, w: 1, t: 0.5, rev: 1 } },
    { title: '第二步', text: 'CO + ½O₂ → CO₂，ΔH₂ = −283.0 kJ。兩步合計 −393.5 kJ，和一步到位的落差一模一樣。', values: { r: 0, w: 1, t: 1, rev: 1 } },
    { title: '換成氫燃燒', text: 'H₂ 燃燒生成氣態水放 241.8 kJ，水蒸氣凝結再放 44.0 kJ，合計 285.8 kJ，就是生成液態水的 ΔH。', values: { r: 1, w: 1, t: 1, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const H = HESS[v.r];
    const tot = H.h1 + H.h2;
    const yy = (e: number) => 50 + (e / tot) * 200;
    const lv = (e: number, label: string, x1: number, x2: number) => (
      <g>
        <line x1={x1} y1={r1(yy(e))} x2={x2} y2={r1(yy(e))} stroke={C.navy} strokeWidth={3} />
        <T x={x2 + 8} y={yy(e) + 4} size={12} bold>
          {label}
        </T>
      </g>
    );
    let bx = 120;
    let by = yy(0);
    if (v.w === 0) {
      by = yy(tot * v.t);
    } else {
      bx = v.t < 0.5 ? 190 : 270;
      by = v.t < 0.5 ? yy(H.h1 * v.t * 2) : yy(H.h1 + H.h2 * (v.t - 0.5) * 2);
    }
    return (
      <g>
        <line x1={50} y1={40} x2={50} y2={270} stroke={C.axis} />
        <T x={56} y={36} size={11} color={C.muted}>
          焓（能量）
        </T>
        {lv(0, H.top, 70, 300)}
        {lv(H.h1, H.mid, 170, 300)}
        {lv(tot, H.bot, 70, 300)}
        <Arrow x1={100} y1={yy(0)} x2={100} y2={yy(tot)} col={v.w === 0 ? C.accent : C.grid} w={3} />
        <T x={106} y={(yy(0) + yy(tot)) / 2 + 30} size={11} color={v.w === 0 ? C.accent : C.muted} bold>
          ΔH = {fx(tot, 1)}
        </T>
        <Arrow x1={190} y1={yy(0)} x2={190} y2={yy(H.h1)} col={v.w === 1 ? C.blue : C.grid} w={3} />
        <Arrow x1={270} y1={yy(H.h1)} x2={270} y2={yy(tot)} col={v.w === 1 ? C.blue : C.grid} w={3} />
        <T x={196} y={(yy(0) + yy(H.h1)) / 2} size={11} color={C.blue} bold>
          {v.rev === 1 || v.w === 1 ? <>ΔH₁ = {fx(H.h1, 1)}</> : '?'}
        </T>
        <T x={276} y={(yy(H.h1) + yy(tot)) / 2} size={11} color={C.blue} bold>
          {v.rev === 1 || v.w === 1 ? <>ΔH₂ = {fx(H.h2, 1)}</> : '?'}
        </T>
        <circle cx={bx} cy={r1(by)} r={9} fill={C.accent} stroke="#fff" strokeWidth={2} />
        {v.rev === 1 && (
          <T x={300} y={290} anchor="middle" bold color={C.green}>
            {fx(H.h1, 1)} + ({fx(H.h2, 1)}) = {fx(tot, 1)} kJ
          </T>
        )}
      </g>
    );
  },
  readout: (v) => {
    const H = HESS[v.r];
    return [
      { label: '一步到位', value: `ΔH = ${fx(H.h1 + H.h2, 1)} kJ` },
      { label: '分兩步', value: v.rev ? `${fx(H.h1, 1)} + (${fx(H.h2, 1)}) = ${fx(H.h1 + H.h2, 1)} kJ` : '先猜再揭曉', strong: true },
    ];
  },
  mistakes: [
    '以為步驟越多放熱越多。焓是狀態函數，ΔH 只看起點與終點。',
    '把反應式反過來寫卻沒改 ΔH 的正負號。逆反應的 ΔH 要變號。',
    '反應式乘以 2 卻沒把 ΔH 也乘 2。ΔH 和反應的莫耳數成正比。',
  ],
  faq: [
    { q: '赫斯定律有什麼用？', a: '有些反應無法直接測量（例如碳只燒成 CO），可以用其他已知反應的 ΔH 加減出來。' },
    { q: '水的狀態不同 ΔH 為什麼不同？', a: '氣態水凝結成液態水會放熱，所以生成液態水比生成水蒸氣多放 44 kJ。題目要注意物質狀態。' },
  ],
};

/* ═════════ 選修化學Ⅰ 5：亨利定律 ═════════ */

const kH = (T: number) => 0.034 * Math.exp(2400 * (1 / (T + 273.15) - 1 / 298.15));

const henry: ToolDef = {
  subject: '化學',
  slug: 'henry-law-gas-solubility-soda-bottle',
  title: '亨利定律：汽水一打開就冒泡',
  short: '調瓶子上方 CO₂ 的壓力和溫度，看溶在水裡的 CO₂ 有多少。按播放打開瓶蓋，溶不住的 CO₂ 就冒出來。先猜再揭曉。',
  book: CH1,
  chapter: '液體與溶液',
  track: EXAM,
  seoTitle: '亨利定律互動圖解｜氣體溶解度與分壓成正比，溫度越高溶得越少',
  seoDescription:
    '汽水瓶中 CO₂ 溶解量 C = k × P，和液面上方 CO₂ 分壓成正比；打開瓶蓋分壓驟降，溶解度跟著下降而冒泡。溫度升高 k 變小，溫汽水比較快沒氣。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '汽水沒打開時看不到氣泡，一打開瓶蓋就一直冒泡，為什麼？',
  guess: { prompt: '打開瓶蓋為什麼冒泡？', options: ['上方 CO₂ 壓力變小，溶解度下降', '溫度突然升高', '搖晃讓水變少'], answer: 0, reveal: 'rev' },
  params: [
    { key: 'p', label: '瓶內上方 CO₂ 壓力（atm）', min: 0, max: 4, step: 0.05, fmt: (n) => fx(n, 2) },
    { key: 'T', label: '溫度（°C）', min: 0, max: 40, step: 1 },
    { key: 'o', label: '打開瓶蓋', min: 0, max: 1, step: 0.01, play: 3, fmt: (n) => (n < 0.01 ? '關著' : `${Math.round(n * 100)}%`) },
    rev,
  ],
  steps: [
    { title: '先猜', text: '封好的汽水上方 CO₂ 約 4 atm，溶在水裡的 CO₂ 很多，卻看不到氣泡。先選答案。', values: { p: 4, T: 5, o: 0, rev: 0 } },
    { title: '打開瓶蓋', text: '上方 CO₂ 壓力降到接近 0，溶解度跟著降。多出來溶不住的 CO₂ 從水裡跑出來，就是氣泡。', values: { p: 4, T: 5, o: 1, rev: 1 } },
    { title: '溶解度和壓力成正比', text: '亨利定律：C = k × P。壓力 2 atm 時溶解量剛好是 4 atm 的一半。', values: { p: 2, T: 25, o: 0, rev: 1 } },
    { title: '溫汽水', text: '溫度升到 35 °C，k 變小，同樣 4 atm 能溶的 CO₂ 更少。所以溫汽水一開更容易噴。', values: { p: 4, T: 35, o: 0, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const P = v.p * (1 - v.o);
    const c = kH(v.T) * P;
    const cmax = kH(0) * 4;
    const r = rng(9);
    const nd = Math.round((c / cmax) * 40);
    const ng = Math.round(P * 5);
    const bubbles = v.o > 0 ? Math.round(v.o * (kH(v.T) * v.p - c) * 120) : 0;
    return (
      <g>
        <path d="M 70 280 L 70 110 Q 70 85 95 75 L 110 40 L 150 40 L 165 75 Q 190 85 190 110 L 190 280 Z" fill="#eef6ee" stroke={C.green} strokeWidth={2.5} />
        <rect x={104} y={r1(26 - v.o * 30)} width={52} height={14} rx={3} fill={C.red} opacity={1 - v.o * 0.6} />
        <rect x={72} y={130} width={116} height={148} fill="#cfe9d4" />
        {Array.from({ length: ng }, (_, i) => (
          <circle key={`g${i}`} cx={r1(85 + r() * 90)} cy={r1(85 + r() * 40)} r={4} fill={C.muted} />
        ))}
        {Array.from({ length: nd }, (_, i) => (
          <circle key={`d${i}`} cx={r1(80 + r() * 100)} cy={r1(140 + r() * 130)} r={3.5} fill={C.navy} />
        ))}
        {Array.from({ length: Math.min(bubbles, 40) }, (_, i) => {
          const y = 270 - ((r() * 140 + v.o * 200) % 140);
          return <circle key={`b${i}`} cx={r1(80 + r() * 100)} cy={r1(y)} r={r1(2 + r() * 4)} fill="#fff" stroke={C.green} />;
        })}
        <T x={210} y={100} size={12} color={C.muted}>
          灰點：液面上方的 CO₂ 氣體
        </T>
        <T x={210} y={120} size={12} color={C.navy}>
          深色點：溶在水裡的 CO₂
        </T>
        <rect x={230} y={150} width={280} height={24} fill="#f3f1ec" />
        <rect x={230} y={150} width={r1(clamp(c / cmax, 0, 1) * 280)} height={24} fill={C.navy} opacity={0.8} />
        <T x={230} y={194} size={12} bold>
          溶解的 CO₂：{fx(c, 3)} mol/L
        </T>
        <T x={230} y={220} size={12}>
          C = k × P = {fx(kH(v.T), 4)} × {fx(P, 2)}
        </T>
        {v.rev === 1 && v.o > 0.5 && (
          <T x={230} y={254} size={12} color={C.red} bold>
            溶不住的 CO₂ 變成氣泡跑出來
          </T>
        )}
      </g>
    );
  },
  readout: (v) => {
    const P = v.p * (1 - v.o);
    return [
      { label: '上方 CO₂ 壓力', value: `${fx(P, 2)} atm` },
      { label: '亨利常數 k（隨溫度變）', value: `${fx(kH(v.T), 4)} mol/(L·atm)` },
      { label: '冒泡原因', value: v.rev ? '分壓下降，溶解度下降' : '先猜再揭曉', strong: true },
    ];
  },
  mistakes: [
    '以為壓力是瓶內總壓。亨利定律看的是該氣體在液面上方的分壓。',
    '以為氣體和固體一樣，溫度越高溶越多。多數氣體溫度越高溶解度越小。',
    '把亨利定律用在會和水大量反應的氣體。像 NH₃、HCl 在水中大量反應，不適用。',
  ],
  faq: [
    { q: '潛水夫病和亨利定律有什麼關係？', a: '深海壓力大，血液溶了較多氮氣；上升太快壓力驟降，氮氣在血管裡形成氣泡。' },
    { q: '亨利定律的式子？', a: 'C = k × P，C 是溶解度，P 是該氣體的分壓，k 隨氣體種類與溫度而變。' },
  ],
};

export const CHEM_A_TOOLS: ToolDef[] = [limiting, shellTool, titration, isotope, galvanic, dalton, vapor, colligative, hess, henry];
export { titrPH, mix, IND, indColor, Flask, Axes, BASIC, EXAM };
