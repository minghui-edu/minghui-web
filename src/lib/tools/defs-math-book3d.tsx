import type { ToolDef, Values } from './types';
import { C } from './types';
import { fx, clamp, X, Y, invX, invY, Plane, Handle, nearest, polyline, type Frame } from './defs-math-chapters';
import { frac, HALO } from './defs-math-book4c';
import { BOOK3, surdText, type P2 } from './defs-math-book3b';

/* 第三冊補齊（下）：平面向量 5 支 */

const { BOOK, TRACK, TRACK_A } = BOOK3;
const CH = '平面向量';

const pn = (n: number) => (n < 0 ? `(${fx(n, 1)})` : fx(n, 1));
const vt = (x: number, y: number) => `(${fx(x, 2)}, ${fx(y, 2)})`;
/** 箭頭顏色標記 */
function Marks({ pre, cols }: { pre: string; cols: string[] }) {
  return (
    <defs>
      {cols.map((c, i) => (
        <marker key={i} id={`${pre}${i}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill={c} />
        </marker>
      ))}
    </defs>
  );
}
function Arrow({ F, from, to, col, mk, w = 2.6, dash }: { F: Frame; from: P2; to: P2; col: string; mk: string; w?: number; dash?: string }) {
  if (Math.hypot(to[0] - from[0], to[1] - from[1]) < 1e-6) return null;
  return <line x1={X(F, from[0])} y1={Y(F, from[1])} x2={X(F, to[0])} y2={Y(F, to[1])} stroke={col} strokeWidth={w} strokeDasharray={dash} markerEnd={`url(#${mk})`} />;
}
const half = (n: number) => Math.round(n * 2) / 2;

/* ═════════ 內積與正射影 ═════════ */

const DP: Frame = { l: 30, r: 430, t: 20, b: 420, x0: -5, x1: 5, y0: -5, y1: 5 };

const dotProj: ToolDef = {
  slug: 'dot-product-projection',
  title: '內積與正射影',
  short: '拖兩個向量，看 b 在 a 上的影子：影子長乘 |a| 就是內積，夾角變鈍角時影子反向、內積變負。',
  book: BOOK,
  chapter: CH,
  track: TRACK,
  seoTitle: '向量內積與正射影互動圖解｜a = (3, 4)、b = (2, 1) 的內積、夾角與正射影',
  seoDescription:
    '拖動向量 a、b，從 b 的終點往 a 所在直線畫垂線，得到 b 在 a 上的正射影。內積 a·b = |a| × (正射影的有號長度)，銳角時為正、直角時為 0、鈍角時為負。即時算出 a·b、cos θ、夾角與正射影向量。附常見錯誤，老師可投影或嵌入上課使用。',
  question: 'a = (3, 4)、b = (2, 1)。求 a·b、a 與 b 夾角的餘弦值，以及 b 在 a 上的正射影。',
  params: [
    { key: 'ax', label: 'a 的 x', min: -5, max: 5, step: 0.5, hidden: true },
    { key: 'ay', label: 'a 的 y', min: -5, max: 5, step: 0.5, hidden: true },
    { key: 'bx', label: 'b 的 x', min: -5, max: 5, step: 0.5, hidden: true },
    { key: 'by', label: 'b 的 y', min: -5, max: 5, step: 0.5, hidden: true },
  ],
  steps: [
    { title: '內積的兩種算法', text: 'a·b = 3 × 2 + 4 × 1 = 10。也等於 |a||b| cos θ，所以 cos θ = ⟦10|5√⟨5⟩⟧ = ⟦2√⟨5⟩|5⟧ ≈ 0.894。', values: { ax: 3, ay: 4, bx: 2, by: 1 } },
    { title: 'b 在 a 上的影子', text: '從 b 的終點往 a 畫垂線，影子（正射影）= ⟦a·b|∣a∣²⟧a = ⟦10|25⟧(3, 4) = (⟦6|5⟧, ⟦8|5⟧)，長度 2 = ⟦a·b|∣a∣⟧。', values: { ax: 3, ay: 4, bx: 2, by: 1 } },
    { title: '垂直：內積 0', text: 'b = (4, −3) 和 a 垂直，影子縮成一點，a·b = 12 − 12 = 0。', values: { ax: 3, ay: 4, bx: 4, by: -3 } },
    { title: '鈍角：內積負', text: 'b = (−3, 1)，夾角超過 90°，影子落在 a 的反方向，a·b = −9 + 4 = −5。', values: { ax: 3, ay: 4, bx: -3, by: 1 } },
    { title: '同方向：內積最大', text: 'b 和 a 同方向時影子就是 b 自己，a·b = |a||b|。長度固定時，同方向內積最大。', values: { ax: 3, ay: 4, bx: 1.5, by: 2 } },
  ],
  viewBox: [440, 440],
  render: (v) => {
    const { ax, ay, bx, by } = v;
    const aa = ax * ax + ay * ay;
    const d = ax * bx + ay * by;
    const k = aa > 1e-9 ? d / aa : 0;
    const foot: P2 = [k * ax, k * ay];
    const col = Math.abs(d) < 1e-9 ? C.muted : d > 0 ? C.green : C.red;
    const ta = Math.atan2(ay, ax);
    const tb = Math.atan2(by, bx);
    let dt = tb - ta;
    while (dt > Math.PI) dt -= 2 * Math.PI;
    while (dt < -Math.PI) dt += 2 * Math.PI;
    const O: P2 = [X(DP, 0), Y(DP, 0)];
    const rr = 28;
    const L = 20 / Math.sqrt(Math.max(aa, 1e-9));
    return (
      <g>
        <Marks pre="dp" cols={[C.blue, C.navy, col]} />
        <defs><clipPath id="dp-c"><rect x={DP.l} y={DP.t} width={DP.r - DP.l} height={DP.b - DP.t} /></clipPath></defs>
        <Plane F={DP} step={1} label={2} />
        <g clipPath="url(#dp-c)">
          <line x1={X(DP, -ax * L)} y1={Y(DP, -ay * L)} x2={X(DP, ax * L)} y2={Y(DP, ay * L)} stroke={C.blue} strokeWidth={1} opacity={0.4} />
        </g>
        <line x1={X(DP, bx)} y1={Y(DP, by)} x2={X(DP, foot[0])} y2={Y(DP, foot[1])} stroke={C.muted} strokeDasharray="4 3" />
        <Arrow F={DP} from={[0, 0]} to={foot} col={col} mk="dp2" w={6} />
        <Arrow F={DP} from={[0, 0]} to={[ax, ay]} col={C.blue} mk="dp0" />
        <Arrow F={DP} from={[0, 0]} to={[bx, by]} col={C.navy} mk="dp1" />
        <path d={`M ${O[0] + rr * Math.cos(ta)} ${O[1] - rr * Math.sin(ta)} A ${rr} ${rr} 0 0 ${dt > 0 ? 0 : 1} ${O[0] + rr * Math.cos(tb)} ${O[1] - rr * Math.sin(tb)}`} fill="none" stroke={C.navy} />
        <text x={O[0] + 40 * Math.cos(ta + dt / 2)} y={O[1] - 40 * Math.sin(ta + dt / 2) + 4} fontSize={13} fontWeight={700} fill={C.navy} textAnchor="middle" {...HALO}>θ</text>
        <text x={X(DP, foot[0] / 2) + 8} y={Y(DP, foot[1] / 2) + 16} fontSize={12} fontWeight={700} fill={col} {...HALO}>正射影</text>
        <Handle x={X(DP, ax)} y={Y(DP, ay)} label="a" dx={10} dy={-10} />
        <Handle x={X(DP, bx)} y={Y(DP, by)} label="b" dx={10} dy={-10} />
      </g>
    );
  },
  readout: (v) => {
    const { ax, ay, bx, by } = v;
    const aa = ax * ax + ay * ay;
    const bb = bx * bx + by * by;
    const d = ax * bx + ay * by;
    if (aa < 1e-9 || bb < 1e-9) return [{ label: '提醒', value: '零向量沒有方向，夾角沒有定義' }];
    const c = d / Math.sqrt(aa * bb);
    return [
      { label: 'a·b', value: `${fx(ax, 1)} × ${pn(bx)} + ${pn(ay)} × ${pn(by)} = ${fx(d, 2)}`, strong: true },
      { label: '|a|、|b|', value: `${surdText(Math.sqrt(aa))}、${surdText(Math.sqrt(bb))}` },
      { label: 'cos θ', value: `⟦a·b|∣a∣∣b∣⟧ ≈ ${fx(c, 3)}，θ ≈ ${fx((Math.acos(clamp(c, -1, 1)) * 180) / Math.PI, 1)}°` },
      { label: 'b 在 a 上的正射影', value: `⟦a·b|∣a∣²⟧a = ${vt((d / aa) * ax, (d / aa) * ay)}`, strong: true },
    ];
  },
  onDrag: (px, py, v, start): Values => {
    const g = start ? nearest(px, py, [[X(DP, v.ax), Y(DP, v.ay)], [X(DP, v.bx), Y(DP, v.by)]]) : (v._g ?? 0);
    const x = clamp(half(invX(DP, px)), -5, 5);
    const y = clamp(half(invY(DP, py)), -5, 5);
    const out: Values = g === 0 ? { ax: x, ay: y } : { bx: x, by: y };
    return start ? { ...out, _g: g } : out;
  },
  dragHint: '拖 a、b 兩個向量的終點',
  mistakes: [
    '正射影向量寫成 ⟦a·b|∣a∣⟧a。這樣長度多乘了 |a|，要除以 |a|² 才對；⟦a·b|∣a∣⟧ 是正射影的有號長度。',
    '分不清「b 在 a 上」和「a 在 b 上」。b 在 a 上的正射影落在 a 所在的直線上，分母用 |a|²。',
    '以為內積是向量。a·b 是一個數，可正可負可為 0。',
  ],
  faq: [
    { q: '內積的幾何意義？', a: 'a·b = |a| × (b 在 a 方向的有號長度)。在物理上，力 F 讓物體位移 s 所做的功就是 F·s，只有沿著位移方向的分力才算數。' },
    { q: '怎麼用內積判斷垂直？', a: '兩個非零向量 a·b = 0 時互相垂直。例如 (3, 4) 和 (4, −3)：12 − 12 = 0。' },
  ],
};

/* ═════════ 分點公式（向量） ═════════ */

const VS: Frame = { l: 30, r: 490, t: 20, b: 400, x0: -2, x1: 12, y0: -3, y1: 8 };

const vecSection: ToolDef = {
  slug: 'vector-section-formula',
  title: '分點公式：OP 用 OA、OB 表示',
  short: '拖 A、B，調比例 m : n，OP 拆成 OA、OB 的倍數，係數加起來一定是 1；也能切換外分點。',
  book: BOOK,
  chapter: CH,
  track: TRACK,
  seoTitle: '向量分點公式互動圖解｜AP : PB = m : n 時 OP = n/(m+n) OA + m/(m+n) OB',
  seoDescription:
    '拖動 A、B，調整 AP : PB = m : n，OP 立刻拆成 OA 的 n/(m+n) 倍加上 OB 的 m/(m+n) 倍，用平行四邊形畫出來，係數和永遠是 1。切換外分點，看係數變成一正一負。附常見錯誤，老師可投影或嵌入上課使用。',
  question: 'O 為原點，A(1, 5)、B(7, 2)。P 在線段 AB 上且 AP : PB = 2 : 1，以 OA、OB 表示 OP，並求 P 的坐標。',
  params: [
    { key: 'ax', label: 'A 的 x', min: -2, max: 12, step: 1, hidden: true },
    { key: 'ay', label: 'A 的 y', min: -3, max: 8, step: 1, hidden: true },
    { key: 'bx', label: 'B 的 x', min: -2, max: 12, step: 1, hidden: true },
    { key: 'by', label: 'B 的 y', min: -3, max: 8, step: 1, hidden: true },
    { key: 'm', label: 'm（AP 的份數）', min: 1, max: 5, step: 1, smooth: false },
    { key: 'n', label: 'n（PB 的份數）', min: 1, max: 5, step: 1, smooth: false },
    { key: 'ext', label: '改成外分點', min: 0, max: 1, step: 1, kind: 'toggle' },
  ],
  steps: [
    { title: 'AP : PB = 2 : 1', text: 'P 在 AB 上離 B 比較近。OP = ⟦1|3⟧OA + ⟦2|3⟧OB：離 B 近，OB 的係數就比較大。', values: { ax: 1, ay: 5, bx: 7, by: 2, m: 2, n: 1, ext: 0 } },
    { title: '算坐標', text: 'P = ⟦1|3⟧(1, 5) + ⟦2|3⟧(7, 2) = (5, 3)。藍、綠兩段虛線就是 ⟦1|3⟧OA 和 ⟦2|3⟧OB 接起來。', values: { ax: 1, ay: 5, bx: 7, by: 2, m: 2, n: 1, ext: 0 } },
    { title: '係數和是 1', text: '⟦n|m + n⟧ + ⟦m|m + n⟧ = 1。反過來，OP = sOA + tOB 且 s + t = 1，P 一定在直線 AB 上。', values: { ax: 1, ay: 5, bx: 7, by: 2, m: 1, n: 1, ext: 0 } },
    { title: '外分點', text: 'AP : PB = 3 : 1 而 P 在 AB 延長線上：OP = −⟦1|2⟧OA + ⟦3|2⟧OB = (10, ⟦1|2⟧)。係數一負一正，和還是 1。', values: { ax: 1, ay: 5, bx: 7, by: 2, m: 3, n: 1, ext: 1 } },
    { title: '換一組點', text: '拖 A、B 到任何位置，公式都一樣成立，和 O 在哪裡無關。', values: { ax: 0, ay: 6, bx: 9, by: 0, m: 1, n: 2, ext: 0 } },
  ],
  viewBox: [520, 420],
  render: (v) => {
    const { ax, ay, bx, by, m, n, ext } = v;
    const bad = ext === 1 && m === n;
    const s = ext ? -n / (m - n) : n / (m + n);
    const t = ext ? m / (m - n) : m / (m + n);
    const P: P2 = [s * ax + t * bx, s * ay + t * by];
    const sa: P2 = [s * ax, s * ay];
    const L = 12;
    const d: P2 = [bx - ax, by - ay];
    return (
      <g>
        <Marks pre="vs" cols={[C.blue, C.green, C.accent]} />
        <defs><clipPath id="vs-c"><rect x={VS.l} y={VS.t} width={VS.r - VS.l} height={VS.b - VS.t} /></clipPath></defs>
        <Plane F={VS} step={1} label={2} />
        <g clipPath="url(#vs-c)">
          {ext === 1 && <line x1={X(VS, ax - d[0] * L)} y1={Y(VS, ay - d[1] * L)} x2={X(VS, ax + d[0] * L)} y2={Y(VS, ay + d[1] * L)} stroke={C.muted} strokeDasharray="5 4" />}
          <line x1={X(VS, ax)} y1={Y(VS, ay)} x2={X(VS, bx)} y2={Y(VS, by)} stroke={C.navy} strokeWidth={2} />
          <Arrow F={VS} from={[0, 0]} to={[ax, ay]} col={C.blue} mk="vs0" w={2} />
          <Arrow F={VS} from={[0, 0]} to={[bx, by]} col={C.green} mk="vs1" w={2} />
          {!bad && (
            <g>
              <Arrow F={VS} from={[0, 0]} to={sa} col={C.blue} mk="vs0" w={1.6} dash="5 4" />
              <Arrow F={VS} from={sa} to={P} col={C.green} mk="vs1" w={1.6} dash="5 4" />
              <Arrow F={VS} from={[0, 0]} to={P} col={C.accent} mk="vs2" w={3} />
              <circle cx={X(VS, P[0])} cy={Y(VS, P[1])} r={6} fill={C.accent} stroke="#fff" strokeWidth={2} />
              <text x={X(VS, P[0]) + 9} y={Y(VS, P[1]) + 18} fontSize={14} fontWeight={700} fill={C.accent} {...HALO}>P</text>
            </g>
          )}
        </g>
        <circle cx={X(VS, 0)} cy={Y(VS, 0)} r={4} fill={C.navy} />
        <Handle x={X(VS, ax)} y={Y(VS, ay)} label="A" dx={-14} dy={-8} />
        <Handle x={X(VS, bx)} y={Y(VS, by)} label="B" dx={12} dy={-10} />
        {bad && <text x={VS.l + 8} y={VS.t + 20} fontSize={14} fontWeight={700} fill={C.red}>m = n 時沒有外分點</text>}
      </g>
    );
  },
  readout: (v) => {
    const { ax, ay, bx, by, m, n, ext } = v;
    if (ext === 1 && m === n) return [{ label: '外分點', value: 'm = n 時不存在（P 要跑到無限遠）' }];
    const den = ext ? m - n : m + n;
    const sN = ext ? -n : n;
    const sT = (num: number) => frac(num, den);
    return [
      { label: `AP : PB = ${m} : ${n}`, value: ext ? '外分點（P 在延長線上）' : '內分點（P 在線段上）' },
      { label: 'OP', value: `${sT(sN)} OA + ${sT(m)} OB`.replace('+ −', '− '), strong: true },
      { label: 'P 的坐標', value: `(${frac(sN * ax + m * bx, den)}, ${frac(sN * ay + m * by, den)})`, strong: true },
      { label: '係數和', value: `${sT(sN)} + ${sT(m)} = 1` },
    ];
  },
  onDrag: (px, py, v, start): Values => {
    const g = start ? nearest(px, py, [[X(VS, v.ax), Y(VS, v.ay)], [X(VS, v.bx), Y(VS, v.by)]]) : (v._g ?? 0);
    const x = clamp(Math.round(invX(VS, px)), -2, 12);
    const y = clamp(Math.round(invY(VS, py)), -3, 8);
    const out: Values = g === 0 ? { ax: x, ay: y } : { bx: x, by: y };
    return start ? { ...out, _g: g } : out;
  },
  dragHint: '拖 A、B，拉桿改比例',
  mistakes: [
    '把係數配反，寫成 ⟦m|m + n⟧OA + ⟦n|m + n⟧OB。P 離哪一點近，那一點的係數就大；AP : PB = 2 : 1 時 P 靠近 B，OB 的係數是 ⟦2|3⟧。',
    '外分點的係數還是兩個正的。P 在延長線上時一個係數是負的，但和仍然是 1。',
    '用分點公式時把 O 搞錯。公式對任何起點 O 都成立，坐標題通常取原點。',
  ],
  faq: [
    { q: '三角形重心的向量式？', a: 'G 是中線 AM 的 2 : 1 分點，M 是 BC 中點，代分點公式得 OG = ⟦1|3⟧(OA + OB + OC)。' },
    { q: '怎麼用這個判斷三點共線？', a: '若 OP = sOA + tOB 且 s + t = 1，則 P、A、B 共線。這是向量證明共線最常用的方法。' },
  ],
};

/* ═════════ 力的合成與平衡 ═════════ */

const FF: Frame = { l: 30, r: 430, t: 20, b: 420, x0: -9, x1: 9, y0: -9, y1: 9 };

const forces: ToolDef = {
  slug: 'force-vector-addition-equilibrium',
  title: '力的合成與平衡',
  short: '拖兩個力，平行四邊形畫出合力，第三個力要和合力等長反向；打開首尾相接，三個力圍成封閉三角形。',
  book: BOOK,
  chapter: CH,
  track: TRACK,
  seoTitle: '力的合成與平衡互動圖解｜F₁ = (3, 4)、F₂ = (5, −2)，第三個力怎麼讓物體平衡',
  seoDescription:
    '拖動作用在同一點的兩個力 F₁、F₂，平行四邊形法則畫出合力 F₁ + F₂。要讓物體平衡，第三個力 F₃ = −(F₁ + F₂)，大小相等、方向相反。切換首尾相接，三個力剛好圍成封閉三角形。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '兩個力 F₁ = (3, 4)、F₂ = (5, −2) 作用在同一點，要再加一個力 F₃ 使物體平衡，求 F₃ 與它的大小。',
  params: [
    { key: 'f1x', label: 'F₁ 的 x', min: -8, max: 8, step: 0.5, hidden: true },
    { key: 'f1y', label: 'F₁ 的 y', min: -8, max: 8, step: 0.5, hidden: true },
    { key: 'f2x', label: 'F₂ 的 x', min: -8, max: 8, step: 0.5, hidden: true },
    { key: 'f2y', label: 'F₂ 的 y', min: -8, max: 8, step: 0.5, hidden: true },
    { key: 'tri', label: '首尾相接', min: 0, max: 1, step: 1, kind: 'toggle' },
  ],
  steps: [
    { title: '兩個力的合力', text: '以 F₁、F₂ 為邊畫平行四邊形，對角線就是合力 F₁ + F₂ = (3 + 5, 4 − 2) = (8, 2)。', values: { f1x: 3, f1y: 4, f2x: 5, f2y: -2, tri: 0 } },
    { title: '第三個力：等長反向', text: '要平衡，三個力的和是零向量，F₃ = −(F₁ + F₂) = (−8, −2)，大小 √⟨64 + 4⟩ = 2√⟨17⟩。', values: { f1x: 3, f1y: 4, f2x: 5, f2y: -2, tri: 0 } },
    { title: '首尾相接', text: '把 F₂ 接在 F₁ 的尾巴，再把 F₃ 接上去，剛好回到起點，圍成封閉的三角形。這就是平衡的圖像。', values: { f1x: 3, f1y: 4, f2x: 5, f2y: -2, tri: 1 } },
    { title: '三個等大的力', text: '三個一樣大的力，彼此夾 120°，合起來剛好是零。首尾相接是一個正三角形。', values: { f1x: 6, f1y: 0, f2x: -3, f2y: 3 * Math.sqrt(3), tri: 1 } },
    { title: '兩力夾角越大，合力越小', text: '兩個力方向接近相反時，合力很小，需要的平衡力也很小。', values: { f1x: 6, f1y: 1, f2x: -5, f2y: 1, tri: 0 } },
  ],
  viewBox: [440, 440],
  render: (v) => {
    const { f1x, f1y, f2x, f2y, tri } = v;
    const R: P2 = [f1x + f2x, f1y + f2y];
    const F3: P2 = [-R[0], -R[1]];
    return (
      <g>
        <Marks pre="ff" cols={[C.blue, C.green, C.red, C.accent]} />
        <defs><clipPath id="ff-c"><rect x={FF.l} y={FF.t} width={FF.r - FF.l} height={FF.b - FF.t} /></clipPath></defs>
        <Plane F={FF} step={1} label={2} />
        <g clipPath="url(#ff-c)">
          {tri ? (
            <g>
              <polygon points={polyline([[0, 0], [f1x, f1y], R].map(([x, y]) => [X(FF, x), Y(FF, y)] as P2))} fill={C.accentSoft} />
              <Arrow F={FF} from={[f1x, f1y]} to={R} col={C.green} mk="ff1" w={2.4} dash="6 4" />
              <Arrow F={FF} from={R} to={[0, 0]} col={C.red} mk="ff2" w={2.4} dash="6 4" />
            </g>
          ) : (
            <g>
              <line x1={X(FF, f1x)} y1={Y(FF, f1y)} x2={X(FF, R[0])} y2={Y(FF, R[1])} stroke={C.muted} strokeDasharray="4 3" />
              <line x1={X(FF, f2x)} y1={Y(FF, f2y)} x2={X(FF, R[0])} y2={Y(FF, R[1])} stroke={C.muted} strokeDasharray="4 3" />
              <Arrow F={FF} from={[0, 0]} to={R} col={C.accent} mk="ff3" w={2.4} dash="7 4" />
              <text x={X(FF, R[0]) + 8} y={Y(FF, R[1]) - 6} fontSize={13} fontWeight={700} fill={C.accent} {...HALO}>合力</text>
            </g>
          )}
          <Arrow F={FF} from={[0, 0]} to={F3} col={C.red} mk="ff2" w={3} />
          <Arrow F={FF} from={[0, 0]} to={[f1x, f1y]} col={C.blue} mk="ff0" w={3} />
          <Arrow F={FF} from={[0, 0]} to={[f2x, f2y]} col={C.green} mk="ff1" w={3} />
        </g>
        <text x={X(FF, F3[0]) + 8} y={Y(FF, F3[1]) + 16} fontSize={13} fontWeight={700} fill={C.red} {...HALO}>F₃</text>
        <circle cx={X(FF, 0)} cy={Y(FF, 0)} r={7} fill={C.navy} />
        <Handle x={X(FF, f1x)} y={Y(FF, f1y)} label="F₁" dx={10} dy={-10} />
        <Handle x={X(FF, f2x)} y={Y(FF, f2y)} label="F₂" dx={10} dy={18} />
      </g>
    );
  },
  readout: (v) => {
    const { f1x, f1y, f2x, f2y } = v;
    const R: P2 = [f1x + f2x, f1y + f2y];
    return [
      { label: 'F₁ + F₂', value: vt(R[0], R[1]) },
      { label: '平衡需要 F₃', value: vt(-R[0], -R[1]), strong: true },
      { label: '|F₃|', value: `√⟨${fx(R[0] * R[0] + R[1] * R[1], 2)}⟩ = ${surdText(Math.hypot(R[0], R[1]))}`, strong: true },
      { label: 'F₁ + F₂ + F₃', value: '(0, 0)' },
    ];
  },
  onDrag: (px, py, v, start): Values => {
    const g = start ? nearest(px, py, [[X(FF, v.f1x), Y(FF, v.f1y)], [X(FF, v.f2x), Y(FF, v.f2y)]]) : (v._g ?? 0);
    const x = clamp(half(invX(FF, px)), -8, 8);
    const y = clamp(half(invY(FF, py)), -8, 8);
    const out: Values = g === 0 ? { f1x: x, f1y: y } : { f2x: x, f2y: y };
    return start ? { ...out, _g: g } : out;
  },
  dragHint: '拖 F₁、F₂ 的終點，紅色的 F₃ 會自動補上',
  mistakes: [
    '把合力的大小算成 |F₁| + |F₂|。向量相加要看方向，|F₁ + F₂| ≤ |F₁| + |F₂|，同方向時才相等。',
    '平衡力寫成和合力同方向。平衡力和合力大小相等、方向相反。',
    '首尾相接時把箭頭接成頭對頭。要前一個的終點接下一個的起點。',
  ],
  faq: [
    { q: '物理上的吊掛問題怎麼用？', a: '物體用兩條繩子吊著時，兩條繩子的張力加上重力等於零向量。把重力向下、張力沿繩子方向寫成分量，x、y 方向各列一條式子就能解出張力。' },
    { q: '三個力平衡一定共點嗎？', a: '不轉動的平衡要三個力共點（或互相平行）。這裡把三個力都畫在同一點，只看合力為零的條件。' },
  ],
};

/* ═════════ 面積與二階行列式 ═════════ */

const DT: Frame = { l: 30, r: 430, t: 20, b: 420, x0: -5, x1: 5, y0: -5, y1: 5 };

const detArea: ToolDef = {
  slug: 'determinant-parallelogram-area',
  title: '面積與二階行列式',
  short: '拖兩個向量，平行四邊形面積就是行列式的絕對值；把 b 沿 a 的方向滑，面積不變。',
  book: BOOK,
  chapter: CH,
  track: TRACK_A,
  seoTitle: '二階行列式與面積互動圖解｜a = (3, 1)、b = (1, 2) 張成的平行四邊形與三角形面積',
  seoDescription:
    '拖動向量 a、b，它們張成的平行四邊形面積等於二階行列式 |a₁ a₂; b₁ b₂| 的絕對值，三角形是一半。行列式的正負代表 a 轉到 b 是逆時針還是順時針；b 沿著 a 的方向滑動，底和高都不變，面積也不變。附常見錯誤，老師可投影或嵌入上課使用。',
  question: 'a = (3, 1)、b = (1, 2)，求 a、b 所張平行四邊形的面積，以及三角形 OAB 的面積。',
  params: [
    { key: 'ax', label: 'a 的 x', min: -5, max: 5, step: 0.5, hidden: true },
    { key: 'ay', label: 'a 的 y', min: -5, max: 5, step: 0.5, hidden: true },
    { key: 'bx', label: 'b 的 x', min: -5, max: 5, step: 0.5, hidden: true },
    { key: 'by', label: 'b 的 y', min: -5, max: 5, step: 0.5, hidden: true },
  ],
  steps: [
    { title: '代行列式', text: '⟬3,1;1,2⟭ = 3 × 2 − 1 × 1 = 5，平行四邊形面積 5，三角形 OAB 面積 ⟦5|2⟧。', values: { ax: 3, ay: 1, bx: 1, by: 2 } },
    { title: 'b 沿 a 的方向滑', text: 'b 換成 (4, 3) = (1, 2) + (3, 1)，平行四邊形被推斜了，但底 |a| 和高都沒變，行列式 3 × 3 − 1 × 4 = 5 也沒變。', values: { ax: 3, ay: 1, bx: 4, by: 3 } },
    { title: '順序換過來變負號', text: '⟬1,2;3,1⟭ = 1 − 6 = −5。從第一個向量轉到第二個是順時針時，行列式是負的，面積取絕對值。', values: { ax: 1, ay: 2, bx: 3, by: 1 } },
    { title: '平行時面積 0', text: 'b = (1.5, 0.5) 和 a 同方向，平行四邊形壓扁成線段，行列式 = 0。', values: { ax: 3, ay: 1, bx: 1.5, by: 0.5 } },
    { title: '和夾角的關係', text: '面積 = |a||b| sin θ，所以 |a||b| sin θ = |a₁b₂ − a₂b₁|。a、b 垂直時面積最大。', values: { ax: 3, ay: 1, bx: -1, by: 3 } },
  ],
  viewBox: [440, 440],
  render: (v) => {
    const { ax, ay, bx, by } = v;
    const d = ax * by - ay * bx;
    const col = Math.abs(d) < 1e-9 ? C.muted : d > 0 ? C.green : C.red;
    const quad: P2[] = [[0, 0], [ax, ay], [ax + bx, ay + by], [bx, by]];
    const ta = Math.atan2(ay, ax);
    let dt = Math.atan2(by, bx) - ta;
    while (dt > Math.PI) dt -= 2 * Math.PI;
    while (dt < -Math.PI) dt += 2 * Math.PI;
    const O: P2 = [X(DT, 0), Y(DT, 0)];
    const rr = 30;
    const tb = ta + dt;
    return (
      <g>
        <Marks pre="dt" cols={[C.blue, C.navy, col]} />
        <Plane F={DT} step={1} label={2} />
        <polygon points={polyline(quad.map(([x, y]) => [X(DT, x), Y(DT, y)] as P2))} fill={col} opacity={0.16} stroke={col} strokeWidth={1.4} />
        <polygon points={polyline([quad[0], quad[1], quad[3]].map(([x, y]) => [X(DT, x), Y(DT, y)] as P2))} fill={col} opacity={0.18} />
        <line x1={X(DT, ax)} y1={Y(DT, ay)} x2={X(DT, bx)} y2={Y(DT, by)} stroke={col} strokeDasharray="4 3" />
        <Arrow F={DT} from={[0, 0]} to={[ax, ay]} col={C.blue} mk="dt0" />
        <Arrow F={DT} from={[0, 0]} to={[bx, by]} col={C.navy} mk="dt1" />
        {Math.abs(d) > 1e-9 && (
          <path d={`M ${O[0] + rr * Math.cos(ta)} ${O[1] - rr * Math.sin(ta)} A ${rr} ${rr} 0 0 ${dt > 0 ? 0 : 1} ${O[0] + rr * Math.cos(tb)} ${O[1] - rr * Math.sin(tb)}`} fill="none" stroke={col} strokeWidth={2} markerEnd="url(#dt2)" />
        )}
        <text x={X(DT, (ax + bx) / 2)} y={Y(DT, (ay + by) / 2) + 5} fontSize={15} fontWeight={700} fill={col} textAnchor="middle" {...HALO}>面積 {fx(Math.abs(d), 2)}</text>
        <Handle x={X(DT, ax)} y={Y(DT, ay)} label="a" dx={10} dy={-10} />
        <Handle x={X(DT, bx)} y={Y(DT, by)} label="b" dx={10} dy={-10} />
      </g>
    );
  },
  readout: (v) => {
    const { ax, ay, bx, by } = v;
    const d = ax * by - ay * bx;
    const f = (n: number) => fx(n, 1);
    return [
      { label: '行列式', value: `⟬${f(ax)},${f(ay)};${f(bx)},${f(by)}⟭ = ${f(ax)} × ${pn(by)} − ${pn(ay)} × ${pn(bx)} = ${fx(d, 2)}`, strong: true },
      { label: '平行四邊形面積', value: fx(Math.abs(d), 2), strong: true },
      { label: '三角形 OAB 面積', value: fx(Math.abs(d) / 2, 2) },
      { label: 'a 轉到 b', value: Math.abs(d) < 1e-9 ? '平行，沒有面積' : d > 0 ? '逆時針（行列式為正）' : '順時針（行列式為負）' },
    ];
  },
  onDrag: (px, py, v, start): Values => {
    const g = start ? nearest(px, py, [[X(DT, v.ax), Y(DT, v.ay)], [X(DT, v.bx), Y(DT, v.by)]]) : (v._g ?? 0);
    const x = clamp(half(invX(DT, px)), -5, 5);
    const y = clamp(half(invY(DT, py)), -5, 5);
    const out: Values = g === 0 ? { ax: x, ay: y } : { bx: x, by: y };
    return start ? { ...out, _g: g } : out;
  },
  dragHint: '拖 a、b 兩個向量的終點',
  mistakes: [
    '算成 a₁b₁ − a₂b₂。行列式是交叉相乘：a₁b₂ − a₂b₁。',
    '面積算出負數就直接寫。面積要取絕對值，負號只代表方向。',
    '三角形面積忘了除以 2。三角形 OAB 是平行四邊形的一半。',
  ],
  faq: [
    { q: '三個點的三角形面積怎麼算？', a: '先把其中一點當起點，求另外兩點的向量，例如 AB、AC，再算 ⟦1|2⟧|行列式|。' },
    { q: '和第四冊的矩陣有什麼關係？', a: '把 a、b 當成矩陣的兩列，行列式就是這個矩陣把單位正方形變形後的面積倍率，負號代表圖形被翻面。' },
  ],
};

/* ═════════ 柯西不等式 ═════════ */

const CS: Frame = { l: 30, r: 430, t: 20, b: 420, x0: -4, x1: 4, y0: -4, y1: 4 };

const cauchy: ToolDef = {
  slug: 'cauchy-schwarz-inequality-circle',
  title: '柯西不等式：圓上找 x + 2y 的最大值',
  short: '在圓 x² + y² = 5 上拖點，等值線 x + 2y = k 跟著平移，點和係數向量同方向時 k 最大。',
  book: BOOK,
  chapter: CH,
  track: TRACK_A,
  seoTitle: '柯西不等式互動圖解｜x² + y² = 5 時 x + 2y 的最大值與最小值',
  seoDescription:
    '把 x + 2y 看成向量 (1, 2) 和 (x, y) 的內積。在圓 x² + y² = 5 上拖動點 P，等值線 x + 2y = k 跟著平移；P 和 (1, 2) 同方向時內積最大，等值線剛好切圓。柯西不等式 (x² + y²)(1² + 2²) ≥ (x + 2y)² 給出最大值 5、最小值 −5。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '實數 x、y 滿足 x² + y² = 5，求 x + 2y 的最大值與最小值，以及取得時的 x、y。',
  params: [
    { key: 'th', label: '點 P 的角度', min: -3.15, max: 3.15, step: 0.0001, hidden: true },
    { key: 'p', label: 'x 的係數 p', min: -3, max: 3, step: 1, smooth: false },
    { key: 'q', label: 'y 的係數 q', min: -3, max: 3, step: 1, smooth: false },
    { key: 'r2', label: 'x² + y² =', min: 1, max: 9, step: 1, smooth: false },
  ],
  steps: [
    { title: '把 x + 2y 看成內積', text: 'x + 2y = (1, 2)·(x, y)。P(x, y) 在半徑 √⟨5⟩ 的圓上跑，等值線 x + 2y = k 是一組和 (1, 2) 垂直的平行線。', values: { th: 2.5, p: 1, q: 2, r2: 5 } },
    { title: 'k 跟著 P 變', text: '拖 P 往右上移，等值線往 (1, 2) 的方向推，k 變大。', values: { th: 0.4, p: 1, q: 2, r2: 5 } },
    { title: '同方向時最大', text: 'P = (1, 2) 時和 (1, 2) 同方向，等值線剛好切圓，k = 1 + 4 = 5 是最大值。', values: { th: Math.atan2(2, 1), p: 1, q: 2, r2: 5 } },
    { title: '柯西不等式', text: '(x² + y²)(1² + 2²) ≥ (x + 2y)²，5 × 5 ≥ (x + 2y)²，−5 ≤ x + 2y ≤ 5。等號在 (x, y) 和 (1, 2) 平行時成立，最小值 −5 在 (−1, −2)。', values: { th: Math.atan2(-2, -1), p: 1, q: 2, r2: 5 } },
    { title: '換一題：x² + y² = 1，3x + 4y', text: '最大值 √⟨1 × (9 + 16)⟩ = 5，在 (⟦3|5⟧, ⟦4|5⟧) 取得。', values: { th: Math.atan2(4, 3), p: 3, q: 4, r2: 1 } },
  ],
  viewBox: [440, 440],
  render: (v) => {
    const { th, p, q, r2 } = v;
    const r = Math.sqrt(r2);
    const P: P2 = [r * Math.cos(th), r * Math.sin(th)];
    const k = p * P[0] + q * P[1];
    const u = Math.hypot(p, q);
    const s = (CS.r - CS.l) / (CS.x1 - CS.x0);
    const lineAt = (kk: number) => {
      if (u < 1e-9) return null;
      const c: P2 = [(kk * p) / (u * u), (kk * q) / (u * u)];
      const d: P2 = [-q / u, p / u];
      const L = 12;
      return <line x1={X(CS, c[0] - d[0] * L)} y1={Y(CS, c[1] - d[1] * L)} x2={X(CS, c[0] + d[0] * L)} y2={Y(CS, c[1] + d[1] * L)} />;
    };
    const M = r * u;
    return (
      <g>
        <Marks pre="cs" cols={[C.blue, C.accent]} />
        <defs><clipPath id="cs-c"><rect x={CS.l} y={CS.t} width={CS.r - CS.l} height={CS.b - CS.t} /></clipPath></defs>
        <Plane F={CS} step={1} label={1} />
        <circle cx={X(CS, 0)} cy={Y(CS, 0)} r={r * s} fill={C.blueSoft} stroke={C.blue} strokeWidth={2} />
        <g clipPath="url(#cs-c)">
          <g stroke={C.green} strokeWidth={1.4} strokeDasharray="6 4">{lineAt(M)}{lineAt(-M)}</g>
          <g stroke={C.accent} strokeWidth={2.4}>{lineAt(k)}</g>
        </g>
        {u > 1e-9 && <Arrow F={CS} from={[0, 0]} to={[p, q]} col={C.blue} mk="cs0" w={2.6} />}
        <text x={X(CS, p) + 8} y={Y(CS, q) - 6} fontSize={13} fontWeight={700} fill={C.blue} {...HALO}>({p}, {q})</text>
        <line x1={X(CS, 0)} y1={Y(CS, 0)} x2={X(CS, P[0])} y2={Y(CS, P[1])} stroke={C.navy} strokeWidth={1.4} />
        <Handle x={X(CS, P[0])} y={Y(CS, P[1])} label="P" dx={10} dy={-10} />
        <text x={CS.l + 6} y={CS.t + 18} fontSize={14} fontWeight={700} fill={C.accent} {...HALO}>
          {p === 1 ? '' : p === -1 ? '−' : p}x {q < 0 ? '−' : '+'} {Math.abs(q) === 1 ? '' : Math.abs(q)}y = {fx(k, 2)}
        </text>
        <text x={CS.l + 6} y={CS.t + 38} fontSize={12} fill={C.green} {...HALO}>綠色虛線：最大、最小時的等值線（切圓）</text>
      </g>
    );
  },
  readout: (v) => {
    const { th, p, q, r2 } = v;
    const r = Math.sqrt(r2);
    const P: P2 = [r * Math.cos(th), r * Math.sin(th)];
    const u2 = p * p + q * q;
    const M = Math.sqrt(r2 * u2);
    const at = u2 > 0 ? vt((r * p) / Math.sqrt(u2), (r * q) / Math.sqrt(u2)) : '—';
    return [
      { label: 'P', value: vt(P[0], P[1]) },
      { label: '目前的值', value: fx(p * P[0] + q * P[1], 3), strong: true },
      { label: '柯西不等式', value: `(x² + y²)(${pn(p)}² + ${pn(q)}²) ≥ (${p === 1 ? "" : p === -1 ? "−" : fx(p, 0)}x ${q < 0 ? "−" : "+"} ${Math.abs(q) === 1 ? "" : Math.abs(q)}y)²，即 ${r2} × ${u2} ≥ (…)²` },
      { label: '最大值、最小值', value: `${surdText(M)}、${surdText(-M)}（最大在 ${at}）`, strong: true },
    ];
  },
  onDrag: (px, py, v) => {
    const t = Math.atan2(invY(CS, py), invX(CS, px));
    const opt = Math.atan2(v.q, v.p);
    let best = Math.round(t * 100) / 100;
    [opt, opt + Math.PI, opt - Math.PI].forEach((o) => {
      if (Math.abs(t - o) < 0.06) best = o;
    });
    return { th: clamp(best, -3.15, 3.15) };
  },
  dragHint: '沿著圓拖橘色的點 P',
  mistakes: [
    '只寫出 (x + 2y)² ≤ 25 就說最大值 5，沒說等號何時成立。要找出 (x, y) = (1, 2) 真的滿足條件，最大值才成立。',
    '把柯西不等式的平方搞錯，寫成 (x² + y²)(1 + 2) ≥ …。係數也要平方：1² + 2² = 5。',
    '求最小值時忘了負的那一邊。(x + 2y)² ≤ 25 推出 −5 ≤ x + 2y ≤ 5，兩邊都要寫。',
  ],
  faq: [
    { q: '柯西不等式和內積的關係？', a: '|a·b| ≤ |a||b|，因為 a·b = |a||b| cos θ 而 |cos θ| ≤ 1。寫成坐標就是 (a₁b₁ + a₂b₂)² ≤ (a₁² + a₂²)(b₁² + b₂²)。' },
    { q: '也可以用三角函數做嗎？', a: '可以。令 x = √⟨5⟩ cos θ、y = √⟨5⟩ sin θ，x + 2y = √⟨5⟩(cos θ + 2 sin θ)，用疊合得最大值 √⟨5⟩ × √⟨5⟩ = 5。' },
  ],
};

export const MATH_BOOK3D_TOOLS: ToolDef[] = [dotProj, vecSection, forces, detArea, cauchy];
