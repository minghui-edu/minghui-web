import type { ToolDef, Values } from './types';
import { C } from './types';
import { fx, clamp, X, Y, polyline, minus, type Frame } from './defs-math-chapters';
import { projector, VIEW_PARAMS, rotateDrag, Axes3, seg, dot3, type Vec3 } from './defs-math-chapters2';

/* 第四冊第 2 波（立體的部分）：空間向量、平面與直線、空間概念，每章補兩支 */

const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (k: number, a: Vec3): Vec3 => [k * a[0], k * a[1], k * a[2]];
const norm = (a: Vec3) => Math.hypot(a[0], a[1], a[2]);
const unit = (a: Vec3): Vec3 => scale(1 / (norm(a) || 1), a);
const n0 = (k: number) => minus(String(Number(k.toFixed(4))));
const vecText = (a: Vec3) => `(${a.map(n0).join(', ')})`;

/** 整數開根號化簡：√27 → 3√3 */
function surd(n: number) {
  if (Math.abs(n - Math.round(n)) > 1e-9) return `√⟨${fx(n, 2)}⟩`;
  let k = 1;
  let m = Math.round(n);
  if (m === 0) return '0';
  for (let f = Math.floor(Math.sqrt(m)); f > 1; f--) {
    if (m % (f * f) === 0) {
      k = f;
      m /= f * f;
      break;
    }
  }
  if (m === 1) return String(k);
  return `${k === 1 ? '' : k}√⟨${m}⟩`;
}

/** 朝向看圖者的方向：和 projector 的視角一致，用來判斷前面或後面 */
function viewDir(v: Values): Vec3 {
  const az = (v.az * Math.PI) / 180;
  const el = (v.el * Math.PI) / 180;
  return [Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el)];
}

function ArrowDefs({ id, color }: { id: string; color: string }) {
  return (
    <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill={color} />
    </marker>
  );
}

/* ═════════ 空間向量：外積長度就是平行四邊形面積 ═════════ */

const crossVecs = (v: Values) => {
  const a: Vec3 = [v.u1, v.u2, v.u3];
  const b: Vec3 = [v.w1, v.w2, v.w3];
  return { a, b, c: cross(a, b) };
};

const crossArea: ToolDef = {
  slug: 'cross-product-parallelogram-area',
  title: '外積的長度就是平行四邊形面積',
  short: '調兩個空間向量，拖曳旋轉看外積和兩向量都垂直，長度剛好是它們張出的平行四邊形面積。',
  book: '第四冊',
  chapter: '空間向量',
  track: '高二下・數A',
  seoTitle: '外積互動圖解｜a × b 怎麼算、為什麼長度等於平行四邊形面積',
  seoDescription:
    '調整空間向量 a、b，拖曳旋轉立體圖，看外積 a × b 同時垂直 a 和 b，長度等於 a、b 張出的平行四邊形面積。外積的三個分量用二階行列式算出，附常見錯誤，老師可投影或嵌入上課使用。',
  question: '空間中 a = (2, −1, 1)、b = (1, 1, 2)，求以 a、b 為兩鄰邊的平行四邊形面積。',
  params: [
    { key: 'u1', label: 'a 的 x 分量', min: -3, max: 3, step: 1 },
    { key: 'u2', label: 'a 的 y 分量', min: -3, max: 3, step: 1 },
    { key: 'u3', label: 'a 的 z 分量', min: -3, max: 3, step: 1 },
    { key: 'w1', label: 'b 的 x 分量', min: -3, max: 3, step: 1 },
    { key: 'w2', label: 'b 的 y 分量', min: -3, max: 3, step: 1 },
    { key: 'w3', label: 'b 的 z 分量', min: -3, max: 3, step: 1 },
    ...VIEW_PARAMS,
  ],
  steps: [
    { title: '兩個向量張出平行四邊形', text: 'a = (2, −1, 1)、b = (1, 1, 2) 從原點出發，橘色區域就是它們張出的平行四邊形。', values: { u1: 2, u2: -1, u3: 1, w1: 1, w2: 1, w3: 2, az: 30, el: 20 } },
    { title: '外積和兩個向量都垂直', text: 'a × b = (⟬−1,1;1,2⟭, ⟬1,2;2,1⟭, ⟬2,−1;1,1⟭) = (−3, −3, 3)。拖曳旋轉，轉到紅色箭頭朝向自己時，平行四邊形是正面。', values: { u1: 2, u2: -1, u3: 1, w1: 1, w2: 1, w3: 2, az: -135, el: 35 } },
    { title: '長度就是面積', text: '∣a × b∣ = √⟨9 + 9 + 9⟩ = 3√⟨3⟩，就是平行四邊形面積。也可以用 ∣a∣∣b∣sin θ 驗算。', values: { u1: 2, u2: -1, u3: 1, w1: 1, w2: 1, w3: 2, az: 30, el: 20 } },
    { title: '兩向量平行：面積 0', text: 'b = (−2, 1, −1) 和 a 平行，張不出平行四邊形，外積是零向量。', values: { u1: 2, u2: -1, u3: 1, w1: -2, w2: 1, w3: -1, az: 30, el: 20 } },
    { title: '躺在 xy 平面上', text: 'a = (2, 0, 0)、b = (1, 2, 0)，a × b = (0, 0, 4) 直直朝上。面積 4 = 底 2 × 高 2。', values: { u1: 2, u2: 0, u3: 0, w1: 1, w2: 2, w3: 0, az: 30, el: 30 } },
  ],
  viewBox: [460, 440],
  render: (v) => {
    const p = projector(v, 230, 240, 40);
    const { a, b, c } = crossVecs(v);
    const O = p([0, 0, 0]);
    const quad = [[0, 0, 0] as Vec3, a, add(a, b), b].map(p);
    const A = p(a);
    const B = p(b);
    const Cc = p(c);
    const zero = norm(c) < 1e-9;
    return (
      <g style={{ cursor: 'grab' }}>
        <rect x={0} y={0} width={460} height={440} fill="transparent" />
        <defs>
          <ArrowDefs id="cp-a" color={C.blue} />
          <ArrowDefs id="cp-b" color={C.green} />
          <ArrowDefs id="cp-c" color={C.red} />
        </defs>
        <Axes3 p={p} L={4.5} />
        <polygon points={polyline(quad)} fill={C.accentSoft} stroke={C.accent} strokeWidth={1.5} />
        <line x1={O[0]} y1={O[1]} x2={A[0]} y2={A[1]} stroke={C.blue} strokeWidth={3} markerEnd="url(#cp-a)" />
        <text x={A[0] + 8} y={A[1] - 6} fontSize={15} fill={C.blue} fontWeight={700}>a</text>
        <line x1={O[0]} y1={O[1]} x2={B[0]} y2={B[1]} stroke={C.green} strokeWidth={3} markerEnd="url(#cp-b)" />
        <text x={B[0] + 8} y={B[1] - 6} fontSize={15} fill={C.green} fontWeight={700}>b</text>
        {!zero && (
          <g>
            <line x1={O[0]} y1={O[1]} x2={Cc[0]} y2={Cc[1]} stroke={C.red} strokeWidth={3} markerEnd="url(#cp-c)" />
            <text x={Cc[0] + 8} y={Cc[1] - 6} fontSize={15} fill={C.red} fontWeight={700}>a × b</text>
          </g>
        )}
        <text x={16} y={428} fontSize={13} fill={C.navy} fontWeight={700}>面積 = ∣a × b∣ = {fx(norm(c), 3)}</text>
      </g>
    );
  },
  readout: (v) => {
    const { a, b, c } = crossVecs(v);
    const n = (k: number) => minus(String(k));
    const la = norm(a);
    const lb = norm(b);
    const cos = la && lb ? dot3(a, b) / (la * lb) : 0;
    const sin = Math.sqrt(Math.max(0, 1 - cos * cos));
    return [
      { label: 'a、b', value: `${vecText(a)}、${vecText(b)}` },
      {
        label: 'a × b',
        value: `(⟬${n(a[1])},${n(a[2])};${n(b[1])},${n(b[2])}⟭, ⟬${n(a[2])},${n(a[0])};${n(b[2])},${n(b[0])}⟭, ⟬${n(a[0])},${n(a[1])};${n(b[0])},${n(b[1])}⟭) = ${vecText(c)}`,
        strong: true,
      },
      { label: '面積 ∣a × b∣', value: `√⟨${n(dot3(c, c))}⟩ = ${surd(dot3(c, c))} ≈ ${fx(norm(c), 3)}`, strong: true },
      { label: '驗算 ∣a∣∣b∣sin θ', value: `${fx(la, 3)} × ${fx(lb, 3)} × ${fx(sin, 3)} ≈ ${fx(la * lb * sin, 3)}` },
      { label: '(a × b)·a、(a × b)·b', value: `${n(dot3(c, a))}、${n(dot3(c, b))}（都是 0：垂直）` },
    ];
  },
  onDrag: rotateDrag,
  dragHint: '在圖上按住拖曳旋轉，從各個角度看外積和平行四邊形垂直',
  mistakes: [
    '第二個分量的行列式順序寫反。照 (a₂b₃ − a₃b₂, a₃b₁ − a₁b₃, a₁b₂ − a₂b₁) 的順序，第二個分量是 ⟬a₃,a₁;b₃,b₁⟭。',
    '把三角形面積寫成 ∣a × b∣。以 a、b 為兩邊的三角形面積是 ⟦1|2⟧∣a × b∣。',
    '以為 a × b = b × a。交換順序方向會相反：b × a = −(a × b)，長度一樣。',
  ],
  faq: [
    { q: '外積怎麼算？', a: 'a = (a₁, a₂, a₃)、b = (b₁, b₂, b₃)，a × b = (⟬a₂,a₃;b₂,b₃⟭, ⟬a₃,a₁;b₃,b₁⟭, ⟬a₁,a₂;b₁,b₂⟭)。' },
    { q: '外積的長度代表什麼？', a: '∣a × b∣ = ∣a∣∣b∣sin θ，等於 a、b 張出的平行四邊形面積。方向和 a、b 都垂直，可以拿來當平面的法向量。' },
  ],
};

