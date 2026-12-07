import type { ReactNode } from 'react';
import type { ToolDef, Values } from './types';
import { C } from './types';
import { fx, clamp, polyline, minus } from './defs-math-chapters';
import { projector, VIEW_PARAMS, rotateDrag, Axes3, dot3, type Vec3 } from './defs-math-chapters2';
import { cross, add, scale, norm, unit, vecText, surd, viewDir, ArrowDefs } from './defs-math-book4-space';

/* 第四冊第 2 波第二批（立體的部分）：空間向量、平面與直線、空間概念、圓錐截痕 */

const HALO = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke' as const };
const deg = (r: number) => (r * 180) / Math.PI;
const rad = (d: number) => (d * Math.PI) / 180;
const angleOf = (a: Vec3, b: Vec3) => {
  const la = norm(a);
  const lb = norm(b);
  if (!la || !lb) return 0;
  return Math.acos(clamp(dot3(a, b) / (la * lb), -1, 1));
};
/** 兩個單位向量之間的球面插值，用來畫夾角的弧 */
function arcPts(a: Vec3, b: Vec3, r: number, at: Vec3 = [0, 0, 0], n = 24): Vec3[] {
  const ua = unit(a);
  const ub = unit(b);
  const th = angleOf(ua, ub);
  const out: Vec3[] = [];
  if (th < 1e-6) return out;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    let d: Vec3;
    if (Math.abs(Math.PI - th) < 1e-6) {
      // 剛好 180°：找一個和 a 垂直的方向轉過去
      const w = unit(Math.abs(ua[2]) < 0.9 ? cross(ua, [0, 0, 1]) : cross(ua, [1, 0, 0]));
      d = add(scale(Math.cos(Math.PI * t), ua), scale(Math.sin(Math.PI * t), w));
    } else {
      d = add(scale(Math.sin((1 - t) * th) / Math.sin(th), ua), scale(Math.sin(t * th) / Math.sin(th), ub));
    }
    out.push(add(at, scale(r, d)));
  }
  return out;
}
type Proj = (q: Vec3) => [number, number];
const pl = (p: Proj, pts: Vec3[]) => polyline(pts.map(p));
function Arrow3({ p, from, to, color, id, w = 3 }: { p: Proj; from: Vec3; to: Vec3; color: string; id: string; w?: number }) {
  const A = p(from);
  const B = p(to);
  return <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={color} strokeWidth={w} markerEnd={`url(#${id})`} />;
}
function Lab({ p, at, children, color = C.navy, dx = 0, dy = 0, size = 14 }: { p: Proj; at: Vec3; children: ReactNode; color?: string; dx?: number; dy?: number; size?: number }) {
  const q = p(at);
  return (
    <text x={q[0] + dx} y={q[1] + dy} fontSize={size} fill={color} fontWeight={700} textAnchor="middle" {...HALO}>
      {children}
    </text>
  );
}
const n2 = (k: number) => minus(String(Number(k.toFixed(2))));

/* ═════════ 空間向量：方向餘弦，平方和等於 1 ═════════ */

const dirCos: ToolDef = {
  slug: 'direction-cosines-sum-of-squares',
  title: '方向餘弦：平方加起來等於 1',
  short: '拉向量的三個分量，看它和 x、y、z 軸的夾角，三個餘弦的平方和永遠是 1。',
  book: '第四冊',
  chapter: '空間向量',
  track: '高二下・數A',
  seoTitle: '方向角與方向餘弦互動圖解｜cos²α + cos²β + cos²γ = 1 為什麼成立',
  seoDescription:
    '拉動空間向量 v 的三個分量，拖曳旋轉立體圖，看 v 和 x、y、z 軸的夾角 α、β、γ。三個方向餘弦就是分量除以長度，平方相加等於 1；分量是負的時候夾角變鈍角。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '向量 v 和 x 軸、y 軸的夾角都是 60°，求 v 和 z 軸的夾角。',
  params: [
    { key: 'x', label: 'v 的 x 分量', min: -4, max: 4, step: 1 },
    { key: 'y', label: 'v 的 y 分量', min: -4, max: 4, step: 1 },
    { key: 'z', label: 'v 的 z 分量', min: -4, max: 4, step: 1 },
    ...VIEW_PARAMS,
  ],
  steps: [
    { title: '三個方向角', text: 'v = (2, 1, 2)，長度 3。它和 x、y、z 軸正向的夾角 α、β、γ 叫方向角：cos α = ⟦2|3⟧、cos β = ⟦1|3⟧、cos γ = ⟦2|3⟧。', values: { x: 2, y: 1, z: 2, az: 30, el: 20 } },
    { title: '平方加起來是 1', text: '⟦4|9⟧ + ⟦1|9⟧ + ⟦4|9⟧ = 1。三個分量的平方和就是長度的平方，除以長度的平方剛好是 1。', values: { x: 2, y: 1, z: 2, az: 60, el: 25 } },
    { title: '三個夾角一樣', text: 'v = (1, 1, 1)，cos α = cos β = cos γ = ⟦1|√⟨3⟩⟧ ≈ 0.577，夾角約 54.7°，不是 45°。', values: { x: 1, y: 1, z: 1, az: 30, el: 20 } },
    { title: '和 x 軸垂直', text: 'v = (0, 3, 4) 在 yz 平面上，α = 90°、cos α = 0，剩下 ⟦9|25⟧ + ⟦16|25⟧ = 1。', values: { x: 0, y: 3, z: 4, az: 30, el: 20 } },
    { title: '分量是負的', text: 'v = (−2, 1, 2)，cos α = −⟦2|3⟧，α 是鈍角，約 131.8°。平方之後一樣加起來是 1。', values: { x: -2, y: 1, z: 2, az: 30, el: 20 } },
  ],
  viewBox: [460, 460],
  render: (v) => {
    const p = projector(v, 230, 235, 52);
    const w: Vec3 = [v.x, v.y, v.z];
    const L = norm(w);
    const O: Vec3 = [0, 0, 0];
    const box: [Vec3, Vec3][] = [];
    const cs = [0, 1];
    if (L > 0) {
      for (const i of cs) for (const j of cs) {
        box.push([[0, i * v.y, j * v.z], [v.x, i * v.y, j * v.z]]);
        box.push([[i * v.x, 0, j * v.z], [i * v.x, v.y, j * v.z]]);
        box.push([[i * v.x, j * v.y, 0], [i * v.x, j * v.y, v.z]]);
      }
    }
    const axes: { e: Vec3; c: string; n: string }[] = [
      { e: [1, 0, 0], c: C.blue, n: 'α' },
      { e: [0, 1, 0], c: C.green, n: 'β' },
      { e: [0, 0, 1], c: C.red, n: 'γ' },
    ];
    const tip = p(w);
    return (
      <g style={{ cursor: 'grab' }}>
        <rect x={0} y={0} width={460} height={460} fill="transparent" />
        <defs>
          <ArrowDefs id="dc-v" color={C.accent} />
        </defs>
        <Axes3 p={p} L={4.2} />
        {box.map(([a, b], i) => {
          const A = p(a);
          const B = p(b);
          return <line key={i} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={C.muted} strokeWidth={1} strokeDasharray="4 4" />;
        })}
        {L > 0 &&
          axes.map(({ e, c, n }, i) => {
            const r = L * (0.3 + i * 0.1);
            const pts = arcPts(w, e, r);
            if (!pts.length) return null;
            const midDir = unit(add(unit(w), e));
            const lab: Vec3 = norm(midDir) > 1e-6 ? scale(r + 0.35, midDir) : pts[12];
            return (
              <g key={n}>
                <polyline points={pl(p, pts)} fill="none" stroke={c} strokeWidth={2} />
                <Lab p={p} at={lab} color={c} dy={5}>{n}</Lab>
              </g>
            );
          })}
        {L > 0 && <Arrow3 p={p} from={O} to={w} color={C.accent} id="dc-v" w={3.5} />}
        {L > 0 && (
          <text x={tip[0] + 10} y={tip[1] - 8} fontSize={14} fill={C.accent} fontWeight={700} {...HALO}>
            v = {vecText(w)}
          </text>
        )}
        <text x={16} y={448} fontSize={13} fill={C.navy} fontWeight={700}>
          {L > 0
            ? `cos²α + cos²β + cos²γ = ${fx((v.x / L) ** 2, 3)} + ${fx((v.y / L) ** 2, 3)} + ${fx((v.z / L) ** 2, 3)} = 1`
            : '零向量沒有方向，先把分量拉開'}
        </text>
      </g>
    );
  },
  readout: (v) => {
    const w: Vec3 = [v.x, v.y, v.z];
    const n = dot3(w, w);
    if (!n) return [{ label: 'v', value: '零向量沒有方向角' }];
    const L = Math.sqrt(n);
    const intL = Math.abs(L - Math.round(L)) < 1e-9;
    const cosText = (k: number) => (intL ? `⟦${minus(String(k))}|${Math.round(L)}⟧` : `⟦${minus(String(k))}|${surd(n)}⟧`).replace('⟦−', '−⟦');
    const row = (k: number, name: string) => ({
      label: `cos ${name}`,
      value: `${k === 0 ? '0' : cosText(k)} ≈ ${fx(k / L, 3)}，${name} ≈ ${fx(deg(Math.acos(k / L)), 1)}°`,
    });
    return [
      { label: '∣v∣', value: `√⟨${v.x ** 2} + ${v.y ** 2} + ${v.z ** 2}⟩ = ${surd(n)}` },
      row(v.x, 'α'),
      row(v.y, 'β'),
      row(v.z, 'γ'),
      { label: 'cos²α + cos²β + cos²γ', value: `⟦${v.x ** 2} + ${v.y ** 2} + ${v.z ** 2}|${n}⟧ = 1`, strong: true },
    ];
  },
  onDrag: rotateDrag,
  dragHint: '在圖上按住拖曳旋轉，從各個角度看三個夾角',
  mistakes: [
    '以為三個方向角加起來是 180° 或 90°。成立的是 cos²α + cos²β + cos²γ = 1，角度本身沒有固定的和。',
    '(1, 1, 1) 和三軸的夾角當成 45°。cos 是 ⟦1|√⟨3⟩⟧，約 54.7°；45° 是平面上 (1, 1) 和 x 軸的夾角。',
    '分量是負的時候還取銳角。方向角是和「正向」軸的夾角，分量為負時 cos 是負的，夾角是鈍角。',
  ],
  faq: [
    { q: '題目說和 x、y 軸夾角都是 60°，和 z 軸的夾角呢？', a: 'cos²γ = 1 − ⟦1|4⟧ − ⟦1|4⟧ = ⟦1|2⟧，cos γ = ±⟦√⟨2⟩|2⟧，所以 γ = 45° 或 135°，兩個都可以。' },
    { q: '方向餘弦有什麼用？', a: '(cos α, cos β, cos γ) 就是 v 方向的單位向量。知道方向角就能寫出單位向量，再乘上長度得到向量本身。' },
  ],
};

