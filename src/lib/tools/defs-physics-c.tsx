import type { ToolDef, Values } from './types';
import { C } from './types';
import { fx, clamp, X, Y, Handle, polyline, type Frame } from './defs-math-chapters';
import { T, r1, rev } from './defs-earth';
import { Arrow, waveColor, rng } from './defs-physics-a';

/* 物理互動圖解（三）：選修物理Ⅳ 電磁現象一、選修物理Ⅴ 電磁現象二與量子現象，各 5 支。 */

const P4 = '選修物理Ⅳ';
const P5 = '選修物理Ⅴ';
const EXAM = '分科測驗';

/* ═════════ 選修物理Ⅳ 1：兩個點電荷的電力線 ═════════ */

function fieldLines(qs: { x: number; y: number; q: number }[]) {
  const lines: [number, number][][] = [];
  const E = (x: number, y: number) => {
    let ex = 0;
    let ey = 0;
    for (const c of qs) {
      const dx = x - c.x;
      const dy = y - c.y;
      const r2 = dx * dx + dy * dy + 1;
      const r = Math.sqrt(r2);
      ex += (c.q * dx) / (r2 * r);
      ey += (c.q * dy) / (r2 * r);
    }
    return [ex, ey];
  };
  for (const c of qs) {
    if (c.q <= 0) continue;
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2 + 0.1;
      let x = c.x + 12 * Math.cos(a);
      let y = c.y + 12 * Math.sin(a);
      const pts: [number, number][] = [[x, y]];
      for (let i = 0; i < 160; i++) {
        const [ex, ey] = E(x, y);
        const m = Math.hypot(ex, ey) || 1;
        x += (ex / m) * 4;
        y += (ey / m) * 4;
        if (i % 2 === 1) pts.push([x, y]);
        if (x < 0 || x > 540 || y < 0 || y > 300) break;
        if (qs.some((o) => o.q < 0 && Math.hypot(x - o.x, y - o.y) < 10)) break;
      }
      lines.push(pts);
    }
  }
  return lines;
}

