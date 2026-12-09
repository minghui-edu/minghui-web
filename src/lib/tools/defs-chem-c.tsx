import type { ToolDef, Values } from './types';
import { C } from './types';
import { fx, clamp, X, Y, Handle, polyline, type Frame } from './defs-math-chapters';
import { T, r1, rad, rev } from './defs-earth';
import { Arrow, rng } from './defs-physics-a';
import { Flask, Axes, EXAM, mix } from './defs-chem-a';
import { chemSci as sci } from './defs-chem-b';

/* 化學互動圖解（三）：選修化學Ⅳ（化學反應與平衡Ⅱ）5 支、選修化學Ⅴ（有機化學與應用科技）5 支。 */

const CH4B = '選修化學Ⅳ';
const CH5 = '選修化學Ⅴ';
const KSP = 1.8e-10;

/* ═════════ 選修化學Ⅳ 1：共同離子效應 ═════════ */

const CI: Frame = { l: 290, r: 520, t: 40, b: 240, x0: -6, x1: -1, y0: -9.5, y1: -4.5 };
const solS = (c: number) => (-c + Math.sqrt(c * c + 4 * KSP)) / 2;

const commonIon: ToolDef = {
  subject: '化學',
  slug: 'solubility-product-ksp-common-ion-effect',
  title: '共同離子效應：食鹽水裡的氯化銀更難溶',
  short: '在水裡先加入食鹽，再看氯化銀能溶多少。拉 [Cl⁻] 的濃度，溶解度一路往下掉。先猜再揭曉。',
  book: CH4B,
  chapter: '溶解平衡',
  track: EXAM,
  seoTitle: '溶度積 Ksp 與共同離子效應互動圖解｜AgCl 在 NaCl 溶液中的溶解度',
  seoDescription:
    'AgCl 的 Ksp = 1.8 × 10⁻¹⁰，純水中溶解度約 1.3 × 10⁻⁵ M。加入 NaCl 提高 [Cl⁻]，由 Ksp = [Ag⁺][Cl⁻] 可知 [Ag⁺] 必須變小，溶解度大幅下降。拖動食鹽濃度看對數圖變化。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '氯化銀在純水和 0.01 M 食鹽水中，哪裡溶得比較多？差幾倍？',
  guess: { prompt: '在 0.01 M 食鹽水中，AgCl 溶解度比純水？', options: ['變小', '變大', '一樣'], answer: 0, reveal: 'rev' },
  params: [{ key: 'lc', label: '加入的 NaCl 濃度 log C', min: -6, max: -1, step: 0.05, fmt: (n) => `${sci(10 ** n)} M` }, rev],
  steps: [
    { title: '先猜', text: '純水中 AgCl 溶解度約 1.3 × 10⁻⁵ M。改成 0.01 M 食鹽水。先選答案。', values: { lc: -6, rev: 0 } },
    { title: '溶解度變小', text: '[Cl⁻] 已經是 0.01 M，Ksp = [Ag⁺] × 0.01，所以 [Ag⁺] 只能到 1.8 × 10⁻⁸ M，溶解度小了約 700 倍。', values: { lc: -2, rev: 1 } },
    { title: 'Ksp 沒變', text: '不管加多少食鹽，[Ag⁺][Cl⁻] 永遠等於 1.8 × 10⁻¹⁰。改變的是能溶進去的 AgCl 量。', values: { lc: -1, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const c = 10 ** v.lc;
    const s = solS(c);
    const pts: [number, number][] = [];
    for (let l = -6; l <= -1.001; l += 0.05) pts.push([X(CI, l), Y(CI, Math.log10(solS(10 ** l)))]);
    const r = rng(4);
    const nAg = Math.round(clamp((Math.log10(s) + 9.5) * 4, 0, 18));
    const solid = Math.round(clamp(30 - nAg, 6, 30));
    return (
      <g>
        <path d="M 30 80 L 30 260 L 230 260 L 230 80" fill="none" stroke={C.axis} strokeWidth={2.5} />
        <rect x={31} y={100} width={198} height={159} fill="#e7eef8" />
        {Array.from({ length: solid }, (_, i) => (
          <rect key={`s${i}`} x={r1(40 + (i % 15) * 12)} y={r1(248 - Math.floor(i / 15) * 9)} width={10} height={8} fill="#f2f2f2" stroke={C.muted} />
        ))}
        {Array.from({ length: nAg }, (_, i) => (
          <circle key={`a${i}`} cx={r1(45 + r() * 170)} cy={r1(110 + r() * 120)} r={5} fill={C.muted} />
        ))}
        {Array.from({ length: Math.round(clamp((v.lc + 6) * 6, 0, 30)) }, (_, i) => (
          <circle key={`c${i}`} cx={r1(45 + r() * 170)} cy={r1(110 + r() * 120)} r={4} fill={C.green} />
        ))}
        <T x={30} y={70} bold>
          AgCl 飽和溶液
        </T>
        <T x={30} y={285} size={11} color={C.muted}>
          灰點：溶解的 Ag⁺　綠點：加入的 Cl⁻（示意）
        </T>
        <Axes F={CI} xt={[-6, -5, -4, -3, -2, -1]} yt={[-9, -8, -7, -6, -5]} xl="log [NaCl]" yl="log 溶解度" />
        {v.rev === 1 && <polyline points={polyline(pts)} fill="none" stroke={C.blue} strokeWidth={2.4} />}
        <circle cx={r1(X(CI, v.lc))} cy={r1(Y(CI, Math.log10(s)))} r={6} fill={C.accent} />
      </g>
    );
  },
  readout: (v) => {
    const c = 10 ** v.lc;
    const s = solS(c);
    return [
      { label: 'AgCl 溶解度', value: v.rev || v.lc <= -5.99 ? `${sci(s)} M` : '先猜再揭曉', strong: true },
      { label: '和純水相比', value: v.rev ? `約 ${fx(solS(0) / s, 0)} 分之一` : '先猜再揭曉' },
      { label: '[Ag⁺][Cl⁻]', value: `${sci(s * (s + c))}（= Ksp）` },
    ];
  },
  mistakes: [
    '以為加入共同離子會改變 Ksp。Ksp 只隨溫度改變。',
    '算溶解度時忘了加入的 Cl⁻。[Cl⁻] = s + 加入的濃度，s 很小時近似成加入的濃度。',
    '直接用 Ksp 大小比較不同類型鹽類的溶解度。AgCl 和 Ag₂CrO₄ 的 Ksp 式子次方不同，要先換算成溶解度。',
  ],
  faq: [
    { q: '純水中 AgCl 溶解度怎麼算？', a: 's² = Ksp，s = √(1.8 × 10⁻¹⁰) ≈ 1.34 × 10⁻⁵ M。' },
    { q: '加入氨水為什麼 AgCl 會溶解？', a: 'Ag⁺ 和 NH₃ 形成錯離子 Ag(NH₃)₂⁺，[Ag⁺] 降低，溶解平衡往右移。' },
  ],
};

/* ═════════ 選修化學Ⅳ 2：會不會沉澱（Q 與 Ksp） ═════════ */

const PP: Frame = { l: 70, r: 330, t: 30, b: 260, x0: -7, x1: -1, y0: -7, y1: -1 };
const LKSP = Math.log10(KSP);

const precip: ToolDef = {
  subject: '化學',
  slug: 'precipitation-ion-product-q-vs-ksp',
  title: '會不會沉澱：離子積和 Ksp 比大小',
  short: '在 [Ag⁺] 對 [Cl⁻] 的對數圖上拖曳橘點，跨過 Ksp 線就開始沉澱。先猜兩種溶液混合後會不會沉澱。',
  book: CH4B,
  chapter: '溶解平衡',
  track: EXAM,
  seoTitle: '沉澱判斷互動圖解｜離子積 Q 與溶度積 Ksp，Q > Ksp 產生沉澱',
  seoDescription:
    '在 log[Ag⁺] 對 log[Cl⁻] 的平面上，直線 [Ag⁺][Cl⁻] = 1.8 × 10⁻¹⁰ 把圖分成未飽和與過飽和兩區。拖曳濃度點計算離子積 Q，Q 大於 Ksp 就會析出 AgCl 沉澱，Q 小於 Ksp 則不會。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '混合後 [Ag⁺] = [Cl⁻] = 1 × 10⁻⁵ M，會看到白色沉澱嗎？',
  guess: { prompt: '[Ag⁺] = [Cl⁻] = 1 × 10⁻⁵ M，會沉澱嗎？', options: ['會', '不會'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'a', label: 'log [Ag⁺]', min: -7, max: -1, step: 0.05, hidden: true },
    { key: 'c', label: 'log [Cl⁻]', min: -7, max: -1, step: 0.05, hidden: true },
    rev,
  ],
  steps: [
    { title: '先猜', text: '[Ag⁺] = [Cl⁻] = 1 × 10⁻⁵ M，Q = 1 × 10⁻¹⁰。Ksp = 1.8 × 10⁻¹⁰。先選答案。', values: { a: -5, c: -5, rev: 0 } },
    { title: '不會沉澱', text: 'Q 比 Ksp 小，點落在線的左下方，溶液還沒飽和，看不到沉澱。', values: { a: -5, c: -5, rev: 1 } },
    { title: '濃一點就會', text: '[Ag⁺] = [Cl⁻] = 1 × 10⁻⁴ M，Q = 1 × 10⁻⁸ 遠大於 Ksp，點在線的右上方，析出 AgCl。', values: { a: -4, c: -4, rev: 1 } },
    { title: '不必一樣多', text: '[Ag⁺] 只有 10⁻⁶ M，但 [Cl⁻] 有 10⁻² M，Q = 10⁻⁸，一樣會沉澱。看的是乘積。', values: { a: -6, c: -2, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const q = v.a + v.c;
    const ppt = q > LKSP;
    const show = v.rev === 1;
    const r = rng(8);
    const nppt = show && ppt ? Math.round(clamp((q - LKSP) * 6, 2, 30)) : 0;
    return (
      <g>
        <polygon points={`${X(PP, LKSP + 7)},${PP.b} ${PP.r},${PP.b} ${PP.r},${PP.t} ${PP.l},${PP.t} ${PP.l},${r1(Y(PP, LKSP + 7))}`} fill={show ? C.accentSoft : 'none'} />
        <Axes F={PP} xt={[-7, -6, -5, -4, -3, -2, -1]} yt={[-7, -6, -5, -4, -3, -2, -1]} xl="log [Ag⁺]" yl="log [Cl⁻]" />
        <line x1={r1(X(PP, LKSP + 7))} y1={PP.b} x2={PP.l} y2={r1(Y(PP, LKSP + 7))} stroke={C.red} strokeWidth={2.5} />
        <T x={X(PP, -3.2)} y={Y(PP, -6.3)} size={11} color={C.red} bold>
          Q = Ksp
        </T>
        {show && (
          <T x={X(PP, -2.2)} y={Y(PP, -1.6)} size={11} color={C.accent} bold anchor="middle">
            沉澱區
          </T>
        )}
        {show && (
          <T x={X(PP, -6.2)} y={Y(PP, -6.5)} size={11} color={C.blue} bold>
            未飽和
          </T>
        )}
        <Handle x={X(PP, v.a)} y={Y(PP, v.c)} />
        <path d="M 380 120 L 380 260 L 510 260 L 510 120" fill="none" stroke={C.axis} strokeWidth={2.5} />
        <rect x={381} y={140} width={128} height={119} fill="#eef3fb" />
        {Array.from({ length: nppt }, (_, i) => (
          <rect key={i} x={r1(388 + r() * 110)} y={r1(240 + r() * 14)} width={7} height={5} fill="#fff" stroke={C.muted} />
        ))}
        <T x={445} y={110} anchor="middle" bold color={show ? (ppt ? C.accent : C.blue) : C.navy}>
          {show ? (ppt ? '析出白色 AgCl' : '澄清，沒有沉澱') : '會不會沉澱？'}
        </T>
      </g>
    );
  },
  readout: (v) => {
    const q = v.a + v.c;
    return [
      { label: '[Ag⁺]、[Cl⁻]', value: `${sci(10 ** v.a)}、${sci(10 ** v.c)} M` },
      { label: '離子積 Q', value: `${sci(10 ** q)}（Ksp = 1.8 × 10⁻¹⁰）` },
      { label: '結果', value: v.rev ? (q > LKSP ? 'Q > Ksp，沉澱' : 'Q ≤ Ksp，不沉澱') : '先猜再揭曉', strong: true },
    ];
  },
  onDrag: (px, py) => ({
    a: Math.round(clamp(PP.x0 + ((px - PP.l) / (PP.r - PP.l)) * (PP.x1 - PP.x0), -7, -1) * 20) / 20,
    c: Math.round(clamp(PP.y0 + ((PP.b - py) / (PP.b - PP.t)) * (PP.y1 - PP.y0), -7, -1) * 20) / 20,
  }),
  dragHint: '拖橘色的點，改變混合後的 [Ag⁺] 與 [Cl⁻]',
  mistakes: [
    '用混合前的濃度算 Q。兩溶液混合後體積變大，濃度要先稀釋再算。',
    '以為兩種離子濃度要相等才會沉澱。只看乘積是否超過 Ksp。',
    '把 Q = Ksp 當成會有沉澱。剛好相等是飽和溶液，要超過才析出。',
  ],
  faq: [
    { q: '混合 10 mL 和 10 mL 時濃度怎麼算？', a: '總體積變 20 mL，每種離子濃度都變成原本的一半，再相乘得 Q。' },
    { q: '為什麼這條線是斜直線？', a: 'log[Ag⁺] + log[Cl⁻] = log Ksp，兩個對數相加是定值，畫出來是斜率 −1 的直線。' },
  ],
};

/* ═════════ 選修化學Ⅳ 3：標準還原電位表 ═════════ */

const POT = [
  { s: 'Mg²⁺/Mg', n: '鎂', E: -2.37 },
  { s: 'Al³⁺/Al', n: '鋁', E: -1.66 },
  { s: 'Zn²⁺/Zn', n: '鋅', E: -0.76 },
  { s: 'Fe²⁺/Fe', n: '鐵', E: -0.44 },
  { s: 'Pb²⁺/Pb', n: '鉛', E: -0.13 },
  { s: 'H⁺/H₂', n: '氫', E: 0 },
  { s: 'Cu²⁺/Cu', n: '銅', E: 0.34 },
  { s: 'Ag⁺/Ag', n: '銀', E: 0.8 },
  { s: 'Cl₂/Cl⁻', n: '氯', E: 1.36 },
];
const ldY = (E: number) => 266 - POT.findIndex((p) => p.E === E) * 28;

const potential: ToolDef = {
  subject: '化學',
  slug: 'standard-reduction-potential-cell-voltage',
  title: '標準還原電位：兩個半電池的電壓怎麼算',
  short: '在電位階梯上點兩個半電池，電位低的當負極、高的當正極，兩者相減就是電池電壓。先猜鋅銅電池幾伏特。',
  book: CH4B,
  chapter: '氧化還原與電化學',
  track: EXAM,
  seoTitle: '標準還原電位互動圖解｜E°cell = E°正極 − E°負極，鋅銅電池 1.10 V',
  seoDescription:
    '把常見半反應的標準還原電位排成階梯，點選任兩個組成電池：電位較低者氧化當負極、較高者還原當正極，電池電壓等於兩者之差。比較鋅銅、鎂銀、鐵銅等組合。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: 'Zn²⁺/Zn 是 −0.76 V、Cu²⁺/Cu 是 +0.34 V，組成電池的電壓是多少？',
  guess: { prompt: '鋅銅電池的標準電壓？', options: ['1.10 V', '0.42 V', '−1.10 V'], answer: 0, reveal: 'rev' },
  params: [
    { key: 'a', label: '左邊選的半電池', min: 0, max: 8, step: 1, smooth: false, ticks: [0, 1, 2, 3, 4, 5, 6, 7, 8], tickLabel: (n) => POT[n].n, fmt: (n) => `${POT[n].s}（${fx(POT[n].E, 2)} V）` },
    { key: 'b', label: '右邊選的半電池', min: 0, max: 8, step: 1, smooth: false, ticks: [0, 1, 2, 3, 4, 5, 6, 7, 8], tickLabel: (n) => POT[n].n, fmt: (n) => `${POT[n].s}（${fx(POT[n].E, 2)} V）` },
    rev,
  ],
  steps: [
    { title: '先猜', text: '選鋅和銅兩個半電池。先選答案。', values: { a: 2, b: 6, rev: 0 } },
    { title: '高的減低的', text: '銅電位高，Cu²⁺ 得電子（正極）；鋅電位低，Zn 失電子（負極）。E° = 0.34 − (−0.76) = 1.10 V。', values: { a: 2, b: 6, rev: 1 } },
    { title: '差越多電壓越大', text: '鎂和銀：0.80 − (−2.37) = 3.17 V。在階梯上距離越遠，電壓越大。', values: { a: 0, b: 7, rev: 1 } },
    { title: '電位不用乘係數', text: '銀的半反應要乘 2 才能和銅配平電子數，但電位是強度性質，不乘 2。銅銀電池 0.80 − 0.34 = 0.46 V。', values: { a: 6, b: 7, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const A = POT[v.a];
    const B = POT[v.b];
    const lo = A.E <= B.E ? A : B;
    const hi = A.E <= B.E ? B : A;
    const show = v.rev === 1;
    return (
      <g>
        <line x1={200} y1={20} x2={200} y2={285} stroke={C.axis} strokeWidth={2} />
        <T x={206} y={18} size={10} color={C.muted}>
          E°（V）
        </T>
        {POT.map((p, i) => {
          const y = ldY(p.E);
          const onA = i === v.a;
          const onB = i === v.b;
          return (
            <g key={p.s} style={{ cursor: 'pointer' }}>
              <rect x={40} y={r1(y - 10)} width={150} height={20} rx={4} fill={onA ? C.accent : '#f3f1ec'} />
              <T x={115} y={y + 4} anchor="middle" size={11} bold={onA} color={onA ? '#fff' : C.navy}>
                {p.s}
              </T>
              <rect x={210} y={r1(y - 10)} width={150} height={20} rx={4} fill={onB ? C.blue : '#f3f1ec'} />
              <T x={285} y={y + 4} anchor="middle" size={11} bold={onB} color={onB ? '#fff' : C.navy}>
                {fx(p.E, 2)} V
              </T>
            </g>
          );
        })}
        {v.a !== v.b && (
          <g>
            <line x1={385} y1={r1(ldY(lo.E))} x2={385} y2={r1(ldY(hi.E))} stroke={C.green} strokeWidth={3} />
            <line x1={375} y1={r1(ldY(lo.E))} x2={395} y2={r1(ldY(lo.E))} stroke={C.green} strokeWidth={2} />
            <line x1={375} y1={r1(ldY(hi.E))} x2={395} y2={r1(ldY(hi.E))} stroke={C.green} strokeWidth={2} />
            <T x={400} y={(ldY(lo.E) + ldY(hi.E)) / 2 + 5} bold color={C.green} size={14}>
              {show ? `${fx(hi.E - lo.E, 2)} V` : '? V'}
            </T>
            {show && (
              <T x={400} y={ldY(hi.E) + 4} size={11} color={C.red} bold>
                正極：{hi.n}（還原）
              </T>
            )}
            {show && (
              <T x={400} y={ldY(lo.E) + 4} size={11} color={C.blue} bold>
                負極：{lo.n}（氧化）
              </T>
            )}
          </g>
        )}
      </g>
    );
  },
  readout: (v) => {
    const A = POT[v.a];
    const B = POT[v.b];
    if (v.a === v.b) return [{ label: '電池電壓', value: '同一種半電池，沒有電壓' }];
    const lo = A.E <= B.E ? A : B;
    const hi = A.E <= B.E ? B : A;
    return [
      { label: '負極（陽極）', value: v.rev ? `${lo.n}，${fx(lo.E, 2)} V` : '先猜再揭曉' },
      { label: '正極（陰極）', value: v.rev ? `${hi.n}，${fx(hi.E, 2)} V` : '先猜再揭曉' },
      { label: 'E°電池', value: v.rev ? `${fx(hi.E, 2)} − (${fx(lo.E, 2)}) = ${fx(hi.E - lo.E, 2)} V` : '先猜再揭曉', strong: true },
    ];
  },
  onDrag: (px, py, _v, start): Values | null => {
    if (!start) return null;
    let best = 0;
    POT.forEach((p, i) => {
      if (Math.abs(ldY(p.E) - py) < Math.abs(ldY(POT[best].E) - py)) best = i;
    });
    return px < 200 ? { a: best } : { b: best };
  },
  dragHint: '點左欄選一個半電池，點右欄選另一個',
  mistakes: [
    '配平時把電位也乘上係數。E° 是強度性質，和反應式乘幾倍無關。',
    '把兩個電位相加。電池電壓是正極減負極，兩個都是還原電位時用相減。',
    '以為 E° 越大越容易失去電子。E° 越大越容易得到電子（氧化力強），越小的金屬越活潑。',
  ],
  faq: [
    { q: '為什麼以氫電極為 0？', a: '單一半電池電位無法單獨量測，國際上規定標準氫電極為 0 V，其他半電池都和它比較。' },
    { q: 'E° 為正代表什麼？', a: '電池 E° > 0 表示反應可以自發進行，能對外做功。' },
  ],
};

/* ═════════ 選修化學Ⅳ 4：電解硫酸銅 ═════════ */

const F = 96500;

const electrolysis: ToolDef = {
  subject: '化學',
  slug: 'electrolysis-copper-sulfate-faraday-law',
  title: '電解硫酸銅：通多少電，析出多少銅',
  short: '調電流和通電時間，按播放看陰極長出銅、陽極冒出氧氣、藍色慢慢變淡。用法拉第定律算析出的銅。先猜再揭曉。',
  book: CH4B,
  chapter: '氧化還原與電化學',
  track: EXAM,
  seoTitle: '電解硫酸銅互動圖解｜法拉第定律、陰極析出銅、陽極產生氧氣',
  seoDescription:
    '以鉑電極電解硫酸銅水溶液：陰極 Cu²⁺ + 2e⁻ → Cu，陽極水氧化產生 O₂，溶液 pH 下降、藍色變淡。調整電流與時間，用 Q = It、n(e⁻) = Q ÷ 96500 計算析出銅的質量。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '電流加倍、時間不變，陰極析出的銅會變成幾倍？',
  guess: { prompt: '電流加倍、時間不變，析出的銅？', options: ['變兩倍', '不變', '變四倍'], answer: 0, reveal: 'rev' },
  params: [
    { key: 'I', label: '電流（A）', min: 0.5, max: 3, step: 0.1, fmt: (n) => fx(n, 1) },
    { key: 't', label: '通電時間（分鐘）', min: 0, max: 60, step: 0.5, play: 8, fmt: (n) => fx(n, 1) },
    rev,
  ],
  steps: [
    { title: '先猜', text: '200 mL 0.5 M CuSO₄，鉑電極。1 A 通電 30 分鐘，再改成 2 A。先選答案。', values: { I: 1, t: 30, rev: 0 } },
    { title: '電量 = 電流 × 時間', text: '1 A × 1800 s = 1800 庫侖，除以 96500 得 0.0187 mol 電子。每 2 mol 電子析出 1 mol 銅，約 0.59 g。', values: { I: 1, t: 30, rev: 1 } },
    { title: '電流加倍', text: '2 A 同樣 30 分鐘，電量加倍，析出的銅也加倍，約 1.19 g。', values: { I: 2, t: 30, rev: 1 } },
    { title: '陽極冒氧氣', text: '陽極是 2H₂O → O₂ + 4H⁺ + 4e⁻，每析出 1 mol 銅就產生 0.5 mol O₂，溶液越來越酸，藍色越來越淡。', values: { I: 3, t: 60, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const ne = (v.I * v.t * 60) / F;
    const nCu = ne / 2;
    const frac = clamp(nCu / 0.1, 0, 1);
    const r = rng(2);
    const nb = Math.round(clamp(v.t / 4, 0, 14) * (v.I / 1.5));
    const run = v.t > 0;
    return (
      <g>
        <path d="M 40 100 L 40 270 L 300 270 L 300 100" fill="none" stroke={C.axis} strokeWidth={2.5} />
        <rect x={41} y={120} width={258} height={149} fill={mix([90, 150, 225], [235, 242, 250], frac)} opacity={0.85} />
        <rect x={90} y={80} width={16} height={170} fill="#d8dade" stroke={C.axis} />
        <rect x={r1(90 - frac * 6)} y={140} width={r1(16 + frac * 12)} height={110} fill="#c87533" opacity={run ? 0.9 : 0} />
        <rect x={234} y={80} width={16} height={170} fill="#d8dade" stroke={C.axis} />
        {Array.from({ length: nb }, (_, i) => {
          const y = 240 - ((r() * 120 + v.t * 9) % 120);
          return <circle key={i} cx={r1(242 + (r() - 0.5) * 30)} cy={r1(y)} r={r1(2 + r() * 3)} fill="#fff" stroke={C.blue} />;
        })}
        <line x1={98} y1={80} x2={98} y2={40} stroke={C.navy} strokeWidth={2} />
        <line x1={242} y1={80} x2={242} y2={40} stroke={C.navy} strokeWidth={2} />
        <line x1={98} y1={40} x2={150} y2={40} stroke={C.navy} strokeWidth={2} />
        <line x1={190} y1={40} x2={242} y2={40} stroke={C.navy} strokeWidth={2} />
        <line x1={155} y1={34} x2={155} y2={46} stroke={C.navy} strokeWidth={4} />
        <line x1={165} y1={28} x2={165} y2={52} stroke={C.navy} strokeWidth={2} />
        <T x={150} y={26} anchor="end" size={10} color={C.muted}>
          −
        </T>
        <T x={170} y={26} size={10} color={C.muted}>
          +
        </T>
        <line x1={165} y1={40} x2={190} y2={40} stroke={C.navy} strokeWidth={2} />
        <T x={98} y={290} anchor="middle" size={11} bold>
          陰極（接負極）
        </T>
        <T x={242} y={290} anchor="middle" size={11} bold>
          陽極（接正極）
        </T>
        <T x={60} y={115} size={10} color={C.navy}>
          Cu²⁺ + 2e⁻ → Cu
        </T>
        <T x={175} y={115} size={10} color={C.navy}>
          2H₂O → O₂ + 4H⁺ + 4e⁻
        </T>
        {run && <Arrow x1={200} y1={58} x2={110} y2={58} col={C.blue} w={2} label="電子" lx={-10} ly={-6} />}
        <T x={330} y={80} bold>
          電量 Q = I × t
        </T>
        <T x={330} y={104}>
          = {fx(v.I, 1)} × {fx(v.t * 60, 0)} = {fx(v.I * v.t * 60, 0)} C
        </T>
        <T x={330} y={134}>
          電子 {fx(ne, 4)} mol
        </T>
        <T x={330} y={164} bold color="#c87533">
          析出銅 {v.rev ? `${fx(nCu * 63.5, 3)} g` : '? g'}
        </T>
        <T x={330} y={194} color={C.blue}>
          氧氣 {v.rev ? `${fx(ne / 4, 4)} mol` : '? mol'}
        </T>
        <T x={330} y={224} color={C.muted} size={11}>
          溶液中 Cu²⁺ 剩 {fx((1 - frac) * 100, 0)}%
        </T>
      </g>
    );
  },
  readout: (v) => {
    const ne = (v.I * v.t * 60) / F;
    return [
      { label: '通過的電子', value: `${fx(v.I * v.t * 60, 0)} ÷ 96500 = ${fx(ne, 4)} mol` },
      { label: '析出的銅', value: v.rev ? `${fx(ne / 2, 4)} mol × 63.5 = ${fx((ne / 2) * 63.5, 3)} g` : '先猜再揭曉', strong: true },
    ];
  },
  mistakes: [
    '忘了 Cu²⁺ 要 2 個電子。析出 1 mol 銅需要 2 mol 電子，電子莫耳數要除以 2。',
    '時間沒換成秒。法拉第常數 96500 C/mol 搭配的是安培 × 秒。',
    '以為陽極是 SO₄²⁻ 被氧化。硫酸根很難氧化，惰性電極上被氧化的是水，產生氧氣。',
  ],
  faq: [
    { q: '如果陽極改用銅片會怎樣？', a: '銅陽極本身會溶解成 Cu²⁺，陰極析出多少就溶解多少，溶液顏色幾乎不變，這就是電解精煉銅。' },
    { q: '1 法拉第是多少？', a: '1 mol 電子的電量，約 96500 庫侖。' },
  ],
};

/* ═════════ 選修化學Ⅳ 5：過錳酸鉀滴定 ═════════ */

const RT: Frame = { l: 290, r: 520, t: 40, b: 240, x0: 0, x1: 40, y0: 0, y1: 3 };

const redoxTitration: ToolDef = {
  subject: '化學',
  slug: 'redox-titration-potassium-permanganate-iron',
  title: '氧化還原滴定：紫色不再褪去就是終點',
  short: '用過錳酸鉀滴定未知濃度的 Fe²⁺，按播放一滴一滴加。紫色滴進去馬上褪色，直到 Fe²⁺ 用完。改未知濃度看終點移動。先猜再揭曉。',
  book: CH4B,
  chapter: '氧化還原與電化學',
  track: EXAM,
  seoTitle: '過錳酸鉀滴定互動圖解｜MnO₄⁻ + 5Fe²⁺，自身指示劑與終點判斷',
  seoDescription:
    '在酸性溶液中以 0.02 M KMnO₄ 滴定 25 mL Fe²⁺：MnO₄⁻ + 5Fe²⁺ + 8H⁺ → Mn²⁺ + 5Fe³⁺ + 4H₂O。紫紅色滴入立即褪色，Fe²⁺ 用完後出現持續的淡紫紅色即為終點，由 1 : 5 莫耳比求未知濃度。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '過錳酸鉀滴定不用另外加指示劑，那要怎麼知道到終點了？',
  guess: { prompt: '終點怎麼判斷？', options: ['出現不褪去的淡紫紅色', '溶液變藍', '產生白色沉澱'], answer: 0, reveal: 'rev' },
  params: [
    { key: 'v', label: '加入 KMnO₄（mL）', min: 0, max: 40, step: 0.05, play: 10, fmt: (n) => fx(n, 2) },
    { key: 'c', label: '未知 Fe²⁺ 濃度（M）', min: 0.05, max: 0.15, step: 0.01, fmt: (n) => fx(n, 2) },
    rev,
  ],
  steps: [
    { title: '先猜', text: '錐形瓶裡是 25 mL 酸性 Fe²⁺ 溶液，滴定管裝 0.02 M 紫紅色 KMnO₄。先選答案。', values: { v: 10, c: 0.1, rev: 0 } },
    { title: '紫色一滴進去就褪', text: 'MnO₄⁻ 被 Fe²⁺ 還原成幾乎無色的 Mn²⁺，所以紫色馬上消失，溶液只有 Fe³⁺ 的淡黃。', values: { v: 20, c: 0.1, rev: 1 } },
    { title: '終點', text: '加到 25 mL，Fe²⁺ 剛好用完。再多一滴，MnO₄⁻ 沒有東西可反應，溶液變成淡紫紅色不再褪去。', values: { v: 25.1, c: 0.1, rev: 1 } },
    { title: '反推未知濃度', text: '0.02 × 25 = 0.5 mmol MnO₄⁻，乘 5 得 2.5 mmol Fe²⁺，除以 25 mL 就是 0.1 M。濃度改成 0.12 M，終點移到 30 mL。', values: { v: 30.1, c: 0.12, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const nFe = v.c * 25;
    const veq = nFe / 5 / 0.02;
    const left = Math.max(nFe - v.v * 0.02 * 5, 0);
    const excess = Math.max(v.v - veq, 0);
    const pink = clamp(excess / 1.5, 0, 1);
    const fill = pink > 0 ? mix([250, 240, 205], [190, 60, 150], 0.25 + pink * 0.6) : mix([248, 248, 248], [250, 236, 190], clamp(v.v / veq, 0, 1));
    const drop = (v.v * 8) % 1;
    const pts: [number, number][] = [];
    for (let x = 0; x <= 40; x += 0.2) pts.push([X(RT, x), Y(RT, Math.max(nFe - x * 0.1, 0))]);
    const swirl = v.v > 0 && left > 0;
    return (
      <g>
        <rect x={112} y={10} width={16} height={110} fill="#f6eaf3" stroke={C.axis} />
        <rect x={113} y={r1(11 + (v.v / 40) * 108)} width={14} height={r1(108 - (v.v / 40) * 108)} fill="#9c2c86" opacity={0.85} />
        <line x1={120} y1={120} x2={120} y2={140} stroke={C.axis} strokeWidth={3} />
        {v.v > 0 && v.v < 40 && <circle cx={120} cy={r1(146 + drop * 20)} r={3.5} fill="#9c2c86" />}
        <Flask x={120} y={160} w={120} fill={fill} />
        {swirl && v.rev === 1 && <ellipse cx={120} cy={235} rx={r1(14 + drop * 18)} ry={r1(5 + drop * 6)} fill="#9c2c86" opacity={r1((1 - drop) * 0.5)} />}
        <T x={180} y={60} size={11} color={C.muted}>
          KMnO₄ 0.02 M
        </T>
        <Axes F={RT} xt={[0, 10, 20, 30, 40]} yt={[0, 1, 2, 3]} xl="加入 KMnO₄（mL）" yl="剩下的 Fe²⁺（mmol）" />
        {v.rev === 1 && <polyline points={polyline(pts)} fill="none" stroke={C.blue} strokeWidth={2.2} />}
        {v.rev === 1 && (
          <g>
            <line x1={r1(X(RT, veq))} y1={RT.t} x2={r1(X(RT, veq))} y2={RT.b} stroke="#9c2c86" strokeDasharray="4 3" />
            <T x={X(RT, veq) + 4} y={RT.t + 12} size={10} color="#9c2c86" bold>
              終點 {fx(veq, 1)} mL
            </T>
          </g>
        )}
        <circle cx={r1(X(RT, v.v))} cy={r1(Y(RT, left))} r={6} fill={C.accent} />
        <T x={20} y={296} size={11}>
          MnO₄⁻ + 5Fe²⁺ + 8H⁺ → Mn²⁺ + 5Fe³⁺ + 4H₂O
        </T>
      </g>
    );
  },
  readout: (v) => {
    const nFe = v.c * 25;
    const veq = nFe / 5 / 0.02;
    return [
      { label: '剩下的 Fe²⁺', value: `${fx(Math.max(nFe - v.v * 0.1, 0), 3)} mmol` },
      { label: '溶液顏色', value: v.v > veq + 0.02 ? '淡紫紅色，不褪' : '幾乎無色到淡黃' },
      { label: '終點體積', value: v.rev ? `${fx(nFe, 2)} ÷ 5 ÷ 0.02 = ${fx(veq, 1)} mL` : '先猜再揭曉', strong: true },
    ];
  },
  mistakes: [
    '用 1 : 1 計算。MnO₄⁻ 得 5 個電子、Fe²⁺ 失 1 個，莫耳比是 1 : 5。',
    '用鹽酸酸化。Cl⁻ 會被 MnO₄⁻ 氧化，消耗額外的過錳酸鉀，要用稀硫酸酸化。',
    '在中性溶液滴定。中性下 MnO₄⁻ 只會還原成褐色的 MnO₂，電子數變成 3。',
  ],
  faq: [
    { q: '為什麼叫自身指示劑？', a: 'KMnO₄ 本身是紫紅色、還原產物 Mn²⁺ 幾乎無色，顏色變化就能判斷終點，不用另加指示劑。' },
    { q: '滴定草酸時為什麼要加熱？', a: 'MnO₄⁻ 和草酸在室溫反應很慢，加熱到約 70 °C 加快反應，生成的 Mn²⁺ 也會催化反應。' },
  ],
};

/* ═════════ 選修化學Ⅴ 1：烷類異構物 ═════════ */

type Iso = { n: string; L: number; br: [number, number][]; bp: number };
const ISO: Record<number, Iso[]> = {
  4: [
    { n: '丁烷', L: 4, br: [], bp: -0.5 },
    { n: '2-甲基丙烷', L: 3, br: [[1, 1]], bp: -11.7 },
  ],
  5: [
    { n: '戊烷', L: 5, br: [], bp: 36.1 },
    { n: '2-甲基丁烷', L: 4, br: [[1, 1]], bp: 27.7 },
    { n: '2,2-二甲基丙烷', L: 3, br: [[1, 2]], bp: 9.5 },
  ],
  6: [
    { n: '己烷', L: 6, br: [], bp: 68.7 },
    { n: '2-甲基戊烷', L: 5, br: [[1, 1]], bp: 60.3 },
    { n: '3-甲基戊烷', L: 5, br: [[2, 1]], bp: 63.3 },
    { n: '2,2-二甲基丁烷', L: 4, br: [[1, 2]], bp: 49.7 },
    { n: '2,3-二甲基丁烷', L: 4, br: [[1, 1], [2, 1]], bp: 58 },
  ],
};
const NUM = ['', '', '', '', '四', '五', '六'];

const isomers: ToolDef = {
  subject: '化學',
  slug: 'alkane-structural-isomers-boiling-point',
  title: '烷類異構物：分子式一樣，分支越多沸點越低',
  short: '選碳數，一個一個看丁烷、戊烷、己烷有幾種結構異構物。旁邊的長條比較沸點，先猜哪個最低。',
  book: CH5,
  chapter: '有機化合物',
  track: EXAM,
  seoTitle: '烷類結構異構物互動圖解｜丁烷 2 種、戊烷 3 種、己烷 5 種，支鏈與沸點',
  seoDescription:
    '逐一畫出 C₄H₁₀、C₅H₁₂、C₆H₁₄ 的所有結構異構物與 IUPAC 名稱，比較沸點：分子式相同時支鏈越多、分子越接近球形、接觸面積越小、分散力越弱，沸點越低。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: 'C₅H₁₂ 有三種結構，戊烷、2-甲基丁烷、2,2-二甲基丙烷，哪一個沸點最低？',
  guess: { prompt: '戊烷三種異構物，哪個沸點最低？', options: ['戊烷（直鏈）', '2-甲基丁烷', '2,2-二甲基丙烷'], answer: 2, reveal: 'rev' },
  params: [
    { key: 'n', label: '碳數', min: 4, max: 6, step: 1, smooth: false, ticks: [4, 5, 6], tickLabel: (n) => `C${n}`, fmt: (n) => `${NUM[n]}個碳` },
    { key: 'k', label: '第幾種結構', min: 0, max: 4, step: 1, smooth: false, maxFn: (v) => ISO[v.n].length - 1, fmt: (n) => `第 ${n + 1} 種` },
    rev,
  ],
  steps: [
    { title: '丁烷有兩種', text: 'C₄H₁₀：四個碳排成一直線是丁烷；三個碳的主鏈中間掛一個甲基是 2-甲基丙烷。', values: { n: 4, k: 1, rev: 0 } },
    { title: '先猜戊烷', text: 'C₅H₁₂ 有三種。看看最後一種：中間的碳接了四個碳。先選答案。', values: { n: 5, k: 2, rev: 0 } },
    { title: '支鏈越多沸點越低', text: '2,2-二甲基丙烷接近球形，分子之間接觸面積小，分散力弱，沸點只有 9.5 °C；直鏈戊烷 36.1 °C。', values: { n: 5, k: 2, rev: 1 } },
    { title: '己烷有五種', text: 'C₆H₁₄ 有五種異構物，直鏈己烷沸點最高，2,2-二甲基丁烷最低。', values: { n: 6, k: 3, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const list = ISO[v.n];
    const I = list[Math.min(v.k, list.length - 1)];
    const x0 = 150 - ((I.L - 1) * 50) / 2;
    const pos = (i: number): [number, number] => [x0 + i * 50, 150 + (i % 2 ? 26 : 0)];
    const atoms: [number, number][] = [];
    const bonds: [number, number, number, number][] = [];
    for (let i = 0; i < I.L; i++) {
      atoms.push(pos(i));
      if (i > 0) bonds.push([...pos(i - 1), ...pos(i)]);
    }
    I.br.forEach(([j, cnt]) => {
      const [x, y] = pos(j);
      const up = j % 2 === 0 ? -1 : 1;
      const tips: [number, number][] = cnt === 1 ? [[x, y + up * 52]] : [[x, y - 52], [x, y + 52]];
      tips.forEach((t) => {
        atoms.push(t);
        bonds.push([x, y, t[0], t[1]]);
      });
    });
    const maxBp = Math.max(...list.map((i) => i.bp));
    const minBp = Math.min(...list.map((i) => i.bp), 0);
    return (
      <g>
        <T x={20} y={30} bold>
          C{v.n}H{2 * v.n + 2}：{I.n}
        </T>
        {bonds.map(([a, b, c, d], i) => (
          <line key={i} x1={r1(a)} y1={r1(b)} x2={r1(c)} y2={r1(d)} stroke={C.axis} strokeWidth={3} />
        ))}
        {atoms.map(([x, y], i) => (
          <g key={i}>
            <circle cx={r1(x)} cy={r1(y)} r={14} fill={C.navy} />
            <T x={x} y={y + 4} anchor="middle" size={11} color="#fff" bold>
              C
            </T>
          </g>
        ))}
        <T x={20} y={280} size={11} color={C.muted}>
          只畫碳骨架，氫省略
        </T>
        {list.map((it, i) => {
          const on = i === Math.min(v.k, list.length - 1);
          const w = ((it.bp - minBp) / (maxBp - minBp + 1e-9)) * 110 + 20;
          return (
            <g key={it.n}>
              <T x={330} y={64 + i * 44} size={11} bold={on} color={on ? C.accent : C.navy}>
                {it.n}
              </T>
              <rect x={330} y={70 + i * 44} width={r1(v.rev ? w : 20)} height={14} fill={on ? C.accent : C.muted} opacity={0.75} />
              {v.rev === 1 && (
                <T x={336 + w} y={82 + i * 44} size={11}>
                  {fx(it.bp, 1)} °C
                </T>
              )}
            </g>
          );
        })}
        {v.rev !== 1 && (
          <T x={330} y={40} size={11} color={C.muted}>
            揭曉後顯示沸點
          </T>
        )}
      </g>
    );
  },
  readout: (v) => {
    const list = ISO[v.n];
    const I = list[Math.min(v.k, list.length - 1)];
    return [
      { label: '異構物數目', value: `C${v.n}H${2 * v.n + 2} 共 ${list.length} 種` },
      { label: '這一種', value: I.n },
      { label: '沸點', value: v.rev ? `${fx(I.bp, 1)} °C` : '先猜再揭曉', strong: true },
    ];
  },
  mistakes: [
    '把同一個分子轉個方向畫，當成另一種異構物。主鏈彎曲或翻面都是同一種。',
    '命名時主鏈沒選最長的。2-乙基丁烷其實是 3-甲基戊烷。',
    '以為分子量相同沸點就相同。異構物分子量一樣，形狀不同造成分散力不同。',
  ],
  faq: [
    { q: '為什麼沒有 1-甲基丁烷？', a: '甲基接在第 1 個碳等於主鏈多一個碳，就是直鏈戊烷。' },
    { q: '異構物有哪幾類？', a: '結構異構（碳鏈、位置、官能基）和立體異構（順反、光學）。這裡是碳鏈異構。' },
  ],
};

/* ═════════ 選修化學Ⅴ 2：官能基與沸點 ═════════ */

const FG = [
  { n: '丙烷', f: 'CH₃CH₂CH₃', M: 44, bp: -42, force: '只有分散力', g: '烷' },
  { n: '甲醚', f: 'CH₃OCH₃', M: 46, bp: -24, force: '分散力＋偶極力', g: '醚' },
  { n: '乙醛', f: 'CH₃CHO', M: 44, bp: 20, force: '分散力＋較強偶極力', g: '醛' },
  { n: '乙醇', f: 'CH₃CH₂OH', M: 46, bp: 78, force: '有氫鍵', g: '醇' },
  { n: '甲酸', f: 'HCOOH', M: 46, bp: 101, force: '氫鍵更多（可成雙分子）', g: '羧酸' },
];
const FB: Frame = { l: 60, r: 340, t: 30, b: 250, x0: 0, x1: 5, y0: -60, y1: 120 };

const funcGroup: ToolDef = {
  subject: '化學',
  slug: 'functional-groups-boiling-point-hydrogen-bond',
  title: '官能基與沸點：分子量差不多，沸點差 140 度',
  short: '五種分子量約 44 到 46 的有機物，點長條看結構和分子間力。乙醇和甲醚分子式一樣，沸點卻差很多。先猜再揭曉。',
  book: CH5,
  chapter: '有機化合物',
  track: EXAM,
  seoTitle: '官能基與沸點互動圖解｜烷、醚、醛、醇、羧酸，氫鍵讓沸點大幅升高',
  seoDescription:
    '比較分子量相近的丙烷、甲醚、乙醛、乙醇、甲酸的沸點，從只有分散力、偶極力到氫鍵，沸點從 −42 °C 升到 101 °C。乙醇與甲醚互為同分異構物，有沒有 O–H 決定沸點差異。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '乙醇和甲醚的分子式都是 C₂H₆O，誰的沸點比較高？',
  guess: { prompt: '乙醇和甲醚，誰沸點高？', options: ['乙醇', '甲醚', '一樣'], answer: 0, reveal: 'rev' },
  params: [{ key: 'k', label: '化合物', min: 0, max: 4, step: 1, smooth: false, ticks: [0, 1, 2, 3, 4], tickLabel: (n) => FG[n].n, fmt: (n) => `${FG[n].n}（${FG[n].g}）` }, rev],
  steps: [
    { title: '先猜', text: '乙醇 CH₃CH₂OH 和甲醚 CH₃OCH₃ 分子式相同、分子量都是 46。先選答案。', values: { k: 1, rev: 0 } },
    { title: '乙醇有 O–H', text: '乙醇的 O 上接了 H，分子之間能形成氫鍵，沸點 78 °C；甲醚的 O 兩邊都是碳，沒有氫鍵，只有 −24 °C。', values: { k: 3, rev: 1 } },
    { title: '醛比醚高', text: '乙醛的 C=O 極性大，偶極力較強，沸點 20 °C，比甲醚高，但沒有氫鍵所以比乙醇低。', values: { k: 2, rev: 1 } },
    { title: '羧酸最高', text: '甲酸有 C=O 又有 O–H，兩個分子能用兩個氫鍵配成一對，沸點 101 °C。', values: { k: 4, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const G = FG[v.k];
    const z = Y(FB, 0);
    return (
      <g>
        <Axes F={FB} xt={[]} yt={[-40, 0, 40, 80, 120]} xl="" yl="沸點（°C）" />
        <line x1={FB.l} y1={r1(z)} x2={FB.r} y2={r1(z)} stroke={C.axis} />
        {FG.map((g, i) => {
          const x = X(FB, i + 0.5) - 20;
          const y = Y(FB, g.bp);
          const on = i === v.k;
          const show = v.rev === 1 || !(i === 1 || i === 3);
          return (
            <g key={g.n} style={{ cursor: 'pointer' }}>
              <rect x={r1(x)} y={r1(Math.min(y, z))} width={40} height={r1(show ? Math.abs(z - y) : 4)} fill={on ? C.accent : g.force.includes('氫鍵') ? C.blue : C.muted} opacity={0.8} />
              <T x={x + 20} y={FB.b + 16} anchor="middle" size={11} bold={on}>
                {g.n}
              </T>
              {show && (
                <T x={x + 20} y={g.bp >= 0 ? y - 5 : y + 14} anchor="middle" size={10} bold>
                  {g.bp}
                </T>
              )}
            </g>
          );
        })}
        <T x={370} y={60} size={16} bold>
          {G.n}
        </T>
        <T x={370} y={90} size={14}>
          {G.f}
        </T>
        <T x={370} y={116}>
          分子量 {G.M}
        </T>
        <T x={370} y={142} bold color={G.force.includes('氫鍵') ? C.blue : C.navy}>
          {v.rev === 1 || !(v.k === 1 || v.k === 3) ? G.force : '分子間力？'}
        </T>
        <T x={370} y={240} size={11} color={C.muted}>
          藍色長條：分子間有氫鍵
        </T>
      </g>
    );
  },
  readout: (v) => {
    const G = FG[v.k];
    const show = v.rev === 1 || !(v.k === 1 || v.k === 3);
    return [
      { label: '官能基類別', value: G.g },
      { label: '分子間作用力', value: show ? G.force : '先猜再揭曉' },
      { label: '沸點', value: show ? `${G.bp} °C` : '先猜再揭曉', strong: true },
    ];
  },
  onDrag: (px, _py, _v, start): Values | null => (start ? { k: Math.round(clamp((px - FB.l) / ((FB.r - FB.l) / 5) - 0.5, 0, 4)) } : null),
  dragHint: '點長條切換化合物',
  mistakes: [
    '以為有 O 就有氫鍵。H 必須直接接在 O（或 N、F）上，醚和醛的 H 都接在碳上。',
    '以為分子量相同沸點就差不多。官能基決定分子間力，影響比分子量大。',
    '以為醛的 C=O 會形成氫鍵。醛可以當氫鍵的接受者，但自己沒有 O–H，分子之間不形成氫鍵。',
  ],
  faq: [
    { q: '乙醇為什麼能和水互溶？', a: '乙醇的 –OH 能和水形成氫鍵；碳鏈越長，非極性部分越大，溶解度越小。' },
    { q: '羧酸的雙分子是什麼？', a: '兩個羧酸分子的 C=O 和 O–H 互相形成兩個氫鍵，配成一對，在氣相中也常以這種形式存在。' },
  ],
};

/* ═════════ 選修化學Ⅴ 3：酯化反應與同位素標記 ═════════ */

const ester: ToolDef = {
  subject: '化學',
  slug: 'esterification-mechanism-oxygen-18-labeling',
  title: '酯化反應：水裡的氧來自酸還是醇',
  short: '醋酸和乙醇在濃硫酸催化下生成乙酸乙酯和水。用 ¹⁸O 標記乙醇的氧，按播放看它最後跑到哪裡。先猜再揭曉。',
  book: CH5,
  chapter: '有機反應',
  track: EXAM,
  seoTitle: '酯化反應互動圖解｜酸去羥基、醇去氫，¹⁸O 同位素標記實驗',
  seoDescription:
    '播放醋酸與乙醇在濃硫酸催化下的酯化反應：羧酸失去 –OH、醇失去 –H，結合成水；用 ¹⁸O 標記乙醇的氧，產物中 ¹⁸O 留在乙酸乙酯裡，證明酸去羥基醇去氫。可切換改標記羧酸的羥基氧。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '把乙醇的氧換成 ¹⁸O 和醋酸反應，¹⁸O 最後會在乙酸乙酯裡，還是在水裡？',
  guess: { prompt: '¹⁸O 標記乙醇的氧，反應後 ¹⁸O 在哪？', options: ['乙酸乙酯裡', '水裡', '兩邊各一半'], answer: (v) => (v.lab ? 1 : 0), reveal: 'rev' },
  params: [
    { key: 'lab', label: '標記哪一個氧', min: 0, max: 1, step: 1, smooth: false, ticks: [0, 1], tickLabel: (n) => (n ? '醋酸的 –OH' : '乙醇的 –OH'), fmt: (n) => (n ? '醋酸 –OH 的氧' : '乙醇的氧') },
    { key: 'p', label: '反應進度', min: 0, max: 1, step: 0.01, play: 5, fmt: (n) => `${Math.round(n * 100)}%` },
    rev,
  ],
  steps: [
    { title: '先猜', text: '醋酸 CH₃COOH 和乙醇 CH₃CH₂–¹⁸OH，加濃硫酸加熱。先選答案。', values: { lab: 0, p: 0, rev: 0 } },
    { title: '酸去羥基、醇去氫', text: '醋酸斷掉 C–OH，乙醇斷掉 O–H。羥基和氫結合成水，剩下的兩部分接成酯。', values: { lab: 0, p: 0.55, rev: 1 } },
    { title: '¹⁸O 在酯裡', text: '乙醇的氧一直接在乙基上，最後成為酯的 –O– 那個氧。水裡完全沒有 ¹⁸O。', values: { lab: 0, p: 1, rev: 1 } },
    { title: '反過來標記', text: '改標記醋酸羥基的氧，¹⁸O 就跑到水裡。這個實驗證明了反應機構。', values: { lab: 1, p: 1, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const p = v.rev === 1 ? v.p : Math.min(v.p, 0.3);
    const ease = (a: number, b: number) => {
      const t = clamp((p - a) / (b - a), 0, 1);
      return t * t * (3 - 2 * t);
    };
    const e1 = ease(0, 0.35);
    const e2 = ease(0.35, 0.7);
    const e3 = ease(0.7, 1);
    const acX = 40 + e1 * 80 + e3 * 30;
    const alX = 380 - e1 * 80 - e3 * 30;
    const ohX = 160 + e1 * 70 + e2 * 20;
    const ohY = 120 + e2 * 120;
    const hX = 330 - e1 * 70 - e2 * 30;
    const hY = 120 + e2 * 120;
    const box = (x: number, y: number, txt: string, w: number, col: string, mark = false) => (
      <g>
        <rect x={r1(x)} y={r1(y - 18)} width={w} height={32} rx={8} fill={mark ? C.accentSoft : '#f3f1ec'} stroke={mark ? C.accent : col} strokeWidth={mark ? 2.5 : 1.5} />
        <T x={x + w / 2} y={y + 4} anchor="middle" bold color={col}>
          {txt}
        </T>
      </g>
    );
    const oAcid = v.lab === 1 ? '¹⁸OH' : 'OH';
    const oAlc = v.lab === 0 ? '¹⁸O' : 'O';
    return (
      <g>
        {box(acX, 120, 'CH₃C(=O)–', 120, C.navy)}
        {box(ohX, ohY, oAcid, 54, C.red, v.lab === 1)}
        {box(hX, hY, 'H', 30, C.blue)}
        {box(alX, 120, `${oAlc}–CH₂CH₃`, 120, C.navy, v.lab === 0)}
        {e2 > 0.99 && (
          <T x={(ohX + hX) / 2 + 30} y={hY + 40} anchor="middle" bold color={C.blue}>
            水
          </T>
        )}
        {e3 > 0.99 && (
          <T x={(acX + alX + 120) / 2} y={90} anchor="middle" bold color={C.green}>
            乙酸乙酯
          </T>
        )}
        <T x={270} y={30} anchor="middle" size={12}>
          CH₃COOH + CH₃CH₂OH ⇌ CH₃COOCH₂CH₃ + H₂O（濃硫酸、加熱）
        </T>
        {v.rev !== 1 && v.p > 0.3 && (
          <T x={270} y={280} anchor="middle" color={C.accent} bold>
            先揭曉答案再往下播
          </T>
        )}
      </g>
    );
  },
  readout: (v) => [
    { label: '斷鍵方式', value: v.rev ? '羧酸斷 C–OH，醇斷 O–H' : '先猜再揭曉', strong: true },
    { label: '¹⁸O 最後在', value: v.rev ? (v.lab ? '水' : '乙酸乙酯') : '先猜再揭曉' },
    { label: '濃硫酸的角色', value: '催化劑，並吸水讓平衡往右' },
  ],
  mistakes: [
    '以為是醇去羥基、酸去氫。同位素標記實驗證明是酸去羥基、醇去氫。',
    '以為酯化反應會完全反應。酯化是可逆反應，要用濃硫酸吸水或移除產物才能提高產率。',
    '把酯化和酸鹼中和混為一談。醇不是鹼，酯化是有機的取代（縮合）反應。',
  ],
  faq: [
    { q: '酯的水解是什麼？', a: '酯化的逆反應：酯加水分解成酸和醇；在鹼中水解產生羧酸鹽，稱為皂化。' },
    { q: '酯為什麼有香味？', a: '低分子量的酯揮發性高、有水果香，乙酸異戊酯是香蕉味、丁酸乙酯是鳳梨味。' },
  ],
};

/* ═════════ 選修化學Ⅴ 4：加成聚合 ═════════ */

const MONO = [
  { n: '乙烯', p: '聚乙烯 PE', x: 'H', M: 28 },
  { n: '氯乙烯', p: '聚氯乙烯 PVC', x: 'Cl', M: 62.5 },
  { n: '丙烯', p: '聚丙烯 PP', x: 'CH₃', M: 42 },
  { n: '苯乙烯', p: '聚苯乙烯 PS', x: 'C₆H₅', M: 104 },
];

const polymer: ToolDef = {
  subject: '化學',
  slug: 'addition-polymerization-ethylene-pvc-chain',
  title: '加成聚合：雙鍵打開，一個接一個連成長鏈',
  short: '選一種單體，按播放看雙鍵一個一個打開，連成聚乙烯、PVC、聚丙烯或保麗龍。先猜聚合後還有沒有雙鍵。',
  book: CH5,
  chapter: '聚合物',
  track: EXAM,
  seoTitle: '加成聚合互動圖解｜乙烯、氯乙烯、丙烯、苯乙烯聚合成 PE、PVC、PP、PS',
  seoDescription:
    '播放加成聚合：單體的 C=C 雙鍵打開成單鍵，首尾相連成長鏈，重複單元與單體組成相同、沒有小分子產生。比較四種常見塑膠的單體與取代基，並計算聚合度與分子量。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '乙烯 CH₂=CH₂ 聚合成聚乙烯後，長鏈裡每個單元還留著雙鍵嗎？',
  guess: { prompt: '聚合後還有雙鍵嗎？', options: ['沒有，雙鍵打開連成長鏈', '每個單元還留一個雙鍵', '只有兩端沒有'], answer: 0, reveal: 'rev' },
  params: [
    { key: 'm', label: '單體', min: 0, max: 3, step: 1, smooth: false, ticks: [0, 1, 2, 3], tickLabel: (n) => MONO[n].n, fmt: (n) => `${MONO[n].n} → ${MONO[n].p}` },
    { key: 'n', label: '已連上的單體數', min: 1, max: 7, step: 1, smooth: false, play: 6 },
    rev,
  ],
  steps: [
    { title: '先猜', text: '每個乙烯分子有一個 C=C 雙鍵。先選答案。', values: { m: 0, n: 1, rev: 0 } },
    { title: '打開雙鍵', text: '雙鍵中的一個鍵打開，兩端各多一個可以接的位置，一個接一個連起來。長鏈裡全是單鍵。', values: { m: 0, n: 7, rev: 1 } },
    { title: '氯乙烯變 PVC', text: '單體上的 Cl 不參與反應，規律地掛在長鏈旁邊。', values: { m: 1, n: 7, rev: 1 } },
    { title: '苯乙烯變保麗龍', text: '苯環掛在旁邊，鏈之間比較難靠近、比較硬脆。發泡後就是保麗龍。', values: { m: 3, n: 5, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const M = MONO[v.m];
    const n = v.n;
    const cx = (i: number) => 40 + i * 30;
    const subst = M.x !== 'H';
    return (
      <g>
        <T x={20} y={30} bold>
          {M.n} → {M.p}
        </T>
        {Array.from({ length: n * 2 }, (_, i) => (
          <g key={i}>
            {i > 0 && <line x1={cx(i - 1)} y1={150} x2={cx(i)} y2={150} stroke={C.axis} strokeWidth={3} />}
            <circle cx={cx(i)} cy={150} r={9} fill={C.navy} />
            <line x1={cx(i)} y1={141} x2={cx(i)} y2={124} stroke={C.muted} strokeWidth={1.5} />
            <line x1={cx(i)} y1={159} x2={cx(i)} y2={176} stroke={C.muted} strokeWidth={1.5} />
            {i % 2 === 1 && subst ? (
              <T x={cx(i)} y={118} anchor="middle" size={10} bold color={C.green}>
                {M.x}
              </T>
            ) : (
              <T x={cx(i)} y={120} anchor="middle" size={9} color={C.muted}>
                H
              </T>
            )}
            <T x={cx(i)} y={188} anchor="middle" size={9} color={C.muted}>
              H
            </T>
          </g>
        ))}
        <line x1={cx(0) - 20} y1={150} x2={cx(0)} y2={150} stroke={C.axis} strokeWidth={3} strokeDasharray="3 3" />
        <line x1={cx(n * 2 - 1)} y1={150} x2={cx(n * 2 - 1) + 20} y2={150} stroke={C.accent} strokeWidth={3} strokeDasharray="3 3" />
        {Array.from({ length: 7 - n }, (_, k) => {
          const x = 70 + k * 64;
          return (
            <g key={`m${k}`}>
              <line x1={x} y1={243} x2={x + 30} y2={243} stroke={C.axis} strokeWidth={2.5} />
              <line x1={x} y1={251} x2={x + 30} y2={251} stroke={C.red} strokeWidth={2.5} />
              <circle cx={x} cy={247} r={8} fill={C.navy} />
              <circle cx={x + 30} cy={247} r={8} fill={C.navy} />
              {subst && (
                <T x={x + 30} y={232} anchor="middle" size={10} bold color={C.green}>
                  {M.x}
                </T>
              )}
            </g>
          );
        })}
        <T x={20} y={215} size={11} color={C.muted}>
          還沒反應的單體（紅線：雙鍵中會打開的那一個鍵）
        </T>
        {v.rev === 1 && (
          <T x={20} y={290} size={12} bold color={C.accent}>
            長鏈裡全是 C–C 單鍵，沒有小分子被釋出
          </T>
        )}
      </g>
    );
  },
  readout: (v) => {
    const M = MONO[v.m];
    return [
      { label: '重複單元', value: M.x === 'H' ? '–CH₂–CH₂–' : `–CH₂–CH(${M.x})–` },
      { label: '目前分子量', value: `${v.n} × ${M.M} = ${fx(v.n * M.M, 1)}` },
      { label: '聚合後的雙鍵', value: v.rev ? '沒有，全部打開' : '先猜再揭曉', strong: true },
    ];
  },
  mistakes: [
    '以為加成聚合會產生水。產生小分子（水、HCl）的是縮合聚合，加成聚合沒有副產物。',
    '把取代基畫在每一個碳上。氯乙烯的 Cl 只在每個重複單元的其中一個碳上。',
    '以為聚合物有固定分子量。聚合度不一，實際是不同長度分子的混合物，只能說平均分子量。',
  ],
  faq: [
    { q: '加成聚合和縮合聚合怎麼分？', a: '加成聚合：單體有雙鍵，打開連接，不產生小分子（PE、PVC）。縮合聚合：單體有兩個官能基，連接時放出水等小分子（耐綸、聚酯）。' },
    { q: '為什麼 PE 塑膠袋很難分解？', a: '長鏈全是 C–C、C–H 單鍵，化學性質穩定，自然界的微生物幾乎無法分解。' },
  ],
};

/* ═════════ 選修化學Ⅴ 5：順反異構與鍵的旋轉 ═════════ */

const CT = { lx: 190, rx: 290, y: 150, L: 60 };
const ctE = (db: number, th: number) => (db ? 270 * Math.sin(rad(th)) ** 2 + 4 * ((1 + Math.cos(rad(th))) / 2) : 13 * ((1 + Math.cos(rad(3 * th))) / 2) + 6 * ((1 + Math.cos(rad(th))) / 2));

const cisTrans: ToolDef = {
  subject: '化學',
  slug: 'cis-trans-isomer-2-butene-bond-rotation',
  title: '順反異構：雙鍵轉不動',
  short: '上下拖右邊的甲基，繞著碳碳鍵旋轉。單鍵輕輕鬆鬆轉一圈，雙鍵卻要先打斷 π 鍵。先猜順-2-丁烯能不能轉成反式。',
  book: CH5,
  chapter: '有機化合物',
  track: EXAM,
  seoTitle: '順反異構互動圖解｜2-丁烯雙鍵不能自由旋轉，單鍵與雙鍵旋轉能量比較',
  seoDescription:
    '拖曳 2-丁烯的甲基繞 C=C 軸旋轉，能量圖顯示雙鍵旋轉 90° 時 π 鍵斷裂、能量高達約 270 kJ/mol，所以順式與反式是不同化合物；切換成丁烷的 C–C 單鍵，旋轉能障只有十幾 kJ/mol，室溫下自由轉動。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '順-2-丁烯的兩個甲基在同一側。在室溫下，它能不能轉一轉就變成反-2-丁烯？',
  guess: { prompt: '順-2-丁烯能自己轉成反式嗎？', options: ['可以，室溫就能自由轉', '不行，要先打斷 π 鍵'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'th', label: '旋轉角度', min: 0, max: 180, step: 1, play: 5, fmt: (n) => `${n}°` },
    { key: 'db', label: '中間的鍵', min: 0, max: 1, step: 1, smooth: false, ticks: [0, 1], tickLabel: (n) => (n ? '雙鍵（2-丁烯）' : '單鍵（丁烷）'), fmt: (n) => (n ? '雙鍵 C=C' : '單鍵 C–C') },
    rev,
  ],
  steps: [
    { title: '先猜', text: '順-2-丁烯：兩個 CH₃ 在雙鍵的同一側。先選答案。', values: { th: 0, db: 1, rev: 0 } },
    { title: '轉到一半', text: '轉 90° 時，兩個碳的 p 軌域互相垂直，π 鍵完全斷掉，能量升高約 270 kJ/mol。室溫下分子沒有這麼多能量。', values: { th: 90, db: 1, rev: 1 } },
    { title: '反式是另一種化合物', text: '只有打斷 π 鍵才能轉到 180° 成為反-2-丁烯。順式沸點 4 °C、反式 1 °C，是兩種不同物質。', values: { th: 180, db: 1, rev: 1 } },
    { title: '單鍵就能轉', text: '換成丁烷的 C–C 單鍵，旋轉能障只有十幾 kJ/mol，室溫下一直在轉，所以丁烷沒有順反異構物。', values: { th: 120, db: 0, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const c = Math.cos(rad(v.th));
    const s = Math.sin(rad(v.th));
    const yU = CT.y - c * CT.L;
    const yD = CT.y + c * CT.L;
    const dep = s;
    const EF: Frame = { l: 380, r: 520, t: 50, b: 250, x0: 0, x1: 180, y0: 0, y1: 290 };
    const pts: [number, number][] = [];
    for (let t = 0; t <= 180; t += 3) pts.push([X(EF, t), Y(EF, ctE(v.db, t))]);
    return (
      <g>
        <line x1={CT.lx} y1={CT.y} x2={CT.rx} y2={CT.y} stroke={C.axis} strokeWidth={4} />
        {v.db === 1 && (
          <path d={`M ${CT.lx} ${CT.y - 8} Q 240 ${r1(CT.y - 8 - 22 * Math.abs(c))} ${CT.rx} ${CT.y - 8}`} fill="none" stroke={C.accent} strokeWidth={3} opacity={Math.abs(c)} />
        )}
        <circle cx={CT.lx} cy={CT.y} r={16} fill={C.navy} />
        <circle cx={CT.rx} cy={CT.y} r={16} fill={C.navy} />
        <line x1={CT.lx} y1={CT.y} x2={CT.lx - 50} y2={CT.y - 55} stroke={C.axis} strokeWidth={3} />
        <circle cx={CT.lx - 50} cy={CT.y - 55} r={18} fill={C.green} />
        <T x={CT.lx - 50} y={CT.y - 51} anchor="middle" size={10} color="#fff" bold>
          CH₃
        </T>
        <line x1={CT.lx} y1={CT.y} x2={CT.lx - 45} y2={CT.y + 50} stroke={C.axis} strokeWidth={2} />
        <circle cx={CT.lx - 45} cy={CT.y + 50} r={10} fill="#fff" stroke={C.axis} />
        <T x={CT.lx - 45} y={CT.y + 54} anchor="middle" size={10}>
          H
        </T>
        <line x1={CT.rx} y1={CT.y} x2={CT.rx + 50} y2={r1(yU)} stroke={C.axis} strokeWidth={3} opacity={0.6 + 0.4 * (dep >= 0 ? 1 : 0.5)} />
        <line x1={CT.rx} y1={CT.y} x2={CT.rx + 45} y2={r1(yD)} stroke={C.axis} strokeWidth={2} />
        <circle cx={CT.rx + 45} cy={r1(yD)} r={r1(10 - dep * 2)} fill="#fff" stroke={C.axis} />
        <T x={CT.rx + 45} y={yD + 4} anchor="middle" size={10}>
          H
        </T>
        <circle cx={CT.rx + 50} cy={r1(yU)} r={r1(18 + dep * 3)} fill={C.green} stroke={C.accent} strokeWidth={3} />
        <T x={CT.rx + 50} y={yU + 4} anchor="middle" size={10} color="#fff" bold>
          CH₃
        </T>
        <T x={240} y={40} anchor="middle" bold size={14}>
          {v.db ? (v.th < 5 ? '順-2-丁烯' : v.th > 175 ? '反-2-丁烯' : v.rev ? 'π 鍵被拉斷中' : '轉得過去嗎？') : `丁烷，轉 ${v.th}°`}
        </T>
        <Axes F={EF} xt={[0, 90, 180]} yt={v.rev ? [0, 100, 200] : []} xl="旋轉角度" yl="能量（kJ/mol）" xf={(n) => `${n}°`} />
        {v.rev === 1 && <polyline points={polyline(pts)} fill="none" stroke={v.db ? C.red : C.blue} strokeWidth={2.4} />}
        {v.rev === 1 && <circle cx={r1(X(EF, v.th))} cy={r1(Y(EF, ctE(v.db, v.th)))} r={6} fill={C.accent} />}
      </g>
    );
  },
  readout: (v) => [
    { label: '旋轉所需能量', value: v.rev ? `約 ${fx(ctE(v.db, v.th), 0)} kJ/mol` : '先猜再揭曉', strong: true },
    { label: '室溫下能自由旋轉嗎', value: v.rev ? (v.db ? '不能，π 鍵擋住' : '能，能障只有十幾 kJ/mol') : '先猜再揭曉' },
  ],
  onDrag: (_px, py, v) => ({ th: Math.round((Math.acos(clamp((CT.y - py) / CT.L, -1, 1)) * 180) / Math.PI), db: v.db }),
  dragHint: '上下拖右邊的綠色甲基，繞著碳碳鍵旋轉',
  mistakes: [
    '以為有雙鍵就有順反異構。雙鍵同一端的兩個取代基不能相同，1-丁烯 CH₂=CHCH₂CH₃ 就沒有順反異構。',
    '以為單鍵也有順反異構。單鍵可以自由旋轉，不同角度只是同一分子的不同構形。',
    '以為順反異構物性質完全一樣。它們的沸點、熔點、極性都不同，是不同的化合物。',
  ],
  faq: [
    { q: '為什麼雙鍵不能轉？', a: 'π 鍵由兩個平行的 p 軌域側面重疊形成，一旋轉重疊就減少，轉 90° 時 π 鍵完全斷裂。' },
    { q: '環狀化合物有順反異構嗎？', a: '有。環限制了碳碳鍵旋轉，例如 1,2-二甲基環己烷就有順式與反式。' },
  ],
};

export const CHEM_C_TOOLS: ToolDef[] = [commonIon, precip, potential, electrolysis, redoxTitration, isomers, funcGroup, ester, polymer, cisTrans];