/* ═════════ 空間向量：三階行列式就是平行六面體體積 ═════════ */

const TA: Vec3 = [3, 0, 0];
const TB: Vec3 = [1, 2, 0];
const det3 = (c: Vec3) => dot3(c, cross(TA, TB)); // = 6·c₃

const tripleVolume: ToolDef = {
  slug: 'triple-product-parallelepiped-volume',
  title: '三階行列式就是平行六面體體積',
  short: '固定底面，拉動第三個向量 c，看體積只跟高度有關，和三階行列式的值一模一樣。',
  book: '第四冊',
  chapter: '空間向量',
  track: '高二下・數A',
  seoTitle: '三階行列式與體積互動圖解｜平行六面體、四面體體積怎麼算',
  seoDescription:
    '三個空間向量 a、b、c 張出平行六面體，體積等於三階行列式的絕對值。拉動 c 的分量、拖曳旋轉立體圖，看斜推不改變體積、c 落在底面時體積為 0，以及四面體體積是六分之一。附常見錯誤，老師可投影或嵌入上課使用。',
  question: 'a = (3, 0, 0)、b = (1, 2, 0)、c = (1, 1, 2)，求 a、b、c 張出的平行六面體體積，以及四面體 OABC 的體積。',
  params: [
    { key: 'c1', label: 'c 的 x 分量', min: -3, max: 3, step: 0.5 },
    { key: 'c2', label: 'c 的 y 分量', min: -3, max: 3, step: 0.5 },
    { key: 'c3', label: 'c 的 z 分量（高）', min: -3, max: 3, step: 0.5 },
    ...VIEW_PARAMS,
  ],
  steps: [
    { title: '三個向量張出立體', text: 'a、b 在 xy 平面上張出底面（橘色），c 把它撐起來，成為平行六面體。', values: { c1: 1, c2: 1, c3: 2, az: 25, el: 22 } },
    { title: '算三階行列式', text: '⟬3,0,0;1,2,0;1,1,2⟭ = 3 × (2 × 2 − 0 × 1) = 12，體積 12。也等於底面積 ∣a × b∣ = 6 乘上高 2。', values: { c1: 1, c2: 1, c3: 2, az: 25, el: 22 } },
    { title: '斜推：體積不變', text: 'c 改成 (−1, 1.5, 2)，立體歪了，但底面和高都沒變，行列式還是 12。', values: { c1: -1, c2: 1.5, c3: 2, az: 25, el: 22 } },
    { title: 'c 落在底面上', text: 'c = (1, 1, 0)，三個向量在同一個平面上，壓扁成 0 體積，行列式等於 0。', values: { c1: 1, c2: 1, c3: 0, az: 25, el: 30 } },
    { title: '行列式是負的', text: 'c = (1, 1, −2) 往下撐，行列式 = −12。體積要取絕對值：12。四面體 OABC 體積是 ⟦1|6⟧ × 12 = 2。', values: { c1: 1, c2: 1, c3: -2, az: 25, el: 22 } },
  ],
  viewBox: [460, 440],
  render: (v) => {
    const p = projector(v, 215, 230, 46);
    const c: Vec3 = [v.c1, v.c2, v.c3];
    const O: Vec3 = [0, 0, 0];
    const base = [O, TA, add(TA, TB), TB];
    const top = base.map((q) => add(q, c));
    const edges: [Vec3, Vec3][] = [];
    for (let i = 0; i < 4; i++) {
      edges.push([base[i], base[(i + 1) % 4]], [top[i], top[(i + 1) % 4]], [base[i], top[i]]);
    }
    const foot: Vec3 = [c[0], c[1], 0];
    const Cs = p(c);
    return (
      <g style={{ cursor: 'grab' }}>
        <rect x={0} y={0} width={460} height={440} fill="transparent" />
        <defs>
          <ArrowDefs id="tv-a" color={C.blue} />
          <ArrowDefs id="tv-b" color={C.green} />
          <ArrowDefs id="tv-c" color={C.red} />
        </defs>
        <Axes3 p={p} L={4} />
        <polygon points={polyline(base.map(p))} fill={C.accentSoft} stroke="none" />
        <polygon points={polyline(top.map(p))} fill={C.blueSoft} stroke="none" />
        {edges.map(([s, e], i) => (
          <line key={i} {...seg(p, s, e)} stroke={C.navy} strokeWidth={1.2} opacity={0.7} />
        ))}
        {Math.abs(c[2]) > 1e-9 && <line {...seg(p, c, foot)} stroke={C.red} strokeWidth={1.6} strokeDasharray="5 4" />}
        <line {...seg(p, O, TA)} stroke={C.blue} strokeWidth={3} markerEnd="url(#tv-a)" />
        <line {...seg(p, O, TB)} stroke={C.green} strokeWidth={3} markerEnd="url(#tv-b)" />
        <line {...seg(p, O, c)} stroke={C.red} strokeWidth={3} markerEnd="url(#tv-c)" />
        <text x={p(TA)[0] + 6} y={p(TA)[1] + 16} fontSize={15} fill={C.blue} fontWeight={700}>a</text>
        <text x={p(TB)[0] + 8} y={p(TB)[1] + 4} fontSize={15} fill={C.green} fontWeight={700}>b</text>
        <text x={Cs[0] - 10} y={Cs[1] - 8} fontSize={15} fill={C.red} fontWeight={700} textAnchor="end">c</text>
        <text x={16} y={428} fontSize={13} fill={C.navy} fontWeight={700}>體積 = 底面積 6 × 高 {fx(Math.abs(c[2]), 2)} = {fx(Math.abs(det3(c)), 2)}</text>
      </g>
    );
  },
  readout: (v) => {
    const c: Vec3 = [v.c1, v.c2, v.c3];
    const d = det3(c);
    return [
      { label: 'a、b、c', value: `(3, 0, 0)、(1, 2, 0)、${vecText(c)}` },
      { label: '三階行列式', value: `⟬3,0,0;1,2,0;${n0(c[0])},${n0(c[1])},${n0(c[2])}⟭ = ${n0(d)}`, strong: true },
      { label: '平行六面體體積', value: `∣${n0(d)}∣ = ${n0(Math.abs(d))}`, strong: true },
      { label: '四面體 OABC 體積', value: `⟦1|6⟧ × ${n0(Math.abs(d))} = ${fx(Math.abs(d) / 6, 3)}` },
      { label: '底面積 ∣a × b∣、高', value: `6、${n0(Math.abs(c[2]))}` },
    ];
  },
  onDrag: rotateDrag,
  dragHint: '在圖上按住拖曳旋轉；拉 c 的 x、y 分量看斜推，體積不會變',
  mistakes: [
    '行列式算出負數就說體積是負的。體積要取絕對值，正負號只代表 c 在 a × b 的哪一側。',
    '四面體體積忘了乘 ⟦1|6⟧。平行六面體可以切成 6 個同體積的四面體。',
    '以為 c 歪得越斜體積越大。體積 = 底面積 × 高，只有 c 垂直底面的分量算數。',
  ],
  faq: [
    { q: '三個向量張出的平行六面體體積怎麼算？', a: '把 a、b、c 的分量排成三階行列式，體積等於行列式的絕對值，也等於 ∣(a × b)·c∣。' },
    { q: '怎麼判斷三個向量共平面？', a: '三階行列式等於 0 時，三個向量共平面，張出的平行六面體被壓扁，體積為 0。' },
  ],
};