/* ═════════ 空間向量：空間中的內積與夾角 ═════════ */

const SD = { cx: 230, cy: 235, s: 52 };
const SD_A: Vec3 = [2, -1, 2];
const sdB = (t: number): Vec3 => [t, 2, 2];

const spaceDot: ToolDef = {
  slug: 'space-dot-product-angle',
  title: '空間中的內積與夾角',
  short: '拖曳 b 的端點沿著虛線走，看內積 a·b 的正負決定夾角是銳角、直角還是鈍角。',
  book: '第四冊',
  chapter: '空間向量',
  track: '高二下・數A',
  seoTitle: '空間向量內積互動圖解｜a·b = 0 就垂直、cos θ 怎麼算、正射影',
  seoDescription:
    '固定 a = (2, −1, 2)，拖曳 b = (t, 2, 2) 的端點，看內積 a·b = 2t + 2 怎麼隨 t 變：正的是銳角、0 是垂直、負的是鈍角。旋轉立體圖看夾角與 b 在 a 上的正射影，附常見錯誤，老師可投影或嵌入上課使用。',
  question: 'a = (2, −1, 2)、b = (t, 2, 2)。t 是多少時 a ⟂ b？t = 1 時，a、b 夾角的餘弦是多少？',
  params: [{ key: 't', label: 'b 的 x 分量 t', min: -4, max: 4, step: 0.5 }, ...VIEW_PARAMS],
  steps: [
    { title: '內積是正的：銳角', text: 't = 1，a·b = 2 − 2 + 4 = 4，正的，夾角是銳角。cos θ = ⟦4|3 × 3⟧ = ⟦4|9⟧，θ ≈ 63.6°。', values: { t: 1, az: 30, el: 20 } },
    { title: '內積是 0：垂直', text: 't = −1，a·b = −2 − 2 + 4 = 0，a ⟂ b。旋轉到側面看，直角在畫面上不一定像直角，但內積是 0 就是垂直。', values: { t: -1, az: 30, el: 20 } },
    { title: '內積是負的：鈍角', text: 't = −4，a·b = −6，負的，夾角是鈍角，約 114°。', values: { t: -4, az: 30, el: 20 } },
    { title: '正射影', text: 't = 3，b 在 a 上的正射影 = ⟦a·b|∣a∣²⟧a = ⟦8|9⟧a，就是從 b 的端點往 a 畫垂線，原點到垂足那一段。', values: { t: 3, az: 75, el: 25 } },
    { title: '自己找垂直', text: '拖曳 b 的端點沿虛線軌道走。a·b = 2t + 2 是 t 的一次式，只有 t = −1 時是 0。', values: { t: 2, az: 30, el: 20 } },
  ],
  viewBox: [460, 470],
  render: (v) => {
    const p = projector(v, SD.cx, SD.cy, SD.s);
    const a = SD_A;
    const b = sdB(v.t);
    const O: Vec3 = [0, 0, 0];
    const ab = dot3(a, b);
    const th = angleOf(a, b);
    const proj = scale(ab / dot3(a, a), a);
    const arc = arcPts(a, b, 1);
    const midDir = unit(add(unit(a), unit(b)));
    const perp = Math.abs(ab) < 1e-9;
    const T0 = p(sdB(-4.6));
    const T1 = p(sdB(4.6));
    const Bp = p(b);
    const kind = perp ? '垂直' : ab > 0 ? '銳角' : '鈍角';
    return (
      <g style={{ cursor: 'grab' }}>
        <rect x={0} y={0} width={460} height={470} fill="transparent" />
        <defs>
          <ArrowDefs id="sd-a" color={C.blue} />
          <ArrowDefs id="sd-b" color={C.green} />
          <ArrowDefs id="sd-p" color={C.accent} />
        </defs>
        <Axes3 p={p} L={4.5} />
        <line x1={T0[0]} y1={T0[1]} x2={T1[0]} y2={T1[1]} stroke={C.green} strokeWidth={1.2} strokeDasharray="5 5" opacity={0.6} />
        {(() => {
          const A1 = p(scale(-1.6, a));
          const A2 = p(scale(1.8, a));
          return <line x1={A1[0]} y1={A1[1]} x2={A2[0]} y2={A2[1]} stroke={C.blue} strokeWidth={1} strokeDasharray="3 4" opacity={0.5} />;
        })()}
        {!perp && (
          <g>
            {(() => {
              const Q = p(proj);
              return <line x1={Bp[0]} y1={Bp[1]} x2={Q[0]} y2={Q[1]} stroke={C.muted} strokeWidth={1.3} strokeDasharray="4 4" />;
            })()}
            <Arrow3 p={p} from={O} to={proj} color={C.accent} id="sd-p" w={4} />
          </g>
        )}
        {arc.length > 0 && <polyline points={pl(p, arc)} fill="none" stroke={perp ? C.red : C.navy} strokeWidth={2} />}
        {arc.length > 0 && <Lab p={p} at={scale(1.45, norm(midDir) > 1e-6 ? midDir : unit(a))} color={perp ? C.red : C.navy} dy={5} size={13}>θ</Lab>}
        <Arrow3 p={p} from={O} to={a} color={C.blue} id="sd-a" />
        <Lab p={p} at={scale(1.12, a)} color={C.blue} dy={-6}>a</Lab>
        <Arrow3 p={p} from={O} to={b} color={C.green} id="sd-b" />
        <circle cx={Bp[0]} cy={Bp[1]} r={15} fill={C.accent} opacity={0.2} />
        <circle cx={Bp[0]} cy={Bp[1]} r={8} fill={C.accent} stroke="#fff" strokeWidth={2} />
        <text x={Bp[0] + 12} y={Bp[1] - 10} fontSize={14} fill={C.green} fontWeight={700} {...HALO}>b = {vecText(b)}</text>
        <text x={16} y={456} fontSize={14} fill={C.navy} fontWeight={700}>
          a·b = {fx(ab, 2)}，θ ≈ {fx(deg(th), 1)}°（{kind}）
        </text>
      </g>
    );
  },
  readout: (v) => {
    const a = SD_A;
    const b = sdB(v.t);
    const ab = dot3(a, b);
    const lb2 = dot3(b, b);
    const t = n2(v.t);
    return [
      { label: 'a、b', value: `${vecText(a)}、${vecText(b)}` },
      { label: 'a·b', value: `2 × ${t.startsWith('−') ? `(${t})` : t} + (−1) × 2 + 2 × 2 = ${n2(ab)}`, strong: true },
      { label: '∣a∣、∣b∣', value: `3、√⟨${n2(lb2)}⟩ ≈ ${fx(Math.sqrt(lb2), 3)}` },
      { label: 'cos θ', value: `⟦${n2(ab)}|3 × √⟨${n2(lb2)}⟩⟧ ≈ ${fx(ab / (3 * Math.sqrt(lb2)), 3)}，θ ≈ ${fx(deg(angleOf(a, b)), 1)}°` },
      { label: 'b 在 a 上的正射影', value: `⟦${n2(ab)}|9⟧a = ${vecText(scale(ab / 9, a).map((k) => Number(k.toFixed(2))) as Vec3)}` },
    ];
  },
  onDrag: (px, py, v, start): Values | null => {
    const p = projector(v, SD.cx, SD.cy, SD.s);
    if (start) {
      const B = p(sdB(v.t));
      if (Math.hypot(px - B[0], py - B[1]) < 28) return { _g: 1 };
      return { ...rotateDrag(px, py, v, true), _g: 0 };
    }
    if (v._g === 1) {
      const P0 = p(sdB(0));
      const P1 = p(sdB(1));
      const dx = P1[0] - P0[0];
      const dy = P1[1] - P0[1];
      const d2 = dx * dx + dy * dy;
      if (d2 < 4) return null;
      const t = ((px - P0[0]) * dx + (py - P0[1]) * dy) / d2;
      return { t: clamp(Math.round(t * 10) / 10, -4, 4) };
    }
    return rotateDrag(px, py, v, false);
  },
  dragHint: '拖曳橘色的點沿虛線改變 b；按住其他地方拖曳可以旋轉',
  mistakes: [
    '看畫面上的角度判斷垂直。立體圖投影到平面後角度會變形，要用內積是不是 0 來判斷。',
    '把 cos θ 的分母寫成 ∣a∣ + ∣b∣。分母是兩個長度相乘。',
    '正射影寫成 ⟦a·b|∣a∣⟧a。乘上 a 時要再除一次 ∣a∣，正確是 ⟦a·b|∣a∣²⟧a；⟦a·b|∣a∣⟧ 只是正射影的長度（帶正負號）。',
  ],
  faq: [
    { q: '空間的內積和平面的有什麼不同？', a: '算法一樣是對應分量相乘再相加，只是多一個 z 分量。cos θ = ⟦a·b|∣a∣∣b∣⟧、a·b = 0 表示垂直，這些性質都照用。' },
    { q: '內積的正負怎麼看？', a: '正的是銳角，0 是直角，負的是鈍角。因為 ∣a∣∣b∣ 一定是正的，cos θ 的正負由 a·b 決定。' },
  ],
};