const efield: ToolDef = {
  subject: '物理',
  slug: 'electric-field-lines-two-point-charges',
  title: '電力線：兩個電荷的電場長什麼樣',
  short: '拖兩個點電荷，電力線即時重畫。切換同號或異號，看電力線從正電荷出發、終止在負電荷，同號中間有電場為零的點。',
  book: P4,
  chapter: '電場',
  track: EXAM,
  seoTitle: '電力線互動圖解｜兩個點電荷的電場，同號相斥、異號相吸，電場為零的位置',
  seoDescription:
    '電力線從正電荷出發、終止於負電荷，越密電場越強。拖動兩個點電荷並切換同號或異號，即時畫出電力線，找出兩個等量同號電荷連線中點電場為零。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '兩個等量正電荷，連線中點的電場是多少？如果其中一個換成負電荷呢？',
  guess: { prompt: '兩個等量正電荷，連線中點的電場？', options: ['零', '指向其中一個電荷', '垂直連線向上'], answer: 0, reveal: 'rev' },
  params: [
    { key: 'x1', label: '甲電荷 x', min: 30, max: 510, step: 1, hidden: true },
    { key: 'y1', label: '甲電荷 y', min: 30, max: 270, step: 1, hidden: true },
    { key: 'x2', label: '乙電荷 x', min: 30, max: 510, step: 1, hidden: true },
    { key: 'y2', label: '乙電荷 y', min: 30, max: 270, step: 1, hidden: true },
    { key: 'neg', label: '乙是負電荷', min: 0, max: 1, step: 1, kind: 'toggle' },
    rev,
  ],
  steps: [
    { title: '先猜', text: '甲、乙都是 +q，相距一段距離。先選答案。', values: { x1: 180, y1: 150, x2: 360, y2: 150, neg: 0, rev: 0 } },
    { title: '同號：中間是空的', text: '兩邊的電力線互相推開，中點附近沒有電力線，電場剛好抵消為零。', values: { x1: 180, y1: 150, x2: 360, y2: 150, neg: 0, rev: 1 } },
    { title: '異號：從正到負', text: '乙換成 −q，電力線從甲出發、彎過去終止在乙，連線中點電場最強之一，方向由正指向負。', values: { x1: 180, y1: 150, x2: 360, y2: 150, neg: 1, rev: 1 } },
    { title: '靠近一點', text: '拖近兩個電荷，中間的電力線變密，電場變強。', values: { x1: 220, y1: 150, x2: 320, y2: 150, neg: 1, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const qs = [
      { x: v.x1, y: v.y1, q: 1 },
      { x: v.x2, y: v.y2, q: v.neg ? -1 : 1 },
    ];
    const lines = fieldLines(qs);
    const mx = (v.x1 + v.x2) / 2;
    const my = (v.y1 + v.y2) / 2;
    return (
      <g>
        {lines.map((l, i) => (
          <polyline key={i} points={polyline(l)} fill="none" stroke={C.blue} strokeWidth={1.3} opacity={0.75} />
        ))}
        {v.rev === 1 && !v.neg && <circle cx={r1(mx)} cy={r1(my)} r={6} fill="none" stroke={C.green} strokeWidth={2} />}
        {qs.map((c, i) => (
          <g key={i}>
            <circle cx={r1(c.x)} cy={r1(c.y)} r={13} fill={c.q > 0 ? C.red : C.blue} />
            <T x={c.x} y={c.y + 5} anchor="middle" color="#ffffff" size={15} bold>
              {c.q > 0 ? '+' : '−'}
            </T>
          </g>
        ))}
        <Handle x={r1(v.x1)} y={r1(v.y1) - 24} />
        <Handle x={r1(v.x2)} y={r1(v.y2) - 24} />
      </g>
    );
  },
  readout: (v) => {
    const d = Math.hypot(v.x2 - v.x1, v.y2 - v.y1);
    return [
      { label: '兩電荷', value: v.neg ? '異號：互相吸引' : '同號：互相排斥', strong: true },
      { label: '距離', value: `${fx(d / 60, 2)} 單位（距離變一半，彼此的力變 4 倍）` },
      { label: '同號中點', value: v.rev ? '電場為零：兩邊大小相等、方向相反' : '先猜再揭曉', strong: true },
    ];
  },
  onDrag: (px, py, v, start): Values | null => {
    if (start) return { _g: Math.hypot(px - v.x1, py - v.y1 + 24) < Math.hypot(px - v.x2, py - v.y2 + 24) ? 0 : 1 };
    const x = Math.round(clamp(px, 30, 510));
    const y = Math.round(clamp(py + 24, 30, 270));
    return v._g === 0 ? { x1: x, y1: y } : { x2: x, y2: y };
  },
  dragHint: '拖兩個電荷上方的橘點移動電荷',
  mistakes: [
    '以為電力線會相交。任一點的電場只有一個方向，電力線不會相交。',
    '以為電荷會沿著電力線運動。電力線是受力方向，有初速時軌跡不一定沿電力線。',
    '以為同號電荷中點電位也是零。電場為零的地方電位不一定為零，兩個正電荷中點電位是正的。',
  ],
  faq: [
    { q: '電力線疏密代表什麼？', a: '越密代表電場越強。點電荷附近最密，離開越遠越稀。' },
    { q: '電場和庫侖力的關係？', a: '電場 E 是單位正電荷受的力，電荷 q 在電場中受力 F = qE。點電荷的電場 E = ⟦kQ|r²⟧。' },
  ],
};

/* ═════════ 選修物理Ⅳ 2：電子在平行板間偏轉 ═════════ */

const PP = { x0: 90, x1: 330, y: 150, gap: 120 };

const deflect: ToolDef = {
  subject: '物理',
  slug: 'electron-deflection-parallel-plates-parabola',
  title: '電子穿過平行電板：走拋物線',
  short: '拉電壓和電子速度，看電子在電板間被往正極拉、畫出拋物線。速度變 2 倍，偏移只剩四分之一。先猜再揭曉。',
  book: P4,
  chapter: '電場',
  track: EXAM,
  seoTitle: '電子在平行板電場偏轉互動圖解｜均勻電場 E = V/d，類拋體運動，偏移量與速度平方成反比',
  seoDescription:
    '電子水平射入平行電板之間的均勻電場，水平等速、垂直方向等加速度，軌跡是拋物線，類似拋體運動。拉動電壓與入射速度，看偏移量怎麼變。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '電子水平射入平行電板，速度變 2 倍，出口處往上偏的距離變成幾倍？',
  guess: { prompt: '電子速度變 2 倍，偏移量變成？', options: ['2 倍', '一半', '四分之一', '不變'], answer: 2, reveal: 'rev' },
  params: [
    { key: 'V', label: '電板電壓（V）', min: 0, max: 200, step: 10 },
    { key: 'u', label: '電子速度（相對）', min: 1, max: 3, step: 0.1 },
    { key: 'flip', label: '上板改成負極', min: 0, max: 1, step: 1, kind: 'toggle' },
    rev,
  ],
  steps: [
    { title: '先猜', text: '上板正極、下板負極，電壓 100 V，電子以速度 1.5 射入。先選答案。', values: { V: 100, u: 1.5, flip: 0, rev: 0 } },
    { title: '往正極彎', text: '電子帶負電，受力方向和電場相反，往正極（上板）偏，水平速度不變，畫出拋物線。', values: { V: 100, u: 1.5, flip: 0, rev: 1 } },
    { title: '速度 2 倍', text: '通過電板的時間變一半，偏移量 ∝ 時間平方，剩 ⟦1|4⟧。', values: { V: 100, u: 3, flip: 0, rev: 1 } },
    { title: '電壓 2 倍', text: '電場、加速度都變 2 倍，偏移量也變 2 倍。', values: { V: 200, u: 1.5, flip: 0, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const k = (v.V / 100) * 0.001 * (v.flip ? -1 : 1);
    const L = PP.x1 - PP.x0;
    const pts: [number, number][] = [[20, PP.y]];
    let hit = false;
    let lastX = PP.x0;
    let lastY = PP.y;
    for (let i = 0; i <= 60; i++) {
      const x = (i / 60) * L;
      const y = PP.y - (k * x * x) / (v.u * v.u);
      if (Math.abs(y - PP.y) > PP.gap / 2 - 4) {
        hit = true;
        break;
      }
      pts.push([PP.x0 + x, y]);
      lastX = PP.x0 + x;
      lastY = y;
    }
    if (!hit) {
      const slope = (-2 * k * L) / (v.u * v.u);
      pts.push([530, lastY + slope * (530 - lastX)]);
    }
    const dy = (k * L * L) / (v.u * v.u);
    return (
      <g>
        <rect x={PP.x0} y={PP.y - PP.gap / 2 - 10} width={PP.x1 - PP.x0} height={10} fill={v.flip ? C.blue : C.red} />
        <rect x={PP.x0} y={PP.y + PP.gap / 2} width={PP.x1 - PP.x0} height={10} fill={v.flip ? C.red : C.blue} />
        <T x={PP.x0 - 8} y={PP.y - PP.gap / 2} anchor="end" size={13} color={v.flip ? C.blue : C.red} bold>
          {v.flip ? '−' : '+'}
        </T>
        <T x={PP.x0 - 8} y={PP.y + PP.gap / 2 + 10} anchor="end" size={13} color={v.flip ? C.red : C.blue} bold>
          {v.flip ? '+' : '−'}
        </T>
        {[0, 1, 2, 3, 4].map((i) =>
          v.V > 0 ? <Arrow key={i} x1={PP.x0 + 30 + i * 48} y1={v.flip ? PP.y + 50 : PP.y - 50} x2={PP.x0 + 30 + i * 48} y2={v.flip ? PP.y - 50 : PP.y + 50} col="#d8b4b4" w={1.2} /> : null,
        )}
        <polyline points={polyline(pts)} fill="none" stroke={C.accent} strokeWidth={2.5} />
        <circle cx={20} cy={PP.y} r={6} fill={C.navy} />
        <T x={20} y={PP.y + 22} anchor="middle" size={11}>
          電子
        </T>
        <T x={350} y={40} size={12} color={hit ? C.red : C.navy} bold>
          {hit ? '撞到電板了' : `出口偏移 ${fx(Math.abs(dy) / 10, 2)} 格`}
        </T>
      </g>
    );
  },
  readout: (v) => {
    const rel = (v.V / 100) / (v.u * v.u);
    return [
      { label: '偏移量（以 100 V、速度 1 為 1）', value: `⟦${fx(v.V, 0)} ÷ 100|${fx(v.u, 1)}²⟧ = ${fx(rel, 3)}`, strong: true },
      { label: '偏轉方向', value: `往${v.flip ? '下' : '上'}（電子往正極偏）` },
      { label: '速度 2 倍', value: v.rev ? '偏移變四分之一' : '先猜再揭曉', strong: true },
    ];
  },
  mistakes: [
    '以為電子順著電場方向偏。電子帶負電，受力和電場方向相反，往正極偏。',
    '以為偏移量和速度成反比。通過時間和速度成反比，偏移量 ∝ 時間平方，所以和速度平方成反比。',
    '離開電板後還畫成曲線。出了電場不再受力，沿出口時的速度方向直線前進。',
  ],
  faq: [
    { q: '平行板間的電場怎麼算？', a: '均勻電場 E = ⟦V|d⟧，d 是兩板距離。電子受力 F = eE，加速度 a = ⟦eE|m⟧。' },
    { q: '這跟示波器、陰極射線管有什麼關係？', a: '舊式電視和示波器就是用兩組平行板控制電子束上下左右偏轉，打在螢光幕上畫出圖形。' },
  ],
};

/* ═════════ 選修物理Ⅳ 3：帶電粒子在磁場中做圓周運動 ═════════ */

const MB = { x0: 120, y0: 150 };

const magCircle: ToolDef = {
  subject: '物理',
  slug: 'charged-particle-magnetic-field-circular-motion',
  title: '帶電粒子在磁場中繞圓圈',
  short: '按播放看粒子在穿入紙面的磁場中轉彎。拉速度和磁場，半徑 r = mv/qB；切換電荷正負看轉的方向相反。先猜再揭曉。',
  book: P4,
  chapter: '電流的磁效應與磁力',
  track: EXAM,
  seoTitle: '帶電粒子在磁場中運動互動圖解｜勞侖茲力提供向心力，r = mv/qB，週期與速度無關',
  seoDescription:
    '帶電粒子垂直射入均勻磁場，磁力永遠垂直速度，提供向心力做等速圓周運動，半徑 r = mv/qB。拉動速度與磁場、切換電荷正負，播放軌跡。週期 T = 2πm/qB 與速度無關。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '質子在均勻磁場中做圓周運動。速度變 2 倍，半徑和週期各變成幾倍？',
  guess: { prompt: '速度變 2 倍，半徑和週期？', options: ['半徑 2 倍、週期不變', '半徑 2 倍、週期 2 倍', '半徑不變、週期一半'], answer: 0, reveal: 'rev' },
  params: [
    { key: 't', label: '時間', min: 0, max: 1, step: 0.005, play: 6 },
    { key: 'u', label: '速度', min: 1, max: 3, step: 0.5 },
    { key: 'B', label: '磁場強度', min: 1, max: 3, step: 0.5 },
    { key: 'neg', label: '改成負電荷', min: 0, max: 1, step: 1, kind: 'toggle' },
    rev,
  ],
  steps: [
    { title: '先猜', text: '磁場穿入紙面（×），正電荷往右射入。先選答案。', values: { t: 0.15, u: 1, B: 2, neg: 0, rev: 0 } },
    { title: '往上轉', text: '用右手：四指指速度、彎向磁場，拇指是 v × B 方向，正電荷受力向上，逆時針繞圈。', values: { t: 0.5, u: 1, B: 2, neg: 0, rev: 1 } },
    { title: '速度 2 倍', text: '半徑 r = ⟦mv|qB⟧ 變 2 倍，但周長也變 2 倍，繞一圈時間不變。', values: { t: 0.5, u: 2, B: 2, neg: 0, rev: 1 } },
    { title: '負電荷', text: '電子受力方向相反，往下轉、順時針繞圈。', values: { t: 0.5, u: 1, B: 2, neg: 1, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const R = (v.u / v.B) * 70;
    const s = v.neg ? -1 : 1;
    const cx = MB.x0;
    const cy = MB.y0 - s * R;
    const th = v.t * 2 * Math.PI;
    const pts: [number, number][] = [];
    for (let i = 0; i <= 100; i++) {
      const a = (i / 100) * th;
      pts.push([cx + R * Math.sin(a), cy + s * R * Math.cos(a)]);
    }
    const px = cx + R * Math.sin(th);
    const py = cy + s * R * Math.cos(th);
    const vx = Math.cos(th);
    const vy = -s * Math.sin(th);
    return (
      <g>
        {Array.from({ length: 10 }, (_, i) =>
          Array.from({ length: 6 }, (_, j) => (
            <T key={`${i}-${j}`} x={30 + i * 52} y={34 + j * 50} anchor="middle" size={12} color="#c9c4bb">
              ×
            </T>
          )),
        )}
        <circle cx={r1(cx)} cy={r1(cy)} r={r1(R)} fill="none" stroke={C.grid} strokeDasharray="4 4" />
        <polyline points={polyline(pts)} fill="none" stroke={C.accent} strokeWidth={2.5} />
        <Arrow x1={px} y1={py} x2={px + vx * 40} y2={py + vy * 40} col={C.green} label="v" />
        <Arrow x1={px} y1={py} x2={px + ((cx - px) / R) * 36} y2={py + ((cy - py) / R) * 36} col={C.red} label="F" lx={-16} />
        <circle cx={r1(px)} cy={r1(py)} r={9} fill={v.neg ? C.blue : C.red} />
        <T x={px} y={py + 4} anchor="middle" color="#ffffff" size={12} bold>
          {v.neg ? '−' : '+'}
        </T>
        <T x={520} y={290} anchor="end" size={11} color={C.muted}>
          × 表示磁場穿入紙面
        </T>
      </g>
    );
  },
  readout: (v) => [
    { label: '半徑', value: `r = ⟦mv|qB⟧ ∝ ⟦${fx(v.u, 1)}|${fx(v.B, 1)}⟧ = ${fx(v.u / v.B, 2)}`, strong: true },
    { label: '週期', value: `T = ⟦2πm|qB⟧，只和 B 有關（∝ ⟦1|${fx(v.B, 1)}⟧）` },
    { label: '速度 2 倍', value: v.rev ? '半徑 2 倍、週期不變' : '先猜再揭曉', strong: true },
  ],
  mistakes: [
    '以為磁力會讓粒子加速。磁力永遠垂直速度，不作功，速率不變，只改變方向。',
    '負電荷也用右手直接判斷。負電荷的受力方向和右手判斷的結果相反。',
    '以為速度越快繞一圈越快。半徑和速度成正比，週期 T = ⟦2πm|qB⟧ 和速度無關。',
  ],
  faq: [
    { q: '迴旋加速器怎麼利用這件事？', a: '因為週期和速度無關，可以用固定頻率的交流電，每半圈加速一次，粒子越跑越快、半徑越來越大。' },
    { q: '質譜儀怎麼分辨不同粒子？', a: '速度相同的粒子進入磁場，r = ⟦mv|qB⟧，質量越大半徑越大，打在不同位置。' },
  ],
};

/* ═════════ 選修物理Ⅳ 4：串聯與並聯電路 ═════════ */

const circuit: ToolDef = {
  subject: '物理',
  slug: 'series-parallel-circuit-bulb-brightness',
  title: '串聯與並聯：拆掉一顆燈泡會怎樣',
  short: '切換串聯或並聯、調兩顆燈泡電阻，看電流、電壓和亮度。點燈泡把它拆掉，看另一顆還會不會亮。先猜再揭曉。',
  book: P4,
  chapter: '電流與電路',
  track: EXAM,
  seoTitle: '串聯並聯互動圖解｜歐姆定律 V = IR，燈泡亮度看功率 P = I²R，拆掉一顆會怎樣',
  seoDescription:
    '兩顆燈泡接在 12 V 電池上，切換串聯與並聯、調整電阻，看各自的電流、電壓與消耗功率（亮度）。點燈泡可以拆下，比較串聯斷路與並聯各自獨立。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '兩顆燈泡串聯接電池。拆掉其中一顆，另一顆會怎樣？如果是並聯呢？',
  guess: { prompt: '串聯時拆掉一顆，另一顆會？', options: ['熄滅', '變亮', '變暗一點', '不變'], answer: 0, reveal: 'rev' },
  params: [
    { key: 'par', label: '並聯', min: 0, max: 1, step: 1, kind: 'toggle' },
    { key: 'R1', label: '燈泡甲電阻（Ω）', min: 2, max: 12, step: 1 },
    { key: 'R2', label: '燈泡乙電阻（Ω）', min: 2, max: 12, step: 1 },
    { key: 'off', label: '拆掉燈泡乙', min: 0, max: 1, step: 1, kind: 'toggle' },
    rev,
  ],
  steps: [
    { title: '先猜', text: '兩顆 6 Ω 的燈泡串聯接 12 V。先選答案，再點燈泡乙把它拆掉。', values: { par: 0, R1: 6, R2: 6, off: 0, rev: 0 } },
    { title: '串聯：一起熄', text: '串聯只有一條路，拆掉乙電路就斷了，甲也不亮。', values: { par: 0, R1: 6, R2: 6, off: 1, rev: 1 } },
    { title: '並聯：各自獨立', text: '並聯每顆燈各有一條路，都承受 12 V。拆掉乙，甲照樣亮，亮度不變。家裡的電器都是並聯。', values: { par: 1, R1: 6, R2: 6, off: 1, rev: 1 } },
    { title: '串聯時電阻大的比較亮', text: '串聯電流相同，P = I²R，電阻大的分到較多電壓、比較亮。', values: { par: 0, R1: 3, R2: 9, off: 0, rev: 1 } },
    { title: '並聯時電阻小的比較亮', text: '並聯電壓相同，P = ⟦V²|R⟧，電阻小的電流大、比較亮。', values: { par: 1, R1: 3, R2: 9, off: 0, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const V = 12;
    let I1 = 0;
    let I2 = 0;
    if (v.par) {
      I1 = V / v.R1;
      I2 = v.off ? 0 : V / v.R2;
    } else {
      I1 = I2 = v.off ? 0 : V / (v.R1 + v.R2);
    }
    const P1 = I1 * I1 * v.R1;
    const P2 = I2 * I2 * v.R2;
    const bulb = (x: number, y: number, P: number, name: string, R: number, gone: boolean) => (
      <g>
        {!gone && <circle cx={x} cy={y} r={r1(22 + Math.min(P, 48) * 0.5)} fill="#ffe27a" opacity={r1(Math.min(P / 24, 1) * 0.8)} />}
        <circle cx={x} cy={y} r={16} fill={gone ? '#ffffff' : P > 0.1 ? '#ffd84d' : '#e3e1dc'} stroke={C.navy} strokeWidth={2} strokeDasharray={gone ? '4 3' : undefined} style={{ cursor: 'pointer' }} />
        <T x={x + 24} y={y + 30} size={11} bold>
          {name} {Math.round(R)} Ω
        </T>
        <T x={x + 24} y={y + 44} size={10} color={C.muted}>
          {gone ? '已拆下' : `${fx(P, 1)} W`}
        </T>
      </g>
    );
    return (
      <g>
        <line x1={80} y1={60} x2={80} y2={240} stroke={C.navy} strokeWidth={2} />
        <line x1={68} y1={140} x2={92} y2={140} stroke={C.navy} strokeWidth={3} />
        <line x1={74} y1={152} x2={86} y2={152} stroke={C.navy} strokeWidth={3} />
        <T x={40} y={150} anchor="middle" size={12} bold>
          12 V
        </T>
        {v.par ? (
          <g>
            <polyline points="80,60 420,60 420,240 80,240" fill="none" stroke={C.navy} strokeWidth={2} />
            <polyline points="250,60 250,240" fill="none" stroke={C.navy} strokeWidth={2} />
            {bulb(250, 150, P1, '甲', v.R1, false)}
            {bulb(420, 150, P2, '乙', v.R2, v.off === 1)}
          </g>
        ) : (
          <g>
            <polyline points="80,60 420,60 420,240 80,240" fill="none" stroke={C.navy} strokeWidth={2} />
            {bulb(250, 60, P1, '甲', v.R1, false)}
            {bulb(420, 150, P2, '乙', v.R2, v.off === 1)}
          </g>
        )}
      </g>
    );
  },
  readout: (v) => {
    const V = 12;
    if (v.par) {
      const I1 = V / v.R1;
      const I2 = v.off ? 0 : V / v.R2;
      return [
        { label: '每顆電壓', value: '都是 12 V', strong: true },
        { label: '電流', value: `甲 ${fx(I1, 2)} A、乙 ${fx(I2, 2)} A，總電流 ${fx(I1 + I2, 2)} A` },
        { label: '串聯拆一顆', value: v.rev ? '另一顆熄滅（並聯則不受影響）' : '先猜再揭曉', strong: true },
      ];
    }
    const I = v.off ? 0 : V / (v.R1 + v.R2);
    return [
      { label: '電流', value: v.off ? '斷路，電流 0' : `I = ⟦12|${fx(v.R1, 0)} + ${fx(v.R2, 0)}⟧ = ${fx(I, 2)} A`, strong: true },
      { label: '分壓', value: `甲 ${fx(I * v.R1, 2)} V、乙 ${fx(I * v.R2, 2)} V` },
      { label: '串聯拆一顆', value: v.rev ? '另一顆熄滅：電路斷了' : '先猜再揭曉', strong: true },
    ];
  },
  onDrag: (px, py, v, start): Values | null => {
    if (!start) return null;
    if (Math.hypot(px - 420, py - 150) < 26) return { off: v.off ? 0 : 1 };
    return null;
  },
  dragHint: '點燈泡乙可以拆下或裝回',
  mistakes: [
    '以為電流在經過第一顆燈泡後就用掉了。串聯電路各處電流相同，用掉的是電能（電位降）。',
    '以為並聯越多燈泡，每顆越暗。理想電池下並聯每顆電壓都相同，亮度不變，只是總電流變大。',
    '以為電阻大的燈泡一定比較暗。串聯時電阻大的反而比較亮，要看接法。',
  ],
  faq: [
    { q: '串聯、並聯的總電阻怎麼算？', a: '串聯 R = R₁ + R₂；並聯 ⟦1|R⟧ = ⟦1|R₁⟧ + ⟦1|R₂⟧，並聯總電阻比任一個都小。' },
    { q: '燈泡亮度看什麼？', a: '看消耗功率 P = IV = I²R = ⟦V²|R⟧。' },
  ],
};

/* ═════════ 選修物理Ⅳ 5：載流導線在磁場中受力 ═════════ */

const wireForce: ToolDef = {
  subject: '物理',
  slug: 'magnetic-force-current-carrying-wire-right-hand',
  title: '通電導線在磁場中受力的方向',
  short: '切換電流方向和磁場方向，看導線往哪邊被推。用右手開掌定則：四指指磁場、拇指指電流，掌心推的方向就是受力。先猜再揭曉。',
  book: P4,
  chapter: '電流的磁效應與磁力',
  track: EXAM,
  seoTitle: '載流導線磁力互動圖解｜F = ILB，右手開掌定則判斷方向，馬達的原理',
  seoDescription:
    '通電導線放在磁場中受到磁力 F = ILB sin θ。切換電流方向與磁場方向、調整電流大小，看受力方向與大小，用右手開掌定則判斷。這就是直流馬達轉動的原理。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '水平導線電流向右，磁場垂直穿出紙面。導線受力往哪個方向？',
  guess: { prompt: '電流向右、磁場穿出紙面，導線受力？', options: ['向上', '向下', '向左', '不受力'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'Ir', label: '電流向左', min: 0, max: 1, step: 1, kind: 'toggle' },
    { key: 'Bin', label: '磁場改成穿入紙面', min: 0, max: 1, step: 1, kind: 'toggle' },
    { key: 'I', label: '電流大小（A）', min: 1, max: 5, step: 1 },
    rev,
  ],
  steps: [
    { title: '先猜', text: '電流向右、磁場穿出紙面（⊙）。先選答案。', values: { Ir: 0, Bin: 0, I: 3, rev: 0 } },
    { title: '向下', text: 'F = IL × B：電流向右、磁場向你，右手四指朝你、拇指向右，掌心朝下，導線被往下推。', values: { Ir: 0, Bin: 0, I: 3, rev: 1 } },
    { title: '電流反向', text: '電流改向左，受力也反過來向上。', values: { Ir: 1, Bin: 0, I: 3, rev: 1 } },
    { title: '兩個都反向', text: '電流和磁場都反向，受力回到向下。', values: { Ir: 1, Bin: 1, I: 3, rev: 1 } },
  ],
  viewBox: [540, 280],
  render: (v) => {
    const dirI = v.Ir ? -1 : 1;
    const dirB = v.Bin ? -1 : 1;
    const up = -dirI * dirB;
    const len = 30 + v.I * 14;
    return (
      <g>
        {Array.from({ length: 9 }, (_, i) =>
          Array.from({ length: 5 }, (_, j) => (
            <T key={`${i}-${j}`} x={60 + i * 52} y={40 + j * 52} anchor="middle" size={14} color="#bdb7ad">
              {v.Bin ? '×' : '⊙'}
            </T>
          )),
        )}
        <line x1={40} y1={140} x2={500} y2={140} stroke="#b86b1e" strokeWidth={6} />
        <Arrow x1={dirI > 0 ? 200 : 340} y1={122} x2={dirI > 0 ? 340 : 200} y2={122} col={C.accent} w={3} label="電流 I" lx={dirI > 0 ? 6 : -60} />
        <Arrow x1={270} y1={140} x2={270} y2={140 - up * len} col={C.red} w={4} label={`F = ${fx(v.I * 2, 0)} N`} />
        <T x={20} y={270} size={11} color={C.muted}>
          {v.Bin ? '× 磁場穿入紙面' : '⊙ 磁場穿出紙面'}，導線長 1 m、B = 2 T
        </T>
      </g>
    );
  },
  readout: (v) => {
    const up = -(v.Ir ? -1 : 1) * (v.Bin ? -1 : 1);
    return [
      { label: '磁力大小', value: `F = ILB = ${fx(v.I, 0)} × 1 × 2 = ${fx(v.I * 2, 0)} N`, strong: true },
      { label: '方向', value: v.rev ? (up > 0 ? '向上' : '向下') : '先猜再揭曉', strong: true },
      { label: '判斷', value: '右手開掌：四指指磁場、拇指指電流，掌心是受力方向' },
    ];
  },
  mistakes: [
    '以為導線受力方向和磁場方向相同。磁力同時垂直於電流和磁場。',
    '電流和磁場平行時也算受力。平行時 sin θ = 0，不受磁力。',
    '左手右手混用。台灣課本用右手開掌定則（或 F = IL × B 的右手螺旋），統一一種方法就好。',
  ],
  faq: [
    { q: '馬達怎麼利用這個力？', a: '線圈兩邊電流方向相反，在磁場中受力一上一下，形成力矩讓線圈轉動；換向器每半圈換電流方向，讓它一直轉。' },
    { q: '兩條平行通電導線會互相吸引嗎？', a: '電流同向互相吸引，反向互相排斥。一條導線的磁場作用在另一條導線的電流上。' },
  ],
};

/* ═════════ 選修物理Ⅴ 1：發電機 ═════════ */

const GN: Frame = { l: 290, r: 520, t: 60, b: 240, x0: 0, x1: 2, y0: -1.2, y1: 1.2 };

const generator: ToolDef = {
  subject: '物理',
  slug: 'ac-generator-rotating-coil-faraday-law',
  title: '發電機：線圈轉一圈，電壓正負各一次',
  short: '按播放讓線圈在磁場中旋轉，看磁通量和感應電動勢的曲線。線圈平面和磁場平行時電動勢最大。先猜再揭曉。',
  book: P5,
  chapter: '電磁感應',
  track: EXAM,
  seoTitle: '交流發電機互動圖解｜法拉第定律 ε = −ΔΦ/Δt，磁通量最大時電動勢為零',
  seoDescription:
    '線圈在均勻磁場中等速旋轉，磁通量隨時間呈餘弦變化，感應電動勢是正弦，產生交流電。播放旋轉、調整轉速，看磁通量最大時電動勢為零、磁通量為零時電動勢最大。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '線圈在磁場中旋轉。線圈平面和磁場垂直（磁通量最大）時，感應電動勢最大還是為零？',
  guess: { prompt: '磁通量最大的瞬間，感應電動勢？', options: ['最大', '為零', '一半'], answer: 1, reveal: 'rev' },
  params: [
    { key: 't', label: '時間（圈）', min: 0, max: 2, step: 0.005, play: 8 },
    { key: 'w', label: '轉速（相對）', min: 1, max: 2, step: 0.5 },
    rev,
  ],
  steps: [
    { title: '先猜', text: '線圈平面和磁場垂直，穿過線圈的磁力線最多。先選答案。', values: { t: 0, w: 1, rev: 0 } },
    { title: '磁通量最大：電動勢為零', text: '這一瞬間磁通量最大，但幾乎不變化，ΔΦ/Δt = 0，電動勢為零。', values: { t: 0, w: 1, rev: 1 } },
    { title: '轉 90°：電動勢最大', text: '線圈平面和磁場平行時磁通量為零，但變化最快，電動勢最大。', values: { t: 0.25, w: 1, rev: 1 } },
    { title: '轉快一倍', text: '轉速 2 倍，變化快 2 倍，電動勢最大值 2 倍、頻率也 2 倍。', values: { t: 0.5, w: 2, rev: 1 } },
  ],
  viewBox: [540, 280],
  render: (v) => {
    const th = 2 * Math.PI * v.t;
    const w = Math.abs(Math.cos(th)) * 80;
    const flux: [number, number][] = [];
    const emf: [number, number][] = [];
    for (let i = 0; i <= 200; i++) {
      const t = (i / 200) * v.t;
      flux.push([X(GN, t), Y(GN, Math.cos(2 * Math.PI * t))]);
      emf.push([X(GN, t), Y(GN, v.w * Math.sin(2 * Math.PI * t) * 0.6)]);
    }
    return (
      <g>
        <rect x={20} y={70} width={40} height={140} fill={C.red} />
        <T x={40} y={145} anchor="middle" color="#ffffff" size={16} bold>
          N
        </T>
        <rect x={220} y={70} width={40} height={140} fill={C.blue} />
        <T x={240} y={145} anchor="middle" color="#ffffff" size={16} bold>
          S
        </T>
        {[90, 120, 150, 180].map((y) => (
          <Arrow key={y} x1={62} y1={y} x2={216} y2={y} col="#d0cbc2" w={1} />
        ))}
        <rect x={r1(140 - w / 2)} y={80} width={r1(Math.max(w, 2))} height={120} fill={Math.cos(th) >= 0 ? 'rgba(232,144,39,0.25)' : 'rgba(47,111,214,0.2)'} stroke={C.accent} strokeWidth={4} />
        <line x1={140} y1={60} x2={140} y2={220} stroke={C.navy} strokeDasharray="3 3" />
        <line x1={GN.l} y1={r1(Y(GN, 0))} x2={GN.r} y2={r1(Y(GN, 0))} stroke={C.grid} />
        <line x1={GN.l} y1={GN.t} x2={GN.l} y2={GN.b} stroke={C.axis} />
        <polyline points={polyline(flux)} fill="none" stroke={C.blue} strokeWidth={2} strokeDasharray="5 3" />
        <polyline points={polyline(emf)} fill="none" stroke={C.red} strokeWidth={2.4} />
        <T x={GN.l} y={GN.t - 22} size={11} color={C.blue}>
          虛線：磁通量
        </T>
        <T x={GN.l} y={GN.t - 6} size={11} color={C.red}>
          實線：感應電動勢
        </T>
        <T x={GN.r} y={GN.b + 16} anchor="end" size={10} color={C.muted}>
          時間（圈）
        </T>
      </g>
    );
  },
  readout: (v) => {
    const th = 2 * Math.PI * v.t;
    return [
      { label: '轉到', value: `${fx(((v.t * 360) % 360), 0)}°` },
      { label: '磁通量、電動勢', value: `Φ ∝ ${fx(Math.cos(th), 2)}，ε ∝ ${fx(v.w * Math.sin(th), 2)}`, strong: true },
      { label: '磁通量最大時', value: v.rev ? '電動勢為零：磁通量那一瞬間不變' : '先猜再揭曉', strong: true },
    ];
  },
  mistakes: [
    '以為磁通量最大時電動勢最大。電動勢看的是磁通量的變化率，磁通量最大時變化率為零。',
    '以為發電機產生的是直流電。線圈轉一圈電動勢正負各一次，是交流電；要直流得加整流裝置。',
    '以為轉速加倍只是頻率加倍。最大電動勢 NBAω 也會加倍。',
  ],
  faq: [
    { q: '最大電動勢公式？', a: 'ε_max = NBAω，N 匝數、B 磁場、A 線圈面積、ω 角速度。' },
    { q: '臺灣的交流電頻率？', a: '60 Hz，也就是發電機每秒轉 60 圈（兩極發電機）。' },
  ],
};

/* ═════════ 選修物理Ⅴ 2：變壓器 ═════════ */

const transformer: ToolDef = {
  subject: '物理',
  slug: 'transformer-turns-ratio-voltage-current',
  title: '變壓器：匝數比就是電壓比',
  short: '拉兩邊線圈匝數，看輸出電壓和電流怎麼變。電壓升高，電流就變小，功率不變。切換成直流，變壓器就沒用了。先猜再揭曉。',
  book: P5,
  chapter: '電磁感應',
  track: EXAM,
  seoTitle: '變壓器互動圖解｜V₁/V₂ = N₁/N₂，理想變壓器功率守恆，為什麼不能用在直流電',
  seoDescription:
    '變壓器的主線圈通交流電產生變化的磁通量，經由鐵芯在副線圈感應出電壓，電壓比等於匝數比。拉動匝數，看輸出電壓、電流與功率；切換成直流電看輸出為零。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '主線圈 100 匝接 110 V 交流電，副線圈 20 匝。輸出電壓多少？如果接的是 110 V 電池呢？',
  guess: { prompt: '主線圈改接直流電，副線圈的輸出電壓？', options: ['照匝數比輸出', '零', '比交流大'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'N1', label: '主線圈匝數', min: 50, max: 500, step: 50 },
    { key: 'N2', label: '副線圈匝數', min: 10, max: 500, step: 10 },
    { key: 'dc', label: '改接直流電', min: 0, max: 1, step: 1, kind: 'toggle' },
    rev,
  ],
  steps: [
    { title: '先猜', text: '主線圈 100 匝接 110 V 交流電，副線圈 20 匝，接 11 Ω 的電器。先選答案。', values: { N1: 100, N2: 20, dc: 0, rev: 0 } },
    { title: '降壓', text: 'V₂ = 110 × ⟦20|100⟧ = 22 V。手機充電器裡的變壓器就是把電壓降下來。', values: { N1: 100, N2: 20, dc: 0, rev: 1 } },
    { title: '升壓', text: '副線圈 500 匝，輸出 550 V。電壓升 5 倍，主線圈電流也得變大，功率兩邊相等。', values: { N1: 100, N2: 500, dc: 0, rev: 1 } },
    { title: '直流沒用', text: '直流電的電流不變，鐵芯裡的磁通量不變化，副線圈感應不出電壓。', values: { N1: 100, N2: 20, dc: 1, rev: 1 } },
  ],
  viewBox: [540, 280],
  render: (v) => {
    const V2 = v.dc ? 0 : (110 * v.N2) / v.N1;
    const coil = (x: number, n: number, col: string) => {
      const k = Math.max(3, Math.round(n / 25));
      return Array.from({ length: k }, (_, i) => <ellipse key={i} cx={x} cy={r1(70 + (i * 140) / k)} rx={26} ry={5} fill="none" stroke={col} strokeWidth={2.5} />);
    };
    return (
      <g>
        <rect x={150} y={50} width={240} height={170} rx={6} fill="none" stroke="#7a7a8a" strokeWidth={22} />
        {coil(150, v.N1, C.red)}
        {coil(390, v.N2, C.blue)}
        <T x={150} y={250} anchor="middle" size={12} bold>
          主線圈 {Math.round(v.N1)} 匝
        </T>
        <T x={390} y={250} anchor="middle" size={12} bold>
          副線圈 {Math.round(v.N2)} 匝
        </T>
        <T x={40} y={120} anchor="middle" size={12} color={C.red} bold>
          {v.dc ? '110 V 直流' : '110 V 交流'}
        </T>
        <circle cx={500} cy={135} r={20} fill={V2 > 0 ? '#ffd84d' : '#e3e1dc'} opacity={V2 > 0 ? clamp(0.3 + V2 / 200, 0.3, 1) : 1} stroke={C.navy} />
        <T x={500} y={175} anchor="middle" size={12} color={C.blue} bold>
          {fx(V2, 1)} V
        </T>
      </g>
    );
  },
  readout: (v) => {
    const V2 = v.dc ? 0 : (110 * v.N2) / v.N1;
    const I2 = V2 / 11;
    const I1 = (V2 * I2) / 110;
    return [
      { label: '輸出電壓', value: v.dc ? '0 V：磁通量不變化' : `V₂ = 110 × ⟦${fx(v.N2, 0)}|${fx(v.N1, 0)}⟧ = ${fx(V2, 1)} V`, strong: true },
      { label: '電流（接 11 Ω）', value: `副線圈 ${fx(I2, 2)} A、主線圈 ${fx(I1, 2)} A，兩邊功率都是 ${fx(V2 * I2, 1)} W` },
      { label: '接直流電', value: v.rev ? '輸出為零' : '先猜再揭曉', strong: true },
    ];
  },
  mistakes: [
    '以為升壓變壓器可以「增加能量」。理想變壓器輸入功率等於輸出功率，電壓升高電流就變小。',
    '以為變壓器可以用在直流電。直流電產生的磁通量不變，沒有電磁感應。',
    '把電流比寫成和匝數比相同。電流比是匝數比的倒數：⟦I₁|I₂⟧ = ⟦N₂|N₁⟧。',
  ],
  faq: [
    { q: '電力公司為什麼要高壓輸電？', a: '同樣功率下電壓越高電流越小，輸電線上的熱損耗 I²R 就越小。到了用戶附近再用變壓器降壓。' },
    { q: '鐵芯有什麼作用？', a: '把主線圈產生的磁通量集中導到副線圈，讓兩個線圈的磁通量變化幾乎相同。' },
  ],
};

/* ═════════ 選修物理Ⅴ 3：導線在軌道上滑動 ═════════ */

const RL = { l: 80, r: 500, top: 70, bot: 220 };

const slidingRod: ToolDef = {
  subject: '物理',
  slug: 'motional-emf-sliding-rod-rails',
  title: '導線在軌道上滑：ε = BLv',
  short: '拖導體棒在磁場中的軌道上滑動，看感應電動勢、電流方向和磁力。磁力永遠阻止它滑動。先猜再揭曉。',
  book: P5,
  chapter: '電磁感應',
  track: EXAM,
  seoTitle: '動生電動勢互動圖解｜導體棒在磁場中滑動 ε = BLv，感應電流受磁力阻礙運動',
  seoDescription:
    '導體棒在穿入紙面的均勻磁場中沿導軌滑動，迴路面積改變產生感應電動勢 ε = BLv。拖動導體棒、調整速度與磁場，看電流方向與棒子受到的磁力，磁力永遠阻止運動（冷次定律）。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '導體棒在磁場中往右滑，感應電流讓它受到磁力。這個磁力朝左還是朝右？',
  guess: { prompt: '導體棒往右滑，受到的磁力朝？', options: ['向右，幫它加速', '向左，阻止它', '不受磁力'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'x', label: '棒子位置', min: 0.1, max: 1, step: 0.01, play: 4 },
    { key: 'u', label: '速度（m/s）', min: 1, max: 5, step: 1 },
    { key: 'B', label: '磁場（T）', min: 0.5, max: 2, step: 0.5 },
    { key: 'left', label: '改往左滑', min: 0, max: 1, step: 1, kind: 'toggle' },
    rev,
  ],
  steps: [
    { title: '先猜', text: '導軌寬 0.5 m，磁場 1 T 穿入紙面，電阻 2 Ω，棒子以 4 m/s 往右滑。先選答案。', values: { x: 0.4, u: 4, B: 1, left: 0, rev: 0 } },
    { title: 'ε = BLv', text: '每秒掃過的面積是 Lv，磁通量變化率 BLv = 1 × 0.5 × 4 = 2 V，電流 1 A。', values: { x: 0.6, u: 4, B: 1, left: 0, rev: 1 } },
    { title: '磁力向左', text: '迴路面積變大、磁通量增加，感應電流逆時針流，棒子上的電流向上，受磁力 ILB = 0.5 N 向左，阻止它滑。', values: { x: 0.8, u: 4, B: 1, left: 0, rev: 1 } },
    { title: '往左滑', text: '往左滑面積變小，電流反向，磁力變成向右，還是阻止運動。', values: { x: 0.5, u: 4, B: 1, left: 1, rev: 1 } },
  ],
  viewBox: [540, 280],
  render: (v) => {
    const rx = RL.l + 40 + v.x * (RL.r - RL.l - 60);
    const dir = v.left ? -1 : 1;
    const I = (v.B * 0.5 * v.u) / 2;
    return (
      <g>
        <rect x={RL.l} y={RL.top} width={r1(rx - RL.l)} height={RL.bot - RL.top} fill="rgba(232,144,39,0.12)" />
        {Array.from({ length: 9 }, (_, i) =>
          Array.from({ length: 4 }, (_, j) => (
            <T key={`${i}-${j}`} x={RL.l + 25 + i * 48} y={RL.top + 28 + j * 38} anchor="middle" size={12} color="#bdb7ad">
              ×
            </T>
          )),
        )}
        <line x1={RL.l} y1={RL.top} x2={RL.r} y2={RL.top} stroke={C.navy} strokeWidth={3} />
        <line x1={RL.l} y1={RL.bot} x2={RL.r} y2={RL.bot} stroke={C.navy} strokeWidth={3} />
        <line x1={RL.l} y1={RL.top} x2={RL.l} y2={RL.bot} stroke={C.navy} strokeWidth={3} />
        <rect x={RL.l - 8} y={125} width={16} height={40} fill="#ffffff" stroke={C.navy} strokeWidth={2} />
        <T x={RL.l - 14} y={150} anchor="end" size={11}>
          2 Ω
        </T>
        <line x1={r1(rx)} y1={RL.top - 8} x2={r1(rx)} y2={RL.bot + 8} stroke="#b86b1e" strokeWidth={8} />
        <Handle x={r1(rx)} y={RL.bot + 20} />
        <Arrow x1={rx + 10} y1={RL.top - 20} x2={rx + 10 + dir * 50} y2={RL.top - 20} col={C.green} label="v" />
        <Arrow x1={rx - 14} y1={dir > 0 ? RL.bot - 20 : RL.top + 20} x2={rx - 14} y2={dir > 0 ? RL.top + 30 : RL.bot - 30} col={C.accent} w={2} label="I" lx={-16} />
        {v.rev === 1 && <Arrow x1={rx} y1={(RL.top + RL.bot) / 2} x2={rx - dir * (30 + I * 30)} y2={(RL.top + RL.bot) / 2} col={C.red} w={3.5} label="磁力" ly={-10} />}
      </g>
    );
  },
  readout: (v) => {
    const e = v.B * 0.5 * v.u;
    const I = e / 2;
    return [
      { label: '感應電動勢', value: `ε = BLv = ${fx(v.B, 1)} × 0.5 × ${fx(v.u, 0)} = ${fx(e, 2)} V`, strong: true },
      { label: '電流、磁力', value: `I = ${fx(I, 2)} A，F = ILB = ${fx(I * 0.5 * v.B, 3)} N` },
      { label: '磁力方向', value: v.rev ? `向${v.left ? '右' : '左'}，阻止棒子滑動` : '先猜再揭曉', strong: true },
    ];
  },
  onDrag: (px) => ({ x: Math.round(clamp((px - RL.l - 40) / (RL.r - RL.l - 60), 0.1, 1) * 100) / 100 }),
  dragHint: '左右拖導體棒，或按播放',
  mistakes: [
    '以為感應電流的磁力會幫棒子加速。那樣能量會憑空增加，磁力一定阻止運動。',
    '只用磁通量判斷而忽略方向。先看磁通量增加或減少，再用冷次定律判斷電流方向。',
    '以為要維持等速不必出力。要克服磁力，外力必須作功，這些功變成電阻上的熱。',
  ],
  faq: [
    { q: '外力要多大才能讓棒子等速？', a: '外力要等於磁力 ILB = ⟦B²L²v|R⟧，外力的功率等於電阻消耗的電功率 I²R。' },
    { q: 'ε = BLv 從哪來？', a: '棒子每秒掃過面積 Lv，磁通量每秒變化 BLv，由法拉第定律得到電動勢 BLv。' },
  ],
};

/* ═════════ 選修物理Ⅴ 4：黑體輻射 ═════════ */

const BB: Frame = { l: 60, r: 500, t: 30, b: 230, x0: 100, x1: 2000, y0: 0, y1: 1.05 };
const planck = (nm: number, Tk: number) => {
  const l = nm * 1e-9;
  return 1 / (Math.pow(l, 5) * (Math.exp(0.014388 / (l * Tk)) - 1));
};

const blackbody: ToolDef = {
  subject: '物理',
  slug: 'blackbody-radiation-wien-law-star-color',
  title: '黑體輻射：越熱的星越藍',
  short: '拉溫度，看黑體輻射曲線的峰值往短波長移動、總輻射量暴增。太陽 5800 K 峰值在可見光。先猜再揭曉。',
  book: P5,
  chapter: '量子現象',
  track: EXAM,
  seoTitle: '黑體輻射互動圖解｜維恩位移定律 λmax × T = 2.9 × 10⁶ nm·K，恆星顏色與溫度',
  seoDescription:
    '物體溫度越高，輻射強度越大、峰值波長越短。拉動溫度看黑體輻射曲線，峰值波長 λmax = 2.9 × 10⁶ ÷ T nm，對照紅色、黃色、藍白色恆星的表面溫度。普朗克為了解釋這條曲線提出能量量子化。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '一顆恆星的表面溫度是太陽的 2 倍，輻射峰值波長變成幾倍？顏色偏藍還是偏紅？',
  guess: { prompt: '溫度變 2 倍，峰值波長變成？', options: ['2 倍', '一半', '4 倍', '不變'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'Tk', label: '溫度（K）', min: 2500, max: 12000, step: 100 },
    rev,
  ],
  steps: [
    { title: '先猜', text: '太陽表面約 5800 K，峰值約 500 nm，落在可見光。先選答案。', values: { Tk: 5800, rev: 0 } },
    { title: '溫度 2 倍', text: '11600 K 時峰值波長 ≈ 250 nm，只剩一半，到了紫外線；看起來偏藍白色。', values: { Tk: 11600, rev: 1 } },
    { title: '低溫紅星', text: '3000 K 的紅矮星峰值約 970 nm，在紅外線，看起來偏紅、也暗很多。', values: { Tk: 3000, rev: 1 } },
  ],
  viewBox: [540, 280],
  render: (v) => {
    const peak = 2.898e6 / v.Tk;
    const ref = planck(2.898e6 / 12000, 12000);
    const curve = (Tk: number) => {
      const o: [number, number][] = [];
      for (let nm = 100; nm <= 2000; nm += 10) o.push([X(BB, nm), Y(BB, clamp(planck(nm, Tk) / ref, 0, 1.05))]);
      return polyline(o);
    };
    return (
      <g>
        {Array.from({ length: 37 }, (_, i) => {
          const nm = 380 + i * 10;
          return <rect key={nm} x={r1(X(BB, nm))} y={BB.t} width={r1(X(BB, nm + 10) - X(BB, nm) + 0.5)} height={BB.b - BB.t} fill={waveColor(nm)} opacity={0.12} />;
        })}
        <line x1={BB.l} y1={BB.b} x2={BB.r} y2={BB.b} stroke={C.axis} />
        {[250, 500, 1000, 1500, 2000].map((k) => (
          <T key={k} x={X(BB, k)} y={BB.b + 15} anchor="middle" size={10} color={C.muted}>
            {k}
          </T>
        ))}
        <T x={BB.r} y={BB.b + 30} anchor="end" size={11} color={C.muted}>
          波長（nm）
        </T>
        <polyline points={curve(5800)} fill="none" stroke={C.muted} strokeWidth={1.5} strokeDasharray="4 4" />
        <polyline points={curve(v.Tk)} fill="none" stroke={C.red} strokeWidth={2.5} />
        <line x1={r1(X(BB, peak))} y1={BB.t} x2={r1(X(BB, peak))} y2={BB.b} stroke={C.navy} strokeDasharray="3 3" />
        <T x={X(BB, peak) + 6} y={BB.t + 14} size={11} bold>
          峰值 {fx(peak, 0)} nm
        </T>
        <T x={BB.r} y={BB.t + 14} anchor="end" size={11} color={C.muted}>
          虛線：太陽 5800 K
        </T>
        <circle cx={480} cy={110} r={22} fill={v.Tk > 7500 ? '#cfe0ff' : v.Tk > 5200 ? '#fff4d6' : v.Tk > 4000 ? '#ffd29a' : '#ff9e6e'} stroke={C.grid} />
      </g>
    );
  },
  readout: (v) => [
    { label: '峰值波長', value: `λ = ⟦2.9 × 10⁶|${fx(v.Tk, 0)}⟧ ≈ ${fx(2.898e6 / v.Tk, 0)} nm`, strong: true },
    { label: '總輻射功率', value: `是太陽的 (⟦${fx(v.Tk, 0)}|5800⟧)⁴ ≈ ${fx(Math.pow(v.Tk / 5800, 4), 2)} 倍（同樣表面積）` },
    { label: '溫度 2 倍', value: v.rev ? '峰值波長變一半，偏藍' : '先猜再揭曉', strong: true },
  ],
  mistakes: [
    '以為紅色的星比較熱。紅色星溫度最低，藍白色星溫度最高。',
    '以為溫度 2 倍輻射也只多 2 倍。總輻射功率和絕對溫度的 4 次方成正比，2 倍溫度是 16 倍。',
    '以為只有很熱的物體才有輻射。任何高於絕對零度的物體都有熱輻射，人體主要在紅外線。',
  ],
  faq: [
    { q: '黑體輻射跟量子有什麼關係？', a: '古典物理預測短波長輻射會無限大（紫外災變）。普朗克假設能量只能一份一份 hf 地放出，才算出和實驗吻合的曲線，開啟了量子論。' },
    { q: '紅外線體溫計怎麼量溫度？', a: '量人體發出的紅外線強度，依黑體輻射的關係換算成溫度。' },
  ],
};

/* ═════════ 選修物理Ⅴ 5：電子一次一個的雙狹縫 ═════════ */

const ES: Frame = { l: 300, r: 520, t: 30, b: 250, x0: -1, x1: 1, y0: 0, y1: 1 };
const HITS = (() => {
  const r = rng(314);
  const wave: number[] = [];
  const part: number[] = [];
  while (wave.length < 2000) {
    const y = r() * 2 - 1;
    const p = Math.pow(Math.cos(9 * y), 2) * Math.exp(-3 * y * y);
    if (r() < p) wave.push(y);
  }
  while (part.length < 2000) {
    const y = r() * 2 - 1;
    const p = 0.5 * (Math.exp(-30 * Math.pow(y - 0.3, 2)) + Math.exp(-30 * Math.pow(y + 0.3, 2)));
    if (r() < p) part.push(y);
  }
  const xs = Array.from({ length: 2000 }, () => r());
  return { wave, part, xs };
})();

const electronSlit: ToolDef = {
  subject: '物理',
  slug: 'electron-double-slit-one-at-a-time-wave-particle',
  title: '電子一次一個穿過雙狹縫',
  short: '按播放讓電子一顆一顆打在屏幕上，一開始像亂點，累積多了出現干涉條紋。打開「偵測走哪條縫」，條紋就消失。先猜再揭曉。',
  book: P5,
  chapter: '量子現象',
  track: EXAM,
  seoTitle: '電子雙狹縫實驗互動圖解｜物質波、波粒二象性，一次一個電子也會形成干涉條紋',
  seoDescription:
    '電子一次只射出一個，每個電子在屏幕上留下一個點，看起來隨機；累積上千個後出現干涉條紋，顯示電子具有波動性。若偵測電子通過哪一條狹縫，干涉條紋消失。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '電子一次只射出一個，穿過雙狹縫打在屏幕上。累積很多個以後，屏幕上會是兩條亮帶，還是干涉條紋？',
  guess: { prompt: '一次只射一個電子，累積很多個後屏幕上是？', options: ['兩條亮帶', '干涉條紋', '均勻一片'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'n', label: '打到屏幕的電子數', min: 0, max: 2000, step: 10, play: 10 },
    { key: 'det', label: '偵測電子走哪條縫', min: 0, max: 1, step: 1, kind: 'toggle' },
    rev,
  ],
  steps: [
    { title: '先猜', text: '電子槍一次只射一個電子，前一個打到屏幕後才射下一個。先選答案。', values: { n: 20, det: 0, rev: 0 } },
    { title: '一開始像亂點', text: '每個電子只在屏幕上留下一個點，位置無法預測，看起來像粒子。', values: { n: 60, det: 0, rev: 1 } },
    { title: '累積出條紋', text: '累積 2000 個，點的分布出現亮暗相間的干涉條紋。每個電子都像波一樣同時通過兩條縫，自己跟自己干涉。', values: { n: 2000, det: 0, rev: 1 } },
    { title: '偷看就沒了', text: '在狹縫旁偵測電子走哪一條，干涉條紋消失，只剩兩條亮帶。觀測會改變結果。', values: { n: 2000, det: 1, rev: 1 } },
  ],
  viewBox: [540, 280],
  render: (v) => {
    const src = v.det ? HITS.part : HITS.wave;
    const n = Math.round(v.n);
    const bins = new Array(40).fill(0);
    for (let i = 0; i < n; i++) bins[clamp(Math.floor(((src[i] + 1) / 2) * 40), 0, 39)]++;
    const mx = Math.max(...bins, 1);
    return (
      <g>
        <circle cx={40} cy={140} r={14} fill={C.navy} />
        <T x={40} y={175} anchor="middle" size={11}>
          電子槍
        </T>
        <rect x={150} y={30} width={8} height={85} fill={C.navy} />
        <rect x={150} y={125} width={8} height={30} fill={C.navy} />
        <rect x={150} y={165} width={8} height={85} fill={C.navy} />
        {v.det === 1 && (
          <g>
            <circle cx={175} cy={120} r={7} fill={C.red} opacity={0.7} />
            <circle cx={175} cy={160} r={7} fill={C.red} opacity={0.7} />
            <T x={185} y={104} size={10} color={C.red}>
              偵測器
            </T>
          </g>
        )}
        <rect x={ES.l} y={ES.t} width={60} height={ES.b - ES.t} fill="#0e1430" />
        {Array.from({ length: n }, (_, i) => (
          <circle key={i} cx={r1(ES.l + 4 + HITS.xs[i] * 52)} cy={r1(ES.t + ((src[i] + 1) / 2) * (ES.b - ES.t))} r={1.3} fill="#9fe3ff" />
        ))}
        {bins.map((b, i) => (
          <rect key={i} x={ES.l + 70} y={r1(ES.t + (i / 40) * (ES.b - ES.t))} width={r1((b / mx) * 140)} height={r1((ES.b - ES.t) / 40 - 0.5)} fill={C.blue} opacity={0.7} />
        ))}
        <T x={ES.l + 70} y={ES.b + 18} size={11} color={C.muted}>
          各位置的電子數
        </T>
      </g>
    );
  },
  readout: (v) => [
    { label: '已打到', value: `${Math.round(v.n)} 個電子`, strong: true },
    { label: '圖樣', value: v.det ? '兩條亮帶（像粒子）' : v.n < 200 ? '還看不出規律' : '干涉條紋（像波）' },
    { label: '累積很多個後', value: v.rev ? '出現干涉條紋：電子有波動性' : '先猜再揭曉', strong: true },
  ],
  mistakes: [
    '以為干涉是很多電子互相碰撞造成的。一次只射一個電子也會出現干涉條紋，是單一電子自己的波動性。',
    '以為電子是「有時候是波、有時候是粒子」隨機切換。打到屏幕時是一個點（粒子性），分布規律由波決定（波動性）。',
    '以為物質波只有電子才有。所有物質都有，波長 λ = ⟦h|p⟧，日常物體動量太大、波長太小，看不出來。',
  ],
  faq: [
    { q: '電子的物質波波長怎麼算？', a: '德布羅意波長 λ = ⟦h|p⟧ = ⟦h|mv⟧。被 100 V 加速的電子波長約 0.12 nm，和原子間距相近，所以晶體能讓電子繞射。' },
    { q: '這個實驗為什麼重要？', a: '它直接顯示量子世界的機率性：單一電子落點無法預測，但大量電子的分布可以準確計算。' },
  ],
};

export const PHYSICS_C_TOOLS: ToolDef[] = [efield, deflect, magCircle, circuit, wireForce, generator, transformer, slidingRod, blackbody, electronSlit];