/* ═════════ 平面與直線：平面沿法向量平移 ═════════ */

/** 和 n 垂直的兩個單位向量 */
function planeBasis(n: Vec3): [Vec3, Vec3] {
  const e: Vec3 = Math.abs(n[2]) < 0.9 * norm(n) ? [0, 0, 1] : [1, 0, 0];
  const u = unit(cross(n, e));
  const w = unit(cross(n, u));
  return [u, w];
}

const planeShift: ToolDef = {
  slug: 'plane-shift-along-normal',
  title: '平面沿法向量平移',
  short: '拉 d 看平面 ax + by + cz = d 沿法向量前後移動，算出原點到平面的距離和截距。',
  book: '第四冊',
  chapter: '平面與直線',
  track: '高二下・數A',
  seoTitle: '平面方程式互動圖解｜法向量、平面平移、原點到平面的距離與截距',
  seoDescription:
    '拉動平面 ax + by + cz = d 的常數 d，看平面沿著法向量平移；改法向量的分量看平面轉向。拖曳旋轉立體圖，即時算出原點到平面的距離、離原點最近的點與三軸截距。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '平面 E：x + 2y + 2z = 9。求 E 的法向量、原點到 E 的距離，以及 E 上離原點最近的點。',
  params: [
    { key: 'a', label: '法向量 x 分量 a', min: -3, max: 3, step: 1 },
    { key: 'b', label: '法向量 y 分量 b', min: -3, max: 3, step: 1 },
    { key: 'c', label: '法向量 z 分量 c', min: -3, max: 3, step: 1 },
    { key: 'd', label: '常數 d', min: -9, max: 9, step: 1 },
    ...VIEW_PARAMS,
  ],
  steps: [
    { title: '過原點的平面', text: 'x + 2y + 2z = 0，原點代進去成立，平面通過原點。綠色箭頭是法向量 n = (1, 2, 2)，和平面垂直。', values: { a: 1, b: 2, c: 2, d: 0, az: 30, el: 20 } },
    { title: 'd 從 0 變成 9', text: '平面沿著 n 的方向推出去。離原點最近的點 H = ⟦9|9⟧(1, 2, 2) = (1, 2, 2)，距離 ⟦9|3⟧ = 3。', values: { a: 1, b: 2, c: 2, d: 9 } },
    { title: 'd 變成負的', text: 'd = −9，平面推到反方向，距離一樣是 3。d 的正負代表在原點的哪一側。', values: { a: 1, b: 2, c: 2, d: -9 } },
    { title: '看截距', text: 'd = 6 時，x 截距 6、y 截距 3、z 截距 3，三個黃點就是平面和三軸的交點。', values: { a: 1, b: 2, c: 2, d: 6 } },
    { title: '換法向量', text: 'n = (0, 0, 1)，平面 z = 2 是水平的，往上推 d 就是往上抬。法向量決定平面的方向，d 決定平面的位置。', values: { a: 0, b: 0, c: 1, d: 2, az: 30, el: 15 } },
  ],
  viewBox: [460, 440],
  render: (v) => {
    const p = projector(v, 230, 225, 38);
    const n: Vec3 = [v.a, v.b, v.c];
    const nn = dot3(n, n);
    if (nn === 0) {
      return (
        <g style={{ cursor: 'grab' }}>
          <rect x={0} y={0} width={460} height={440} fill="transparent" />
          <Axes3 p={p} L={4.5} />
          <text x={230} y={40} fontSize={15} fill={C.red} fontWeight={700} textAnchor="middle">法向量不能是零向量，請把 a、b、c 調成不全為 0</text>
        </g>
      );
    }
    const H = scale(v.d / nn, n);
    const [u, w] = planeBasis(n);
    const R = 3.2;
    const patch = (ctr: Vec3) => [[-R, -R], [R, -R], [R, R], [-R, R]].map(([s, t]) => p(add(ctr, add(scale(s, u), scale(t, w)))));
    const O = p([0, 0, 0]);
    const nEnd = p(unit(n).map((k) => k * 2) as Vec3);
    const Hs = p(H);
    const ints: Vec3[] = [];
    if (v.a !== 0 && Math.abs(v.d / v.a) <= 4.5) ints.push([v.d / v.a, 0, 0]);
    if (v.b !== 0 && Math.abs(v.d / v.b) <= 4.5) ints.push([0, v.d / v.b, 0]);
    if (v.c !== 0 && Math.abs(v.d / v.c) <= 4.5) ints.push([0, 0, v.d / v.c]);
    return (
      <g style={{ cursor: 'grab' }}>
        <rect x={0} y={0} width={460} height={440} fill="transparent" />
        <defs>
          <ArrowDefs id="ps-n" color={C.green} />
        </defs>
        <Axes3 p={p} L={4.5} />
        {v.d !== 0 && <polygon points={polyline(patch([0, 0, 0]))} fill="none" stroke={C.muted} strokeWidth={1.2} strokeDasharray="5 4" />}
        <polygon points={polyline(patch(H))} fill={C.blueSoft} stroke={C.blue} strokeWidth={1.6} />
        {v.d !== 0 && <line x1={O[0]} y1={O[1]} x2={Hs[0]} y2={Hs[1]} stroke={C.accent} strokeWidth={2.4} strokeDasharray="6 4" />}
        <line x1={O[0]} y1={O[1]} x2={nEnd[0]} y2={nEnd[1]} stroke={C.green} strokeWidth={2.6} markerEnd="url(#ps-n)" />
        <text x={nEnd[0] + 6} y={nEnd[1] - 4} fontSize={13} fill={C.green} fontWeight={700}>n</text>
        {ints.map((q, i) => {
          const s = p(q);
          return <circle key={i} cx={s[0]} cy={s[1]} r={5} fill="#f2c230" stroke={C.navy} strokeWidth={1} />;
        })}
        <circle cx={Hs[0]} cy={Hs[1]} r={5.5} fill={C.accent} stroke="#fff" strokeWidth={1.5} />
        <text x={Hs[0] + 8} y={Hs[1] + 16} fontSize={13} fill={C.navy} fontWeight={700}>H</text>
        {v.d !== 0 && <text x={16} y={428} fontSize={12} fill={C.muted}>虛線框是過原點、同法向量的平面</text>}
      </g>
    );
  },
  readout: (v) => {
    const n: Vec3 = [v.a, v.b, v.c];
    const nn = dot3(n, n);
    if (nn === 0) return [{ label: '法向量', value: '零向量，不是平面' }];
    const term = (k: number, s: string, first: boolean) => {
      if (k === 0) return '';
      const sign = k < 0 ? (first ? '−' : ' − ') : first ? '' : ' + ';
      return `${sign}${Math.abs(k) === 1 ? '' : Math.abs(k)}${s}`;
    };
    const lhs = term(v.a, 'x', true) + term(v.b, 'y', v.a === 0) + term(v.c, 'z', v.a === 0 && v.b === 0);
    const H = scale(v.d / nn, n);
    const icpt = (k: number) => (k === 0 ? '無（平行）' : fx(v.d / k, 2));
    const rootN = surd(nn);
    return [
      { label: '平面 E', value: `${lhs} = ${n0(v.d)}` },
      { label: '法向量 n', value: vecText(n) },
      { label: '原點到 E 的距離', value: `⟦∣${n0(v.d)}∣|${rootN}⟧ ≈ ${fx(Math.abs(v.d) / Math.sqrt(nn), 3)}`, strong: true },
      { label: '離原點最近的點 H', value: `(${H.map((k) => fx(k, 2)).join(', ')})`, strong: true },
      { label: 'x、y、z 截距', value: v.d === 0 ? '都是 0（過原點）' : `${icpt(v.a)}、${icpt(v.b)}、${icpt(v.c)}` },
    ];
  },
  onDrag: rotateDrag,
  dragHint: '在圖上按住拖曳旋轉；轉到從側面看，平面會變成一條線，平移看得最清楚',
  mistakes: [
    '以為 d 就是原點到平面的距離。距離是 ⟦∣d∣|√⟨a² + b² + c²⟩⟧，要除以法向量的長度。',
    '把 x + 2y + 2z = 9 的法向量寫成 (1, 2, 2, 9)。法向量只看 x、y、z 的係數。',
    '以為改 d 會讓平面轉向。d 只讓平面平移，所有同法向量的平面都互相平行。',
  ],
  faq: [
    { q: '平面方程式 ax + by + cz = d 的法向量是什麼？', a: '(a, b, c)。平面上任兩點連成的向量都和 (a, b, c) 垂直。' },
    { q: '兩平行平面的距離怎麼算？', a: 'ax + by + cz = d₁ 和 ax + by + cz = d₂ 的距離是 ⟦∣d₁ − d₂∣|√⟨a² + b² + c²⟩⟧。' },
  ],
};