/* ═════════ 平面與直線：兩平面的夾角 ═════════ */

const PA = { cx: 230, cy: 235, s: 48 };

const planeAngle: ToolDef = {
  slug: 'angle-between-two-planes',
  title: '兩平面的夾角',
  short: '拉動第二個平面的傾斜角，看兩平面的夾角和兩支法向量的夾角一樣大。',
  book: '第四冊',
  chapter: '平面與直線',
  track: '高二下・數A',
  seoTitle: '兩平面夾角互動圖解｜為什麼用法向量算、夾角有兩個（θ 與 180° − θ）',
  seoDescription:
    '兩個平面交在一條直線，在交線上取一點、各在兩個平面上畫垂直交線的線，它們的夾角就是兩平面的夾角。拉動傾斜角、拖曳旋轉，看法向量的夾角和兩平面的夾角一樣大，所以用 cos θ = n₁·n₂ / (∣n₁∣∣n₂∣) 計算，答案有 θ 和 180° − θ 兩個。附例題與常見錯誤，老師可投影或嵌入上課使用。',
  question: '求平面 E₁：x − y + 2z = 3 與 E₂：2x + y + z = 1 的夾角。',
  params: [{ key: 'phi', label: '第二個平面的傾斜角', min: 0, max: 180, step: 5, fmt: (n) => `${n}°` }, ...VIEW_PARAMS],
  steps: [
    { title: '交線上的兩條垂線', text: '兩個平面交在直線 L。在 L 上取一點，在兩個平面上各畫一條垂直 L 的線，這兩條線的夾角就是兩平面的夾角，這裡是 60°。', values: { phi: 60, az: 35, el: 22 } },
    { title: '另一邊是 120°', text: '另一邊的夾角是 180° − 60° = 120°。兩平面相交會形成兩種夾角，題目問夾角時兩個都要寫（或依題意取銳角）。', values: { phi: 60, az: 35, el: 22 } },
    { title: '法向量的夾角也是 60°', text: '藍、橘兩支法向量的夾角也是 60°。所以計算時不用找交線，直接算 cos θ = ⟦n₁·n₂|∣n₁∣∣n₂∣⟧。轉到沿著交線看過去最清楚。', values: { phi: 60, az: 0, el: 5 } },
    { title: '例題', text: 'E₁：x − y + 2z = 3、E₂：2x + y + z = 1。n₁·n₂ = 2 − 1 + 2 = 3，∣n₁∣ = ∣n₂∣ = √⟨6⟩，cos θ = ⟦3|6⟧ = ⟦1|2⟧，夾角 60° 或 120°，和圖上這組一樣。', values: { phi: 60, az: 35, el: 22 } },
    { title: '兩平面垂直', text: '法向量的內積是 0 時兩平面垂直，四個夾角都是 90°。', values: { phi: 90, az: 35, el: 22 } },
  ],
  viewBox: [460, 470],
  render: (v) => {
    const p = projector(v, PA.cx, PA.cy, PA.s);
    const f = rad(v.phi);
    const u1: Vec3 = [0, 1, 0];
    const u2: Vec3 = [0, Math.cos(f), Math.sin(f)];
    const nn1: Vec3 = [0, 0, 1];
    const nn2: Vec3 = [0, -Math.sin(f), Math.cos(f)];
    const R = 3;
    const quad = (w: Vec3): Vec3[] => [add([-R, 0, 0], scale(-R, w)), add([R, 0, 0], scale(-R, w)), add([R, 0, 0], scale(R, w)), add([-R, 0, 0], scale(R, w))];
    const N0: Vec3 = [1.8, 0, 0];
    const arcA = arcPts(u1, u2, 1.2, [-1.4, 0, 0]);
    const arcB = arcPts(u2, scale(-1, u1), 0.8, [-1.4, 0, 0]);
    const arcN = arcPts(nn1, nn2, 1.1, N0);
    const lab = (a: Vec3, b: Vec3, r: number, at: Vec3): Vec3 => {
      const m = add(unit(a), unit(b));
      return add(at, scale(r, norm(m) > 1e-6 ? unit(m) : [0, 0, 1]));
    };
    const L0 = p([-3.6, 0, 0]);
    const L1 = p([3.6, 0, 0]);
    return (
      <g style={{ cursor: 'grab' }}>
        <rect x={0} y={0} width={460} height={470} fill="transparent" />
        <defs>
          <ArrowDefs id="pa-n1" color={C.blue} />
          <ArrowDefs id="pa-n2" color={C.accent} />
        </defs>
        <polygon points={pl(p, quad(u1))} fill={C.blueSoft} stroke={C.blue} strokeWidth={1.2} />
        <polygon points={pl(p, quad(u2))} fill={C.accentSoft} stroke={C.accent} strokeWidth={1.2} />
        <line x1={L0[0]} y1={L0[1]} x2={L1[0]} y2={L1[1]} stroke={C.navy} strokeWidth={3} />
        <Lab p={p} at={[3.9, 0, 0]} dy={5}>L</Lab>
        <Lab p={p} at={add([-2.6, 0, 0], scale(2.6, u1))} color={C.blue} dy={5}>E₁</Lab>
        <Lab p={p} at={add([-2.6, 0, 0], scale(2.6, u2))} color={C.accent} dy={5}>E₂</Lab>
        {[u1, u2, scale(-1, u1)].map((w, i) => {
          const A = p([-1.4, 0, 0]);
          const B = p(add([-1.4, 0, 0], scale(1.9, w)));
          return <line key={i} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={i === 1 ? C.accent : C.blue} strokeWidth={2} strokeDasharray={i === 2 ? '5 4' : undefined} />;
        })}
        {arcA.length > 0 && <polyline points={pl(p, arcA)} fill="none" stroke={C.red} strokeWidth={2.5} />}
        {arcA.length > 0 && <Lab p={p} at={lab(u1, u2, 1.6, [-1.4, 0, 0])} color={C.red} dy={5} size={13}>{`${v.phi}°`}</Lab>}
        {arcB.length > 0 && <polyline points={pl(p, arcB)} fill="none" stroke={C.muted} strokeWidth={2} />}
        {arcB.length > 0 && <Lab p={p} at={lab(u2, scale(-1, u1), 1.15, [-1.4, 0, 0])} color={C.muted} dy={5} size={12}>{`${180 - v.phi}°`}</Lab>}
        <Arrow3 p={p} from={N0} to={add(N0, scale(2, nn1))} color={C.blue} id="pa-n1" />
        <Lab p={p} at={add(N0, scale(2.3, nn1))} color={C.blue} dy={-2}>n₁</Lab>
        <Arrow3 p={p} from={N0} to={add(N0, scale(2, nn2))} color={C.accent} id="pa-n2" />
        <Lab p={p} at={add(N0, scale(2.3, nn2))} color={C.accent} dy={-2}>n₂</Lab>
        {arcN.length > 0 && <polyline points={pl(p, arcN)} fill="none" stroke={C.navy} strokeWidth={2} strokeDasharray="4 3" />}
        <text x={16} y={456} fontSize={14} fill={C.navy} fontWeight={700}>
          兩平面的夾角 {v.phi}° 與 {180 - v.phi}°，法向量夾角 {v.phi}°
        </text>
      </g>
    );
  },
  readout: (v) => {
    const f = rad(v.phi);
    const c = Math.cos(f);
    return [
      { label: 'n₁、n₂（單位法向量）', value: `(0, 0, 1)、(0, ${fx(-Math.sin(f), 3)}, ${fx(c, 3)})` },
      { label: 'cos θ', value: `⟦n₁·n₂|∣n₁∣∣n₂∣⟧ = ${fx(c, 3)}` },
      { label: '兩平面的夾角', value: v.phi === 0 || v.phi === 180 ? '兩平面重合' : `${v.phi}° 與 ${180 - v.phi}°`, strong: true },
      { label: '垂直的條件', value: 'n₁·n₂ = 0' },
    ];
  },
  onDrag: rotateDrag,
  dragHint: '在圖上按住拖曳旋轉，沿著交線 L 看過去最清楚',
  mistakes: [
    '只寫一個角。兩平面相交有兩種夾角 θ 和 180° − θ，除非題目說取銳角。',
    '用平面的方程式係數直接當成平面上的方向。(a, b, c) 是法向量，和平面垂直。',
    '分母忘了乘法向量的長度。法向量不是單位向量時，cos θ = ⟦n₁·n₂|∣n₁∣∣n₂∣⟧。',
  ],
  faq: [
    { q: '為什麼法向量的夾角等於兩平面的夾角？', a: '沿著交線看過去，兩個平面變成兩條直線，兩支法向量分別和這兩條直線垂直。把兩條直線各轉 90° 就得到兩支法向量，夾角不變（或變成補角）。' },
    { q: '兩平面平行時呢？', a: '法向量平行，夾角是 0°，兩平面不相交（或重合）。判斷方法是兩個法向量成比例。' },
  ],
};

