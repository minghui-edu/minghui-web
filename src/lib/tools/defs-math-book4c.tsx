import type { ReactNode } from 'react';
import type { ToolDef, Values } from './types';
import { C } from './types';
import { fx, clamp, X, Y, invX, invY, Plane, Handle, polyline, minus, type Frame } from './defs-math-chapters';

/* 第四冊第 2 波第二批（平面的部分）：矩陣、機率、圓錐曲線，補到每章 5 支 */

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** 整數相除，約分後用上下分數 */
function frac(num: number, den: number) {
  if (den === 0) return '—';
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

const HALO = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke' as const };

/** SVG 裡的按鈕列：回傳按到第幾個 */
type BtnRow = { x: number; y: number; w: number; h: number; gap: number };
const btnX = (B: BtnRow, i: number) => B.x + i * (B.w + B.gap);
function hitBtn(B: BtnRow, n: number, px: number, py: number) {
  if (py < B.y || py > B.y + B.h) return -1;
  for (let i = 0; i < n; i++) if (px >= btnX(B, i) && px <= btnX(B, i) + B.w) return i;
  return -1;
}
function Buttons({ B, names, on }: { B: BtnRow; names: string[]; on: number }) {
  return (
    <g style={{ cursor: 'pointer' }}>
      {names.map((name, i) => (
        <g key={name}>
          <rect x={btnX(B, i)} y={B.y} width={B.w} height={B.h} rx={8} fill={i === on ? C.navy : '#fff'} stroke={C.navy} strokeWidth={1.5} />
          <text x={btnX(B, i) + B.w / 2} y={B.y + B.h / 2 + 5} fontSize={14} fontWeight={700} textAnchor="middle" fill={i === on ? '#fff' : C.navy}>{name}</text>
        </g>
      ))}
    </g>
  );
}

/* ═════════ 矩陣：變換的合成，順序換了一樣嗎 ═════════ */

type P2 = [number, number];
const F_SHAPE: P2[] = [[0.5, 0.5], [1.3, 0.5], [1.3, 2], [2.6, 2], [2.6, 2.8], [1.3, 2.8], [1.3, 3.7], [3.2, 3.7], [3.2, 4.5], [0.5, 4.5]];
const rotBy = (s: number) => ([x, y]: P2): P2 => {
  const r = (s * Math.PI) / 2;
  return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
};
const flipBy = (s: number) => ([x, y]: P2): P2 => [x, y * (1 - 2 * s)];
/** ord 0：先轉再鏡射；ord 1：先鏡射再轉。t 從 0 到 2 */
function composeAt(ord: number, t: number) {
  const first = ord === 0 ? rotBy : flipBy;
  const second = ord === 0 ? flipBy : rotBy;
  const s1 = clamp(t, 0, 1);
  const s2 = clamp(t - 1, 0, 1);
  return (q: P2) => second(s2)(first(s1)(q));
}
const CM: Frame = { l: 40, r: 420, t: 70, b: 450, x0: -5, x1: 5, y0: -5, y1: 5 };
const CM_BTN: BtnRow = { x: 30, y: 12, w: 195, h: 38, gap: 10 };
const ORD_NAMES = ['先轉 90° 再鏡射', '先鏡射再轉 90°'];

const matrixCompose: ToolDef = {
  slug: 'matrix-composition-order',
  title: '變換的合成：順序換了一樣嗎',
  short: '先猜「先轉再鏡射」和「先鏡射再轉」結果一不一樣，再點選順序、播放兩個變換。',
  book: '第四冊',
  chapter: '矩陣',
  track: '高二下・數A',
  seoTitle: '矩陣變換的合成互動圖解｜先旋轉再鏡射為什麼寫成 MR、AB ≠ BA',
  seoDescription:
    '一個 F 字先逆時針旋轉 90° 再對 x 軸鏡射，和先鏡射再旋轉，結果不一樣。先猜再揭曉，點選順序並播放變換過程，看合成矩陣 MR、RM 怎麼算，以及先做的矩陣為什麼寫在右邊。附常見錯誤，老師可投影或嵌入上課使用。',
  question: 'R 是逆時針旋轉 90° 的矩陣，M 是對 x 軸鏡射的矩陣。先旋轉再鏡射的合成矩陣是 MR 還是 RM？它和先鏡射再旋轉的結果一樣嗎？',
  params: [
    { key: 'ord', label: '順序', min: 0, max: 1, step: 1, smooth: false, hidden: true },
    {
      key: 't',
      label: '變換進度',
      min: 0,
      max: 2,
      step: 0.01,
      play: 4,
      tickStep: 1,
      fmt: (n) => (n <= 0 ? '原圖' : n < 1 ? `第 1 步 ${Math.round(n * 100)}%` : n < 2 ? `第 2 步 ${Math.round((n - 1) * 100)}%` : '完成'),
    },
    { key: 'rev', label: '揭曉', min: 0, max: 1, step: 1, kind: 'toggle', hidden: true },
  ],
  guess: {
    prompt: 'F 先轉 90° 再對 x 軸鏡射，和先對 x 軸鏡射再轉 90°，最後的位置一樣嗎？',
    options: ['一樣', '不一樣', '要看 F 放在哪裡'],
    answer: 1,
    reveal: 'rev',
  },
  steps: [
    { title: '先猜', text: '灰色的 F 要做兩個變換：繞原點逆時針轉 90°、對 x 軸鏡射。兩個變換的順序換過來，結果會一樣嗎？先選答案，再按揭曉。', values: { ord: 0, t: 0, rev: 0 } },
    { title: '先轉再鏡射', text: 'F 先轉到第二象限，再翻到第三象限。先做的 R 要寫在右邊，合成矩陣是 MR = ⟪0,−1;−1,0⟫，效果等於對直線 y = −x 鏡射。', values: { ord: 0, t: 2, rev: 1 } },
    { title: '先鏡射再轉', text: 'F 先翻到第四象限，再轉回第一象限。合成矩陣是 RM = ⟪0,1;1,0⟫，效果等於對直線 y = x 鏡射，和上一步的位置不一樣。', values: { ord: 1, t: 2, rev: 1 } },
    { title: '停在中間看', text: '進度停在第 1 步做完：鏡射後的 F 在第四象限。按播放，看它再轉 90° 回到第一象限。', values: { ord: 1, t: 1, rev: 1 } },
    { title: '矩陣乘法不能交換', text: 'MR ≠ RM，順序不同結果就不同。兩個結果剛好對原點對稱，因為這題 MR = −RM。', values: { ord: 0, t: 2, rev: 1 } },
  ],
  viewBox: [460, 500],
  render: (v) => {
    const ord = Math.round(v.ord);
    const rev = v.rev === 1;
    const f = composeAt(ord, v.t);
    const toS = (q: P2): [number, number] => [X(CM, q[0]), Y(CM, q[1])];
    const now = F_SHAPE.map(f);
    const end0 = F_SHAPE.map(composeAt(0, 2));
    const end1 = F_SHAPE.map(composeAt(1, 2));
    const tip = toS(f(F_SHAPE[9]));
    const stage = v.t <= 0 ? '原圖' : v.t < 1 ? `第 1 步：${ord === 0 ? '旋轉' : '鏡射'}中` : v.t < 2 ? `第 2 步：${ord === 0 ? '鏡射' : '旋轉'}中` : '兩步都做完';
    const cen = (pts: P2[]) => toS([pts.reduce((s, q) => s + q[0], 0) / pts.length, pts.reduce((s, q) => s + q[1], 0) / pts.length]);
    const c0 = cen(end0);
    const c1 = cen(end1);
    return (
      <g>
        <Buttons B={CM_BTN} names={ORD_NAMES} on={ord} />
        <Plane F={CM} />
        {rev && (
          <g>
            <line x1={X(CM, -5)} y1={Y(CM, 5)} x2={X(CM, 5)} y2={Y(CM, -5)} stroke={C.blue} strokeWidth={1.2} strokeDasharray="6 5" opacity={0.6} />
            <line x1={X(CM, -5)} y1={Y(CM, -5)} x2={X(CM, 5)} y2={Y(CM, 5)} stroke={C.green} strokeWidth={1.2} strokeDasharray="6 5" opacity={0.6} />
            <polygon points={polyline(end0.map(toS))} fill="none" stroke={C.blue} strokeWidth={2} strokeDasharray="5 4" />
            <text x={c0[0] - 46} y={c0[1] + 4} fontSize={13} fill={C.blue} fontWeight={700} {...HALO}>MR</text>
            <polygon points={polyline(end1.map(toS))} fill="none" stroke={C.green} strokeWidth={2} strokeDasharray="5 4" />
            <text x={c1[0] + 40} y={c1[1] + 4} fontSize={13} fill={C.green} fontWeight={700} {...HALO}>RM</text>
          </g>
        )}
        <polygon points={polyline(F_SHAPE.map(toS))} fill="rgba(90,90,122,0.12)" stroke={C.muted} strokeWidth={1.2} />
        <polygon points={polyline(now.map(toS))} fill={C.accentSoft} stroke={C.accent} strokeWidth={2.5} />
        <circle cx={tip[0]} cy={tip[1]} r={5} fill={C.red} />
        <text x={X(CM, -4.9)} y={Y(CM, 0) - 8} fontSize={12} fill={C.red} {...HALO}>鏡射軸：x 軸</text>
        <text x={230} y={490} fontSize={14} fill={C.navy} fontWeight={700} textAnchor="middle">{ORD_NAMES[ord]}・{stage}</text>
      </g>
    );
  },
  readout: (v) => {
    const ord = Math.round(v.ord);
    const rows = [
      { label: '旋轉 R（逆時針 90°）', value: '⟪0,−1;1,0⟫' },
      { label: '鏡射 M（對 x 軸）', value: '⟪1,0;0,−1⟫' },
    ];
    if (v.rev !== 1) return [...rows, { label: '合成矩陣', value: '先在上面選答案，再按揭曉' }];
    return [
      ...rows,
      { label: '先轉再鏡射 MR', value: '⟪1,0;0,−1⟫⟪0,−1;1,0⟫ = ⟪0,−1;−1,0⟫', strong: true },
      { label: '先鏡射再轉 RM', value: '⟪0,−1;1,0⟫⟪1,0;0,−1⟫ = ⟪0,1;1,0⟫', strong: true },
      { label: '效果', value: `MR 是對 y = −x 鏡射，RM 是對 y = x 鏡射；現在播放的是${ord === 0 ? ' MR' : ' RM'}` },
      { label: '結論', value: 'MR ≠ RM：先做的矩陣寫在右邊，順序不能換' },
    ];
  },
  onDrag: (px, py, _v, start) => {
    if (!start) return null;
    const i = hitBtn(CM_BTN, 2, px, py);
    return i < 0 ? null : { ord: i, t: 0 };
  },
  dragHint: '點上方按鈕換順序，再按播放看兩個變換',
  mistakes: [
    '把「先轉再鏡射」寫成 RM。矩陣作用在向量上時，先做的矩陣最靠近向量，所以要寫在右邊：先轉再鏡射是 MR。',
    '以為矩陣乘法和數字乘法一樣可以交換。AB 和 BA 一般不相等，這題 MR 和 RM 就差一個負號。',
    '旋轉方向搞反。⟪0,−1;1,0⟫ 是逆時針轉 90°，⟪0,1;−1,0⟫ 才是順時針轉 90°。',
  ],
  faq: [
    { q: '有沒有順序換了結果一樣的情形？', a: '有。兩個繞原點的旋轉一定可以交換；旋轉 180° 和任何變換也可以交換，因為它的矩陣是 −I。' },
    { q: '兩次鏡射合成是什麼？', a: '對兩條過原點的直線各鏡射一次，合成起來是一個旋轉，旋轉角是兩條直線夾角的兩倍。' },
  ],
};

/* ═════════ 矩陣：矩陣乘法就是兩張表合成一張 ═════════ */

const TB_PRICE = [
  [80, 600],
  [100, 750],
];
const CLASSES = ['甲班', '乙班'];
const MEALS = ['A 餐', 'B 餐'];
const QTY = ['總價（元）', '總熱量（大卡）'];
const TA = { x: 10, y: 44, lw: 56, cw: 64, hh: 30, rh: 38 };
const TB = { x: 250, y: 44, lw: 56, cw: 92, hh: 30, rh: 38 };
const TR = { x: 130, y: 206, lw: 56, cw: 132, hh: 30, rh: 38 };

const tableVals = (v: Values) => {
  const A = [
    [v.a11, v.a12],
    [v.a21, v.a22],
  ];
  const P = A.map((row) => [0, 1].map((c) => row[0] * TB_PRICE[0][c] + row[1] * TB_PRICE[1][c]));
  return { A, P };
};

function Grid({
  T,
  cols,
  rows,
  cells,
  hiRow = -1,
  hiCol = -1,
  hiCell,
  hiHead,
  color,
}: {
  T: typeof TA;
  cols: string[];
  rows: string[];
  cells: number[][];
  hiRow?: number;
  hiCol?: number;
  hiCell?: [number, number];
  hiHead?: 'cols' | 'rows';
  color?: string;
}) {
  const out: ReactNode[] = [];
  cols.forEach((c, j) => {
    const x = T.x + T.lw + j * T.cw;
    out.push(
      <g key={`h${j}`}>
        <rect x={x} y={T.y} width={T.cw} height={T.hh} fill={hiHead === 'cols' ? 'rgba(232,144,39,0.25)' : '#f3f1ec'} stroke={C.axis} strokeWidth={1} />
        <text x={x + T.cw / 2} y={T.y + 20} fontSize={13} textAnchor="middle" fill={C.navy} fontWeight={700}>{c}</text>
      </g>,
    );
  });
  rows.forEach((r, i) => {
    const y = T.y + T.hh + i * T.rh;
    out.push(
      <g key={`r${i}`}>
        <rect x={T.x} y={y} width={T.lw} height={T.rh} fill={hiHead === 'rows' ? 'rgba(232,144,39,0.25)' : '#f3f1ec'} stroke={C.axis} strokeWidth={1} />
        <text x={T.x + T.lw / 2} y={y + 24} fontSize={13} textAnchor="middle" fill={C.navy} fontWeight={700}>{r}</text>
      </g>,
    );
    cells[i].forEach((val, j) => {
      const x = T.x + T.lw + j * T.cw;
      const on = i === hiRow || j === hiCol;
      const sel = hiCell && hiCell[0] === i && hiCell[1] === j;
      out.push(
        <g key={`c${i}${j}`}>
          <rect x={x} y={y} width={T.cw} height={T.rh} fill={sel ? C.accentSoft : on ? color : '#fff'} stroke={sel ? C.accent : C.axis} strokeWidth={sel ? 3 : 1} />
          <text x={x + T.cw / 2} y={y + 25} fontSize={16} textAnchor="middle" fill={C.navy} fontWeight={sel || on ? 700 : 400}>{val}</text>
        </g>,
      );
    });
  });
  return <g>{out}</g>;
}

const matrixTables: ToolDef = {
  slug: 'matrix-multiplication-two-tables',
  title: '矩陣乘法就是兩張表合成一張',
  short: '訂餐份數表乘上價錢熱量表，點結果的任一格，看它是哪一列乘哪一欄。',
  book: '第四冊',
  chapter: '矩陣',
  track: '高二下・數B',
  seoTitle: '矩陣乘法互動圖解｜列乘欄怎麼算、為什麼 AB 和 BA 不一樣',
  seoDescription:
    '兩班的訂餐份數表，乘上每份餐的價錢與熱量表，就得到每班的總價與總熱量。點選結果表的任一格，看它由第幾列乘第幾欄算出來，拉桿改份數馬上重算。說明矩陣乘法為什麼要「左邊的欄對右邊的列」，附常見錯誤，老師可投影或嵌入上課使用。',
  question: '甲班訂 A 餐 12 份、B 餐 8 份，乙班訂 A 餐 5 份、B 餐 15 份。A 餐每份 80 元、600 大卡，B 餐每份 100 元、750 大卡。用矩陣乘法求兩班各自的總價與總熱量。',
  params: [
    { key: 'a11', label: '甲班 A 餐份數', min: 0, max: 20, step: 1 },
    { key: 'a12', label: '甲班 B 餐份數', min: 0, max: 20, step: 1 },
    { key: 'a21', label: '乙班 A 餐份數', min: 0, max: 20, step: 1 },
    { key: 'a22', label: '乙班 B 餐份數', min: 0, max: 20, step: 1 },
    { key: 'r', label: '結果的列', min: 0, max: 1, step: 1, smooth: false, hidden: true },
    { key: 'c', label: '結果的欄', min: 0, max: 1, step: 1, smooth: false, hidden: true },
  ],
  steps: [
    { title: '兩張表', text: '表一記錄兩班訂了幾份 A 餐、B 餐，表二記錄每份餐的價錢和熱量。表一的欄和表二的列都是「A 餐、B 餐」，所以可以接起來相乘。', values: { a11: 12, a12: 8, a21: 5, a22: 15, r: 0, c: 0 } },
    { title: '甲班總共花多少錢', text: '甲班那一列乘上價錢那一欄，對應位置相乘再相加：12 × 80 + 8 × 100 = 1760 元。這就是矩陣乘法「列乘欄」。', values: { a11: 12, a12: 8, a21: 5, a22: 15, r: 0, c: 0 } },
    { title: '乙班吃進多少熱量', text: '乙班那一列乘上熱量那一欄：5 × 600 + 15 × 750 = 14250 大卡。點右下表格的其他格試試。', values: { a11: 12, a12: 8, a21: 5, a22: 15, r: 1, c: 1 } },
    { title: '改訂單', text: '甲班改成 A 餐 20 份、B 餐 0 份，總價變成 20 × 80 + 0 × 100 = 1600 元。拉桿改份數，結果表馬上重算。', values: { a11: 20, a12: 0, a21: 5, a22: 15, r: 0, c: 0 } },
    { title: '反過來乘沒有意義', text: '表二 × 表一 要拿表二的欄（價錢、熱量）去對表一的列（甲班、乙班），兩邊對不起來。2 × 2 的矩陣雖然算得出 BA，但數字沒有意義，也和 AB 不一樣。', values: { a11: 12, a12: 8, a21: 5, a22: 15, r: 0, c: 1 } },
  ],
  viewBox: [500, 400],
  render: (v) => {
    const { A, P } = tableVals(v);
    const r = Math.round(v.r);
    const c = Math.round(v.c);
    const blueRow = 'rgba(47,111,214,0.15)';
    const greenCol = 'rgba(46,139,87,0.16)';
    const a = A[r];
    const pr = [TB_PRICE[0][c], TB_PRICE[1][c]];
    const unitName = c === 0 ? '元' : '大卡';
    return (
      <g>
        <text x={TA.x} y={30} fontSize={13} fill={C.navy} fontWeight={700}>表一：訂餐份數</text>
        <text x={TB.x} y={30} fontSize={13} fill={C.navy} fontWeight={700}>表二：每份的價錢與熱量</text>
        <Grid T={TA} cols={MEALS} rows={CLASSES} cells={A} hiRow={r} color={blueRow} hiHead="cols" />
        <text x={222} y={112} fontSize={22} fill={C.navy} textAnchor="middle" fontWeight={700}>×</text>
        <Grid T={TB} cols={['價錢（元）', '熱量（大卡）']} rows={MEALS} cells={TB_PRICE} hiCol={c} color={greenCol} hiHead="rows" />
        <text x={112} y={TR.y + TR.hh + 44} fontSize={22} fill={C.navy} fontWeight={700} textAnchor="middle">=</text>
        <text x={TR.x} y={TR.y - 10} fontSize={13} fill={C.navy} fontWeight={700}>表一 × 表二：每班的總價與總熱量（點格子）</text>
        <g style={{ cursor: 'pointer' }}>
          <Grid T={TR} cols={QTY} rows={CLASSES} cells={P} hiCell={[r, c]} />
        </g>
        <text x={250} y={360} fontSize={15} textAnchor="middle" fill={C.navy} fontWeight={700}>
          {CLASSES[r]}{c === 0 ? '總價' : '總熱量'} ＝{' '}
          <tspan fill={C.blue}>{a[0]}</tspan> × <tspan fill={C.green}>{pr[0]}</tspan> ＋ <tspan fill={C.blue}>{a[1]}</tspan> × <tspan fill={C.green}>{pr[1]}</tspan> ＝{' '}
          <tspan fill={C.accent}>{P[r][c]}</tspan> {unitName}
        </text>
        <text x={250} y={388} fontSize={12} textAnchor="middle" fill={C.muted}>藍色是表一的一列，綠色是表二的一欄，橘色標的餐點要對得上</text>
      </g>
    );
  },
  readout: (v) => {
    const { A, P } = tableVals(v);
    const r = Math.round(v.r);
    const c = Math.round(v.c);
    return [
      { label: '表一 × 表二', value: `⟪${A[0][0]},${A[0][1]};${A[1][0]},${A[1][1]}⟫⟪80,600;100,750⟫ = ⟪${P[0][0]},${P[0][1]};${P[1][0]},${P[1][1]}⟫`, strong: true },
      { label: `${CLASSES[r]}的${c === 0 ? '總價' : '總熱量'}`, value: `第 ${r + 1} 列 × 第 ${c + 1} 欄 = ${A[r][0]} × ${TB_PRICE[0][c]} + ${A[r][1]} × ${TB_PRICE[1][c]} = ${P[r][c]}` },
      { label: '為什麼能相乘', value: '表一的欄（A 餐、B 餐）和表二的列（A 餐、B 餐）是同一組東西' },
      { label: '大小', value: '(2 × 2)(2 × 2) 得 2 × 2；一般是 (m × n)(n × p) 得 m × p' },
    ];
  },
  onDrag: (px, py, _v, start) => {
    if (!start) return null;
    const x0 = TR.x + TR.lw;
    const y0 = TR.y + TR.hh;
    if (px < x0 || px > x0 + 2 * TR.cw || py < y0 || py > y0 + 2 * TR.rh) return null;
    return { r: Math.floor((py - y0) / TR.rh), c: Math.floor((px - x0) / TR.cw) };
  },
  dragHint: '點下方結果表的任一格，看它是哪一列乘哪一欄',
  mistakes: [
    '用列乘列：把表一的一列和表二的一列相乘。要用左邊矩陣的列，乘右邊矩陣的欄。',
    '只看形狀能不能乘，沒看意義。左邊的欄和右邊的列要是同一組東西（這裡都是 A 餐、B 餐），乘出來才有意義。',
    '以為 AB = BA。矩陣乘法一般不能交換，BA 甚至可能根本不能乘。',
  ],
  faq: [
    { q: '(m × n) 和 (n × p) 的矩陣相乘，為什麼中間的 n 要一樣？', a: '左邊每一列有 n 個數，右邊每一欄也要有 n 個數，才能一個對一個相乘再相加。結果的大小是 m × p。' },
    { q: '這種「兩張表合成」在學測出過嗎？', a: '數 B 常考：數量表乘單價表求總金額、轉移矩陣乘人數表求下一期人數，都是同一個「列乘欄」的想法。' },
  ],
};

/* ═════════ 機率：條件機率就是縮小樣本空間 ═════════ */

const DICE_B: { name: string; f: (i: number, j: number) => boolean }[] = [
  { name: '沒有條件', f: () => true },
  { name: '第一顆是 6', f: (i) => i === 6 },
  { name: '兩顆點數相同', f: (i, j) => i === j },
  { name: '至少一顆是 6', f: (i, j) => i === 6 || j === 6 },
  { name: '第二顆是 1', f: (_i, j) => j === 1 },
];
const inA = (i: number, j: number) => i + j >= 10;
const DG = { x: 64, y: 64, s: 46 };
const DB: BtnRow = { x: 360, y: 64, w: 132, h: 40, gap: 0 };
const dbY = (k: number) => DB.y + k * 52;

function diceCount(b: number) {
  let nB = 0;
  let nAB = 0;
  for (let i = 1; i <= 6; i++)
    for (let j = 1; j <= 6; j++)
      if (DICE_B[b].f(i, j)) {
        nB++;
        if (inA(i, j)) nAB++;
      }
  return { nB, nAB };
}

const condDice: ToolDef = {
  slug: 'conditional-probability-dice-grid',
  title: '條件機率：先把樣本空間縮小',
  short: '擲兩顆骰子，點選已知條件，灰掉不可能的格子，在剩下的格子裡數點數和 ≥ 10 的機率。',
  book: '第四冊',
  chapter: '機率',
  track: '高二下・數A',
  seoTitle: '條件機率互動圖解｜P(A∣B) 為什麼分母要換成 n(B)、至少一顆是 6 怎麼算',
  seoDescription:
    '擲兩顆骰子的 36 種結果排成方格，點選「第一顆是 6」「至少一顆是 6」「兩顆相同」等已知條件，不可能的格子立刻灰掉，在剩下的格子裡數點數和 ≥ 10 的有幾格，就是條件機率 P(A∣B)。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '擲兩顆公正骰子，A 表示點數和 ≥ 10。已知至少一顆是 6，求 A 發生的機率。已知第一顆是 6 呢？',
  params: [{ key: 'b', label: '已知條件', min: 0, max: 4, step: 1, smooth: false, hidden: true }],
  steps: [
    { title: '沒有條件', text: '36 種結果機會一樣，點數和 ≥ 10 的有 6 種（橘色），P(A) = ⟦6|36⟧ = ⟦1|6⟧。', values: { b: 0 } },
    { title: '已知第一顆是 6', text: '不可能的 30 格灰掉，只剩第一顆是 6 的 6 格。其中和 ≥ 10 的有 3 格，P(A ∣ B) = ⟦3|6⟧ = ⟦1|2⟧，比 ⟦1|6⟧ 大很多。', values: { b: 1 } },
    { title: '已知至少一顆是 6', text: '剩 11 格，不是 12 格，因為 (6, 6) 只能算一次。其中和 ≥ 10 的有 5 格，P(A ∣ B) = ⟦5|11⟧，和上一步不一樣。', values: { b: 3 } },
    { title: '已知兩顆點數相同', text: '剩 6 格，和 ≥ 10 的只有 (5, 5)、(6, 6) 兩格，P(A ∣ B) = ⟦2|6⟧ = ⟦1|3⟧。', values: { b: 2 } },
    { title: '條件讓 A 不可能', text: '已知第二顆是 1，點數和最多 7，剩下的 6 格沒有一格是橘色，P(A ∣ B) = 0。', values: { b: 4 } },
  ],
  viewBox: [500, 420],
  render: (v) => {
    const b = Math.round(v.b);
    const { nB, nAB } = diceCount(b);
    const cells = [];
    for (let i = 1; i <= 6; i++)
      for (let j = 1; j <= 6; j++) {
        const x = DG.x + (j - 1) * DG.s;
        const y = DG.y + (i - 1) * DG.s;
        const okB = DICE_B[b].f(i, j);
        const okA = inA(i, j);
        const fill = !okB ? '#ebe8e1' : okA ? C.accent : '#fff';
        cells.push(
          <g key={`${i}${j}`}>
            <rect x={x + 2} y={y + 2} width={DG.s - 4} height={DG.s - 4} rx={6} fill={fill} stroke={okB ? C.navy : okA ? C.accent : '#d6d2c8'} strokeWidth={okB ? 1.5 : 1} strokeDasharray={!okB && okA ? '4 3' : undefined} />
            <text x={x + DG.s / 2} y={y + DG.s / 2 + 5} fontSize={14} textAnchor="middle" fill={!okB ? '#b7b2a6' : okA ? '#fff' : C.navy} fontWeight={okB ? 700 : 400}>
              {i + j}
            </text>
          </g>,
        );
      }
    return (
      <g>
        <text x={DG.x + 3 * DG.s} y={24} fontSize={13} fill={C.axis} textAnchor="middle" fontWeight={700}>第二顆的點數</text>
        {[1, 2, 3, 4, 5, 6].map((k) => (
          <g key={k}>
            <text x={DG.x + (k - 0.5) * DG.s} y={DG.y - 10} fontSize={13} fill={C.axis} textAnchor="middle">{k}</text>
            <text x={DG.x - 10} y={DG.y + (k - 0.5) * DG.s + 5} fontSize={13} fill={C.axis} textAnchor="end">{k}</text>
          </g>
        ))}
        <text x={18} y={DG.y + 3 * DG.s} fontSize={13} fill={C.axis} textAnchor="middle" fontWeight={700} transform={`rotate(-90 18 ${DG.y + 3 * DG.s})`}>第一顆的點數</text>
        {cells}
        <g style={{ cursor: 'pointer' }}>
          <text x={DB.x} y={DB.y - 12} fontSize={13} fill={C.navy} fontWeight={700}>已知條件 B</text>
          {DICE_B.map((d, k) => (
            <g key={d.name}>
              <rect x={DB.x} y={dbY(k)} width={DB.w} height={DB.h} rx={8} fill={k === b ? C.navy : '#fff'} stroke={C.navy} strokeWidth={1.5} />
              <text x={DB.x + DB.w / 2} y={dbY(k) + 25} fontSize={14} fontWeight={700} textAnchor="middle" fill={k === b ? '#fff' : C.navy}>{d.name}</text>
            </g>
          ))}
        </g>
        <rect x={DG.x} y={354} width={14} height={14} rx={3} fill={C.accent} />
        <text x={DG.x + 20} y={366} fontSize={12} fill={C.navy}>A：點數和 ≥ 10</text>
        <rect x={DG.x + 130} y={354} width={14} height={14} rx={3} fill="#ebe8e1" />
        <text x={DG.x + 150} y={366} fontSize={12} fill={C.navy}>B 不成立，排除</text>
        <text x={250} y={404} fontSize={16} fill={C.navy} fontWeight={700} textAnchor="middle">
          剩 {nB} 格，其中橘色 {nAB} 格，P(A ∣ B) = {nAB} / {nB}
        </text>
      </g>
    );
  },
  readout: (v) => {
    const b = Math.round(v.b);
    const { nB, nAB } = diceCount(b);
    return [
      { label: '已知條件 B', value: DICE_B[b].name },
      { label: '樣本空間縮小成', value: `n(B) = ${nB} 格` },
      { label: '其中 A 也發生', value: `n(A ∩ B) = ${nAB} 格` },
      { label: 'P(A ∣ B)', value: `⟦${nAB}|${nB}⟧${frac(nAB, nB) !== `⟦${nAB}|${nB}⟧` ? ` = ${frac(nAB, nB)}` : ''}`, strong: true },
      { label: '沒有條件時 P(A)', value: '⟦6|36⟧ = ⟦1|6⟧' },
    ];
  },
  onDrag: (px, py, _v, start) => {
    if (!start || px < DB.x || px > DB.x + DB.w) return null;
    for (let k = 0; k < DICE_B.length; k++) if (py >= dbY(k) && py <= dbY(k) + DB.h) return { b: k };
    return null;
  },
  dragHint: '點右邊的條件，看樣本空間怎麼縮小',
  mistakes: [
    '分母還用 36。已知 B 發生，樣本空間就縮小成 B，分母要換成 n(B)。',
    '「至少一顆是 6」算成 12 種。(6, 6) 同時屬於「第一顆是 6」和「第二顆是 6」，只能算一次，是 11 種。',
    '把 P(A ∣ B) 和 P(B ∣ A) 搞混。P(A ∣ B) 是在 B 裡面看 A 佔多少，分母是 B。',
  ],
  faq: [
    { q: '數格子和公式 P(A ∣ B) = ⟦P(A ∩ B)|P(B)⟧ 一樣嗎？', a: '一樣。每格機率都是 ⟦1|36⟧，分子分母的 36 約掉，就剩 ⟦n(A ∩ B)|n(B)⟧。' },
    { q: '什麼時候 P(A ∣ B) = P(A)？', a: '知道 B 發生不影響 A 的機率時，A、B 獨立。這題的條件都會改變 A 的機率，所以都不獨立。' },
  ],
};

/* ═════════ 機率：抽籤先抽後抽一樣公平 ═════════ */

const LOT = { y: 74, r: 20 };
const lotX = (i: number, n: number) => 250 + (i - (n + 1) / 2) * Math.min(56, 440 / n);

function chainText(n: number, k: number) {
  const parts: string[] = [];
  for (let i = 0; i < k - 1; i++) parts.push(`⟦${n - 1 - i}|${n - i}⟧`);
  parts.push(n - k + 1 === 1 ? '1' : `⟦1|${n - k + 1}⟧`);
  return parts.join(' × ');
}

const drawOrder: ToolDef = {
  slug: 'lottery-draw-order-fair',
  title: '抽籤先抽後抽，機會一樣嗎',
  short: '先猜第一個抽和最後一個抽誰比較容易中，再播放每個人中獎的乘法算式。',
  book: '第四冊',
  chapter: '機率',
  track: '高二下・數A',
  seoTitle: '抽籤順序互動圖解｜不放回抽籤，第一個抽和最後一個抽中獎機率一樣嗎',
  seoDescription:
    'n 支籤只有 1 支有獎，大家輪流抽、抽完不放回。先猜第一個抽和最後一個抽誰的機會大，再揭曉：第 k 個人中獎要前面的人都沒中，乘法原理算出來每個人都是 1/n，和順序無關。附條件機率的常見混淆，老師可投影或嵌入上課使用。',
  question: '5 支籤裡只有 1 支有獎，5 個人依序各抽 1 支，抽完不放回。第 1 個抽和第 5 個抽，中獎的機率各是多少？',
  params: [
    { key: 'n', label: '籤的支數（1 支有獎）', min: 3, max: 8, step: 1, smooth: false },
    { key: 'k', label: '看第幾個人', min: 1, max: 8, step: 1, smooth: false, play: 4, maxFn: (v) => v.n },
    { key: 'rev', label: '揭曉', min: 0, max: 1, step: 1, kind: 'toggle', hidden: true },
  ],
  guess: {
    prompt: '5 支籤只有 1 支有獎，輪流抽、不放回。第 1 個抽和第 5 個抽，誰中獎的機會比較大？',
    options: ['第 1 個', '第 5 個', '一樣大'],
    answer: 2,
    reveal: 'rev',
  },
  steps: [
    { title: '先猜', text: '有人說先抽的機會大，因為獎還沒被抽走；也有人說後抽的機會大，因為剩下的籤比較少。先選你的答案再揭曉。', values: { n: 5, k: 1, rev: 0 } },
    { title: '第 1 個人', text: '5 支裡挑到有獎的那 1 支，機率 ⟦1|5⟧。', values: { n: 5, k: 1, rev: 1 } },
    { title: '第 2 個人', text: '第 2 個人要中，第 1 個人必須沒中：⟦4|5⟧ × ⟦1|4⟧ = ⟦1|5⟧。前面的人沒中的機會大，留給他的籤又比較少，兩件事剛好抵消。', values: { n: 5, k: 2, rev: 1 } },
    { title: '最後一個人', text: '前面 4 個都沒中，最後 1 支一定有獎：⟦4|5⟧ × ⟦3|4⟧ × ⟦2|3⟧ × ⟦1|2⟧ × 1 = ⟦1|5⟧。按播放從第 1 個看到最後一個，每個人都一樣。', values: { n: 5, k: 5, rev: 1 } },
    { title: '換成 8 支籤', text: '8 支籤 1 支有獎，每個人都是 ⟦1|8⟧。如果有 2 支有獎，每個人都是 ⟦2|8⟧，一樣和順序無關。', values: { n: 8, k: 3, rev: 1 } },
  ],
  viewBox: [500, 380],
  render: (v) => {
    const n = Math.round(v.n);
    const k = Math.min(Math.round(v.k), n);
    const rev = v.rev === 1;
    const top = 150;
    const base = 320;
    const H = 130;
    const bw = Math.min(40, 300 / n);
    const people = [];
    for (let i = 1; i <= n; i++) {
      const x = lotX(i, n);
      const isK = rev && i === k;
      const before = rev && i < k;
      const ph = (H * (1 / n)) / (1 / 3);
      people.push(
        <g key={i}>
          <circle cx={x} cy={LOT.y} r={LOT.r} fill={isK ? C.accent : before ? '#ebe8e1' : '#fff'} stroke={C.navy} strokeWidth={1.5} />
          <text x={x} y={LOT.y + 5} fontSize={14} textAnchor="middle" fill={isK ? '#fff' : C.navy} fontWeight={700}>{i}</text>
          {rev && i <= k && (
            <text x={x} y={LOT.y + LOT.r + 18} fontSize={12} textAnchor="middle" fill={isK ? C.accent : C.muted} fontWeight={700}>{isK ? '中' : '沒中'}</text>
          )}
          {rev ? (
            <g>
              <rect x={x - bw / 2} y={base - ph} width={bw} height={ph} fill={i === k ? C.accent : C.blue} opacity={i === k ? 1 : 0.55} />
              <text x={x} y={base - ph - 6} fontSize={11} textAnchor="middle" fill={C.navy}>{fx(100 / n, 1)}%</text>
            </g>
          ) : (
            <g>
              <rect x={x - bw / 2} y={base - 50} width={bw} height={50} fill="none" stroke={C.muted} strokeDasharray="4 3" />
              <text x={x} y={base - 20} fontSize={16} textAnchor="middle" fill={C.muted} fontWeight={700}>?</text>
            </g>
          )}
          <text x={x} y={base + 16} fontSize={11} textAnchor="middle" fill={C.axis}>第 {i} 個</text>
        </g>,
      );
    }
    return (
      <g>
        <text x={250} y={30} fontSize={14} fill={C.navy} fontWeight={700} textAnchor="middle">{n} 支籤，1 支有獎，依序抽、不放回</text>
        <text x={14} y={top - 4} fontSize={12} fill={C.axis}>每個人中獎的機率</text>
        <line x1={20} y1={base} x2={480} y2={base} stroke={C.axis} strokeWidth={1.3} />
        {people}
        <text x={250} y={364} fontSize={15} fill={C.navy} fontWeight={700} textAnchor="middle">
          {rev ? `第 ${k} 個人中獎的機率 = ${fx(100 / n, 1)}%，和第 1 個人一樣` : '先選答案再按揭曉'}
        </text>
      </g>
    );
  },
  readout: (v) => {
    const n = Math.round(v.n);
    const k = Math.min(Math.round(v.k), n);
    if (v.rev !== 1) return [{ label: '中獎機率', value: '先在上面選答案，再按揭曉' }];
    return [
      { label: `第 ${k} 個人中獎`, value: k === 1 ? `直接抽中：⟦1|${n}⟧` : `前 ${k - 1} 個都沒中，第 ${k} 個中` },
      { label: '乘法原理', value: `${chainText(n, k)} = ⟦1|${n}⟧`, strong: true },
      { label: '每個人', value: `都是 ⟦1|${n}⟧，和抽的順序無關` },
    ];
  },
  dragHint: '先猜再揭曉，揭曉後按「看第幾個人」的播放鍵',
  mistakes: [
    '以為前面的人抽走籤，後面的人機會就變了。抽之前算的機率，每個人都是 ⟦1|n⟧。',
    '把「第 2 個人中獎」和「已知第 1 個人沒中，第 2 個人中獎」搞混。後者是條件機率 ⟦1|4⟧，前者是 ⟦4|5⟧ × ⟦1|4⟧ = ⟦1|5⟧。',
    '算第 k 個人時忘了乘上前面每個人都沒中的機率。',
  ],
  faq: [
    { q: '如果第 1 個人抽完馬上公布結果呢？', a: '公布之後，後面的人知道了新資訊，要改用條件機率：第 1 個人沒中，剩下每個人變成 ⟦1|n − 1⟧；第 1 個人中了，後面每個人都是 0。但在大家都還沒抽之前，每個人的機會一樣。' },
    { q: '有 m 支有獎時呢？', a: '每個人中獎的機率都是 ⟦m|n⟧。可以想成把 n 支籤隨機排成一列，第 k 個位置是有獎籤的機率，每個位置都一樣。' },
  ],
};

/* ═════════ 圓錐曲線：雙曲線，到兩焦點的距離差固定 ═════════ */

const HF: Frame = { l: 30, r: 450, t: 20, b: 380, x0: -10, x1: 10, y0: -8.5, y1: 8.5 };
const HC = 5;
const hypB = (a: number) => Math.sqrt(Math.max(HC * HC - a * a, 0.0001));
const hypP = (v: Values): [number, number] => {
  const s = v.br === 1 ? -1 : 1;
  return [s * v.a * Math.cosh(v.u), hypB(v.a) * Math.sinh(v.u)];
};

const hyperbolaDiff: ToolDef = {
  slug: 'hyperbola-distance-difference',
  title: '雙曲線：到兩焦點的距離差固定',
  short: '拖曳雙曲線上的點 P，看 PF₁ 和 PF₂ 一直在變，但兩者的差永遠是 2a。',
  book: '第四冊',
  chapter: '圓錐曲線',
  track: '高二下・數B',
  seoTitle: '雙曲線互動圖解｜∣PF₁ − PF₂∣ = 2a、c² = a² + b²、漸近線',
  seoDescription:
    '拖曳雙曲線上的點 P，到兩焦點的距離 PF₁、PF₂ 都在變，但距離差永遠是 2a。換到另一支時差的方向相反，所以定義要加絕對值。拉動 a 看開口與漸近線怎麼變，對照 c² = a² + b² 與橢圓的差別。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '雙曲線 ⟦x²|9⟧ − ⟦y²|16⟧ = 1 上一點 P 到焦點 F₂(5, 0) 的距離是 ⟦16|3⟧，且 P 在右支。求 P 到另一個焦點 F₁(−5, 0) 的距離。',
  params: [
    { key: 'a', label: '貫軸長的一半 a', min: 1, max: 4.5, step: 0.5 },
    { key: 'u', label: 'P 的位置', min: -3, max: 3, step: 0.001, hidden: true },
    { key: 'br', label: '哪一支', min: 0, max: 1, step: 1, smooth: false, hidden: true },
  ],
  steps: [
    { title: 'P 在頂點', text: '焦點 F₁(−5, 0)、F₂(5, 0)，a = 3。P 在右頂點 (3, 0)：PF₁ = 8、PF₂ = 2，差是 6 = 2a。', values: { a: 3, u: 0, br: 0 } },
    { title: 'P 換一個位置', text: 'P 在 (5, ⟦16|3⟧)：PF₂ = ⟦16|3⟧、PF₁ = ⟦34|3⟧，差還是 6。拖曳 P 到右支任何地方都一樣。', values: { a: 3, u: Math.log(3), br: 0 } },
    { title: '換到左支', text: '在左支上換成 PF₂ 比較長，PF₂ − PF₁ = 6。所以定義寫成 ∣PF₁ − PF₂∣ = 2a，兩支合起來才是整條雙曲線。', values: { a: 3, u: 0.6, br: 1 } },
    { title: 'a 變小', text: 'c 固定是 5，a 變成 1.5 時 b = √⟨25 − 2.25⟩ ≈ 4.77 變大，漸近線 y = ±⟦b|a⟧x 變陡，開口張得很開。', values: { a: 1.5, u: 0.5, br: 0 } },
    { title: 'a 接近 c', text: 'a = 4.5 時 b 很小，雙曲線貼近 x 軸。2a 一定要小於 2c：三角形 PF₁F₂ 兩邊的差要小於第三邊。', values: { a: 4.5, u: 0.8, br: 0 } },
  ],
  viewBox: [480, 420],
  render: (v) => {
    const a = v.a;
    const b = hypB(a);
    const um = Math.asinh(HF.y1 / b);
    const branch = (s: number) => {
      const pts: [number, number][] = [];
      for (let i = 0; i <= 120; i++) {
        const u = -um + (2 * um * i) / 120;
        const x = s * a * Math.cosh(u);
        if (Math.abs(x) > HF.x1) continue;
        pts.push([X(HF, x), Y(HF, b * Math.sinh(u))]);
      }
      return pts;
    };
    const [px, py] = hypP(v);
    const P: [number, number] = [X(HF, px), Y(HF, py)];
    const F1: [number, number] = [X(HF, -HC), Y(HF, 0)];
    const F2: [number, number] = [X(HF, HC), Y(HF, 0)];
    const d1 = Math.hypot(px + HC, py);
    const d2 = Math.hypot(px - HC, py);
    const k = b / a;
    const ax = Math.min(HF.x1, HF.y1 / k);
    const mid = (A: [number, number], B: [number, number]): [number, number] => [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    const m1 = mid(P, F1);
    const m2 = mid(P, F2);
    return (
      <g>
        <Plane F={HF} step={1} label={2} />
        <line x1={X(HF, -ax)} y1={Y(HF, -k * ax)} x2={X(HF, ax)} y2={Y(HF, k * ax)} stroke={C.muted} strokeWidth={1.3} strokeDasharray="6 5" />
        <line x1={X(HF, -ax)} y1={Y(HF, k * ax)} x2={X(HF, ax)} y2={Y(HF, -k * ax)} stroke={C.muted} strokeWidth={1.3} strokeDasharray="6 5" />
        <polyline points={polyline(branch(1))} fill="none" stroke={C.navy} strokeWidth={2.5} />
        <polyline points={polyline(branch(-1))} fill="none" stroke={C.navy} strokeWidth={2.5} />
        <line x1={P[0]} y1={P[1]} x2={F1[0]} y2={F1[1]} stroke={C.blue} strokeWidth={2.5} />
        <line x1={P[0]} y1={P[1]} x2={F2[0]} y2={F2[1]} stroke={C.green} strokeWidth={2.5} />
        <text x={m1[0]} y={m1[1] - 8} fontSize={13} fill={C.blue} fontWeight={700} textAnchor="middle" {...HALO}>PF₁ = {fx(d1, 2)}</text>
        <text x={m2[0]} y={m2[1] + 18} fontSize={13} fill={C.green} fontWeight={700} textAnchor="middle" {...HALO}>PF₂ = {fx(d2, 2)}</text>
        <circle cx={F1[0]} cy={F1[1]} r={5} fill={C.navy} />
        <text x={F1[0]} y={F1[1] + 20} fontSize={13} fill={C.navy} fontWeight={700} textAnchor="middle" {...HALO}>F₁</text>
        <circle cx={F2[0]} cy={F2[1]} r={5} fill={C.navy} />
        <text x={F2[0]} y={F2[1] + 20} fontSize={13} fill={C.navy} fontWeight={700} textAnchor="middle" {...HALO}>F₂</text>
        <Handle x={P[0]} y={P[1]} label="P" dx={px >= 0 ? 12 : -12} dy={-12} />
        <text x={240} y={408} fontSize={15} fill={C.navy} fontWeight={700} textAnchor="middle">
          ∣PF₁ − PF₂∣ = ∣{fx(d1, 2)} − {fx(d2, 2)}∣ = {fx(Math.abs(d1 - d2), 2)} = 2a
        </text>
      </g>
    );
  },
  readout: (v) => {
    const a = v.a;
    const b2 = HC * HC - a * a;
    const [px, py] = hypP(v);
    const d1 = Math.hypot(px + HC, py);
    const d2 = Math.hypot(px - HC, py);
    return [
      { label: '方程式', value: `⟦x²|${fx(a * a, 2)}⟧ − ⟦y²|${fx(b2, 2)}⟧ = 1` },
      { label: 'a、b、c', value: `a = ${fx(a, 2)}、b = ${Number.isInteger(Math.sqrt(b2)) ? Math.sqrt(b2) : `√⟨${fx(b2, 2)}⟩ ≈ ${fx(Math.sqrt(b2), 2)}`}、c = 5（c² = a² + b²）` },
      { label: 'P', value: `(${fx(px, 2)}, ${fx(py, 2)})，在${v.br === 1 ? '左' : '右'}支` },
      { label: 'PF₁、PF₂', value: `${fx(d1, 2)}、${fx(d2, 2)}` },
      { label: '∣PF₁ − PF₂∣', value: `${fx(Math.abs(d1 - d2), 2)} = 2a`, strong: true },
      { label: '漸近線', value: `y = ±⟦b|a⟧x ≈ ±${fx(Math.sqrt(b2) / a, 2)}x` },
    ];
  },
  onDrag: (px, py, v): Values => {
    const x = invX(HF, px);
    const y = clamp(invY(HF, py), HF.y0 + 0.2, HF.y1 - 0.2);
    return { br: x < 0 ? 1 : 0, u: Math.asinh(y / hypB(v.a)) };
  },
  dragHint: '拖曳橘色的點 P，它會沿著雙曲線走；拖到左邊就換到左支',
  mistakes: [
    '把雙曲線的 c² = a² + b² 記成橢圓的 a² = b² + c²。雙曲線的 c 最大，橢圓的 a 最大。',
    '忘了絕對值，只寫 PF₁ − PF₂ = 2a。這樣只描述右支，左支是 PF₂ − PF₁ = 2a。',
    '漸近線斜率寫成 ±⟦a|b⟧。⟦x²|a²⟧ − ⟦y²|b²⟧ = 1 的漸近線是 y = ±⟦b|a⟧x，把等號右邊的 1 換成 0 就能求出。',
  ],
  faq: [
    { q: '為什麼 2a 一定小於 2c？', a: 'P、F₁、F₂ 圍成三角形時，兩邊的差小於第三邊，所以 ∣PF₁ − PF₂∣ < F₁F₂ = 2c。如果 2a = 2c，圖形退化成 x 軸上的兩條射線。' },
    { q: '雙曲線在生活中用在哪？', a: '早期的船用 LORAN 定位：兩個基地台同時發訊號，船收到的時間差固定，表示到兩台的距離差固定，船就在一條雙曲線上；再用另一組基地台的雙曲線交出位置。' },
  ],
};

export const MATH_BOOK4C_TOOLS: ToolDef[] = [matrixCompose, matrixTables, condDice, drawOrder, hyperbolaDiff];

export { Buttons, hitBtn, btnX, frac, HALO, type BtnRow };