/* ═════════ 平面與直線：動點問題，幾秒後最近 ═════════ */

const MA: Vec3 = [-3, 4, 1];
const MU: Vec3 = [1, -1, 0.5];
const MQ: Vec3 = [2, 1, 3];
const posAt = (t: number) => add(MA, scale(t, MU));
const distAt = (t: number) => norm(add(posAt(t), scale(-1, MQ)));
const GF: Frame = { l: 440, r: 590, t: 70, b: 230, x0: 0, x1: 8, y0: 0, y1: 7 };

const closestPoint: ToolDef = {
  slug: 'moving-point-closest-time',
  title: '動點問題：幾秒後最近',
  short: '按播放看無人機沿直線飛過基地台，最近的那一刻連線剛好和飛行方向垂直。',
  book: '第四冊',
  chapter: '平面與直線',
  track: '高二下・數A',
  seoTitle: '空間中動點最近距離互動圖解｜參數式、配方法、垂直條件三種解法',
  seoDescription:
    '無人機沿空間直線等速飛行，按播放看它到基地台的距離怎麼變。最近的時刻，連線和飛行方向垂直；距離平方是時間的二次函數，配方也能找到最小值。可拖曳旋轉立體圖，附常見錯誤，老師可投影或嵌入上課使用。',
  question: '無人機從 A(−3, 4, 1) 出發，每秒移動 (1, −1, 0.5)。基地台在 Q(2, 1, 3)。幾秒後無人機離基地台最近？最近距離是多少？',
  params: [
    { key: 't', label: '時間 t（秒）', min: 0, max: 8, step: 0.05, play: 8, fmt: (n) => `${fx(n, 2)} 秒` },
    ...VIEW_PARAMS,
  ],
  steps: [
    { title: '寫成參數式', text: 't 秒後無人機在 P(t) = (−3 + t, 4 − t, 1 + 0.5t)。t = 0 時離基地台 √⟨38⟩ ≈ 6.16。', values: { t: 0, az: 60, el: 25 } },
    { title: '越飛越近', text: 't = 2，P = (−1, 2, 2)。看右邊的距離圖，距離還在下降。PQ 和飛行方向的內積是正的，代表 Q 還在前方。', values: { t: 2 } },
    { title: '最近的那一刻', text: 't = 4，P = (1, 0, 3)。PQ = (1, 1, 0) 和方向 (1, −1, 0.5) 內積為 0，互相垂直，最近距離 √⟨2⟩。', values: { t: 4 } },
    { title: '過了之後越飛越遠', text: 't = 6，內積變成負的，Q 已經在後方，距離又變大。整段路只有一個最近點。', values: { t: 6 } },
    { title: '用配方驗算', text: 'PQ² = ∣(−5 + t, 3 − t, −2 + 0.5t)∣² = 2.25t² − 18t + 38 = 2.25(t − 4)² + 2，t = 4 時最小值 2，距離 √⟨2⟩。', values: { t: 4 } },
  ],
  viewBox: [610, 440],
  render: (v) => {
    const p = projector(v, 215, 235, 34);
    const P = posAt(v.t);
    const Ps = p(P);
    const Qs = p(MQ);
    const start = p(posAt(0));
    const endp = p(posAt(8));
    const close = Math.abs(v.t - 4) < 0.03;
    const gpts: [number, number][] = [];
    for (let t = 0; t <= 8.0001; t += 0.1) gpts.push([X(GF, t), Y(GF, distAt(t))]);
    return (
      <g style={{ cursor: 'grab' }}>
        <rect x={0} y={0} width={610} height={440} fill="transparent" />
        <defs>
          <ArrowDefs id="mp-u" color={C.blue} />
        </defs>
        <Axes3 p={p} L={5} />
        <line x1={start[0]} y1={start[1]} x2={endp[0]} y2={endp[1]} stroke={C.blue} strokeWidth={1.6} strokeDasharray="6 5" />
        <line x1={start[0]} y1={start[1]} x2={Ps[0]} y2={Ps[1]} stroke={C.blue} strokeWidth={3} />
        <text x={start[0] - 8} y={start[1] - 8} fontSize={13} fill={C.blue} fontWeight={700} textAnchor="end">A</text>
        <line x1={Ps[0]} y1={Ps[1]} x2={Qs[0]} y2={Qs[1]} stroke={close ? C.green : C.accent} strokeWidth={2.4} strokeDasharray={close ? undefined : '6 4'} />
        <circle cx={Qs[0]} cy={Qs[1]} r={7} fill={C.navy} />
        <text x={Qs[0] + 10} y={Qs[1] - 8} fontSize={14} fill={C.navy} fontWeight={700} stroke="#fff" strokeWidth={4} paintOrder="stroke">Q 基地台</text>
        <circle cx={Ps[0]} cy={Ps[1]} r={8} fill={C.accent} stroke="#fff" strokeWidth={2} />
        <text x={Ps[0] - 10} y={Ps[1] + 20} fontSize={14} fill={C.navy} fontWeight={700} textAnchor="end">P</text>
        {close && <text x={16} y={28} fontSize={14} fill={C.green} fontWeight={700}>最近：PQ ⊥ 飛行方向</text>}
        {/* 距離圖 */}
        <rect x={GF.l} y={GF.t} width={GF.r - GF.l} height={GF.b - GF.t} fill="#fff" stroke={C.grid} />
        <text x={GF.l} y={GF.t - 10} fontSize={12} fill={C.navy} fontWeight={700}>距離 PQ 隨時間變化</text>
        {[0, 4, 8].map((t) => (
          <text key={t} x={X(GF, t)} y={GF.b + 14} fontSize={11} fill={C.muted} textAnchor="middle">{t}</text>
        ))}
        {[2, 4, 6].map((d) => (
          <g key={d}>
            <line x1={GF.l} y1={Y(GF, d)} x2={GF.r} y2={Y(GF, d)} stroke={C.grid} />
            <text x={GF.l - 4} y={Y(GF, d) + 4} fontSize={10} fill={C.muted} textAnchor="end">{d}</text>
          </g>
        ))}
        <text x={GF.r} y={GF.b + 28} fontSize={11} fill={C.muted} textAnchor="end">t（秒）</text>
        <polyline points={polyline(gpts)} fill="none" stroke={C.blue} strokeWidth={2} />
        <line x1={X(GF, 4)} y1={GF.b} x2={X(GF, 4)} y2={Y(GF, Math.SQRT2)} stroke={C.green} strokeDasharray="4 3" />
        <circle cx={X(GF, v.t)} cy={Y(GF, distAt(v.t))} r={5.5} fill={C.accent} stroke="#fff" strokeWidth={1.5} />
      </g>
    );
  },
  readout: (v) => {
    const P = posAt(v.t);
    const PQ = add(MQ, scale(-1, P));
    const ip = dot3(PQ, MU);
    return [
      { label: 'P(t)', value: `(${P.map((k) => fx(k, 2)).join(', ')})` },
      { label: '向量 PQ', value: `(${PQ.map((k) => fx(k, 2)).join(', ')})` },
      { label: '距離 PQ', value: fx(distAt(v.t), 3), strong: true },
      { label: 'PQ ·(1, −1, 0.5)', value: `${fx(ip, 3)}${Math.abs(ip) < 0.05 ? '（垂直：最近）' : ip > 0 ? '（還在靠近）' : '（正在遠離）'}`, strong: true },
      { label: '最近', value: 't = 4 秒，P = (1, 0, 3)，距離 √⟨2⟩ ≈ 1.414' },
    ];
  },
  onDrag: rotateDrag,
  dragHint: '按「時間 t」旁的播放鍵；在圖上按住拖曳可以旋轉',
  mistakes: [
    '把飛行方向向量當成位置。方向 (1, −1, 0.5) 是每秒的位移，位置要從 A 出發加上 t 倍。',
    '解垂直條件時寫成 PQ · A = 0。要和「方向向量」內積為 0，不是和起點。',
    '求出 t 之後忘了代回去算距離，或把最近距離寫成 PQ² = 2。題目問距離要開根號：√⟨2⟩。',
  ],
  faq: [
    { q: '動點到定點的最近距離怎麼求？', a: '兩種方法：寫出距離平方 PQ²(t) 是 t 的二次函數，配方找最小值；或用最近時 PQ 和方向向量垂直，解 PQ · u = 0。' },
    { q: '為什麼最近的時候會垂直？', a: '如果 PQ 和飛行方向不垂直，沿著方向再走一小段（或退一小段）距離還能變短。只有垂直時才是轉折點。' },
  ],
};