/* ═════════ 平面與直線：歪斜線與公垂線 ═════════ */

const SK = { cx: 230, cy: 225, s: 40 };
const SK_D1: Vec3 = [1, 2, 0];
const SK_D2: Vec3 = [0, 2, 1];
const skP = (s: number): Vec3 => [-1 + s, -2 + 2 * s, 0];
const skQ = (t: number): Vec3 => [2, -3 + 2 * t, 1 + t];

const skewLines: ToolDef = {
  slug: 'skew-lines-common-perpendicular',
  title: '歪斜線與公垂線',
  short: '在兩條歪斜線上各拖一個點，看 PQ 同時垂直兩條線時最短，就是公垂線段。',
  book: '第四冊',
  chapter: '平面與直線',
  track: '高二下・數A',
  seoTitle: '歪斜線公垂線互動圖解｜兩歪斜線的距離怎麼求、PQ 同時垂直兩線',
  seoDescription:
    '兩條不平行也不相交的直線叫歪斜線。在兩條線上各拖一個點 P、Q，看 PQ 的長度怎麼變：PQ 同時和兩條線垂直時最短，就是公垂線段。附兩種解法（解聯立與外積投影）與常見錯誤，老師可投影或嵌入上課使用。',
  question: 'L₁：(−1 + s, −2 + 2s, 0)、L₂：(2, −3 + 2t, 1 + t)。求兩直線的公垂線段長，以及兩個垂足的坐標。',
  params: [
    { key: 's', label: 'P 在 L₁ 上的參數 s', min: -1, max: 3, step: 0.05 },
    { key: 't', label: 'Q 在 L₂ 上的參數 t', min: -1, max: 3, step: 0.05 },
    ...VIEW_PARAMS,
  ],
  steps: [
    { title: '歪斜線', text: '兩條直線不平行也不相交，叫歪斜線。P 在 L₁ 上、Q 在 L₂ 上，拖曳 P、Q 看 PQ 的長度怎麼變。', values: { s: 0, t: 0, az: 180, el: 45 } },
    { title: '還可以更短', text: 'PQ 沒有同時垂直兩條線時，總能把 P 或 Q 再移一點讓它變短。看讀數區兩個內積，不是 0 就還沒到最短。', values: { s: 2, t: 0.5, az: 180, el: 45 } },
    { title: '最短：同時垂直兩條線', text: 'PQ·d₁ = 0、PQ·d₂ = 0，解出 s = 1、t = 1。P = (0, 0, 0)、Q = (2, −1, 2)，PQ = (2, −1, 2)，長度 3。', values: { s: 1, t: 1, az: 180, el: 45 } },
    { title: '另一種算法', text: 'n = d₁ × d₂ = (2, −1, 2) 和兩條線都垂直。兩線上各取一點相連，投影到 n 上的長度就是距離：⟦∣(3, −1, 1)·(2, −1, 2)∣|3⟧ = ⟦9|3⟧ = 3。', values: { s: 0, t: 0, az: 180, el: 45 } },
    { title: '沿著公垂線看過去', text: '轉到沿 n 的方向看，公垂線段縮成一個點，兩條線看起來像相交，交點就是 P、Q 重疊的地方。', values: { s: 1, t: 1, az: -27, el: 42 } },
  ],
  viewBox: [460, 470],
  render: (v) => {
    const p = projector(v, SK.cx, SK.cy, SK.s);
    const P = skP(v.s);
    const Q = skQ(v.t);
    const PQ = add(Q, scale(-1, P));
    const best = Math.abs(dot3(PQ, SK_D1)) < 0.06 && Math.abs(dot3(PQ, SK_D2)) < 0.06;
    const a1 = p(skP(-1.8));
    const b1 = p(skP(3.8));
    const a2 = p(skQ(-1.8));
    const b2 = p(skQ(3.8));
    const Pp = p(P);
    const Qp = p(Q);
    const mid = p(scale(0.5, add(P, Q)));
    const handle = (q: [number, number], label: string, dx: number) => (
      <g>
        <circle cx={q[0]} cy={q[1]} r={15} fill={C.accent} opacity={0.2} />
        <circle cx={q[0]} cy={q[1]} r={8} fill={C.accent} stroke="#fff" strokeWidth={2} />
        <text x={q[0] + dx} y={q[1] - 10} fontSize={14} fill={C.navy} fontWeight={700} textAnchor={dx < 0 ? 'end' : 'start'} {...HALO}>{label}</text>
      </g>
    );
    return (
      <g style={{ cursor: 'grab' }}>
        <rect x={0} y={0} width={460} height={470} fill="transparent" />
        <g opacity={0.45}>
          <Axes3 p={p} L={4} />
        </g>
        <line x1={a1[0]} y1={a1[1]} x2={b1[0]} y2={b1[1]} stroke={C.blue} strokeWidth={3} />
        <text x={b1[0] + 6} y={b1[1]} fontSize={14} fill={C.blue} fontWeight={700} {...HALO}>L₁</text>
        <line x1={a2[0]} y1={a2[1]} x2={b2[0]} y2={b2[1]} stroke={C.green} strokeWidth={3} />
        <text x={b2[0] + 6} y={b2[1]} fontSize={14} fill={C.green} fontWeight={700} {...HALO}>L₂</text>
        <line x1={Pp[0]} y1={Pp[1]} x2={Qp[0]} y2={Qp[1]} stroke={best ? C.red : C.accent} strokeWidth={best ? 3.5 : 2.5} strokeDasharray={best ? undefined : '6 4'} />
        <text x={mid[0] + 10} y={mid[1] + 4} fontSize={13} fill={best ? C.red : C.navy} fontWeight={700} {...HALO}>{fx(norm(PQ), 3)}</text>
        {handle(Pp, 'P', -12)}
        {handle(Qp, 'Q', 12)}
        <text x={16} y={456} fontSize={14} fill={best ? C.red : C.navy} fontWeight={700}>
          {best ? 'PQ 同時垂直 L₁、L₂：公垂線段，長度 3（最短）' : `PQ = ${fx(norm(PQ), 3)}，還沒同時垂直兩條線`}
        </text>
      </g>
    );
  },
  readout: (v) => {
    const P = skP(v.s);
    const Q = skQ(v.t);
    const PQ = add(Q, scale(-1, P));
    const r = (a: Vec3) => vecText(a.map((k) => Number(k.toFixed(2))) as Vec3);
    return [
      { label: 'P、Q', value: `${r(P)}、${r(Q)}` },
      { label: 'PQ', value: `(3 − s, −1 − 2s + 2t, 1 + t) = ${r(PQ)}` },
      { label: 'PQ·d₁（d₁ = (1, 2, 0)）', value: `1 − 5s + 4t = ${n2(dot3(PQ, SK_D1))}` },
      { label: 'PQ·d₂（d₂ = (0, 2, 1)）', value: `−1 − 4s + 5t = ${n2(dot3(PQ, SK_D2))}` },
      { label: '∣PQ∣', value: `${fx(norm(PQ), 3)}（最短是 3，在 s = t = 1）`, strong: true },
    ];
  },
  onDrag: (px, py, v, start): Values | null => {
    const p = projector(v, SK.cx, SK.cy, SK.s);
    const along = (f: (k: number) => Vec3) => {
      const A = p(f(0));
      const B = p(f(1));
      const dx = B[0] - A[0];
      const dy = B[1] - A[1];
      const d2 = dx * dx + dy * dy;
      if (d2 < 4) return null;
      return clamp(Math.round((((px - A[0]) * dx + (py - A[1]) * dy) / d2) * 20) / 20, -1, 3);
    };
    if (start) {
      const Pp = p(skP(v.s));
      const Qp = p(skQ(v.t));
      const dP = Math.hypot(px - Pp[0], py - Pp[1]);
      const dQ = Math.hypot(px - Qp[0], py - Qp[1]);
      if (Math.min(dP, dQ) < 28) return { _g: dP <= dQ ? 1 : 2 };
      return { ...rotateDrag(px, py, v, true), _g: 0 };
    }
    if (v._g === 1) {
      const s = along(skP);
      return s === null ? null : { s };
    }
    if (v._g === 2) {
      const t = along(skQ);
      return t === null ? null : { t };
    }
    return rotateDrag(px, py, v, false);
  },
  dragHint: '拖曳 P、Q 沿著直線移動；按住其他地方拖曳可以旋轉',
  mistakes: [
    '只讓 PQ 垂直其中一條線。公垂線要同時垂直兩條，兩個內積都要等於 0，解聯立才能定出 s、t。',
    '把兩條線的同一個參數寫成同一個字母。兩條線的動點要用不同的參數 s、t。',
    '外積投影法忘了取絕對值。距離 = ⟦∣PQ·n∣|∣n∣⟧，不能是負的。',
  ],
  faq: [
    { q: '怎麼判斷兩條線是歪斜線？', a: '方向向量不平行，而且解不出交點（聯立 s、t 沒有解），就是歪斜線。也可以算 (d₁ × d₂)·PQ，不是 0 就表示不共平面。' },
    { q: '兩種算法什麼時候用哪一種？', a: '只要距離，用外積投影最快；題目還要垂足坐標，就用 PQ·d₁ = 0、PQ·d₂ = 0 解聯立。' },
  ],
};

