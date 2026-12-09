import type { ToolDef, Values } from './types';
import { C } from './types';
import { fx, clamp, X, Y, polyline, type Frame } from './defs-math-chapters';
import { T, r1, rad, rev } from './defs-earth';
import { titrPH, IND, indColor, Flask, Axes, EXAM, mix } from './defs-chem-a';

/* 化學互動圖解（二）：選修化學Ⅱ（物質構造與反應速率）5 支、選修化學Ⅲ（化學反應與平衡Ⅰ）5 支。 */

const CH2 = '選修化學Ⅱ';
const CH3 = '選修化學Ⅲ';

/* ═════════ 選修化學Ⅱ 1：VSEPR 分子形狀 ═════════ */

type V3 = [number, number, number];
const nrm = (a: V3): V3 => {
  const L = Math.hypot(a[0], a[1], a[2]);
  return [a[0] / L, a[1] / L, a[2] / L];
};
const s89 = Math.sqrt(8 / 9);
const GEO: Record<string, V3[]> = {
  lin: [
    [1, 0, 0],
    [-1, 0, 0],
  ],
  tri: [0, 120, 240].map((d) => [Math.sin(rad(d)), Math.cos(rad(d)), 0] as V3),
  tet: [[0, 1, 0] as V3, ...[90, 210, 330].map((d) => [s89 * Math.cos(rad(d)), -1 / 3, s89 * Math.sin(rad(d))] as V3)],
  tbp: [[0, 1, 0] as V3, [0, -1, 0] as V3, ...[0, 120, 240].map((d) => [Math.cos(rad(d)), 0, Math.sin(rad(d))] as V3)],
  oct: [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ],
};
const MOLS = [
  { f: 'CO₂', c: 'C', a: 'O', g: 'lin', lp: [] as number[], shape: '直線形', ang: '180°', polar: '非極性' },
  { f: 'BF₃', c: 'B', a: 'F', g: 'tri', lp: [], shape: '平面三角形', ang: '120°', polar: '非極性' },
  { f: 'CH₄', c: 'C', a: 'H', g: 'tet', lp: [], shape: '正四面體', ang: '109.5°', polar: '非極性' },
  { f: 'NH₃', c: 'N', a: 'H', g: 'tet', lp: [0], shape: '三角錐形', ang: '約 107°', polar: '極性' },
  { f: 'H₂O', c: 'O', a: 'H', g: 'tet', lp: [0, 1], shape: '角形（彎曲形）', ang: '約 104.5°', polar: '極性' },
  { f: 'PCl₅', c: 'P', a: 'Cl', g: 'tbp', lp: [], shape: '雙三角錐形', ang: '90°、120°', polar: '非極性' },
  { f: 'SF₆', c: 'S', a: 'F', g: 'oct', lp: [], shape: '八面體', ang: '90°', polar: '非極性' },
];
// H₂O 的兩對孤對電子要放在四面體的兩個角，把第 0、1 個角改成上方兩個
const TET_H2O: V3[] = [nrm([s89, 1 / 3 + 0.4, 0]), nrm([-s89, 1 / 3 + 0.4, 0]), nrm([0, -0.6, s89]), nrm([0, -0.6, -s89])];