/* ═════════ 空間概念：經緯度與球面坐標 ═════════ */

const EARTH = 6400;
const GR = 3; // 畫圖用的半徑
const sph = (lat: number, lon: number, r = GR): Vec3 => {
  const f = (lat * Math.PI) / 180;
  const l = (lon * Math.PI) / 180;
  return [r * Math.cos(f) * Math.cos(l), r * Math.cos(f) * Math.sin(l), r * Math.sin(f)];
};

/** 球面上的曲線：前面實線、背面虛線 */
function SphereCurve({ pts, p, e, color, width = 2 }: { pts: Vec3[]; p: (q: Vec3) => [number, number]; e: Vec3; color: string; width?: number }) {
  const segs = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const mid = scale(0.5, add(pts[i], pts[i + 1]));
    const front = dot3(mid, e) >= 0;
    const a = p(pts[i]);
    const b = p(pts[i + 1]);
    segs.push(
      <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={front ? width : width * 0.6} strokeDasharray={front ? undefined : '4 4'} opacity={front ? 1 : 0.5} strokeLinecap="round" />,
    );
  }
  return <g>{segs}</g>;
}

function Globe({ v, p, cx, cy, s }: { v: Values; p: (q: Vec3) => [number, number]; cx: number; cy: number; s: number }) {
  const e = viewDir(v);
  const eq: Vec3[] = [];
  const pm: Vec3[] = [];
  for (let k = 0; k <= 120; k++) {
    eq.push(sph(0, -180 + k * 3));
    pm.push(sph(-90 + k * 1.5, 0));
  }
  const N = p([0, 0, GR]);
  const S = p([0, 0, -GR]);
  return (
    <g>
      <circle cx={cx} cy={cy} r={GR * s} fill="#eef4fb" stroke={C.axis} strokeWidth={1.5} />
      <SphereCurve pts={eq} p={p} e={e} color={C.muted} width={1.6} />
      <SphereCurve pts={pm} p={p} e={e} color={C.muted} width={1.2} />
      <circle cx={N[0]} cy={N[1]} r={3} fill={C.navy} opacity={dot3([0, 0, 1], e) >= 0 ? 1 : 0.35} />
      <text x={N[0] + 6} y={N[1] - 6} fontSize={12} fill={C.navy} fontWeight={700}>北極</text>
      <circle cx={S[0]} cy={S[1]} r={3} fill={C.navy} opacity={dot3([0, 0, -1], e) >= 0 ? 1 : 0.35} />
      <text x={S[0] + 6} y={S[1] + 14} fontSize={12} fill={C.navy} fontWeight={700}>南極</text>
    </g>
  );
}