/* ═════════ 空間概念：三視圖還原立體 ═════════ */

const TV_FRONT = [3, 1, 2];
const TV_SIDE = [2, 3, 1];
/** h[x][y]：x 是左右、y 是前後（0 在最前面） */
const TV_MIN = [
  [0, 3, 0],
  [0, 0, 1],
  [2, 0, 0],
];
const TV_MAX = TV_FRONT.map((f) => TV_SIDE.map((s) => Math.min(f, s)));
const TV_BTN = { x: 20, y: 8, w: 205, h: 34, gap: 10 };
const TV_NAMES = ['最少：6 個', '最多：14 個'];
const TV_PANEL = { y: 372, c: 24 };
const tvTotal = (h: number[][]) => h.flat().reduce((a, b) => a + b, 0);

function Cubes({ h, v, p }: { h: number[][]; v: Values; p: Proj }) {
  const e = viewDir(v);
  const has = (x: number, y: number, z: number) => x >= 0 && x < 3 && y >= 0 && y < 3 && z >= 0 && z < (h[x]?.[y] ?? 0);
  const list: { c: Vec3; x: number; y: number; z: number }[] = [];
  for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < h[x][y]; z++) list.push({ c: [x - 1, y - 1, z + 0.5], x, y, z });
  list.sort((a, b) => dot3(a.c, e) - dot3(b.c, e));
  const faces: { n: Vec3; fill: string; corners: (c: Vec3) => Vec3[] }[] = [
    { n: [0, 0, 1], fill: '#fde3bd', corners: ([x, y, z]) => [[x - 0.5, y - 0.5, z + 0.5], [x + 0.5, y - 0.5, z + 0.5], [x + 0.5, y + 0.5, z + 0.5], [x - 0.5, y + 0.5, z + 0.5]] },
    { n: [0, 0, -1], fill: '#c9741c', corners: ([x, y, z]) => [[x - 0.5, y - 0.5, z - 0.5], [x + 0.5, y - 0.5, z - 0.5], [x + 0.5, y + 0.5, z - 0.5], [x - 0.5, y + 0.5, z - 0.5]] },
    { n: [1, 0, 0], fill: '#f2b468', corners: ([x, y, z]) => [[x + 0.5, y - 0.5, z - 0.5], [x + 0.5, y + 0.5, z - 0.5], [x + 0.5, y + 0.5, z + 0.5], [x + 0.5, y - 0.5, z + 0.5]] },
    { n: [-1, 0, 0], fill: '#f2b468', corners: ([x, y, z]) => [[x - 0.5, y - 0.5, z - 0.5], [x - 0.5, y + 0.5, z - 0.5], [x - 0.5, y + 0.5, z + 0.5], [x - 0.5, y - 0.5, z + 0.5]] },
    { n: [0, -1, 0], fill: '#e89027', corners: ([x, y, z]) => [[x - 0.5, y - 0.5, z - 0.5], [x + 0.5, y - 0.5, z - 0.5], [x + 0.5, y - 0.5, z + 0.5], [x - 0.5, y - 0.5, z + 0.5]] },
    { n: [0, 1, 0], fill: '#e89027', corners: ([x, y, z]) => [[x - 0.5, y + 0.5, z - 0.5], [x + 0.5, y + 0.5, z - 0.5], [x + 0.5, y + 0.5, z + 0.5], [x - 0.5, y + 0.5, z + 0.5]] },
  ];
  return (
    <g>
      {list.map(({ c, x, y, z }) =>
        faces
          .filter((f) => dot3(f.n, e) > 0 && !has(x + f.n[0], y + f.n[1], z + f.n[2]))
          .map((f, i) => <polygon key={`${x}${y}${z}${i}`} points={pl(p, f.corners(c))} fill={f.fill} stroke={C.navy} strokeWidth={1} strokeLinejoin="round" />),
      )}
    </g>
  );
}

function ViewPanel({ x, title, cols, top }: { x: number; title: string; cols?: number[]; top?: number[][] }) {
  const c = TV_PANEL.c;
  const y0 = TV_PANEL.y;
  const cells = [];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      // 前視、右視：i 是第幾欄，j 是從下往上第幾層；上視：i 是 x，j 是 y（前面在下）
      const filled = cols ? j < cols[i] : top ? top[i][j] > 0 : false;
      cells.push(
        <g key={`${i}${j}`}>
          <rect x={x + i * c} y={y0 + (2 - j) * c} width={c} height={c} fill={filled ? '#f2b468' : '#fff'} stroke={filled ? C.navy : C.grid} strokeWidth={1} />
          {top && filled && (
            <text x={x + i * c + c / 2} y={y0 + (2 - j) * c + 17} fontSize={13} textAnchor="middle" fill={C.navy} fontWeight={700}>{top[i][j]}</text>
          )}
        </g>,
      );
    }
  return (
    <g>
      {cells}
      {!cols && !top && <text x={x + 1.5 * c} y={y0 + 1.5 * c + 8} fontSize={24} textAnchor="middle" fill={C.muted} fontWeight={700}>?</text>}
      <text x={x + 1.5 * c} y={y0 + 3 * c + 18} fontSize={13} textAnchor="middle" fill={C.navy} fontWeight={700}>{title}</text>
    </g>
  );
}