const vsepr: ToolDef = {
  subject: '化學',
  slug: 'vsepr-molecular-shape-lone-pairs-3d',
  title: '價殼層電子對互斥：孤對電子把分子推彎',
  short: '選分子，左右拖曳旋轉 3D 模型。CH₄、NH₃、H₂O 都是四對電子，孤對電子越多，鍵角越小。先猜 NH₃ 的形狀。',
  book: CH2,
  chapter: '化學鍵與分子形狀',
  track: EXAM,
  seoTitle: 'VSEPR 分子形狀 3D 互動圖解｜直線、平面三角、四面體、三角錐、角形、雙三角錐、八面體',
  seoDescription:
    '用可旋轉的 3D 模型比較 CO₂、BF₃、CH₄、NH₃、H₂O、PCl₅、SF₆ 的形狀與鍵角，看孤對電子佔位如何讓 NH₃ 成為三角錐、H₂O 成為角形，並判斷分子極性。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: 'NH₃ 和 BF₃ 都是一個中心原子接三個原子，形狀一樣嗎？',
  guess: { prompt: 'NH₃ 和 BF₃ 形狀一樣嗎？', options: ['一樣，都是平面三角形', 'NH₃ 是三角錐形，因為多一對孤對電子', 'NH₃ 是直線形'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'm', label: '分子', min: 0, max: 6, step: 1, smooth: false, ticks: [0, 1, 2, 3, 4, 5, 6], tickLabel: (n) => MOLS[n].f, fmt: (n) => MOLS[n].f },
    { key: 'ay', label: '旋轉角度', min: 0, max: 360, step: 1, play: 8, hidden: true },
    rev,
  ],
  steps: [
    { title: '先猜', text: 'BF₃ 中心的硼只有三對鍵結電子，三個氟平均分開在同一平面。NH₃ 呢？先選答案。', values: { m: 1, ay: 30, rev: 0 } },
    { title: 'NH₃：三角錐', text: '氮有三對鍵結電子和一對孤對電子，四對電子排成四面體。只看原子，就是三角錐形。', values: { m: 3, ay: 30, rev: 1 } },
    { title: 'CH₄：正四面體', text: '四對都是鍵結電子，鍵角 109.5°。', values: { m: 2, ay: 40, rev: 1 } },
    { title: 'H₂O：角形', text: '兩對孤對電子排斥力更大，把兩個 H 擠得更近，鍵角約 104.5°。', values: { m: 4, ay: 70, rev: 1 } },
    { title: '超過八隅體', text: 'PCl₅ 有五對、SF₆ 有六對鍵結電子，形狀是雙三角錐與八面體，都對稱所以是非極性分子。', values: { m: 6, ay: 25, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const M = MOLS[v.m];
    const dirs = M.f === 'H₂O' ? TET_H2O : GEO[M.g];
    const a = rad(v.ay);
    const p = rad(18);
    const proj = (d: V3) => {
      const x1 = d[0] * Math.cos(a) + d[2] * Math.sin(a);
      const z1 = -d[0] * Math.sin(a) + d[2] * Math.cos(a);
      const y2 = d[1] * Math.cos(p) - z1 * Math.sin(p);
      const z2 = d[1] * Math.sin(p) + z1 * Math.cos(p);
      return { x: 200 + x1 * 110, y: 150 - y2 * 110, z: z2 };
    };
    const items = dirs.map((d, i) => ({ ...proj(d), lp: M.lp.includes(i) && v.rev === 1 ? true : M.lp.includes(i) }));
    const order = items.map((it, i) => ({ ...it, i })).sort((u, w) => u.z - w.z);
    const isH = M.a === 'H';
    return (
      <g>
        {order
          .filter((o) => o.z < 0)
          .map((o) => (
            <g key={o.i}>
              {o.lp ? (
                <ellipse cx={r1(200 + (o.x - 200) * 0.55)} cy={r1(150 + (o.y - 150) * 0.55)} rx={26} ry={16} fill={C.accentSoft} stroke={C.accent} strokeDasharray="3 2" transform={`rotate(${r1((Math.atan2(o.y - 150, o.x - 200) * 180) / Math.PI)} ${r1(200 + (o.x - 200) * 0.55)} ${r1(150 + (o.y - 150) * 0.55)})`} />
              ) : (
                <g>
                  <line x1={200} y1={150} x2={r1(o.x)} y2={r1(o.y)} stroke={C.muted} strokeWidth={6} />
                  <circle cx={r1(o.x)} cy={r1(o.y)} r={isH ? 13 : 18} fill={isH ? '#f2f2f2' : '#9ad18b'} stroke={C.axis} opacity={0.85} />
                  <T x={o.x} y={o.y + 4} anchor="middle" size={10} color={C.muted}>
                    {M.a}
                  </T>
                </g>
              )}
            </g>
          ))}
        <circle cx={200} cy={150} r={24} fill={C.navy} />
        <T x={200} y={155} anchor="middle" color="#fff" bold>
          {M.c}
        </T>
        {order
          .filter((o) => o.z >= 0)
          .map((o) => (
            <g key={o.i}>
              {o.lp ? (
                <g>
                  <ellipse cx={r1(200 + (o.x - 200) * 0.55)} cy={r1(150 + (o.y - 150) * 0.55)} rx={26} ry={16} fill={C.accentSoft} stroke={C.accent} strokeDasharray="3 2" transform={`rotate(${r1((Math.atan2(o.y - 150, o.x - 200) * 180) / Math.PI)} ${r1(200 + (o.x - 200) * 0.55)} ${r1(150 + (o.y - 150) * 0.55)})`} />
                  <circle cx={r1(200 + (o.x - 200) * 0.55 - 5)} cy={r1(150 + (o.y - 150) * 0.55)} r={2.5} fill={C.accent} />
                  <circle cx={r1(200 + (o.x - 200) * 0.55 + 5)} cy={r1(150 + (o.y - 150) * 0.55)} r={2.5} fill={C.accent} />
                </g>
              ) : (
                <g>
                  <line x1={200} y1={150} x2={r1(o.x)} y2={r1(o.y)} stroke={C.axis} strokeWidth={7} />
                  <circle cx={r1(o.x)} cy={r1(o.y)} r={isH ? 14 : 19} fill={isH ? '#fff' : '#9ad18b'} stroke={C.axis} />
                  <T x={o.x} y={o.y + 4} anchor="middle" size={11} bold>
                    {M.a}
                  </T>
                </g>
              )}
            </g>
          ))}
        <T x={360} y={60} bold size={16}>
          {M.f}
        </T>
        <T x={360} y={90}>
          鍵結電子對：{dirs.length - M.lp.length}
        </T>
        <T x={360} y={112} color={C.accent}>
          孤對電子：{M.lp.length}
        </T>
        <T x={360} y={145} bold>
          {v.rev === 1 || v.m !== 3 ? M.shape : '形狀？'}
        </T>
        <T x={360} y={168}>
          鍵角 {v.rev === 1 || v.m !== 3 ? M.ang : '？'}
        </T>
        <T x={360} y={260} size={11} color={C.muted}>
          橘色虛線：孤對電子佔的位置
        </T>
      </g>
    );
  },
  readout: (v) => {
    const M = MOLS[v.m];
    const show = v.rev === 1 || v.m !== 3;
    return [
      { label: '電子對總數', value: `${(M.f === 'H₂O' ? 4 : GEO[M.g].length)} 對（${M.lp.length} 對孤對）` },
      { label: '分子形狀', value: show ? M.shape : '先猜再揭曉', strong: true },
      { label: '鍵角', value: show ? M.ang : '先猜再揭曉' },
      { label: '極性', value: M.polar },
    ];
  },
  onDrag: (px) => ({ ay: Math.round(((((px - 30) / 480) * 360) % 360 + 360) % 360) }),
  dragHint: '在圖上左右拖曳旋轉分子，或按播放自動轉',
  mistakes: [
    '只數接了幾個原子就判斷形狀。要先算中心原子周圍的電子對總數，孤對電子也佔位置。',
    '以為形狀包含孤對電子。電子對排法是四面體，但「分子形狀」只看原子，NH₃ 是三角錐。',
    '以為有極性鍵就是極性分子。CO₂、CH₄ 鍵有極性，但形狀對稱抵消，整體是非極性。',
  ],
  faq: [
    { q: '為什麼孤對電子排斥力比較大？', a: '孤對電子只被一個原子核吸住，分布比較胖，靠近中心原子，對鍵結電子的推擠比較大。' },
    { q: '雙鍵怎麼算？', a: 'VSEPR 中雙鍵、參鍵都算一個電子對區域。CO₂ 的兩個雙鍵就是兩個區域，所以是直線形。' },
  ],
};

/* ═════════ 選修化學Ⅱ 2：電子組態與軌域填入 ═════════ */

const SYM = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn'];
const SUBS = [
  { n: '1s', k: 1 },
  { n: '2s', k: 1 },
  { n: '2p', k: 3 },
  { n: '3s', k: 1 },
  { n: '3p', k: 3 },
  { n: '4s', k: 1 },
  { n: '3d', k: 5 },
];
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n: number) =>
  String(n)
    .split('')
    .map((c) => (c === '-' ? '⁻' : SUP[Number(c)]))
    .join('');
const sci = (n: number) => {
  const e = Math.floor(Math.log10(n));
  const m = n / 10 ** e;
  return `${m.toFixed(2)} × 10${sup(e)}`;
};
function fill(z: number) {
  const e = SUBS.map(() => 0);
  let left = z;
  SUBS.forEach((s, i) => {
    const t = Math.min(left, s.k * 2);
    e[i] = t;
    left -= t;
  });
  if (z === 24) {
    e[5] = 1;
    e[6] = 5;
  }
  if (z === 29) {
    e[5] = 1;
    e[6] = 10;
  }
  return e;
}

const aufbau: ToolDef = {
  subject: '化學',
  slug: 'electron-configuration-orbital-filling-hund-rule',
  title: '電子組態：電子一格一格填進軌域',
  short: '按播放讓原子序從 1 加到 30，看電子依 1s、2s、2p、3s、3p、4s、3d 順序填入，同一副層先各放一個。猜猜鉻的例外。',
  book: CH2,
  chapter: '原子構造',
  track: EXAM,
  seoTitle: '電子組態互動圖解｜構築原理、包立不相容、洪德定則，鉻與銅的例外',
  seoDescription:
    '原子序 1 到 30 的軌域填入動畫：依能量順序 1s、2s、2p、3s、3p、4s、3d 填入，每格最多兩個自旋相反的電子，同副層先各放一個（洪德定則）。看鉻 3d⁵4s¹、銅 3d¹⁰4s¹ 的半滿與全滿例外。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '照順序填，鉻（原子序 24）應該是 [Ar] 4s² 3d⁴，實際上是這樣嗎？',
  guess: { prompt: '鉻（Z = 24）的電子組態？', options: ['[Ar] 4s² 3d⁴', '[Ar] 4s¹ 3d⁵', '[Ar] 3d⁶'], answer: 1, reveal: 'rev' },
  params: [{ key: 'z', label: '原子序', min: 1, max: 30, step: 1, smooth: false, play: 15, fmt: (n) => `${n}，${SYM[n - 1]}` }, rev],
  steps: [
    { title: '碳', text: '碳有 6 個電子：1s² 2s² 2p²。2p 的兩個電子分在兩格、自旋同向，這是洪德定則。', values: { z: 6, rev: 0 } },
    { title: '氧開始配對', text: '氧 2p⁴：三格各放一個之後，第四個才回到第一格配對，自旋相反。', values: { z: 8, rev: 0 } },
    { title: '4s 比 3d 先填', text: '鉀（19）的電子進 4s 而不是 3d，因為 4s 能量比較低。', values: { z: 19, rev: 0 } },
    { title: '先猜鉻', text: '照順序填，鉻應該是 4s² 3d⁴。先選答案。', values: { z: 24, rev: 0 } },
    { title: '半滿比較穩定', text: '鉻實際是 4s¹ 3d⁵，3d 五格各一個（半滿）比較穩定。銅（29）也是例外：4s¹ 3d¹⁰ 全滿。', values: { z: 24, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const hide = v.rev !== 1 && (v.z === 24 || v.z === 29);
    const e = hide ? SUBS.map((s, i) => Math.min(Math.max(v.z - SUBS.slice(0, i).reduce((a, b) => a + b.k * 2, 0), 0), s.k * 2)) : fill(v.z);
    const rowY = [272, 222, 222, 172, 172, 122, 100];
    const colX = [70, 70, 150, 70, 150, 70, 290];
    return (
      <g>
        <line x1={20} y1={280} x2={20} y2={40} stroke={C.axis} />
        <T x={26} y={40} size={11} color={C.muted}>
          能量高
        </T>
        {SUBS.map((s, i) => {
          const n = e[i];
          return (
            <g key={s.n}>
              <T x={colX[i] - 6} y={rowY[i] - 2} size={12} bold color={C.navy} anchor="end">
                {s.n}
              </T>
              {Array.from({ length: s.k }, (_, b) => {
                const x = colX[i] + b * 32;
                const up = n > b;
                const dn = n > s.k + b;
                return (
                  <g key={b}>
                    <rect x={x} y={rowY[i] - 22} width={30} height={30} fill={up ? '#fff' : '#f3f1ec'} stroke={C.axis} />
                    {up && <line x1={x + (dn ? 10 : 15)} y1={rowY[i] + 4} x2={x + (dn ? 10 : 15)} y2={rowY[i] - 18} stroke={C.blue} strokeWidth={2} />}
                    {up && <polygon points={`${x + (dn ? 10 : 15)},${rowY[i] - 20} ${x + (dn ? 6 : 11)},${rowY[i] - 12} ${x + (dn ? 14 : 19)},${rowY[i] - 12}`} fill={C.blue} />}
                    {dn && <line x1={x + 20} y1={rowY[i] - 18} x2={x + 20} y2={rowY[i] + 4} stroke={C.red} strokeWidth={2} />}
                    {dn && <polygon points={`${x + 20},${rowY[i] + 6} ${x + 16},${rowY[i] - 2} ${x + 24},${rowY[i] - 2}`} fill={C.red} />}
                  </g>
                );
              })}
            </g>
          );
        })}
        <T x={290} y={30} size={18} bold>
          {SYM[v.z - 1]}（Z = {v.z}）
        </T>
        <T x={290} y={56} size={12}>
          {SUBS.map((s, i) => (e[i] ? `${s.n}${sup(e[i])}` : '')).filter(Boolean).join(' ')}
        </T>
        {hide && (
          <T x={290} y={150} size={12} color={C.accent} bold>
            照順序填的結果，實際是這樣嗎？
          </T>
        )}
      </g>
    );
  },
  readout: (v) => {
    const e = fill(v.z);
    const show = v.rev === 1 || (v.z !== 24 && v.z !== 29);
    const unp = SUBS.reduce((a, s, i) => a + (e[i] <= s.k ? e[i] : s.k * 2 - e[i]), 0);
    return [
      { label: '電子組態', value: show ? SUBS.map((s, i) => (e[i] ? `${s.n}${sup(e[i])}` : '')).filter(Boolean).join(' ') : '先猜再揭曉', strong: true },
      { label: '未成對電子', value: show ? `${unp} 個` : '先猜再揭曉' },
    ];
  },
  mistakes: [
    '以為 3d 比 4s 先填。填入時 4s 能量較低先填；但失去電子時，過渡金屬先失去 4s 電子。',
    '同一副層把兩個電子先擠同一格。洪德定則：先各放一個、自旋同向，再配對。',
    '把鉻、銅也照規則填。3d 半滿或全滿特別穩定，鉻是 3d⁵4s¹、銅是 3d¹⁰4s¹。',
  ],
  faq: [
    { q: '每個軌域最多幾個電子？', a: '包立不相容原理：每個軌域最多兩個電子，且自旋相反。s 副層 1 格、p 副層 3 格、d 副層 5 格。' },
    { q: 'Fe²⁺ 的組態怎麼寫？', a: 'Fe 是 [Ar] 3d⁶ 4s²，失去電子先拿 4s，Fe²⁺ 是 [Ar] 3d⁶。' },
  ],
};

/* ═════════ 選修化學Ⅱ 3：活化能與溫度 ═════════ */

const MB: Frame = { l: 50, r: 520, t: 30, b: 240, x0: 0, x1: 80, y0: 0, y1: 0.07 };
const mbf = (E: number, kT: number) => (2 / Math.sqrt(Math.PI)) * Math.pow(1 / kT, 1.5) * Math.sqrt(E) * Math.exp(-E / kT);
const frac = (Ea: number, kT: number) => {
  let s = 0;
  const d = 0.05;
  for (let E = Ea; E < Ea + kT * 20; E += d) s += mbf(E + d / 2, kT) * d;
  return s;
};

const activation: ToolDef = {
  subject: '化學',
  slug: 'maxwell-boltzmann-activation-energy-temperature-catalyst',
  title: '活化能：溫度升高一點，反應快很多',
  short: '拉溫度看分子動能分布往右攤開，紅色面積是能越過活化能的分子比例。打開催化劑，活化能門檻往左移。先猜再揭曉。',
  book: CH2,
  chapter: '反應速率',
  track: EXAM,
  seoTitle: '活化能與動能分布曲線互動圖解｜溫度升高、催化劑如何加快反應速率',
  seoDescription:
    '分子動能分布曲線下，動能超過活化能的面積就是有效碰撞的比例。升高溫度曲線變矮變寬、面積大增；加入催化劑降低活化能、門檻左移。比較兩者對反應速率的影響。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '溫度只升高 10 °C，分子平均速率增加不到 2%，反應速率卻常常快一倍，為什麼？',
  guess: { prompt: '溫度升高 10 °C 速率加倍，主要原因？', options: ['碰撞次數增加一倍', '動能超過活化能的分子比例大增', '活化能變低'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'T', label: '溫度（K）', min: 250, max: 600, step: 5, play: 6 },
    { key: 'cat', label: '催化劑', min: 0, max: 1, step: 1, kind: 'toggle' },
    rev,
  ],
  steps: [
    { title: '先猜', text: '300 K 時只有少數分子的動能超過活化能（紅色面積）。升到 310 K，比例會怎樣？先選答案。', values: { T: 300, cat: 0, rev: 0 } },
    { title: '紅色面積大增', text: '曲線往右攤開，尾巴超過活化能的面積明顯變大。碰撞次數幾乎沒變，有效碰撞比例卻大增。', values: { T: 360, cat: 0, rev: 1 } },
    { title: '高溫', text: '600 K 時曲線又矮又寬，有相當比例的分子能越過門檻。', values: { T: 600, cat: 0, rev: 1 } },
    { title: '催化劑', text: '溫度回到 300 K，加入催化劑。曲線不變，活化能門檻往左移，紅色面積一樣變大。', values: { T: 300, cat: 1, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const kT = (v.T / 300) * 8;
    const Ea = v.cat ? 30 : 42;
    const pts: [number, number][] = [];
    const ref: [number, number][] = [];
    const area: [number, number][] = [[X(MB, Ea), Y(MB, 0)]];
    for (let E = 0.2; E <= 80; E += 0.5) {
      pts.push([X(MB, E), Y(MB, Math.min(mbf(E, kT), 0.07))]);
      ref.push([X(MB, E), Y(MB, Math.min(mbf(E, 8), 0.07))]);
      if (E >= Ea) area.push([X(MB, E), Y(MB, Math.min(mbf(E, kT), 0.07))]);
    }
    area.push([X(MB, 80), Y(MB, 0)]);
    return (
      <g>
        <Axes F={MB} xt={[0, 20, 40, 60, 80]} yt={[]} xl="分子動能" yl="分子數" />
        <polygon points={polyline(area)} fill={C.red} opacity={0.35} />
        {v.T !== 300 && <polyline points={polyline(ref)} fill="none" stroke={C.muted} strokeDasharray="4 3" strokeWidth={1.6} />}
        <polyline points={polyline(pts)} fill="none" stroke={C.blue} strokeWidth={2.4} />
        <line x1={r1(X(MB, Ea))} y1={MB.t} x2={r1(X(MB, Ea))} y2={MB.b} stroke={C.red} strokeWidth={2} />
        <T x={X(MB, Ea) + 5} y={MB.t + 14} size={12} color={C.red} bold>
          活化能{v.cat ? '（有催化劑）' : ''}
        </T>
        {v.cat === 1 && <line x1={r1(X(MB, 42))} y1={MB.t} x2={r1(X(MB, 42))} y2={MB.b} stroke={C.red} strokeDasharray="4 3" opacity={0.5} />}
        {v.T !== 300 && (
          <T x={X(MB, 10)} y={Y(MB, mbf(10, 8)) - 8} size={10} color={C.muted}>
            300 K
          </T>
        )}
        <T x={X(MB, 50)} y={130} size={13} bold color={C.red}>
          {v.rev ? `紅色面積 ${fx(frac(Ea, kT) * 100, 2)}%` : '紅色面積：先猜再揭曉'}
        </T>
      </g>
    );
  },
  readout: (v) => {
    const kT = (v.T / 300) * 8;
    const Ea = v.cat ? 30 : 42;
    const f = frac(Ea, kT);
    const f0 = frac(42, 8);
    return [
      { label: '能越過活化能的比例', value: v.rev ? `${fx(f * 100, 2)}%` : '先猜再揭曉', strong: true },
      { label: '和 300 K、無催化劑相比', value: v.rev ? `約 ${fx(f / f0, 1)} 倍` : '先猜再揭曉' },
    ];
  },
  mistakes: [
    '以為升溫主要是讓碰撞次數變多。碰撞次數只增加一點點，關鍵是超過活化能的分子比例大增。',
    '以為催化劑讓分子動能變大。催化劑提供另一條活化能較低的路徑，分布曲線本身不變。',
    '以為催化劑會改變反應熱或平衡。催化劑同時加快正逆反應，ΔH 與平衡常數都不變。',
  ],
  faq: [
    { q: '曲線下的總面積會變嗎？', a: '不會。總面積代表分子總數，升溫只是讓分布變寬、峰值降低並右移。' },
    { q: '為什麼這張圖的動能沒有單位？', a: '這裡用相對值示意形狀。真實反應的活化能通常是每莫耳幾十到上百千焦。' },
  ],
};

/* ═════════ 選修化學Ⅱ 4：反應級數與半生期 ═════════ */

const RO: Frame = { l: 60, r: 510, t: 30, b: 240, x0: 0, x1: 10, y0: 0, y1: 2 };
const KS = [0.1, 0.25, 0.3];
const conc = (n: number, A0: number, t: number) => (n === 0 ? Math.max(A0 - KS[0] * t, 0) : n === 1 ? A0 * Math.exp(-KS[1] * t) : A0 / (1 + KS[2] * A0 * t));
const half = (n: number, A0: number) => (n === 0 ? A0 / (2 * KS[0]) : n === 1 ? Math.LN2 / KS[1] : 1 / (KS[2] * A0));

const order: ToolDef = {
  subject: '化學',
  slug: 'reaction-order-rate-law-half-life',
  title: '反應級數：濃度加倍，半生期怎麼變',
  short: '切換零級、一級、二級反應，按播放看反應物濃度隨時間下降。改起始濃度，看半生期會不會跟著變。先猜再揭曉。',
  book: CH2,
  chapter: '反應速率',
  track: EXAM,
  seoTitle: '反應級數與半生期互動圖解｜零級、一級、二級反應的濃度時間圖',
  seoDescription:
    '比較零級、一級、二級反應的 [A] 對時間曲線與速率定律 r = k[A]ⁿ，看起始濃度加倍時半生期如何變化：零級變兩倍、一級不變、二級變一半。播放反應過程並標出每一個半生期。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '一級反應的起始濃度加倍，濃度降到一半所需的時間會跟著加倍嗎？',
  guess: { prompt: '一級反應起始濃度加倍，半生期？', options: ['變兩倍', '不變', '變一半'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'n', label: '反應級數', min: 0, max: 2, step: 1, smooth: false, ticks: [0, 1, 2], tickLabel: (n) => `${n} 級` },
    { key: 'a', label: '起始濃度 [A]₀（M）', min: 0.5, max: 2, step: 0.1, fmt: (n) => fx(n, 1) },
    { key: 't', label: '時間（s）', min: 0, max: 10, step: 0.05, play: 6, fmt: (n) => fx(n, 1) },
    rev,
  ],
  steps: [
    { title: '先猜', text: '一級反應，起始濃度 1 M。半生期約 2.8 秒。把濃度改成 2 M 呢？先選答案。', values: { n: 1, a: 1, t: 10, rev: 0 } },
    { title: '一級：半生期固定', text: '起始 2 M，2.8 秒後剩 1 M，再 2.8 秒剩 0.5 M。每過一個半生期就減半，和濃度無關。放射性衰變也是一級。', values: { n: 1, a: 2, t: 10, rev: 1 } },
    { title: '零級：直線下降', text: '速率 = k，不管濃度多少都一樣快，濃度隨時間直線下降。起始濃度加倍，半生期也加倍。', values: { n: 0, a: 2, t: 10, rev: 1 } },
    { title: '二級：越稀越慢', text: '速率 = k[A]²，濃度變低時速率掉很快，每個半生期越來越長。起始濃度加倍，半生期變一半。', values: { n: 2, a: 2, t: 10, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const pts: [number, number][] = [];
    for (let t = 0; t <= v.t + 1e-9; t += 0.05) pts.push([X(RO, t), Y(RO, conc(v.n, v.a, t))]);
    const marks: number[] = [];
    if (v.rev === 1 || v.n !== 1) {
      let tt = 0;
      let c = v.a;
      for (let k = 0; k < 4; k++) {
        const h = half(v.n, c);
        tt += h;
        c /= 2;
        if (tt <= 10) marks.push(tt);
      }
    }
    return (
      <g>
        <Axes F={RO} xt={[0, 2, 4, 6, 8, 10]} yt={[0, 0.5, 1, 1.5, 2]} xl="時間（s）" yl="[A]（M）" />
        <polyline points={polyline(pts)} fill="none" stroke={C.blue} strokeWidth={2.6} />
        <circle cx={r1(X(RO, v.t))} cy={r1(Y(RO, conc(v.n, v.a, v.t)))} r={6} fill={C.accent} />
        {marks.map((m, i) => {
          const c = v.a / 2 ** (i + 1);
          return (
            <g key={i}>
              <line x1={r1(X(RO, m))} y1={r1(Y(RO, c))} x2={r1(X(RO, m))} y2={RO.b} stroke={C.red} strokeDasharray="3 3" />
              <line x1={RO.l} y1={r1(Y(RO, c))} x2={r1(X(RO, m))} y2={r1(Y(RO, c))} stroke={C.red} strokeDasharray="3 3" opacity={0.5} />
              <T x={X(RO, m)} y={RO.b - 6 - i * 13} anchor="middle" size={10} color={C.red} bold>
                {fx(m, 1)} s
              </T>
            </g>
          );
        })}
        <T x={RO.r} y={RO.t + 10} anchor="end" bold>
          速率 = k[A]{v.n === 0 ? '⁰ = k' : v.n === 1 ? '' : '²'}
        </T>
      </g>
    );
  },
  readout: (v) => [
    { label: '此刻濃度', value: `${fx(conc(v.n, v.a, v.t), 3)} M` },
    { label: '第一個半生期', value: v.rev || v.n !== 1 ? `${fx(half(v.n, v.a), 2)} s` : '先猜再揭曉', strong: true },
    { label: '半生期公式', value: v.n === 0 ? 't½ = [A]₀ ÷ 2k' : v.n === 1 ? 't½ = 0.693 ÷ k' : 't½ = 1 ÷ (k[A]₀)' },
  ],
  mistakes: [
    '以為所有反應的半生期都固定。只有一級反應的半生期和濃度無關。',
    '用反應式的係數當級數。級數要由實驗數據決定，不能直接看係數。',
    '以為零級反應速率是零。零級是速率和濃度無關，速率等於 k。',
  ],
  faq: [
    { q: '怎麼從實驗數據判斷級數？', a: '比較兩組實驗：濃度變 2 倍，速率變 1 倍是零級、2 倍是一級、4 倍是二級。' },
    { q: '速率常數 k 的單位為什麼不同？', a: '要讓 r = k[A]ⁿ 兩邊單位一致：零級 M/s、一級 1/s、二級 1/(M·s)。' },
  ],
};

/* ═════════ 選修化學Ⅱ 5：氫化物沸點與氫鍵 ═════════ */

const HY = [
  { g: 14, n: ['CH₄', 'SiH₄', 'GeH₄', 'SnH₄'], b: [-162, -112, -88, -52], col: C.muted },
  { g: 15, n: ['NH₃', 'PH₃', 'AsH₃', 'SbH₃'], b: [-33, -88, -62, -17], col: C.green },
  { g: 16, n: ['H₂O', 'H₂S', 'H₂Se', 'H₂Te'], b: [100, -60, -41, -2], col: C.blue },
  { g: 17, n: ['HF', 'HCl', 'HBr', 'HI'], b: [20, -85, -67, -35], col: C.red },
];
const HB: Frame = { l: 60, r: 380, t: 30, b: 260, x0: 1.7, x1: 5.3, y0: -180, y1: 120 };

const hbond: ToolDef = {
  subject: '化學',
  slug: 'hydrogen-bond-hydride-boiling-point-trend',
  title: '氫鍵：水的分子最輕，沸點卻最高',
  short: '點選第 14 到 17 族，看氫化物沸點隨週期的變化。只有 NH₃、H₂O、HF 跳出來，先猜原因。',
  book: CH2,
  chapter: '化學鍵與分子形狀',
  track: EXAM,
  seoTitle: '氫鍵與氫化物沸點互動圖解｜H₂O、HF、NH₃ 沸點反常的原因',
  seoDescription:
    '第 14 到 17 族氫化物沸點對週期作圖：一般分子量越大、凡得瓦力越強、沸點越高，CH₄ 一族完全照趨勢；NH₃、H₂O、HF 因分子間氫鍵而沸點反常偏高。點選各族比較。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: 'H₂O 的分子量只有 18，比 H₂S（34）、H₂Te（130）都小，沸點卻高出一大截，為什麼？',
  guess: { prompt: 'H₂O 沸點特別高，原因？', options: ['分子之間有氫鍵', '分子量最大', 'O–H 共價鍵最強'], answer: 0, reveal: 'rev' },
  params: [
    { key: 'g', label: '族', min: 0, max: 3, step: 1, smooth: false, ticks: [0, 1, 2, 3], tickLabel: (n) => `${HY[n].g} 族`, fmt: (n) => `第 ${HY[n].g} 族` },
    rev,
  ],
  steps: [
    { title: '第 14 族', text: 'CH₄、SiH₄、GeH₄、SnH₄：分子量越大，分散力越強，沸點一路上升，很規律。', values: { g: 0, rev: 0 } },
    { title: '先猜第 16 族', text: 'H₂S、H₂Se、H₂Te 也照趨勢上升，可是 H₂O 遠遠高出其他三個。先選答案。', values: { g: 2, rev: 0 } },
    { title: '氫鍵', text: 'O 的電負度很大，O–H 的 H 帶部分正電，會被隔壁水分子 O 上的孤對電子吸住。分子間這種吸引就是氫鍵，比凡得瓦力強很多。', values: { g: 2, rev: 1 } },
    { title: 'HF 和 NH₃ 也一樣', text: 'F、O、N 三種電負度大的原子接 H，都會形成氫鍵。所以 HF、NH₃ 也在各自的族裡反常偏高。', values: { g: 3, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => (
    <g>
      <Axes F={HB} xt={[2, 3, 4, 5]} yt={[-150, -100, -50, 0, 50, 100]} xl="週期" yl="沸點（°C）" />
      {HY.map((h, gi) => {
        const on = gi === v.g;
        const pts = h.b.map((b, i) => [X(HB, i + 2), Y(HB, b)] as [number, number]);
        return (
          <g key={h.g} opacity={on ? 1 : 0.3}>
            <polyline points={polyline(pts)} fill="none" stroke={h.col} strokeWidth={on ? 3 : 2} />
            {pts.map(([x, y], i) => (
              <g key={i}>
                <circle cx={r1(x)} cy={r1(y)} r={on ? 6 : 4} fill={h.col} />
                {on && (
                  <T x={x + 8} y={y - 6} size={11} bold color={h.col}>
                    {h.n[i]} {h.b[i]}
                  </T>
                )}
              </g>
            ))}
          </g>
        );
      })}
      {v.rev === 1 && (
        <g>
          <circle cx={440} cy={120} r={12} fill={C.red} />
          <T x={440} y={124} anchor="middle" color="#fff" size={11} bold>
            O
          </T>
          <circle cx={422} cy={136} r={8} fill="#fff" stroke={C.axis} />
          <circle cx={458} cy={136} r={8} fill="#fff" stroke={C.axis} />
          <line x1={458} y1={146} x2={470} y2={176} stroke={C.accent} strokeWidth={2.5} strokeDasharray="4 3" />
          <circle cx={476} cy={190} r={12} fill={C.red} />
          <T x={476} y={194} anchor="middle" color="#fff" size={11} bold>
            O
          </T>
          <circle cx={494} cy={206} r={8} fill="#fff" stroke={C.axis} />
          <circle cx={458} cy={206} r={8} fill="#fff" stroke={C.axis} />
          <T x={404} y={240} size={11} color={C.accent} bold>
            橘色虛線：氫鍵
          </T>
        </g>
      )}
    </g>
  ),
  readout: (v) => {
    const h = HY[v.g];
    const odd = v.g > 0;
    return [
      { label: '第二週期氫化物', value: `${h.n[0]}：${h.b[0]} °C` },
      { label: '有沒有反常', value: v.rev || v.g === 0 ? (odd ? '有，分子間氫鍵' : '沒有，CH₄ 不形成氫鍵') : '先猜再揭曉', strong: true },
    ];
  },
  onDrag: (px, py, _v, start): Values | null => {
    if (!start) return null;
    let best = 0;
    let bd = Infinity;
    HY.forEach((h, gi) =>
      h.b.forEach((b, i) => {
        const d = (X(HB, i + 2) - px) ** 2 + (Y(HB, b) - py) ** 2;
        if (d < bd) {
          bd = d;
          best = gi;
        }
      }),
    );
    return { g: best };
  },
  dragHint: '點圖上任一條線上的點，切換到那一族',
  mistakes: [
    '以為氫鍵是一種共價鍵。氫鍵是分子之間的作用力，沸騰時打斷的是氫鍵，O–H 共價鍵不會斷。',
    '以為只要有 H 就有氫鍵。H 必須接在 F、O、N 上，另一個分子也要有 F、O、N 的孤對電子。',
    '以為 HF 氫鍵最強所以沸點最高。單一氫鍵 HF 最強，但水分子平均能形成兩個氫鍵，總效果比 HF 大。',
  ],
  faq: [
    { q: 'CH₄ 為什麼沒有反常？', a: 'C 的電負度不夠大，C–H 的 H 幾乎不帶正電，無法形成氫鍵。' },
    { q: '冰為什麼浮在水面？', a: '冰中每個水分子以氫鍵排成開放的六角形結構，空隙多、密度比液態水小。' },
  ],
};

/* ═════════ 選修化學Ⅲ 1：勒沙特列原理 ═════════ */

const LC: Frame = { l: 230, r: 520, t: 30, b: 240, x0: 0, x1: 10, y0: 0, y1: 1.2 };
const NTOT = 0.5 + 0.316 / 2;
const solveB = (K: number, N: number) => (-K / 2 + Math.sqrt((K * K) / 4 + 4 * N * K)) / 2;
function lcState(d: number) {
  const a0 = 0.5;
  const b0 = Math.sqrt(0.2 * 0.5);
  if (d === 0) return { a0, b0, ja: a0, jb: b0, ea: a0, eb: b0 };
  if (d === 1) {
    const b = solveB(0.6, NTOT);
    return { a0, b0, ja: a0, jb: b0, ea: NTOT - b / 2, eb: b };
  }
  if (d === 2) {
    const b = solveB(0.2, NTOT * 2);
    return { a0, b0, ja: 2 * a0, jb: 2 * b0, ea: NTOT * 2 - b / 2, eb: b };
  }
  const N = a0 + (b0 + 0.3) / 2;
  const b = solveB(0.2, N);
  return { a0, b0, ja: a0, jb: b0 + 0.3, ea: N - b / 2, eb: b };
}
const lcAt = (d: number, t: number) => {
  const s = lcState(d);
  if (t < 3) return [s.a0, s.b0];
  const k = Math.exp(-(t - 3) / 1.2);
  return [s.ea + (s.ja - s.ea) * k, s.eb + (s.jb - s.eb) * k];
};
const DIST = ['不干擾', '加熱', '加壓（體積減半）', '加入 NO₂'];

const leChatelier: ToolDef = {
  subject: '化學',
  slug: 'le-chatelier-principle-no2-n2o4-equilibrium',
  title: '勒沙特列原理：平衡被打擾後往哪邊移',
  short: 'N₂O₄ ⇌ 2NO₂ 達平衡後，選一種干擾：加熱、加壓或加入 NO₂。按播放看濃度和瓶子顏色怎麼變。先猜平衡往哪移。',
  book: CH3,
  chapter: '化學平衡',
  track: EXAM,
  seoTitle: '勒沙特列原理互動圖解｜N₂O₄ ⇌ 2NO₂ 加熱、加壓、加入產物的平衡移動',
  seoDescription:
    '以紅棕色 NO₂ 與無色 N₂O₄ 的平衡為例，播放濃度對時間圖：吸熱反應加熱向右移、加壓往氣體分子數少的方向移、加入 NO₂ 向左移，並看瓶中顏色先變深再變淡的過程。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '把裝 NO₂ 與 N₂O₄ 的針筒壓到一半體積，顏色會先變深再變淺，最後比原本深還是淺？',
  guess: {
    prompt: '受到干擾後，平衡往哪邊移？',
    options: ['往右，NO₂ 變多', '往左，N₂O₄ 變多', '不移動'],
    answer: (v) => (v.d === 0 ? 2 : v.d === 1 ? 0 : 1),
    reveal: 'rev',
  },
  params: [
    { key: 'd', label: '干擾', min: 0, max: 3, step: 1, smooth: false, ticks: [0, 1, 2, 3], tickLabel: (n) => ['不干擾', '加熱', '加壓', '加 NO₂'][n], fmt: (n) => DIST[n] },
    { key: 't', label: '時間', min: 0, max: 10, step: 0.05, play: 6, fmt: (n) => fx(n, 1) },
    rev,
  ],
  steps: [
    { title: '先猜', text: 'N₂O₄（無色）⇌ 2NO₂（紅棕色），正反應吸熱。在第 3 秒把容器壓到一半體積。先選答案。', values: { d: 2, t: 2.5, rev: 0 } },
    { title: '加壓', text: '體積減半，兩種濃度瞬間加倍，顏色變深。接著平衡往氣體分子數少的左邊移，NO₂ 減少，顏色變淺一些，但仍比原本深。', values: { d: 2, t: 10, rev: 1 } },
    { title: '加熱', text: '正反應吸熱，加熱讓平衡往右移，NO₂ 變多，顏色變深。溫度改變，K 也跟著改變。', values: { d: 1, t: 10, rev: 1 } },
    { title: '加入 NO₂', text: 'NO₂ 突然增加，平衡往左移消耗一部分 NO₂。最後 NO₂ 仍比原本多，但沒有剛加入時那麼多。', values: { d: 3, t: 10, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const [a, b] = lcAt(v.d, v.t);
    const pa: [number, number][] = [];
    const pb: [number, number][] = [];
    for (let t = 0; t <= v.t + 1e-9; t += 0.05) {
      const [x, y] = lcAt(v.d, t);
      if (t >= 3 && t - 0.05 < 3 && v.d >= 2) {
        const [x0, y0] = lcAt(v.d, 2.999);
        pa.push([X(LC, 3), Y(LC, x0)]);
        pb.push([X(LC, 3), Y(LC, y0)]);
      }
      pa.push([X(LC, t), Y(LC, x)]);
      pb.push([X(LC, t), Y(LC, y)]);
    }
    const shrink = v.d === 2 && v.t >= 3 ? 0.5 : 1;
    const col = mix([250, 246, 238], [150, 60, 20], clamp(b / 0.9, 0, 1));
    return (
      <g>
        <rect x={40} y={r1(70 + 160 * (1 - shrink))} width={130} height={r1(160 * shrink)} rx={6} fill={col} stroke={C.axis} strokeWidth={2} />
        <rect x={36} y={r1(62 + 160 * (1 - shrink))} width={138} height={10} fill={C.navy} />
        {v.d === 1 && v.t >= 3 && (
          <g>
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M ${70 + i * 25} 270 q 4 -8 0 -14 q -4 -6 0 -12`} fill="none" stroke={C.red} strokeWidth={2} />
            ))}
          </g>
        )}
        <T x={105} y={50} anchor="middle" bold>
          {v.t < 3 ? '平衡中' : DIST[v.d]}
        </T>
        <Axes F={LC} xt={[0, 3, 6, 9]} yt={[0, 0.4, 0.8, 1.2]} xl="時間" yl="濃度（M）" />
        <line x1={r1(X(LC, 3))} y1={LC.t} x2={r1(X(LC, 3))} y2={LC.b} stroke={C.muted} strokeDasharray="3 3" />
        <polyline points={polyline(pa)} fill="none" stroke={C.muted} strokeWidth={2.4} />
        <polyline points={polyline(pb)} fill="none" stroke="#a5481f" strokeWidth={2.4} />
        <T x={LC.r} y={Y(LC, a) - 6} anchor="end" size={11} color={C.muted} bold>
          N₂O₄
        </T>
        <T x={LC.r} y={Y(LC, b) - 6} anchor="end" size={11} color="#a5481f" bold>
          NO₂
        </T>
      </g>
    );
  },
  readout: (v) => {
    const [a, b] = lcAt(v.d, v.t);
    const K = v.d === 1 && v.t >= 3 ? 0.6 : 0.2;
    return [
      { label: '[N₂O₄]、[NO₂]', value: `${fx(a, 3)}、${fx(b, 3)} M` },
      { label: 'Q = [NO₂]² ÷ [N₂O₄]', value: `${fx((b * b) / a, 3)}（K = ${K}）` },
      { label: '平衡移動', value: v.rev ? ['不移動', '往右（吸熱方向）', '往左（氣體分子數少）', '往左（消耗 NO₂）'][v.d] : '先猜再揭曉', strong: true },
    ];
  },
  mistakes: [
    '以為加壓後顏色最後會比原本淺。平衡只能抵消一部分改變，NO₂ 濃度最後仍比原本高。',
    '以為加入反應物或產物會改變 K。只有溫度會改變 K，濃度與壓力只讓 Q 偏離 K。',
    '以為加入不參與反應的惰性氣體（定容）也會移動平衡。定容下各成分濃度不變，平衡不動。',
  ],
  faq: [
    { q: '勒沙特列原理怎麼說？', a: '平衡系統受到改變時，會往「減弱這個改變」的方向移動，但不能完全抵消。' },
    { q: '加催化劑會移動平衡嗎？', a: '不會。催化劑同時加快正逆反應，只是更快到達平衡。' },
  ],
};

/* ═════════ 選修化學Ⅲ 2：反應商 Q 與平衡常數 K ═════════ */

const KHI = 50;
function hiShift(h: number, i: number, hi: number) {
  const f = (x: number) => (hi + 2 * x) ** 2 - KHI * (h - x) * (i - x);
  let lo = -hi / 2 + 1e-9;
  let up = Math.min(h, i) - 1e-9;
  for (let k = 0; k < 80; k++) {
    const m = (lo + up) / 2;
    if (f(m) > 0) up = m;
    else lo = m;
  }
  return (lo + up) / 2;
}
const QK = { l: 60, r: 500, y: 250 };
const qX = (q: number) => QK.l + ((Math.log10(clamp(q, 0.01, 10000)) + 2) / 6) * (QK.r - QK.l);

const qvk: ToolDef = {
  subject: '化學',
  slug: 'reaction-quotient-q-vs-equilibrium-constant-k',
  title: '反應商 Q：還沒平衡時，往哪邊走',
  short: '調 H₂、I₂、HI 的起始濃度，算出 Q 和 K = 50 比大小。按播放讓系統自己走到平衡，看 Q 怎麼往 K 靠。先猜再揭曉。',
  book: CH3,
  chapter: '化學平衡',
  track: EXAM,
  seoTitle: '反應商 Q 與平衡常數 K 互動圖解｜Q < K 向右、Q > K 向左',
  seoDescription:
    '以 H₂ + I₂ ⇌ 2HI（K = 50）為例，調整三種物質的起始濃度，計算 Q = [HI]² ÷ ([H₂][I₂])，在對數數線上和 K 比較；播放反應過程，看濃度變化直到 Q = K。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '[H₂] = [I₂] = 0.5 M、[HI] = 1.0 M，K = 50。這時反應往哪邊進行？',
  guess: {
    prompt: '目前的濃度，反應往哪邊走？',
    options: ['往右，生成更多 HI', '往左，HI 分解', '已經平衡'],
    answer: (v) => {
      const q = (v.hi * v.hi) / (v.h * v.i);
      return Math.abs(q - KHI) < 0.5 ? 2 : q < KHI ? 0 : 1;
    },
    reveal: 'rev',
  },
  params: [
    { key: 'h', label: '[H₂] 起始（M）', min: 0.1, max: 1, step: 0.05, fmt: (n) => fx(n, 2) },
    { key: 'i', label: '[I₂] 起始（M）', min: 0.1, max: 1, step: 0.05, fmt: (n) => fx(n, 2) },
    { key: 'hi', label: '[HI] 起始（M）', min: 0, max: 3, step: 0.05, fmt: (n) => fx(n, 2) },
    { key: 'p', label: '反應進行', min: 0, max: 1, step: 0.01, play: 4, fmt: (n) => `${Math.round(n * 100)}%` },
    rev,
  ],
  steps: [
    { title: '先猜', text: '[H₂] = [I₂] = 0.5 M、[HI] = 1.0 M。Q = 1.0² ÷ (0.5 × 0.5) = 4。先選答案。', values: { h: 0.5, i: 0.5, hi: 1, p: 0, rev: 0 } },
    { title: 'Q < K 往右', text: 'Q = 4 比 K = 50 小，產物太少。反應往右生成 HI，直到 Q 長到 50。', values: { h: 0.5, i: 0.5, hi: 1, p: 1, rev: 1 } },
    { title: 'Q > K 往左', text: 'HI 加到 3 M、H₂ 和 I₂ 各 0.2 M：Q = 225 大於 50，HI 會分解，往左走。', values: { h: 0.2, i: 0.2, hi: 3, p: 1, rev: 1 } },
    { title: '只放反應物', text: '一開始沒有 HI，Q = 0，一定往右。不管從哪裡出發，最後 Q 都停在 K。', values: { h: 1, i: 0.6, hi: 0, p: 1, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const x = v.rev ? hiShift(v.h, v.i, v.hi) * v.p : 0;
    const H = v.h - x;
    const I = v.i - x;
    const HI = v.hi + 2 * x;
    const q = (HI * HI) / (H * I);
    const bars: [string, number, string][] = [
      ['H₂', H, C.muted],
      ['I₂', I, '#7a3fa0'],
      ['HI', HI, C.blue],
    ];
    return (
      <g>
        <T x={30} y={30} bold>
          H₂ + I₂ ⇌ 2HI　K = 50
        </T>
        {bars.map(([n, c, col], k) => (
          <g key={n}>
            <rect x={60 + k * 80} y={r1(190 - c * 45)} width={46} height={r1(c * 45)} fill={col} opacity={0.75} />
            <T x={83 + k * 80} y={184 - c * 45} anchor="middle" size={11} bold>
              {fx(c, 2)}
            </T>
            <T x={83 + k * 80} y={206} anchor="middle">
              {n}
            </T>
          </g>
        ))}
        <line x1={50} y1={190} x2={290} y2={190} stroke={C.axis} />
        <line x1={QK.l} y1={QK.y} x2={QK.r} y2={QK.y} stroke={C.axis} strokeWidth={2} />
        {[0.01, 0.1, 1, 10, 100, 1000, 10000].map((t) => (
          <g key={t}>
            <line x1={r1(qX(t))} y1={QK.y - 4} x2={r1(qX(t))} y2={QK.y + 4} stroke={C.axis} />
            <T x={qX(t)} y={QK.y + 18} anchor="middle" size={10} color={C.muted}>
              {t >= 1 ? String(t) : t === 0.1 ? '0.1' : '0.01'}
            </T>
          </g>
        ))}
        <line x1={r1(qX(KHI))} y1={QK.y - 30} x2={r1(qX(KHI))} y2={QK.y} stroke={C.green} strokeWidth={3} />
        <T x={qX(KHI)} y={QK.y - 34} anchor="middle" size={11} color={C.green} bold>
          K = 50
        </T>
        <circle cx={r1(qX(q))} cy={QK.y} r={7} fill={C.accent} stroke="#fff" strokeWidth={2} />
        <T x={qX(q)} y={QK.y - 12} anchor="middle" size={11} color={C.accent} bold>
          Q
        </T>
        <T x={330} y={70} size={13}>
          Q = [HI]² ÷ ([H₂][I₂])
        </T>
        <T x={330} y={95} size={13} bold>
          = {fx(q, 2)}
        </T>
        {v.rev === 1 && (
          <T x={330} y={130} size={13} bold color={C.red}>
            {Math.abs(q - KHI) < 0.5 ? 'Q = K，已達平衡' : q < KHI ? 'Q < K，往右' : 'Q > K，往左'}
          </T>
        )}
      </g>
    );
  },
  readout: (v) => {
    const q0 = v.h * v.i > 0 ? (v.hi * v.hi) / (v.h * v.i) : 0;
    const x = hiShift(v.h, v.i, v.hi);
    return [
      { label: '起始 Q', value: fx(q0, 2) },
      { label: '方向', value: v.rev ? (Math.abs(q0 - KHI) < 0.5 ? '已平衡' : q0 < KHI ? '往右' : '往左') : '先猜再揭曉', strong: true },
      { label: '平衡時 [HI]', value: v.rev ? `${fx(v.hi + 2 * x, 3)} M` : '先猜再揭曉' },
    ];
  },
  mistakes: [
    '把 Q 和 K 的大小關係記反。Q 小代表產物不夠，要往右多做產物。',
    '把固體或純液體寫進 Q 與 K。固體、純液體的濃度視為定值，不寫進式子。',
    '忘了係數要當指數。2HI 在式子裡要平方。',
  ],
  faq: [
    { q: 'K 很大代表什麼？', a: '平衡時產物遠多於反應物，反應幾乎進行完全。但 K 大不代表反應快，速率要看活化能。' },
    { q: 'Q 和 K 的式子一樣嗎？', a: '形式一樣。K 用平衡時的濃度，Q 用任意時刻的濃度。' },
  ],
};

/* ═════════ 選修化學Ⅲ 3：弱酸解離度與稀釋 ═════════ */

const ACIDS = [
  { n: '醋酸', Ka: 1.8e-5 },
  { n: '氫氟酸', Ka: 6.8e-4 },
];
const alpha = (Ka: number, C0: number) => (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * C0)) / (2 * C0);
const WA: Frame = { l: 300, r: 520, t: 40, b: 240, x0: -4, x1: 0, y0: 0, y1: 100 };

const weakAcid: ToolDef = {
  subject: '化學',
  slug: 'weak-acid-ionization-percent-dilution',
  title: '弱酸解離度：越稀，解離的比例越大',
  short: '拉醋酸的濃度，看 100 個分子裡有幾個解離成 H⁺ 和 CH₃COO⁻。加水稀釋時解離百分率反而變大。先猜再揭曉。',
  book: CH3,
  chapter: '酸鹼平衡',
  track: EXAM,
  seoTitle: '弱酸解離度互動圖解｜Ka、解離百分率、稀釋定律與 pH 計算',
  seoDescription:
    '以醋酸（Ka = 1.8 × 10⁻⁵）與氫氟酸為例，調整濃度看 100 個分子中有多少解離，解離百分率 α ≈ √(Ka ÷ C) 隨稀釋變大，但 [H⁺] 仍下降、pH 上升。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '0.1 M 醋酸大約 1.3% 解離。加水稀釋成 0.001 M，解離百分率會變大還是變小？',
  guess: { prompt: '醋酸加水稀釋，解離百分率？', options: ['變大', '變小', '不變'], answer: 0, reveal: 'rev' },
  params: [
    { key: 'lc', label: '濃度 log C', min: -4, max: 0, step: 0.05, fmt: (n) => `${fx(10 ** n, n < -2 ? 5 : 3)} M` },
    { key: 'a', label: '酸', min: 0, max: 1, step: 1, smooth: false, ticks: [0, 1], tickLabel: (n) => ACIDS[n].n, fmt: (n) => ACIDS[n].n },
    rev,
  ],
  steps: [
    { title: '先猜', text: '0.1 M 醋酸，100 個分子大約只有 1 個解離。先選答案。', values: { lc: -1, a: 0, rev: 0 } },
    { title: '稀釋 100 倍', text: '0.001 M 時約 13% 解離。分子之間距離變大，H⁺ 和 CH₃COO⁻ 不容易再結合回去，比例變大。', values: { lc: -3, a: 0, rev: 1 } },
    { title: '[H⁺] 還是變小', text: '解離比例變大，但總濃度小了 100 倍，[H⁺] 從 1.3 × 10⁻³ 降到 1.3 × 10⁻⁴，pH 從 2.9 升到 3.9。', values: { lc: -3, a: 0, rev: 1 } },
    { title: '換氫氟酸', text: 'Ka 比較大，同濃度下解離得比較多，酸性比較強，但仍是弱酸。', values: { lc: -1, a: 1, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const A = ACIDS[v.a];
    const C0 = 10 ** v.lc;
    const al = alpha(A.Ka, C0);
    const nIon = Math.round(al * 100);
    const pts: [number, number][] = [];
    for (let l = -4; l <= 0.001; l += 0.05) pts.push([X(WA, l), Y(WA, Math.min(alpha(A.Ka, 10 ** l) * 100, 100))]);
    return (
      <g>
        {Array.from({ length: 100 }, (_, k) => {
          const x = 30 + (k % 10) * 24;
          const y = 50 + Math.floor(k / 10) * 24;
          return k < nIon ? (
            <g key={k}>
              <circle cx={x - 4} cy={y} r={4} fill={C.red} />
              <circle cx={x + 5} cy={y + 3} r={6} fill={C.blue} />
            </g>
          ) : (
            <circle key={k} cx={x} cy={y} r={8} fill="#b9c2cc" />
          );
        })}
        <T x={30} y={30} bold>
          100 個 {A.n} 分子
        </T>
        <circle cx={40} cy={290} r={6} fill="#b9c2cc" />
        <T x={50} y={294} size={11}>
          未解離
        </T>
        <circle cx={110} cy={290} r={4} fill={C.red} />
        <T x={118} y={294} size={11}>
          H⁺
        </T>
        <circle cx={150} cy={290} r={6} fill={C.blue} />
        <T x={160} y={294} size={11}>
          酸根
        </T>
        <Axes F={WA} xt={[-4, -3, -2, -1, 0]} yt={[0, 25, 50, 75, 100]} xl="log C" yl="解離百分率（%）" />
        {v.rev === 1 && <polyline points={polyline(pts)} fill="none" stroke={C.blue} strokeWidth={2.2} />}
        <circle cx={r1(X(WA, v.lc))} cy={r1(Y(WA, al * 100))} r={6} fill={C.accent} />
      </g>
    );
  },
  readout: (v) => {
    const A = ACIDS[v.a];
    const C0 = 10 ** v.lc;
    const al = alpha(A.Ka, C0);
    return [
      { label: '解離百分率', value: v.rev || v.lc === -1 ? `${fx(al * 100, 2)}%` : '先猜再揭曉', strong: true },
      { label: '[H⁺]', value: `${sci(al * C0)} M` },
      { label: 'pH', value: fx(-Math.log10(al * C0), 2) },
    ];
  },
  mistakes: [
    '以為稀釋後解離度變大，酸性就變強。解離比例變大，但 [H⁺] 還是變小，pH 上升。',
    '把解離度近似 √(Ka ÷ C) 用在很稀的溶液。解離度超過 5% 時近似誤差變大，要解一元二次方程式。',
    '以為弱酸就是稀的酸。強弱看解離程度（Ka），濃稀看濃度，兩件事分開。',
  ],
  faq: [
    { q: '解離百分率怎麼近似？', a: '解離不多時，α ≈ √(Ka ÷ C)，[H⁺] ≈ √(Ka × C)。' },
    { q: 'Ka 會隨濃度改變嗎？', a: '不會。Ka 只隨溫度改變，濃度改變的是解離百分率。' },
  ],
};

/* ═════════ 選修化學Ⅲ 4：緩衝溶液 ═════════ */

const BF: Frame = { l: 60, r: 340, t: 30, b: 250, x0: -12, x1: 12, y0: 0, y1: 14 };
/** 100 mL 溶液的 pH（電荷平衡二分法）：ca 為醋酸總量 mmol、na0 為原有 Na⁺ mmol；x > 0 加 NaOH、x < 0 加 HCl（mmol） */
function mixPH(ca: number, na0: number, x: number) {
  const Ca = ca / 100;
  const Na = (na0 + Math.max(x, 0)) / 100;
  const Cl = Math.max(-x, 0) / 100;
  let lo = 0;
  let hi = 14;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    const h = 10 ** -m;
    const f = h + Na - 1e-14 / h - (Ca * 1.8e-5) / (1.8e-5 + h) - Cl;
    if (f > 0) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}
const bufPH = (x: number) => mixPH(20, 10, x);
const waterPH = (x: number) => mixPH(0, 0, x);

const buffer: ToolDef = {
  subject: '化學',
  slug: 'buffer-solution-acetic-acid-acetate-ph',
  title: '緩衝溶液：加了酸，pH 幾乎不動',
  short: '在醋酸和醋酸鈉的緩衝溶液、以及純水裡，各加入同樣多的鹽酸或氫氧化鈉。按播放看兩條 pH 曲線差多少。先猜再揭曉。',
  book: CH3,
  chapter: '酸鹼平衡',
  track: EXAM,
  seoTitle: '緩衝溶液互動圖解｜醋酸與醋酸鈉，加入強酸強鹼 pH 變化很小',
  seoDescription:
    '比較 100 mL 緩衝溶液（醋酸、醋酸鈉各 0.1 M）與 100 mL 純水，加入相同莫耳數的強酸或強鹼後的 pH：純水立刻跳到 2 或 12，緩衝溶液只在 pKa = 4.74 附近小幅移動，直到緩衝能力用盡。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '100 mL 的醋酸、醋酸鈉各 0.1 M 緩衝溶液，加入 5 mmol 鹽酸，pH 會從 4.74 掉到多少？',
  guess: { prompt: '加入 5 mmol 鹽酸後，緩衝溶液 pH 約？', options: ['掉很多，約 1.3', '只掉一點，約 4.3', '完全不變'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'x', label: '加入（mmol，負為 HCl、正為 NaOH）', min: -12, max: 12, step: 0.1, play: 8, fmt: (n) => (n < 0 ? `HCl ${fx(-n, 1)}` : n > 0 ? `NaOH ${fx(n, 1)}` : '0') },
    rev,
  ],
  steps: [
    { title: '先猜', text: '緩衝溶液含 CH₃COOH、CH₃COO⁻ 各 10 mmol，pH = pKa = 4.74。加入 5 mmol HCl。先選答案。', values: { x: -5, rev: 0 } },
    { title: 'CH₃COO⁻ 吃掉 H⁺', text: 'H⁺ + CH₃COO⁻ → CH₃COOH。比例從 10 : 10 變成 15 : 5，pH = 4.74 + log(5/15) ≈ 4.26。純水加 5 mmol HCl 則是 pH 1.3。', values: { x: -5, rev: 1 } },
    { title: '加鹼也一樣', text: 'OH⁻ 被 CH₃COOH 中和，加 5 mmol NaOH，pH 只升到 5.22。', values: { x: 5, rev: 1 } },
    { title: '緩衝能力用完', text: '加超過 10 mmol，醋酸根或醋酸用完了，pH 就像純水一樣大跳。', values: { x: -11, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const pb: [number, number][] = [];
    const pw: [number, number][] = [];
    for (let x = -12; x <= 12.001; x += 0.1) {
      pb.push([X(BF, x), Y(BF, clamp(bufPH(x), 0, 14))]);
      pw.push([X(BF, x), Y(BF, clamp(waterPH(x), 0, 14))]);
    }
    const b = clamp(bufPH(v.x), 0, 14);
    const w = clamp(waterPH(v.x), 0, 14);
    const ha = clamp(10 - v.x, 0, 20);
    const am = clamp(10 + v.x, 0, 20);
    return (
      <g>
        <Axes F={BF} xt={[-10, -5, 0, 5, 10]} yt={[0, 2, 4, 6, 7, 8, 10, 12, 14]} xl="← HCl　加入量（mmol）　NaOH →" yl="pH" xf={(n) => String(Math.abs(n))} />
        {v.rev === 1 && <polyline points={polyline(pw)} fill="none" stroke={C.red} strokeWidth={2} />}
        {v.rev === 1 && <polyline points={polyline(pb)} fill="none" stroke={C.blue} strokeWidth={2.6} />}
        <circle cx={r1(X(BF, v.x))} cy={r1(Y(BF, b))} r={6} fill={C.blue} />
        {v.rev === 1 && <circle cx={r1(X(BF, v.x))} cy={r1(Y(BF, w))} r={6} fill={C.red} />}
        <Flask x={410} y={60} w={80} fill={indColor(2, b)} />
        <Flask x={490} y={150} w={60} fill={indColor(2, w)} />
        <T x={410} y={150} anchor="middle" size={11} color={C.blue} bold>
          緩衝 pH {v.rev ? fx(b, 2) : '?'}
        </T>
        <T x={490} y={225} anchor="middle" size={11} color={C.red} bold>
          純水 pH {v.rev ? fx(w, 2) : '?'}
        </T>
        <rect x={370} y={r1(280 - ha * 2.5)} width={40} height={r1(ha * 2.5)} fill={C.muted} />
        <rect x={420} y={r1(280 - am * 2.5)} width={40} height={r1(am * 2.5)} fill={C.green} />
        <T x={390} y={296} anchor="middle" size={10}>
          CH₃COOH
        </T>
        <T x={440} y={296} anchor="middle" size={10}>
          CH₃COO⁻
        </T>
        <T x={390} y={276 - ha * 2.5} anchor="middle" size={10} bold>
          {fx(ha, 1)}
        </T>
        <T x={440} y={276 - am * 2.5} anchor="middle" size={10} bold>
          {fx(am, 1)}
        </T>
      </g>
    );
  },
  readout: (v) => [
    { label: '緩衝溶液 pH', value: v.rev ? fx(bufPH(v.x), 2) : '先猜再揭曉', strong: true },
    { label: '純水 pH', value: v.rev ? fx(waterPH(v.x), 2) : '先猜再揭曉' },
    { label: '公式', value: 'pH = pKa + log([CH₃COO⁻] ÷ [CH₃COOH])' },
  ],
  mistakes: [
    '以為緩衝溶液 pH 完全不變。只是變化很小，加入量接近緩衝成分的量時就撐不住。',
    '以為強酸加強酸鹽也能當緩衝。緩衝溶液要弱酸和它的共軛鹼（或弱鹼和它的共軛酸）。',
    '代公式時用了加入前的濃度。要先算中和後各成分剩多少，再代入。',
  ],
  faq: [
    { q: '人體血液的緩衝系統是什麼？', a: '主要是碳酸與碳酸氫根（H₂CO₃／HCO₃⁻），讓血液 pH 維持在 7.35 到 7.45。' },
    { q: '什麼時候緩衝能力最好？', a: '弱酸和共軛鹼濃度相等時（pH = pKa），往兩邊都能抵抗；總濃度越高，能吸收的酸鹼越多。' },
  ],
};

/* ═════════ 選修化學Ⅲ 5：弱酸強鹼滴定 ═════════ */

const WT: Frame = { l: 260, r: 520, t: 30, b: 250, x0: 0, x1: 50, y0: 0, y1: 14 };
const KA = 1.8e-5;

const weakTitration: ToolDef = {
  subject: '化學',
  slug: 'weak-acid-strong-base-titration-half-equivalence',
  title: '弱酸滴定：半當量點 pH 剛好等於 pKa',
  short: '用氫氧化鈉滴定醋酸，按播放看滴定曲線。半當量點 pH = pKa、當量點 pH 大於 7。換指示劑看甲基橙為什麼不能用。',
  book: CH3,
  chapter: '酸鹼平衡',
  track: EXAM,
  seoTitle: '弱酸強鹼滴定曲線互動圖解｜半當量點 pH = pKa、當量點偏鹼、指示劑選擇',
  seoDescription:
    '0.1 M NaOH 滴定 25 mL 0.1 M 醋酸：起點 pH 2.9、緩衝區平緩、半當量點 pH = pKa = 4.74、當量點 pH 約 8.7。比較酚酞與甲基橙的變色範圍，看為什麼弱酸滴定要用酚酞。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '加到當量點的一半（12.5 mL）時，pH 是多少？為什麼可以用這一點量出 Ka？',
  guess: { prompt: '半當量點（12.5 mL）時 pH？', options: ['7', '等於 pKa，約 4.74', '約 1'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'v', label: '加入 NaOH（mL）', min: 0, max: 50, step: 0.1, play: 10, fmt: (n) => fx(n, 1) },
    { key: 'i', label: '指示劑', min: 0, max: 1, step: 1, smooth: false, ticks: [0, 1], tickLabel: (n) => IND[n].n, fmt: (n) => IND[n].n },
    rev,
  ],
  steps: [
    { title: '先猜', text: '25 mL 0.1 M 醋酸，用 0.1 M NaOH 滴定。當量點在 25 mL，一半是 12.5 mL。先選答案。', values: { v: 12.5, i: 0, rev: 0 } },
    { title: '半當量點', text: '一半的醋酸變成醋酸根，[CH₃COOH] = [CH₃COO⁻]，pH = pKa + log 1 = 4.74。從曲線讀這點就能求 Ka。', values: { v: 12.5, i: 0, rev: 1 } },
    { title: '當量點偏鹼', text: '25 mL 時溶液只剩醋酸鈉，CH₃COO⁻ 水解產生 OH⁻，pH 約 8.7。', values: { v: 25, i: 0, rev: 1 } },
    { title: '甲基橙不能用', text: '甲基橙在 pH 3.1 到 4.4 就變色，落在緩衝區，離當量點還很遠。弱酸滴定要選酚酞。', values: { v: 6, i: 1, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const ph = titrPH(0.1, 25, 0.1, Math.max(v.v, 0.001), KA);
    const pts: [number, number][] = [];
    const sp: [number, number][] = [];
    for (let x = 0.05; x <= 50.001; x += 0.25) {
      pts.push([X(WT, x), Y(WT, titrPH(0.1, 25, 0.1, x, KA))]);
      sp.push([X(WT, x), Y(WT, titrPH(0.1, 25, 0.1, x, Infinity))]);
    }
    const I = IND[v.i];
    return (
      <g>
        <Flask x={120} y={110} w={130} fill={indColor(v.i, ph)} />
        <T x={120} y={255} anchor="middle" size={11} color={C.muted}>
          醋酸 25 mL 0.1 M ＋ {I.n}
        </T>
        <line x1={120} y1={30} x2={120} y2={100} stroke={C.axis} strokeWidth={4} />
        <Axes F={WT} xt={[0, 12.5, 25, 37.5, 50]} yt={[0, 2, 4, 4.74, 7, 8.7, 10, 12, 14]} xl="加入 NaOH（mL）" yl="pH" yf={(n) => (n === 4.74 ? 'pKa' : n === 8.7 ? '' : String(n))} />
        <rect x={WT.l} y={r1(Y(WT, I.hi))} width={WT.r - WT.l} height={r1(Y(WT, I.lo) - Y(WT, I.hi))} fill={indColor(v.i, (I.lo + I.hi) / 2)} opacity={0.18} />
        {v.rev === 1 && <polyline points={polyline(sp)} fill="none" stroke={C.muted} strokeDasharray="4 3" strokeWidth={1.4} />}
        <polyline points={polyline(v.rev ? pts : pts.filter(([x]) => x <= X(WT, v.v) + 0.1))} fill="none" stroke={C.blue} strokeWidth={2.4} />
        {v.rev === 1 && (
          <g>
            <line x1={r1(X(WT, 12.5))} y1={r1(Y(WT, 4.74))} x2={r1(X(WT, 12.5))} y2={WT.b} stroke={C.green} strokeDasharray="3 3" />
            <line x1={WT.l} y1={r1(Y(WT, 4.74))} x2={r1(X(WT, 12.5))} y2={r1(Y(WT, 4.74))} stroke={C.green} strokeDasharray="3 3" />
            <T x={X(WT, 13.5)} y={Y(WT, 4.74) + 16} size={10} color={C.green} bold>
              半當量點
            </T>
            <T x={X(WT, 38)} y={Y(WT, 2.5)} size={10} color={C.muted}>
              虛線：強酸對照
            </T>
          </g>
        )}
        <circle cx={r1(X(WT, v.v))} cy={r1(Y(WT, ph))} r={6} fill={C.accent} />
      </g>
    );
  },
  readout: (v) => {
    const ph = titrPH(0.1, 25, 0.1, Math.max(v.v, 0.001), KA);
    const I = IND[v.i];
    return [
      { label: 'pH', value: v.rev || v.v !== 12.5 ? fx(ph, 2) : '先猜再揭曉', strong: true },
      { label: `${I.n}顏色`, value: ph < I.lo ? I.ra : ph > I.hi ? I.rb : '變色中' },
      { label: '這一刻的溶液', value: v.v < 0.05 ? '只有醋酸' : v.v < 24.95 ? '醋酸＋醋酸根（緩衝溶液）' : v.v < 25.05 ? '醋酸鈉（當量點）' : '醋酸鈉＋過量 NaOH' },
    ];
  },
  mistakes: [
    '以為所有當量點 pH 都是 7。弱酸強鹼的當量點因為共軛鹼水解而偏鹼。',
    '以為弱酸用的鹼比較少。當量點只看酸的莫耳數，同濃度同體積的醋酸和鹽酸需要一樣多的 NaOH。',
    '把半當量點和當量點搞混。半當量點 pH = pKa，當量點才是剛好中和。',
  ],
  faq: [
    { q: '為什麼滴定曲線前段比強酸平緩？', a: '加入的 OH⁻ 生成醋酸根，溶液變成醋酸／醋酸根緩衝溶液，pH 變化被抑制。' },
    { q: '弱鹼用強酸滴定要選哪種指示劑？', a: '當量點偏酸（約 pH 5），要選甲基紅或甲基橙這類在酸性區變色的指示劑。' },
  ],
};

export const CHEM_B_TOOLS: ToolDef[] = [vsepr, aufbau, activation, order, hbond, leChatelier, qvk, weakAcid, buffer, weakTitration];
export { sup as chemSup, sci as chemSci };