const latText = (lat: number) => (lat === 0 ? '0°' : `${lat > 0 ? '北緯' : '南緯'} ${Math.abs(lat)}°`);
const lonText = (lon: number) => (lon === 0 || Math.abs(lon) === 180 ? `${Math.abs(lon)}°` : `${lon > 0 ? '東經' : '西經'} ${Math.abs(lon)}°`);

const latLong: ToolDef = {
  slug: 'latitude-longitude-sphere',
  title: '經緯度與球面坐標',
  short: '拉緯度、經度，在地球上找到那個點，看緯線圈越往兩極越小，同樣經度差的距離跟著縮短。',
  book: '第四冊',
  chapter: '空間概念',
  track: '高二下・數B',
  seoTitle: '經緯度與球面坐標互動圖解｜緯線圈半徑 R cos φ、經度差換算距離',
  seoDescription:
    '拉動緯度與經度，在可旋轉的地球上找到該點，看它的空間坐標 (R cos φ cos θ, R cos φ sin θ, R sin φ)。緯線圈半徑是 R cos φ，越往兩極越小，同樣的經度差在高緯度距離比較短。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '把地球看成半徑 6400 公里的球。北緯 60° 的緯線圈周長是多少？在這條緯線上，經度差 1° 大約是幾公里？',
  params: [
    { key: 'lat', label: '緯度（北正南負）', min: -90, max: 90, step: 1, fmt: (n) => latText(n) },
    { key: 'lon', label: '經度（東正西負）', min: -180, max: 180, step: 0.5, fmt: (n) => lonText(n) },
    ...VIEW_PARAMS,
  ],
  steps: [
    { title: '台北在哪裡', text: '台北約北緯 25°、東經 121.5°。藍色是它所在的緯線圈，橘色是經線。', values: { lat: 25, lon: 121.5, az: 95, el: 20 } },
    { title: '赤道', text: '緯度 0° 的緯線圈就是赤道，半徑等於地球半徑，周長 2π × 6400 ≈ 40,212 公里。', values: { lat: 0, lon: 121.5, az: 95, el: 20 } },
    { title: '北緯 60°', text: '緯線圈半徑是 R cos 60° = 3200 公里，只剩赤道的一半。經度差 1° 只有約 55.9 公里。', values: { lat: 60, lon: 121.5, az: 95, el: 20 } },
    { title: '北極', text: '緯度 90°，緯線圈縮成一個點。所有經線都在這裡交會，經度失去意義。', values: { lat: 90, lon: 121.5, az: 95, el: 30 } },
    { title: '南半球：雪梨', text: '雪梨約南緯 34°、東經 151°，緯度記成 −34°。坐標的 z 分量是負的。', values: { lat: -34, lon: 151, az: 120, el: -5 } },
  ],
  viewBox: [440, 420],
  render: (v) => {
    const cx = 220;
    const cy = 205;
    const s = 58;
    const p = projector(v, cx, cy, s);
    const e = viewDir(v);
    const circle: Vec3[] = [];
    const mer: Vec3[] = [];
    for (let k = 0; k <= 120; k++) {
      circle.push(sph(v.lat, -180 + k * 3));
      mer.push(sph(-90 + k * 1.5, v.lon));
    }
    const P = sph(v.lat, v.lon);
    const Ps = p(P);
    const O = p([0, 0, 0]);
    const Eq = p(sph(0, v.lon));
    const C0 = p([0, 0, P[2]]);
    const front = dot3(P, e) >= 0;
    return (
      <g style={{ cursor: 'grab' }}>
        <rect x={0} y={0} width={440} height={420} fill="transparent" />
        <Globe v={v} p={p} cx={cx} cy={cy} s={s} />
        <SphereCurve pts={mer} p={p} e={e} color={C.accent} width={2.4} />
        <SphereCurve pts={circle} p={p} e={e} color={C.blue} width={2.8} />
        <line x1={O[0]} y1={O[1]} x2={Ps[0]} y2={Ps[1]} stroke={C.navy} strokeWidth={1.4} />
        <line x1={O[0]} y1={O[1]} x2={Eq[0]} y2={Eq[1]} stroke={C.navy} strokeWidth={1.2} strokeDasharray="4 3" />
        <line x1={C0[0]} y1={C0[1]} x2={Ps[0]} y2={Ps[1]} stroke={C.blue} strokeWidth={1.4} strokeDasharray="4 3" />
        <line x1={O[0]} y1={O[1]} x2={C0[0]} y2={C0[1]} stroke={C.navy} strokeWidth={1.2} strokeDasharray="2 3" />
        <circle cx={Ps[0]} cy={Ps[1]} r={7} fill={C.accent} stroke="#fff" strokeWidth={2} opacity={front ? 1 : 0.5} />
        <text x={Ps[0] + 10} y={Ps[1] - 8} fontSize={14} fill={C.navy} fontWeight={700}>P</text>
        <text x={16} y={414} fontSize={12} fill={C.muted}>藍：P 的緯線圈　橘：P 的經線　灰：赤道與本初子午線</text>
      </g>
    );
  },
  readout: (v) => {
    const f = (v.lat * Math.PI) / 180;
    const r = EARTH * Math.cos(f);
    const P = sph(v.lat, v.lon, EARTH);
    return [
      { label: '位置', value: `${latText(v.lat)}、${lonText(v.lon)}` },
      { label: '空間坐標（公里）', value: `(${P.map((k) => fx(k, 0)).join(', ')})` },
      { label: '緯線圈半徑 R cos φ', value: `${fx(r, 0)} 公里`, strong: true },
      { label: '緯線圈周長', value: `${fx(2 * Math.PI * r, 0)} 公里` },
      { label: '沿緯線經度差 1°', value: `約 ${fx((2 * Math.PI * r) / 360, 1)} 公里`, strong: true },
    ];
  },
  onDrag: rotateDrag,
  dragHint: '在圖上按住拖曳旋轉地球；拉緯度、經度移動 P',
  mistakes: [
    '以為每條緯線圈都和赤道一樣大。緯線圈半徑是 R cos φ，只有赤道是大圓。',
    '經度差換算距離時直接用地球半徑。沿緯線走要用緯線圈半徑：2πR cos φ × ⟦經度差|360°⟧。',
    '坐標的 z 分量寫成 R cos φ。z 是高度，等於 R sin φ；R cos φ 是到地軸的距離。',
  ],
  faq: [
    { q: '經緯度怎麼換成空間坐標？', a: '以地心為原點、北極方向為 z 軸，緯度 φ、經度 θ 的點坐標是 (R cos φ cos θ, R cos φ sin θ, R sin φ)。' },
    { q: '北緯 60° 的緯線圈周長多少？', a: '半徑 R cos 60° = 3200 公里，周長 2π × 3200 ≈ 20,106 公里，是赤道的一半。' },
  ],
};