const threeViews: ToolDef = {
  slug: 'three-views-reconstruct-solid',
  title: '三視圖還原立體：最少幾個、最多幾個',
  short: '只給前視圖和右視圖，先猜最少要幾個正方體，再揭曉最少和最多的疊法並旋轉檢查。',
  book: '第四冊',
  chapter: '空間概念',
  track: '高二下・數B',
  seoTitle: '三視圖互動圖解｜只給前視圖和側視圖，正方體最少幾個、最多幾個',
  seoDescription:
    '用正方體疊成的立體，只給前視圖和右視圖時，先猜最少要幾個正方體，再揭曉最少與最多兩種疊法。拖曳旋轉立體，轉到正前方、正右方檢查視圖對不對，並看上視圖的數字怎麼記錄每格疊幾層。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '一個由相同正方體疊成的立體，前視圖三行的高度是 3、1、2，右視圖三行的高度是 2、3、1。最少用了幾個正方體？最多呢？',
  params: [
    { key: 'mode', label: '疊法', min: 0, max: 1, step: 1, smooth: false, hidden: true },
    { key: 'rev', label: '揭曉', min: 0, max: 1, step: 1, kind: 'toggle', hidden: true },
    ...VIEW_PARAMS,
  ],
  guess: {
    prompt: '只給前視圖和右視圖，最少要用幾個正方體？',
    options: ['6 個', '9 個', '14 個', '不能確定'],
    answer: 0,
    reveal: 'rev',
  },
  steps: [
    { title: '先猜', text: '下面是一個正方體疊成的立體的前視圖和右視圖，上視圖沒給。最少要用幾個正方體才疊得出這兩個視圖？先選答案再揭曉。', values: { mode: 0, rev: 0, az: -55, el: 28 } },
    { title: '最少 6 個', text: '前視的 3 和右視的 3 可以是同一疊，2 和 2、1 和 1 也一樣，所以 3 + 2 + 1 = 6 個就夠。上視圖的數字是每一格疊幾層。', values: { mode: 0, rev: 1, az: -55, el: 28 } },
    { title: '轉到正前方檢查', text: '轉到正前方看，三疊的高度是 3、1、2，就是前視圖。拖曳旋轉，再轉到右邊檢查右視圖。', values: { mode: 0, rev: 1, az: -90, el: 0 } },
    { title: '最多 14 個', text: '每一格都疊到兩個視圖允許的最高：那一格的高度取前視和右視的較小值，3 × 3 格加起來共 14 個。', values: { mode: 1, rev: 1, az: -55, el: 28 } },
    { title: '兩個視圖不夠', text: '從右邊看，14 個的版本也是 2、3、1。只有兩個視圖時立體不只一種，要三個視圖，再加上上視圖每格的層數，才能確定。', values: { mode: 1, rev: 1, az: 0, el: 0 } },
  ],
  viewBox: [480, 500],
  render: (v) => {
    const rev = v.rev === 1;
    const mode = Math.round(v.mode);
    const h = mode === 0 ? TV_MIN : TV_MAX;
    const p = projector(v, 240, 215, 50);
    const floor: [Vec3, Vec3][] = [];
    for (let k = 0; k <= 3; k++) {
      floor.push([[k - 1.5, -1.5, 0], [k - 1.5, 1.5, 0]]);
      floor.push([[-1.5, k - 1.5, 0], [1.5, k - 1.5, 0]]);
    }
    const front = p([0, -2.6, 0]);
    const right = p([2.6, 0, 0]);
    return (
      <g style={{ cursor: 'grab' }}>
        <rect x={0} y={0} width={480} height={500} fill="transparent" />
        {rev && (
          <g style={{ cursor: 'pointer' }}>
            {TV_NAMES.map((name, i) => {
              const x = TV_BTN.x + i * (TV_BTN.w + TV_BTN.gap);
              return (
                <g key={name}>
                  <rect x={x} y={TV_BTN.y} width={TV_BTN.w} height={TV_BTN.h} rx={8} fill={i === mode ? C.navy : '#fff'} stroke={C.navy} strokeWidth={1.5} />
                  <text x={x + TV_BTN.w / 2} y={TV_BTN.y + 22} fontSize={14} fontWeight={700} textAnchor="middle" fill={i === mode ? '#fff' : C.navy}>{name}</text>
                </g>
              );
            })}
          </g>
        )}
        {floor.map(([a, b], i) => {
          const A = p(a);
          const B = p(b);
          return <line key={i} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={C.muted} strokeWidth={1} />;
        })}
        <text x={front[0]} y={front[1] + 5} fontSize={13} fill={C.blue} fontWeight={700} textAnchor="middle" {...HALO}>前</text>
        <text x={right[0]} y={right[1] + 5} fontSize={13} fill={C.green} fontWeight={700} textAnchor="middle" {...HALO}>右</text>
        {rev ? <Cubes h={h} v={v} p={p} /> : <text x={240} y={150} fontSize={18} fill={C.muted} fontWeight={700} textAnchor="middle">最少要幾個正方體？</text>}
        {rev && <text x={460} y={62} fontSize={14} fill={C.navy} fontWeight={700} textAnchor="end">共 {tvTotal(h)} 個</text>}
        <ViewPanel x={48} title="前視圖" cols={TV_FRONT} />
        <ViewPanel x={204} title="右視圖" cols={TV_SIDE} />
        <ViewPanel x={360} title="上視圖（層數）" top={rev ? h : undefined} />
      </g>
    );
  },
  readout: (v) => {
    const base = [
      { label: '前視圖（左到右）', value: '3、1、2' },
      { label: '右視圖（前到後）', value: '2、3、1' },
    ];
    if (v.rev !== 1) return [...base, { label: '正方體個數', value: '先在上面選答案，再按揭曉' }];
    const mode = Math.round(v.mode);
    const h = mode === 0 ? TV_MIN : TV_MAX;
    return [
      ...base,
      { label: '這個疊法', value: mode === 0 ? '最少：高度一樣的配成同一疊' : '最多：每格取兩個視圖的較小值' },
      { label: '正方體個數', value: mode === 0 ? '3 + 2 + 1 = 6' : `${h.flat().join(' + ')} = 14`, strong: true },
    ];
  },
  onDrag: (px, py, v, start): Values | null => {
    if (start && v.rev === 1 && py >= TV_BTN.y && py <= TV_BTN.y + TV_BTN.h) {
      for (let i = 0; i < 2; i++) {
        const x = TV_BTN.x + i * (TV_BTN.w + TV_BTN.gap);
        if (px >= x && px <= x + TV_BTN.w) return { mode: i, _g: 1 };
      }
    }
    if (start) return { ...rotateDrag(px, py, v, true), _g: 0 };
    return v._g === 1 ? null : rotateDrag(px, py, v, false);
  },
  dragHint: '揭曉後點上方按鈕換疊法；按住圖拖曳可以旋轉',
  mistakes: [
    '以為前視圖和右視圖就能決定立體。兩個視圖只能決定最少和最多，中間還有很多種疊法。',
    '最少個數直接把兩個視圖的格子加起來。高度相同的那一行可以共用同一疊，要配對之後才算。',
    '右視圖的左右方向搞反。從右邊看過去，最前面那一行在左邊。',
  ],
  faq: [
    { q: '最多的個數怎麼算最快？', a: '把前視圖每一行的高度和右視圖每一行的高度排成表，每格取兩者的較小值再全部加起來。' },
    { q: '最少的個數有公式嗎？', a: '把兩個視圖的高度盡量配對：一樣高的配成同一疊只算一次，配不到的另外算。這題 3、2、1 剛好全部配對，所以是 6。' },
  ],
};

/* ═════════ 空間概念：摺正方形，兩面角與體積 ═════════ */

const S2 = Math.SQRT2;
const foldPts = (th: number) => {
  const f = rad(th);
  return {
    A: [-S2, 0, 0] as Vec3,
    C: [S2, 0, 0] as Vec3,
    B: [0, -S2, 0] as Vec3,
    D: [0, -S2 * Math.cos(f), S2 * Math.sin(f)] as Vec3,
    M: [0, 0, 0] as Vec3,
  };
};

const foldSquare: ToolDef = {
  slug: 'folded-square-dihedral-angle',
  title: '摺正方形：兩面角和體積',
  short: '把正方形沿對角線摺起來，拉動兩面角，看 BD 的長度和四面體體積怎麼變。',
  book: '第四冊',
  chapter: '空間概念',
  track: '高二下・數B',
  seoTitle: '兩面角互動圖解｜正方形沿對角線摺起，BD 長與四面體體積',
  seoDescription:
    '邊長 2 的正方形沿對角線 AC 摺起來，拉動兩面角 θ、拖曳旋轉，看 ∠BMD 就是兩面角，BD = 2√2 sin(θ/2)，四面體體積和 sin θ 成正比，θ = 90° 時最大。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '邊長 2 的正方形 ABCD 沿對角線 AC 摺起，使兩面角 B−AC−D 為 60°。求 BD 的長，以及四面體 ABCD 的體積。',
  params: [{ key: 'th', label: '兩面角 θ', min: 0, max: 180, step: 5, fmt: (n) => `${n}°` }, ...VIEW_PARAMS],
  steps: [
    { title: '還沒摺', text: '邊長 2 的正方形 ABCD，準備沿對角線 AC 摺。還沒摺時兩個三角形在同一個平面上，兩面角 180°。', values: { th: 180, az: -60, el: 35 } },
    { title: '找兩面角', text: '把三角形 ACD 摺起來。M 是 AC 中點，BM 和 DM 都垂直 AC，∠BMD 就是兩面角 θ。', values: { th: 120, az: -60, el: 25 } },
    { title: '摺成直角', text: 'θ = 90°：BD = √⟨BM² + DM²⟩ = √⟨2 + 2⟩ = 2。這時 D 在底面 ABC 的正上方，高最大，體積最大 ⟦2√⟨2⟩|3⟧。', values: { th: 90, az: -60, el: 25 } },
    { title: '60° 的時候', text: 'BM = DM = √⟨2⟩、夾角 60°，三角形 BMD 是正三角形，BD = √⟨2⟩。體積 = ⟦1|3⟧ × 2 × √⟨2⟩ sin 60° = ⟦√⟨6⟩|3⟧。', values: { th: 60, az: -60, el: 25 } },
    { title: '完全摺平', text: 'θ = 0° 時 D 疊到 B 上，BD = 0，體積 0。體積和 sin θ 成正比，θ = 90° 時最大。', values: { th: 0, az: -60, el: 35 } },
  ],
  viewBox: [460, 460],
  render: (v) => {
    const p = projector(v, 230, 225, 105);
    const { A, B, C: Cc, D, M } = foldPts(v.th);
    const P = { A: p(A), B: p(B), C: p(Cc), D: p(D), M: p(M) };
    const arc = arcPts(B, D, 0.45, M);
    const bd = norm(add(D, scale(-1, B)));
    const e = (a: [number, number], b: [number, number], color: string, w = 2.5, dash?: string, k?: string) => (
      <line key={k} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeDasharray={dash} />
    );
    const lab = (q: [number, number], s: string, dx: number, dy: number, color: string = C.navy) => (
      <text x={q[0] + dx} y={q[1] + dy} fontSize={15} fill={color} fontWeight={700} textAnchor="middle" {...HALO}>{s}</text>
    );
    const vol = ((2 * S2) / 3) * Math.sin(rad(v.th));
    return (
      <g style={{ cursor: 'grab' }}>
        <rect x={0} y={0} width={460} height={460} fill="transparent" />
        <polygon points={polyline([P.A, P.B, P.C])} fill={C.blueSoft} stroke="none" />
        <polygon points={polyline([P.A, P.C, P.D])} fill={C.accentSoft} stroke="none" />
        {e(P.A, P.B, C.blue)}
        {e(P.B, P.C, C.blue)}
        {e(P.A, P.D, C.accent)}
        {e(P.D, P.C, C.accent)}
        {e(P.A, P.C, C.navy, 3)}
        {e(P.B, P.M, C.blue, 1.8, '5 4')}
        {e(P.D, P.M, C.accent, 1.8, '5 4')}
        {bd > 0.01 && v.th < 180 && e(P.B, P.D, C.red, 2.5, '7 4')}
        {arc.length > 0 && <polyline points={pl(p, arc)} fill="none" stroke={C.red} strokeWidth={2.5} />}
        {arc.length > 0 && (
          <Lab p={p} at={scale(0.8, unit(norm(add(unit(B), unit(D))) > 1e-6 ? add(unit(B), unit(D)) : [0, 0, 1]))} color={C.red} dy={5} size={13}>θ</Lab>
        )}
        {lab(P.A, 'A', -14, 5)}
        {lab(P.C, 'C', 14, 5)}
        {lab(P.B, 'B', 0, 20)}
        {lab(P.D, 'D', 0, -10)}
        {lab(P.M, 'M', 10, -8)}
        <text x={16} y={420} fontSize={14} fill={C.navy} fontWeight={700}>θ = {v.th}°，BD ≈ {fx(bd, 3)}</text>
        <text x={16} y={444} fontSize={14} fill={C.navy} fontWeight={700}>四面體體積 ≈ {fx(vol, 3)}（最大值的 {fx(Math.sin(rad(v.th)) * 100, 0)}%）</text>
      </g>
    );
  },
  readout: (v) => {
    const s = Math.sin(rad(v.th));
    const bd = 2 * S2 * Math.sin(rad(v.th) / 2);
    return [
      { label: '兩面角 θ = ∠BMD', value: `${v.th}°（BM ⟂ AC、DM ⟂ AC）` },
      { label: 'BD', value: `2√⟨2⟩ sin ⟦θ|2⟧ ≈ ${fx(bd, 3)}`, strong: true },
      { label: 'D 到底面的高', value: `√⟨2⟩ sin θ ≈ ${fx(S2 * s, 3)}` },
      { label: '四面體體積', value: `⟦1|3⟧ × 2 × √⟨2⟩ sin θ ≈ ${fx(((2 * S2) / 3) * s, 3)}`, strong: true },
      { label: '和最大體積的比', value: `sin θ ≈ ${fx(s, 3)}` },
    ];
  },
  onDrag: rotateDrag,
  dragHint: '在圖上按住拖曳旋轉，從側面看 ∠BMD 最清楚',
  mistakes: [
    '把 ∠BAD 或 ∠BCD 當成兩面角。兩面角要用兩條「都垂直交線」的線來量，所以是 ∠BMD。',
    '以為摺起來之後 BD 還是 2√⟨2⟩。只有沒摺（180°）時 BD 才是原本的對角線長。',
    '體積用 ⟦1|3⟧ × 底面積 × DM 算。DM 不是高，高是 DM sin θ。',
  ],
  faq: [
    { q: '為什麼 θ = 90° 時體積最大？', a: '底面三角形 ABC 的面積固定是 2，高是 √⟨2⟩ sin θ，sin θ 在 90° 時最大，所以體積最大。' },
    { q: '兩面角的定義是什麼？', a: '在兩平面的交線上取一點，在兩個平面上各畫一條垂直交線的射線，兩條射線的夾角就是兩面角。在交線上哪一點取都一樣。' },
  ],
};

/* ═════════ 圓錐曲線：圓錐截痕 ═════════ */

const CONE_A = 35;
const ZM = 2.6;
const coneSliceCurve = (beta: number, h: number) => {
  const al = rad(CONE_A);
  const b = rad(beta);
  const n: Vec3 = [0, -Math.sin(b), Math.cos(b)];
  const c = h * Math.cos(b);
  const T = ZM / Math.cos(al);
  const d = (f: number): Vec3 => [Math.sin(al) * Math.cos(f), Math.sin(al) * Math.sin(f), Math.cos(al)];
  const curves: Vec3[][] = [];
  if (h < 0.05) {
    // 截面通過頂點：退化
    const s = (Math.cos(b) * Math.cos(al)) / (Math.sin(b) * Math.sin(al) || 1e-9);
    if (beta === 0 || s > 1 + 1e-9) return { curves, lines: [] as Vec3[][], point: true };
    const f1 = Math.asin(Math.min(1, s));
    const fs = Math.abs(s - 1) < 1e-6 ? [f1] : [f1, Math.PI - f1];
    return { curves, lines: fs.map((f) => [scale(-T, d(f)), scale(T, d(f))]), point: false };
  }
  let cur: Vec3[] = [];
  let lastSign = 0;
  for (let k = 0; k <= 720; k++) {
    const f = (k / 720) * 2 * Math.PI;
    const nd = dot3(n, d(f));
    const t = Math.abs(nd) < 1e-9 ? Infinity : c / nd;
    const ok = Math.abs(t) <= T;
    const sign = Math.sign(t);
    if (!ok || (lastSign && sign !== lastSign)) {
      if (cur.length > 1) curves.push(cur);
      cur = [];
    }
    if (ok) cur.push(scale(t, d(f)));
    lastSign = ok ? sign : 0;
  }
  if (cur.length > 1) curves.push(cur);
  // 頭尾接起來（橢圓、圓）
  if (curves.length > 1) {
    const first = curves[0];
    const last = curves[curves.length - 1];
    if (norm(add(first[0], scale(-1, last[last.length - 1]))) < 0.05) {
      curves[0] = [...last, ...first];
      curves.pop();
    }
  }
  return { curves, lines: [] as Vec3[][], point: false };
};
const coneKind = (beta: number, h: number) => {
  const crit = 90 - CONE_A;
  if (h < 0.05) return beta < crit ? '一個點（頂點）' : beta === crit ? '一條直線' : '兩條相交直線';
  if (beta === 0) return '圓';
  if (beta < crit) return '橢圓';
  if (beta === crit) return '拋物線';
  return '雙曲線';
};