/* ═════════ 空間概念：大圓航線比較短 ═════════ */

function routes(v: Values) {
  const A = sph(v.lat, -v.dl / 2, 1);
  const B = sph(v.lat, v.dl / 2, 1);
  const latLen = EARTH * Math.cos((v.lat * Math.PI) / 180) * ((v.dl * Math.PI) / 180);
  const ang = Math.acos(clamp(dot3(A, B), -1, 1));
  return { A, B, latLen, gcLen: EARTH * ang, ang };
}

function slerp(a: Vec3, b: Vec3, n: number): Vec3[] {
  const ang = Math.acos(clamp(dot3(a, b), -1, 1));
  const out: Vec3[] = [];
  if (ang < 1e-9) return [a, b];
  if (Math.sin(ang) < 1e-6) {
    // 兩點相對：經過北極
    const N: Vec3 = [0, 0, 1];
    return [...slerp(a, N, n / 2), ...slerp(N, b, n / 2).slice(1)];
  }
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    const s1 = Math.sin((1 - t) * ang) / Math.sin(ang);
    const s2 = Math.sin(t * ang) / Math.sin(ang);
    out.push(add(scale(s1, a), scale(s2, b)));
  }
  return out;
}

const greatCircle: ToolDef = {
  slug: 'great-circle-shortest-route',
  title: '大圓航線比較短',
  short: '先猜沿緯線往東飛和往北繞的大圓，哪條比較短，再揭曉兩條路的長度。',
  book: '第四冊',
  chapter: '空間概念',
  track: '高二下・數B',
  seoTitle: '大圓航線互動圖解｜為什麼飛機往北繞反而比較近',
  seoDescription:
    '同一條緯線上的兩個城市，沿緯線一直往東飛和走大圓航線哪條比較短？先猜再揭曉，拉動緯度與經度差、拖曳旋轉地球，看大圓劣弧永遠最短，以及飛機航線為什麼常往高緯度彎。附常見錯誤，老師可投影或嵌入上課使用。',
  question: 'A、B 兩地都在北緯 60°，經度差 180°。沿北緯 60° 的緯線飛，和沿著經過 A、B 的大圓飛，哪一條比較短？各多長？（地球半徑 6400 公里）',
  params: [
    { key: 'lat', label: '兩地的緯度（北緯）', min: 0, max: 80, step: 5, fmt: (n) => `${n}°` },
    { key: 'dl', label: '經度差', min: 10, max: 180, step: 5, fmt: (n) => `${n}°` },
    { key: 'rev', label: '揭曉', min: 0, max: 1, step: 1, kind: 'toggle', hidden: true },
    ...VIEW_PARAMS,
  ],
  guess: {
    prompt: '從 A 飛到 B，哪一條路比較短？',
    options: ['藍線：沿緯線一直往東', '橘線：大圓航線', '一樣長'],
    answer: (v) => (v.lat === 0 ? 2 : 1),
    reveal: 'rev',
  },
  steps: [
    { title: '先猜', text: 'A、B 在北緯 60°，經度差 180°。藍線沿著緯線一直往東飛，橘線走大圓、經過北極。很多人直覺選藍線，先選你的答案再揭曉。', values: { lat: 60, dl: 180, rev: 0, az: 0, el: 20 } },
    { title: '揭曉：大圓短很多', text: '緯線：6400 × cos 60° × π ≈ 10,053 公里。大圓經過北極：6400 × ⟦π|3⟧ ≈ 6,702 公里，少了三分之一。', values: { lat: 60, dl: 180, rev: 1, az: 0, el: 20 } },
    { title: '從北極上方看', text: '轉到從上往下看：藍線是一個大半圓，橘線直直穿過北極。拖曳旋轉從各個角度比較。', values: { lat: 60, dl: 180, rev: 1, az: 0, el: 80 } },
    { title: '經度差 90°', text: '緯線約 5,027 公里，大圓約 4,625 公里。經度差越小，兩條越接近，但大圓永遠不會比較長。', values: { lat: 60, dl: 90, rev: 1, az: 0, el: 20 } },
    { title: '赤道上：一樣長', text: '緯度 0° 時，緯線就是赤道，赤道本身就是大圓，兩條路重合。', values: { lat: 0, dl: 90, rev: 1, az: 0, el: 20 } },
  ],
  viewBox: [440, 420],
  render: (v) => {
    const cx = 220;
    const cy = 225;
    const s = 58;
    const p = projector(v, cx, cy, s);
    const e = viewDir(v);
    const { A, B, latLen, gcLen } = routes(v);
    const latPath: Vec3[] = [];
    for (let k = 0; k <= 90; k++) latPath.push(sph(v.lat, -v.dl / 2 + (v.dl * k) / 90));
    const gc = slerp(A, B, 90).map((q) => scale(GR, q));
    const As = p(scale(GR, A));
    const Bs = p(scale(GR, B));
    const rev = v.rev === 1;
    return (
      <g style={{ cursor: 'grab' }}>
        <rect x={0} y={0} width={440} height={420} fill="transparent" />
        <Globe v={v} p={p} cx={cx} cy={cy} s={s} />
        <SphereCurve pts={latPath} p={p} e={e} color={C.blue} width={3.2} />
        <SphereCurve pts={gc} p={p} e={e} color={C.accent} width={3.2} />
        <circle cx={As[0]} cy={As[1]} r={7} fill={C.navy} stroke="#fff" strokeWidth={2} />
        <text x={As[0] - 10} y={As[1] + 4} fontSize={15} fill={C.navy} fontWeight={700} textAnchor="end">A</text>
        <circle cx={Bs[0]} cy={Bs[1]} r={7} fill={C.navy} stroke="#fff" strokeWidth={2} />
        <text x={Bs[0] + 10} y={Bs[1] + 4} fontSize={15} fill={C.navy} fontWeight={700}>B</text>
        <text x={16} y={24} fontSize={13} fill={C.blue} fontWeight={700}>藍：沿緯線{rev ? `　${fx(latLen, 0)} 公里` : ''}</text>
        <text x={16} y={44} fontSize={13} fill="#b86a10" fontWeight={700}>橘：大圓航線{rev ? `　${fx(gcLen, 0)} 公里` : ''}</text>
      </g>
    );
  },
  readout: (v) => {
    const { latLen, gcLen, ang } = routes(v);
    if (v.rev !== 1) {
      return [
        { label: '兩地', value: `北緯 ${v.lat}°，經度差 ${v.dl}°` },
        { label: '哪條比較短', value: '先在上面選答案，再按揭曉' },
      ];
    }
    return [
      { label: '兩地', value: `北緯 ${v.lat}°，經度差 ${v.dl}°` },
      { label: '沿緯線', value: `6400 × cos ${v.lat}° × ${fx((v.dl * Math.PI) / 180, 3)} ≈ ${fx(latLen, 0)} 公里`, strong: true },
      { label: '大圓航線', value: `6400 × ${fx(ang, 3)} ≈ ${fx(gcLen, 0)} 公里`, strong: true },
      { label: '大圓省下', value: `${fx(latLen - gcLen, 0)} 公里（${latLen > 0 ? fx(((latLen - gcLen) / latLen) * 100, 1) : 0}%）` },
    ];
  },
  onDrag: rotateDrag,
  dragHint: '在圖上按住拖曳旋轉地球，從北極上方看最清楚',
  mistakes: [
    '以為沿著同一條緯線一直往東飛是最短的。只有赤道是大圓，其他緯線圈都比大圓小，彎得比較厲害，反而繞遠。',
    '算大圓距離時用了緯線圈半徑。大圓的圓心是地心，半徑就是地球半徑 R，弧長 = R × 圓心角。',
    '大圓的圓心角直接用經度差。兩地不在赤道上時，圓心角要用 cos θ = sin²φ + cos²φ cos(經度差) 算。',
  ],
  faq: [
    { q: '什麼是大圓？', a: '通過球心的平面切出來的圓，半徑等於球的半徑。赤道和所有經線圈都是大圓，其他緯線圈不是。' },
    { q: '為什麼大圓航線最短？', a: '球面上兩點之間的最短路徑，是經過這兩點的大圓上比較短的那段弧。所以台北飛美國的航線會往北彎，而不是沿緯線往東飛。' },
  ],
};

export const MATH_BOOK4_SPACE_TOOLS: ToolDef[] = [crossArea, tripleVolume, planeShift, closestPoint, latLong, greatCircle];

export { cross, add, scale, norm, unit, n0, vecText, surd, viewDir, ArrowDefs };