const coneSlice: ToolDef = {
  slug: 'conic-sections-cone-slice',
  title: '圓錐截痕：截面角度決定四種曲線',
  short: '拉動截面的傾斜角，看同一個圓錐切出圓、橢圓、拋物線、雙曲線。',
  book: '第四冊',
  chapter: '圓錐曲線',
  track: '高二下・數B',
  seoTitle: '圓錐截痕互動圖解｜平面切圓錐為什麼會切出圓、橢圓、拋物線、雙曲線',
  seoDescription:
    '用平面去切上下兩個相連的圓錐，拉動截面的傾斜角、拖曳旋轉：截面平放切出圓，比母線平緩切出橢圓，和母線平行切出拋物線，比母線陡就上下都切到，得到雙曲線。截面通過頂點時退化成點、直線或兩條相交直線。老師可投影或嵌入上課使用。',
  question: '圓錐的母線和軸的夾角是 35°。用平面去截這個圓錐，截面和底面的夾角在什麼範圍時，截痕分別是橢圓、拋物線、雙曲線？',
  params: [
    { key: 'beta', label: '截面的傾斜角 β', min: 0, max: 90, step: 1, fmt: (n) => `${n}°` },
    { key: 'h', label: '截面離頂點多高', min: 0, max: 2, step: 0.1 },
    ...VIEW_PARAMS,
  ],
  steps: [
    { title: '平放：圓', text: '截面和底面平行（β = 0°），截出圓。', values: { beta: 0, h: 1.2, az: -60, el: 30 } },
    { title: '斜一點：橢圓', text: '截面傾斜，但比母線平緩（β < 55°），只切到上面的圓錐，截出封閉的橢圓。', values: { beta: 30, h: 1.2, az: -60, el: 30 } },
    { title: '和母線平行：拋物線', text: '母線和軸夾 35°，所以和底面夾 55°。截面也傾斜 55° 時和母線平行，曲線有一邊永遠切不完，是拋物線。', values: { beta: 55, h: 1.2, az: -60, el: 30 } },
    { title: '比母線陡：雙曲線', text: 'β > 55° 時上下兩個圓錐都被切到，截出雙曲線的兩支。', values: { beta: 75, h: 1.2, az: -60, el: 30 } },
    { title: '通過頂點：退化', text: '截面通過頂點時曲線退化：β 小於 55° 只剩一點，等於 55° 是一條直線，大於 55° 是兩條相交直線。', values: { beta: 75, h: 0, az: -60, el: 30 } },
  ],
  viewBox: [460, 480],
  render: (v) => {
    const p = projector(v, 230, 240, 52);
    const al = rad(CONE_A);
    const R = ZM * Math.tan(al);
    const gens = [];
    for (let k = 0; k < 12; k++) {
      const f = (k / 12) * 2 * Math.PI;
      const top: Vec3 = [R * Math.cos(f), R * Math.sin(f), ZM];
      const A = p(top);
      const B = p(scale(-1, top));
      gens.push(<line key={k} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={C.muted} strokeWidth={0.8} opacity={0.6} />);
    }
    const rim = (z: number) => {
      const pts: Vec3[] = [];
      for (let k = 0; k <= 72; k++) pts.push([R * Math.cos((k / 72) * 2 * Math.PI), R * Math.sin((k / 72) * 2 * Math.PI), z]);
      return pts;
    };
    const b = rad(v.beta);
    const P0: Vec3 = [0, 0, v.h];
    const w: Vec3 = [0, Math.cos(b), Math.sin(b)];
    const u: Vec3 = [1, 0, 0];
    const S = 3;
    // 截面只畫到圓錐上下緣附近，不要整片伸出去
    let lo = -S / Math.max(Math.cos(b), 1e-6);
    let hi = -lo;
    if (Math.sin(b) > 1e-6) {
      lo = Math.max(lo, (-ZM - 0.3 - v.h) / Math.sin(b));
      hi = Math.min(hi, (ZM + 0.3 - v.h) / Math.sin(b));
    }
    lo = Math.max(lo, -S);
    hi = Math.min(hi, S);
    const quad = [add(add(P0, scale(-S, u)), scale(lo, w)), add(add(P0, scale(S, u)), scale(lo, w)), add(add(P0, scale(S, u)), scale(hi, w)), add(add(P0, scale(-S, u)), scale(hi, w))];
    const { curves, lines, point } = coneSliceCurve(v.beta, v.h);
    const kind = coneKind(v.beta, v.h);
    const O = p([0, 0, 0]);
    return (
      <g style={{ cursor: 'grab' }}>
        <rect x={0} y={0} width={460} height={480} fill="transparent" />
        {gens}
        <polyline points={pl(p, rim(ZM))} fill="none" stroke={C.axis} strokeWidth={1.4} />
        <polyline points={pl(p, rim(-ZM))} fill="none" stroke={C.axis} strokeWidth={1.4} />
        <polygon points={pl(p, quad)} fill={C.blueSoft} stroke={C.blue} strokeWidth={1.2} />
        {curves.map((c, i) => (
          <polyline key={i} points={pl(p, c)} fill="none" stroke={C.red} strokeWidth={3.5} strokeLinejoin="round" />
        ))}
        {lines.map((l, i) => {
          const A = p(l[0]);
          const B = p(l[1]);
          return <line key={i} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={C.red} strokeWidth={3.5} />;
        })}
        {point && <circle cx={O[0]} cy={O[1]} r={6} fill={C.red} />}
        <circle cx={O[0]} cy={O[1]} r={3} fill={C.navy} />
        <text x={16} y={466} fontSize={15} fill={C.navy} fontWeight={700}>
          β = {v.beta}°，截痕：<tspan fill={C.red}>{kind}</tspan>
        </text>
      </g>
    );
  },
  readout: (v) => {
    const crit = 90 - CONE_A;
    return [
      { label: '母線和軸的夾角', value: `${CONE_A}°，所以母線和底面夾 ${crit}°` },
      { label: '截面的傾斜角 β', value: `${v.beta}°` },
      { label: '截痕', value: coneKind(v.beta, v.h), strong: true },
      { label: '判斷規則', value: `β = 0° 圓；0° < β < ${crit}° 橢圓；β = ${crit}° 拋物線；β > ${crit}° 雙曲線` },
    ];
  },
  onDrag: rotateDrag,
  dragHint: '在圖上按住拖曳旋轉，從側面看截面和母線的角度',
  mistakes: [
    '以為雙曲線只切到一個圓錐。雙曲線的兩支分別在上下兩個圓錐上，所以要把圓錐想成上下相連的兩個。',
    '用截面和「軸」的夾角去比母線和「底面」的夾角。比較時兩個角要用同一個基準。',
    '忘了截面通過頂點的情形。這時截痕退化成一點、一條直線或兩條相交直線。',
  ],
  faq: [
    { q: '為什麼這四種曲線叫圓錐曲線？', a: '它們都是平面截圓錐得到的截痕。古希臘的阿波羅尼斯就是用這個方法研究它們，之後才發現它們都能寫成二元二次方程式。' },
    { q: '拋物線為什麼只有一支、而且不封閉？', a: '截面和某一條母線平行，那個方向上截面永遠追不上圓錐，曲線一路延伸到無窮遠，所以不封閉；又碰不到下面的圓錐，只有一支。' },
  ],
};

export const MATH_BOOK4C_SPACE_TOOLS: ToolDef[] = [dirCos, spaceDot, planeAngle, skewLines, threeViews, foldSquare, coneSlice];
