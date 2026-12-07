import type { ToolDef, Values } from './types';
import { C } from './types';
import { fx, clamp, X, Y, invX, Handle, nearest, polyline, minus, type Frame } from './defs-math-chapters';

/* 第 2 波：第二冊每章補題（三角比、數列與級數、數據分析、排列組合） */

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const pct = (p: number) => `${fx(p * 100, 1)}%`;

/* ═════════ 三角比：餘弦定理 ═════════ */

const LC = { ax: 200, ay: 330, s: 40 };

const lawCos: ToolDef = {
  slug: 'law-of-cosines',
  title: '餘弦定理：直角時變回畢氏定理',
  short: '拖動頂點 B 改變夾角，看 a² 比 b² + c² 多或少的那一塊就是 2bc cos A。',
  book: '第二冊',
  chapter: '三角比',
  track: '高一下',
  seoTitle: '餘弦定理互動圖解｜a² = b² + c² − 2bc cos A 怎麼來、夾角 90° 為什麼變畢氏定理',
  seoDescription:
    '拖動三角形頂點，夾角 A 從銳角、直角變到鈍角，修正項 2bc cos A 由正變 0 再變負，餘弦定理和畢氏定理的關係一次看懂。附已知三邊求角的例題與常見錯誤，老師可投影或嵌入上課使用。',
  question: '△ABC 中 b = 5、c = 3、∠A = 120°，求 a；若三邊長為 5、7、8，求長度 7 的邊所對的角。',
  params: [
    { key: 'A', label: '夾角 A（度）', min: 15, max: 140, step: 1, tickStep: 15, labelStep: 30 },
    { key: 'b', label: '邊 b = CA', min: 2, max: 8, step: 0.1 },
    { key: 'c', label: '邊 c = AB', min: 1, max: 6, step: 0.1 },
  ],
  steps: [
    { title: '夾角 90°：就是畢氏定理', text: 'cos 90° = 0，修正項 2bc cos A 消失，a² = b² + c² = 4² + 3² = 25，a = 5。', values: { A: 90, b: 4, c: 3 } },
    { title: '銳角：a 變短', text: 'A = 60°，cos 60° = ⟦1|2⟧，a² = 5² + 3² − 2 × 5 × 3 × ⟦1|2⟧ = 19，a = √⟨19⟩。比直角時少了 2bc cos A。', values: { A: 60, b: 5, c: 3 } },
    { title: '鈍角：a 變長', text: 'A = 120°，cos 120° = −⟦1|2⟧，減掉一個負數等於加上去：a² = 25 + 9 + 15 = 49，a = 7。', values: { A: 120, b: 5, c: 3 } },
    { title: '公式從哪裡來', text: '從 B 作 AC 的垂線，垂足 D。AD = c cos A、BD = c sin A，所以 a² = (b − c cos A)² + (c sin A)²，展開後用 sin²A + cos²A = 1，就得到 a² = b² + c² − 2bc cos A。', values: { A: 60, b: 6, c: 4 } },
    { title: '反過來用：已知三邊求角', text: '三邊 5、7、8，7 對面的角 A 夾在 5 和 8 之間：cos A = ⟦5² + 8² − 7²|2 × 5 × 8⟧ = ⟦40|80⟧ = ⟦1|2⟧，所以 A = 60°。', values: { A: 60, b: 8, c: 5 } },
  ],
  viewBox: [540, 380],
  render: (v) => {
    const { A, b, c } = v;
    const { ax, ay, s } = LC;
    const Bx = ax + s * c * Math.cos(rad(A));
    const By = ay - s * c * Math.sin(rad(A));
    const Cx = ax + s * b;
    const a2 = b * b + c * c - 2 * b * c * Math.cos(rad(A));
    const fix = 2 * b * c * Math.cos(rad(A));
    const right = Math.abs(A - 90) < 0.5;
    const r = 30;
    const arc = `M ${ax + r} ${ay} A ${r} ${r} 0 0 0 ${ax + r * Math.cos(rad(A))} ${ay - r * Math.sin(rad(A))}`;
    const mid = (p: number, q: number) => (p + q) / 2;
    // 鈍角時垂足落在 A 的左邊，底線往左延伸
    const lineL = Math.min(ax, Bx) - 15;
    return (
      <g>
        <line x1={lineL} y1={ay} x2={Cx + 15} y2={ay} stroke={C.grid} strokeWidth={1.5} />
        <polygon points={`${ax},${ay} ${Bx},${By} ${Cx},${ay}`} fill={C.blueSoft} />
        {/* 垂線 BD */}
        <line x1={Bx} y1={By} x2={Bx} y2={ay} stroke={C.muted} strokeWidth={1.3} strokeDasharray="5 4" />
        {!right && <rect x={Bx + (Bx < Cx ? 0 : -9)} y={ay - 9} width={9} height={9} fill="none" stroke={C.muted} strokeWidth={1} />}
        <text x={Bx + 5} y={ay + 16} fontSize={12} fill={C.muted}>D</text>
        {/* 三邊 */}
        <line x1={ax} y1={ay} x2={Cx} y2={ay} stroke={C.blue} strokeWidth={3} />
        <line x1={ax} y1={ay} x2={Bx} y2={By} stroke={C.navy} strokeWidth={3} />
        <line x1={Bx} y1={By} x2={Cx} y2={ay} stroke={C.accent} strokeWidth={4} />
        <path d={arc} fill="none" stroke={C.navy} strokeWidth={1.5} />
        {right && <rect x={ax} y={ay - 16} width={16} height={16} fill="none" stroke={C.navy} strokeWidth={1.5} />}
        <text x={ax + 36 * Math.cos(rad(A / 2)) + 4} y={ay - 36 * Math.sin(rad(A / 2)) + 4} fontSize={13} fill={C.navy} fontWeight={700}>{Math.round(A)}°</text>
        <text x={mid(ax, Cx)} y={ay + 22} fontSize={14} fill={C.blue} fontWeight={700} textAnchor="middle">b = {fx(b, 1)}</text>
        <text x={mid(ax, Bx) - 12} y={mid(ay, By)} fontSize={14} fill={C.navy} fontWeight={700} textAnchor="end">c = {fx(c, 1)}</text>
        <text x={mid(Bx, Cx) + 12} y={mid(By, ay) - 4} fontSize={14} fill={C.accent} fontWeight={700}>a = {fx(Math.sqrt(a2), 2)}</text>
        <text x={ax - 8} y={ay + 18} fontSize={15} fill={C.navy} fontWeight={700} textAnchor="end">A</text>
        <circle cx={Cx} cy={ay} r={7} fill={C.blue} stroke="#fff" strokeWidth={2} style={{ cursor: 'grab' }} />
        <text x={Cx + 10} y={ay + 18} fontSize={15} fill={C.navy} fontWeight={700}>C</text>
        <Handle x={Bx} y={By} label="B" dx={10} dy={-10} />
        {/* 公式 */}
        <text x={16} y={26} fontSize={15} fill={C.navy} fontWeight={700}>a² = b² + c² − 2bc cos A</text>
        <text x={16} y={50} fontSize={14} fill={C.navy}>
          {`${fx(a2, 2)} = ${fx(b * b, 2)} + ${fx(c * c, 2)} `}
          <tspan fill={right ? C.green : fix > 0 ? C.blue : C.red} fontWeight={700}>{fix >= 0 ? `− ${fx(fix, 2)}` : `+ ${fx(-fix, 2)}`}</tspan>
        </text>
        <text x={16} y={72} fontSize={13} fill={right ? C.green : C.muted}>
          {right ? '修正項是 0，就是畢氏定理' : fix > 0 ? '銳角：要扣掉 2bc cos A，a 比較短' : '鈍角：cos A 是負的，反而加上去，a 比較長'}
        </text>
      </g>
    );
  },
  readout: (v) => {
    const { A, b, c } = v;
    const cos = Math.cos(rad(A));
    const a2 = b * b + c * c - 2 * b * c * cos;
    const kind = Math.abs(A - 90) < 0.5 ? '直角：a² = b² + c²' : A < 90 ? '銳角：a² < b² + c²' : '鈍角：a² > b² + c²';
    return [
      { label: 'a²', value: `${fx(b * b, 2)} + ${fx(c * c, 2)} − 2 × ${fx(b, 1)} × ${fx(c, 1)} × ${fx(cos, 3)} = ${fx(a2, 2)}`, strong: true },
      { label: 'a', value: fx(Math.sqrt(a2), 3) },
      { label: 'cos A', value: fx(cos, 3) },
      { label: '角 A 是', value: kind, strong: true },
    ];
  },
  onDrag: (px, py, v, start): Values => {
    const { ax, ay, s } = LC;
    const B: [number, number] = [ax + s * v.c * Math.cos(rad(v.A)), ay - s * v.c * Math.sin(rad(v.A))];
    const Cp: [number, number] = [ax + s * v.b, ay];
    const g = start ? nearest(px, py, [B, Cp]) : (v._g ?? 0);
    if (g === 1) return { _g: 1, b: clamp((px - ax) / s, 2, 8) };
    const dx = px - ax;
    const dy = Math.max(ay - py, 1);
    return { _g: 0, A: clamp(deg(Math.atan2(dy, dx)), 15, 140), c: clamp(Math.hypot(dx, dy) / s, 1, 6) };
  },
  dragHint: '拖橘色的 B 改夾角和 c，拖藍色的 C 改 b',
  mistakes: [
    '鈍角時 cos A 是負的，代進去「減負」要變加號。常見錯誤是照樣減，算出比較短的 a。',
    '用錯夾角。a² = b² + c² − 2bc cos A 裡的 A 要是 b、c 兩邊的夾角，也就是 a 的對角。',
    '已知三邊求角，分子寫成 a² + b² − c²。要求哪個角，分子就是「夾那個角的兩邊平方和，減對邊平方」。',
  ],
  faq: [
    { q: '餘弦定理和畢氏定理有什麼關係？', a: '餘弦定理 a² = b² + c² − 2bc cos A 在 A = 90° 時，cos 90° = 0，就變成畢氏定理 a² = b² + c²。所以畢氏定理是餘弦定理的特例，餘弦定理可以用在任何三角形。' },
    { q: '什麼時候用餘弦定理，什麼時候用正弦定理？', a: '已知兩邊和夾角求第三邊，或已知三邊求角，用餘弦定理。已知兩角一邊，或已知兩邊和其中一邊的對角，通常用正弦定理。' },
  ],
};

/* ═════════ 三角比：正弦定理與外接圓 ═════════ */

const LS = { cx: 250, cy: 220 };

const lawSines: ToolDef = {
  slug: 'law-of-sines-circumcircle',
  title: '正弦定理：頂點在外接圓上滑',
  short: '拖頂點 A 沿著外接圓走，∠A 不變，a 和 sin A 的比值永遠等於直徑 2R。',
  book: '第二冊',
  chapter: '三角比',
  track: '高一下',
  seoTitle: '正弦定理互動圖解｜a / sin A = 2R 為什麼等於外接圓直徑',
  seoDescription:
    '拖動三角形頂點在外接圓上移動，圓周角 A 保持不變，a、b、c 與各自對角的正弦比值都等於外接圓直徑 2R。打開直徑輔助線看證明，附常見錯誤，老師可投影或嵌入上課使用。',
  question: '△ABC 的外接圓半徑 R = 5，∠A = 60°，求 a。',
  params: [
    { key: 'R', label: '外接圓半徑 R', min: 3, max: 6, step: 0.5 },
    { key: 'proof', label: '畫出直徑 BB′（證明）', min: 0, max: 1, step: 1, kind: 'toggle' },
    { key: 'al', label: 'A 的位置', min: -360, max: 720, step: 0.5, hidden: true },
    { key: 'be', label: 'B 的位置', min: -360, max: 720, step: 0.5, hidden: true },
    { key: 'ga', label: 'C 的位置', min: -360, max: 720, step: 0.5, hidden: true },
  ],
  steps: [
    { title: '比值等於直徑', text: 'R = 5、∠A = 60°，a = 2R sin A = 10 × ⟦√⟨3⟩|2⟧ = 5√⟨3⟩ ≈ 8.66。⟦a|sin A⟧ = 10，剛好是直徑。', values: { R: 5, proof: 0, al: 90, be: 210, ga: 330 } },
    { title: 'A 沿著圓滑，∠A 不變', text: 'A 在同一段弧上移動，看的都是同一條弦 BC，圓周角都等於弧 BC 所對圓心角的一半，所以 ∠A 一直是 60°。', values: { R: 5, proof: 0, al: 150, be: 210, ga: 330 } },
    { title: '畫直徑 BB′ 來證明', text: '連 B 和圓心延長到 B′，BB′ = 2R。∠B′ 和 ∠A 看同一條弦 BC，所以 ∠B′ = ∠A；而直徑所對的圓周角 ∠BCB′ = 90°，所以 sin A = sin B′ = ⟦a|2R⟧。', values: { R: 5, proof: 1, al: 120, be: 210, ga: 330 } },
    { title: 'A 跑到弦的另一邊', text: 'A 跑到 BC 下方，∠A 變成 180° − 60° = 120°。sin 120° = sin 60°，比值還是 2R。', values: { R: 5, proof: 0, al: 270, be: 210, ga: 330 } },
    { title: '三個比值都相等', text: '換一個形狀也一樣：⟦a|sin A⟧ = ⟦b|sin B⟧ = ⟦c|sin C⟧ = 2R。這就是正弦定理。', values: { R: 5, proof: 0, al: 60, be: 190, ga: 290 } },
  ],
  viewBox: [500, 440],
  render: (v) => {
    const { cx, cy } = LS;
    const rp = v.R * 30;
    const P = (t: number): [number, number] => [cx + rp * Math.cos(rad(t)), cy - rp * Math.sin(rad(t))];
    const A = P(v.al);
    const B = P(v.be);
    const Cc = P(v.ga);
    const B2 = P(v.be + 180);
    const angAt = (p: [number, number], q: [number, number], r: [number, number]) => {
      const u = [q[0] - p[0], q[1] - p[1]];
      const w = [r[0] - p[0], r[1] - p[1]];
      const d = Math.hypot(u[0], u[1]) * Math.hypot(w[0], w[1]);
      return d < 1e-6 ? 0 : deg(Math.acos(clamp((u[0] * w[0] + u[1] * w[1]) / d, -1, 1)));
    };
    const angA = angAt(A, B, Cc);
    const lab = (p: [number, number], t: string, col: string) => {
      const dx = p[0] - cx;
      const dy = p[1] - cy;
      const d = Math.hypot(dx, dy) || 1;
      return <text x={p[0] + (dx / d) * 20} y={p[1] + (dy / d) * 20 + 5} fontSize={15} fontWeight={700} fill={col} textAnchor="middle">{t}</text>;
    };
    // ∠A 的小弧
    const ua = Math.atan2(B[1] - A[1], B[0] - A[0]);
    const wa = Math.atan2(Cc[1] - A[1], Cc[0] - A[0]);
    let da = wa - ua;
    while (da > Math.PI) da -= 2 * Math.PI;
    while (da < -Math.PI) da += 2 * Math.PI;
    const ar = 24;
    const arcA = `M ${A[0] + ar * Math.cos(ua)} ${A[1] + ar * Math.sin(ua)} A ${ar} ${ar} 0 0 ${da > 0 ? 1 : 0} ${A[0] + ar * Math.cos(wa)} ${A[1] + ar * Math.sin(wa)}`;
    return (
      <g>
        <circle cx={cx} cy={cy} r={rp} fill="none" stroke={C.muted} strokeWidth={1.5} />
        <circle cx={cx} cy={cy} r={3} fill={C.navy} />
        <text x={cx + 6} y={cy - 6} fontSize={12} fill={C.muted}>O</text>
        <polygon points={`${A[0]},${A[1]} ${B[0]},${B[1]} ${Cc[0]},${Cc[1]}`} fill={C.blueSoft} stroke={C.navy} strokeWidth={2} />
        <line x1={B[0]} y1={B[1]} x2={Cc[0]} y2={Cc[1]} stroke={C.accent} strokeWidth={4} />
        <path d={arcA} fill="none" stroke={C.accent} strokeWidth={2} />
        {v.proof === 1 && (
          <g>
            <line x1={B[0]} y1={B[1]} x2={B2[0]} y2={B2[1]} stroke={C.blue} strokeWidth={2} strokeDasharray="6 4" />
            <line x1={Cc[0]} y1={Cc[1]} x2={B2[0]} y2={B2[1]} stroke={C.blue} strokeWidth={2} strokeDasharray="6 4" />
            <circle cx={B2[0]} cy={B2[1]} r={5} fill={C.blue} />
            {lab(B2, 'B′', C.blue)}
            <text x={16} y={432} fontSize={13} fill={C.blue}>BB′ = 2R，∠BCB′ = 90°，∠B′ = ∠A</text>
          </g>
        )}
        {lab(B, 'B', C.navy)}
        {lab(Cc, 'C', C.navy)}
        <circle cx={B[0]} cy={B[1]} r={7} fill={C.navy} stroke="#fff" strokeWidth={2} style={{ cursor: 'grab' }} />
        <circle cx={Cc[0]} cy={Cc[1]} r={7} fill={C.navy} stroke="#fff" strokeWidth={2} style={{ cursor: 'grab' }} />
        <Handle x={A[0]} y={A[1]} />
        {lab(A, 'A', C.accent)}
        <text x={16} y={26} fontSize={15} fill={C.navy} fontWeight={700}>a = 2R sin A</text>
        <text x={16} y={48} fontSize={14} fill={C.navy}>{`∠A = ${fx(angA, 1)}°，a = ${fx(Math.hypot(B[0] - Cc[0], B[1] - Cc[1]) / 30, 2)}`}</text>
      </g>
    );
  },
  readout: (v) => sinesReadout(v),
  onDrag: (px, py, v, start): Values => {
    const { cx, cy } = LS;
    const rp = v.R * 30;
    const P = (t: number): [number, number] => [cx + rp * Math.cos(rad(t)), cy - rp * Math.sin(rad(t))];
    const g = start ? nearest(px, py, [P(v.al), P(v.be), P(v.ga)]) : (v._g ?? 0);
    let t = deg(Math.atan2(cy - py, px - cx));
    if (t < 0) t += 360;
    const key = ['al', 'be', 'ga'][g];
    // 不讓兩點重疊
    const others = [v.al, v.be, v.ga].filter((_, i) => i !== g).map((o) => ((o % 360) + 360) % 360);
    for (const o of others) {
      let diff = t - o;
      while (diff > 180) diff -= 360;
      while (diff < -180) diff += 360;
      if (Math.abs(diff) < 8) t = o + (diff < 0 ? -8 : 8);
    }
    return { _g: g, [key]: t };
  },
  dragHint: '拖橘色的 A 沿著圓走，也可以拖深藍色的 B、C',
  mistakes: [
    '以為 ⟦a|sin A⟧ 等於半徑 R。比值是直徑 2R，所以 a = 2R sin A。',
    '已知 sin A 求 A 只寫一個答案。sin A = ⟦1|2⟧ 時 A 可能是 30° 或 150°，要看題目條件（例如大邊對大角）決定。',
    'a 和 A 沒有對應好。正弦定理每一組都是「一邊配它的對角」。',
  ],
  faq: [
    { q: '正弦定理的 2R 是什麼？', a: '2R 是三角形外接圓的直徑。正弦定理說 ⟦a|sin A⟧ = ⟦b|sin B⟧ = ⟦c|sin C⟧ = 2R，所以知道外接圓半徑就能用 a = 2R sin A 求邊長。' },
    { q: '為什麼 A 在圓上移動，∠A 不變？', a: '同一條弦所對的圓周角都相等（同弧所對的圓周角相等）。A 在弦 BC 的同一側移動時，∠A 永遠等於弧 BC 所對圓心角的一半。' },
  ],
};

function sinesReadout(v: Values) {
  const P = (t: number): [number, number] => [v.R * Math.cos(rad(t)), v.R * Math.sin(rad(t))];
  const A = P(v.al);
  const B = P(v.be);
  const Cc = P(v.ga);
  const d = (p: [number, number], q: [number, number]) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const ang = (p: [number, number], q: [number, number], r: [number, number]) => {
    const m = d(p, q) * d(p, r);
    return m < 1e-9 ? 0 : Math.acos(clamp(((q[0] - p[0]) * (r[0] - p[0]) + (q[1] - p[1]) * (r[1] - p[1])) / m, -1, 1));
  };
  const a = d(B, Cc);
  const b = d(A, Cc);
  const c = d(A, B);
  const angA = ang(A, B, Cc);
  const sA = Math.sin(angA);
  const sB = Math.sin(ang(B, A, Cc));
  const sC = Math.sin(ang(Cc, A, B));
  const ratio = (x: number, s: number) => (s < 1e-3 ? '—' : fx(x / s, 2));
  return [
    { label: '∠A', value: `${fx(deg(angA), 1)}°` },
    { label: 'a = BC', value: fx(a, 2) },
    { label: 'a、b、c 各除以對角的 sin', value: `⟦a|sin A⟧ = ${ratio(a, sA)}，⟦b|sin B⟧ = ${ratio(b, sB)}，⟦c|sin C⟧ = ${ratio(c, sC)}`, strong: true },
    { label: '外接圓直徑 2R', value: fx(2 * v.R, 2), strong: true },
  ];
}

/* ═════════ 數列與級數：等差級數就是梯形面積 ═════════ */

const AS = { l: 60, r: 480, base: 370, top: 100 };

const arithSeries: ToolDef = {
  slug: 'arithmetic-series-trapezoid',
  title: '等差級數：倒過來疊成長方形',
  short: '按播放，把同一串數倒過來疊上去，每一行都一樣高，和就是長方形的一半。',
  book: '第二冊',
  chapter: '數列與級數',
  track: '高一下',
  seoTitle: '等差級數公式互動圖解｜1 + 2 + … + n 為什麼等於 n(n + 1) / 2',
  seoDescription:
    '把等差數列畫成一根根長條，再把同一串數倒過來疊上去，每一行都是首項加末項，合起來是長方形，所以和等於項數乘首末項和的一半。按播放看高斯算法，附梯形公式與常見錯誤，老師可投影或嵌入上課使用。',
  question: '求 1 + 2 + 3 + … + 10，以及 3 + 5 + 7 + … 共 8 項的和。',
  params: [
    { key: 'a1', label: '首項 a₁', min: 1, max: 5, step: 1 },
    { key: 'd', label: '公差 d', min: 0, max: 3, step: 0.5 },
    { key: 'n', label: '項數 n', min: 3, max: 12, step: 1, smooth: false },
    { key: 'u', label: '倒過來疊上去', min: 0, max: 1, step: 0.01, play: 2.5, ticks: [0, 1], tickLabel: (n) => (n === 0 ? '還沒疊' : '疊好'), fmt: (n) => (n >= 1 ? '疊好了' : n <= 0 ? '還沒疊' : '疊上去中') },
  ],
  steps: [
    { title: '1 + 2 + … + 10 一根一根加很慢', text: '把每一項畫成一根長條，高度就是那一項。十根長條排起來像階梯。', values: { a1: 1, d: 1, n: 10, u: 0 } },
    { title: '倒過來疊上去', text: '把同一串數倒過來（10、9、…、1）疊在上面：每一行都是 1 + 10 = 11，共 10 行，兩份合起來 110，一份是 55。', values: { a1: 1, d: 1, n: 10, u: 1 } },
    { title: '換一串：3 + 5 + 7 + … 共 8 項', text: '末項 a₈ = 3 + 7 × 2 = 17。倒過來疊，每行 3 + 17 = 20，8 行是 160，和是 80。', values: { a1: 3, d: 2, n: 8, u: 1 } },
    { title: '為什麼叫梯形公式', text: '把階梯的小角補平就是梯形：上底 a₁、下底 aₙ、高 n，面積 ⟦(a₁ + aₙ) × n|2⟧，跟等差級數的和一模一樣。', values: { a1: 3, d: 2, n: 8, u: 0 } },
    { title: '公差 0：本來就是長方形', text: 'd = 0 時每一項都一樣，和就是 n × a₁，公式 ⟦n(a₁ + aₙ)|2⟧ 也會算出同樣的答案。', values: { a1: 3, d: 0, n: 8, u: 1 } },
  ],
  viewBox: [520, 400],
  render: (v) => {
    const { a1, d, u } = v;
    const n = Math.round(v.n);
    const an = a1 + (n - 1) * d;
    const unit = (AS.base - AS.top) / (a1 + an);
    const w = (AS.r - AS.l) / n;
    const off = (1 - u) * 70;
    const term = (k: number) => a1 + (k - 1) * d;
    const bars = Array.from({ length: n }, (_, i) => i + 1);
    return (
      <g>
        <line x1={AS.l - 10} y1={AS.base} x2={AS.r + 10} y2={AS.base} stroke={C.axis} strokeWidth={1.5} />
        {bars.map((k) => {
          const h = term(k) * unit;
          const x = AS.l + (k - 1) * w;
          const ch = term(n + 1 - k) * unit;
          return (
            <g key={k}>
              <rect x={x + 1.5} y={AS.base - h} width={w - 3} height={h} fill={C.blue} opacity={0.75} />
              {n <= 10 && <text x={x + w / 2} y={AS.base - h + 15} fontSize={12} fill="#fff" fontWeight={700} textAnchor="middle">{fx(term(k), 1)}</text>}
              <rect x={x + 1.5} y={AS.base - h - ch - off} width={w - 3} height={ch} fill={C.accent} opacity={0.35 + 0.5 * u} />
              {n <= 10 && u > 0.05 && <text x={x + w / 2} y={AS.base - h - off - 6} fontSize={12} fill="#fff" fontWeight={700} textAnchor="middle">{fx(term(n + 1 - k), 1)}</text>}
              <text x={x + w / 2} y={AS.base + 16} fontSize={11} fill={C.muted} textAnchor="middle">{k}</text>
            </g>
          );
        })}
        {u > 0.98 && (
          <g>
            <rect x={AS.l} y={AS.top} width={AS.r - AS.l} height={AS.base - AS.top} fill="none" stroke={C.navy} strokeWidth={2} strokeDasharray="7 5" />
            <text x={AS.r + 18} y={(AS.top + AS.base) / 2} fontSize={13} fill={C.navy} fontWeight={700} transform={`rotate(90 ${AS.r + 18} ${(AS.top + AS.base) / 2})`} textAnchor="middle">每行 a₁ + aₙ = {fx(a1 + an, 1)}</text>
          </g>
        )}
        <text x={16} y={26} fontSize={15} fill={C.navy} fontWeight={700}>
          <tspan fill={C.blue}>{`${fx(a1, 1)} + ${fx(term(2), 1)} + … + ${fx(an, 1)}`}</tspan>
          {` = S`}
        </text>
        <text x={16} y={50} fontSize={14} fill={C.navy}>
          {u > 0.98 ? `兩份疊起來：${n} 行 × ${fx(a1 + an, 1)} = ${fx(n * (a1 + an), 1)}，所以 S = ${fx((n * (a1 + an)) / 2, 1)}` : '按「倒過來疊上去」的播放鍵'}
        </text>
      </g>
    );
  },
  readout: (v) => {
    const n = Math.round(v.n);
    const an = v.a1 + (n - 1) * v.d;
    const S = (n * (v.a1 + an)) / 2;
    return [
      { label: '末項 aₙ = a₁ + (n − 1)d', value: `${fx(v.a1, 1)} + ${n - 1} × ${fx(v.d, 1)} = ${fx(an, 1)}` },
      { label: '每一行', value: `a₁ + aₙ = ${fx(v.a1 + an, 1)}` },
      { label: '和', value: `S = ⟦n(a₁ + aₙ)|2⟧ = ⟦${n} × ${fx(v.a1 + an, 1)}|2⟧ = ${fx(S, 1)}`, strong: true },
    ];
  },
  mistakes: [
    '項數算錯。3、5、7、…、17 的項數是 ⟦17 − 3|2⟧ + 1 = 8，不是 7。',
    '忘記除以 2。倒過來疊是兩份，長方形面積要除以 2 才是一份的和。',
    '把末項公式寫成 a₁ + nd。第 n 項只加了 n − 1 次公差。',
  ],
  faq: [
    { q: '等差級數公式是什麼？', a: '首項 a₁、末項 aₙ、項數 n 的等差級數和 S = ⟦n(a₁ + aₙ)|2⟧。不知道末項時，代 aₙ = a₁ + (n − 1)d，得到 S = ⟦n[2a₁ + (n − 1)d]|2⟧。' },
    { q: '1 + 2 + … + 100 怎麼算？', a: '倒過來寫成 100 + 99 + … + 1，上下相加每組都是 101，共 100 組，兩份是 10100，所以和是 5050。這就是高斯小時候的算法。' },
  ],
};

/* ═════════ 數列與級數：數學歸納法的骨牌 ═════════ */

const DM = { x0: 40, gap: 32, base: 230, h: 64, w: 12, N: 12 };
/** 靠在下一張上的角度 */
const LEAN = deg(Math.asin((DM.gap - DM.w) / DM.h));
const domX = (k: number, brk: number) => DM.x0 + (k - 1) * DM.gap + (brk > 0 && k > brk ? 70 : 0);

const induction: ToolDef = {
  slug: 'mathematical-induction-dominoes',
  title: '數學歸納法：骨牌全部倒下的兩個條件',
  short: '點骨牌拉開距離、切換兩個條件，按播放看哪種情況骨牌會全部倒下。',
  book: '第二冊',
  chapter: '數列與級數',
  track: '高一下',
  seoTitle: '數學歸納法互動圖解｜為什麼兩個步驟缺一不可（骨牌比喻）',
  seoDescription:
    '用骨牌看懂數學歸納法：第一張要倒（n = 1 成立），而且每一張倒下都會推倒下一張（n = k 成立推得 n = k + 1 成立）。點骨牌製造斷點、切換條件後按播放，缺任何一個條件骨牌就倒不完。附證明範例與常見錯誤，老師可投影或嵌入上課使用。',
  question: '用數學歸納法證明：對所有正整數 n，1 + 3 + 5 + … + (2n − 1) = n²。',
  params: [
    { key: 'base', label: '第一張有推倒（n = 1 成立）', min: 0, max: 1, step: 1, kind: 'toggle' },
    { key: 'link', label: '每一張倒下都會推倒下一張（k 成立 ⇒ k + 1 成立）', min: 0, max: 1, step: 1, kind: 'toggle' },
    { key: 't', label: '推倒骨牌', min: 0, max: 13, step: 0.05, play: 5, tickStep: 1, labelStep: 13 },
    { key: 'brk', label: '斷點', min: 0, max: 11, step: 1, hidden: true, smooth: false },
  ],
  steps: [
    { title: '兩個條件都成立：全部倒下', text: '第一張倒下，而且任何一張倒下都會推倒下一張，所以第 1、2、3、… 張一路倒下去，每一個正整數 n 都成立。', values: { base: 1, link: 1, t: 13, brk: 0 } },
    { title: '少了第一步：一張都不倒', text: '就算「k 成立 ⇒ k + 1 成立」推得過去，第一張沒倒，整排都不會動。例如 n = n + 1 也能從 k 推到 k + 1，但 n = 1 時根本不成立。', values: { base: 0, link: 1, t: 13, brk: 0 } },
    { title: '少了第二步：只倒一張', text: '只驗證 n = 1、2、3 都對，不代表全部都對。沒有證明「每一張都推得倒下一張」，骨牌可能在任何地方停下。', values: { base: 1, link: 0, t: 13, brk: 0 } },
    { title: '中間只要斷一處就停', text: '點任何一張骨牌可以把它和下一張拉開。n² − n + 41 在 n = 1 到 40 都是質數，n = 41 時等於 41²，就斷在那裡。', values: { base: 1, link: 1, t: 13, brk: 5 } },
    { title: '寫成證明', text: 'n = 1：左邊 1，右邊 1² = 1，成立。假設 n = k 時 1 + 3 + … + (2k − 1) = k²，兩邊加上下一項 2k + 1，得到 k² + 2k + 1 = (k + 1)²，所以 n = k + 1 也成立。兩步都有，骨牌全倒。', values: { base: 1, link: 1, t: 13, brk: 0 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const brk = v.link === 1 ? Math.round(v.brk) : 1;
    const last = v.base === 1 ? (brk > 0 ? brk : DM.N) : 0;
    const ks = Array.from({ length: DM.N }, (_, i) => i + 1);
    return (
      <g>
        <line x1={20} y1={DM.base} x2={530} y2={DM.base} stroke={C.axis} strokeWidth={1.5} />
        {ks.map((k) => {
          const x = domX(k, brk);
          const p = k <= last ? clamp(v.t - (k - 1), 0, 1) : 0;
          // 後面還有骨牌就靠在下一張上，最後一張倒平
          const lean = k < last || last === DM.N ? LEAN : 86;
          const ang = p * lean;
          const fallen = p > 0.99;
          return (
            <g key={k}>
              <rect
                x={x}
                y={DM.base - DM.h}
                width={DM.w}
                height={DM.h}
                rx={2}
                fill={p > 0 ? C.accent : C.navy}
                opacity={fallen ? 0.85 : 1}
                transform={`rotate(${ang} ${x + DM.w} ${DM.base})`}
                style={{ cursor: k < DM.N ? 'pointer' : 'default' }}
              />
              <text x={x + DM.w / 2} y={DM.base + 18} fontSize={12} fill={C.muted} textAnchor="middle">{k}</text>
              {brk === k && k < DM.N && v.link === 1 && <text x={x + DM.w + 40} y={DM.base - DM.h - 8} fontSize={12} fill={C.red} fontWeight={700} textAnchor="middle">斷</text>}
            </g>
          );
        })}
        <text x={domX(DM.N, brk) + 26} y={DM.base - 20} fontSize={18} fill={C.muted}>…</text>
        <text x={16} y={26} fontSize={15} fill={C.navy} fontWeight={700}>P(n)：第 n 張骨牌倒下</text>
        <text x={16} y={50} fontSize={13} fill={v.base === 1 ? C.green : C.red}>{v.base === 1 ? '✓ 第一步：n = 1 成立' : '✗ 第一步：n = 1 沒有驗證'}</text>
        <text x={16} y={70} fontSize={13} fill={v.link === 1 && brk === 0 ? C.green : C.red}>
          {v.link === 0 ? '✗ 第二步：沒有證明 k 推到 k + 1' : brk > 0 ? `✗ 第二步：第 ${brk} 張推不倒第 ${brk + 1} 張` : '✓ 第二步：每一張都推得倒下一張'}
        </text>
      </g>
    );
  },
  readout: (v) => {
    const brk = v.link === 1 ? Math.round(v.brk) : 1;
    const last = v.base === 1 ? (brk > 0 ? brk : DM.N) : 0;
    const fallen = Math.min(last, Math.max(0, Math.floor(v.t + 1e-6)));
    const result = v.base === 0 ? '一張都不會倒' : brk === 0 ? '全部倒下：每一個正整數 n 都成立' : `只倒到第 ${brk} 張，證明不成立`;
    return [
      { label: '目前倒下', value: `${fallen} 張` },
      { label: '最後會怎樣', value: result, strong: true },
    ];
  },
  onDrag: (px, py, v, start) => {
    if (!start) return null;
    if (py < DM.base - DM.h - 20 || py > DM.base + 24) return null;
    const brk = v.link === 1 ? Math.round(v.brk) : 1;
    let best = 0;
    let bd = 16;
    for (let k = 1; k < DM.N; k++) {
      const d = Math.abs(domX(k, brk) + DM.w / 2 - px);
      if (d < bd) {
        bd = d;
        best = k;
      }
    }
    if (!best) return null;
    return { brk: Math.round(v.brk) === best ? 0 : best, link: 1, t: 0 };
  },
  dragHint: '點骨牌製造斷點，再按「推倒骨牌」的播放鍵',
  mistakes: [
    '只驗證 n = 1、2、3 就說對所有 n 都成立。沒有第二步，前幾項對不代表全部對。',
    '第二步直接假設 n = k + 1 成立。要假設的是 n = k，再推出 n = k + 1。',
    '忘了寫第一步。第二步再漂亮，n = 1 不成立整個證明就不成立。',
  ],
  faq: [
    { q: '數學歸納法的兩個步驟是什麼？', a: '第一步驗證 n = 1 時命題成立；第二步假設 n = k 時成立，證明 n = k + 1 時也成立。兩步都完成，命題對所有正整數 n 都成立，就像第一張骨牌倒下而且每張都會推倒下一張。' },
    { q: '起點一定要是 n = 1 嗎？', a: '不一定。若命題從 n = 4 開始才成立（例如 2ⁿ ≥ n²），第一步就驗證 n = 4，結論是「所有 n ≥ 4」都成立。' },
  ],
};

/* ═════════ 數據分析：平均數被拉走、中位數不動 ═════════ */

const MM: Frame = { l: 40, r: 500, t: 0, b: 0, x0: 0, x1: 30, y0: 0, y1: 1 };
const ML = 190;
const PKEYS = ['p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8'];
/** 點太近就往上疊一層，回傳每個點的畫面座標（照 PKEYS 順序） */
function dotLayout(v: Values): [number, number][] {
  const order = PKEYS.map((k, i) => ({ i, x: X(MM, v[k]) })).sort((a, b) => a.x - b.x || a.i - b.i);
  const rowEnd: number[] = [];
  const out: [number, number][] = new Array(PKEYS.length);
  for (const d of order) {
    let r = 0;
    while (rowEnd[r] !== undefined && d.x - rowEnd[r] < 15) r++;
    rowEnd[r] = d.x;
    out[d.i] = [d.x, ML - 11 - r * 16];
  }
  return out;
}

const meanMedian: ToolDef = {
  slug: 'mean-vs-median-outlier',
  title: '平均數被拉走、中位數不動',
  short: '把一個人的薪水拖到很高，平均數跟著跑，中位數幾乎不動。',
  book: '第二冊',
  chapter: '數據分析',
  track: '高一下',
  seoTitle: '平均數與中位數互動圖解｜極端值為什麼會拉高平均數',
  seoDescription:
    '拖動數線上的資料點，看一個極端值如何把平均數拉走，而中位數只看排在正中間的那一筆所以幾乎不動。用 9 位員工月薪的例子說明何時該用中位數，附常見錯誤，老師可投影或嵌入上課使用。',
  question: '9 位員工月薪（萬元）：3、3.5、4、4、4.5、5、5.5、6、6.5。若最高的 6.5 萬改成 30 萬，平均數與中位數各變成多少？',
  params: PKEYS.map((key, i) => ({ key, label: `第 ${i + 1} 位`, min: 0, max: 30, step: 0.5, hidden: true })),
  steps: [
    { title: '九個人的月薪', text: '平均數 = 總和 ÷ 9 ≈ 4.67 萬，中位數是排第 5 的 4.5 萬，兩個很接近。', values: { p0: 3, p1: 3.5, p2: 4, p3: 4, p4: 4.5, p5: 5, p6: 5.5, p7: 6, p8: 6.5 } },
    { title: '最高的那位加薪到 15 萬', text: '平均數跳到約 5.61 萬，中位數還是 4.5 萬。只動了一個人，平均數就被拉走。', values: { p0: 3, p1: 3.5, p2: 4, p3: 4, p4: 4.5, p5: 5, p6: 5.5, p7: 6, p8: 15 } },
    { title: '老闆 30 萬也算進來', text: '平均數約 7.28 萬，九個人裡有八個領不到這個數字。中位數 4.5 萬比較能代表「一般人」。', values: { p0: 3, p1: 3.5, p2: 4, p3: 4, p4: 4.5, p5: 5, p6: 5.5, p7: 6, p8: 30 } },
    { title: '把最低的往下拉也一樣', text: '最低的那位降到 0，平均數下降，中位數仍是 4.5 萬。中位數只看排在中間的人。', values: { p0: 0, p1: 3.5, p2: 4, p3: 4, p4: 4.5, p5: 5, p6: 5.5, p7: 6, p8: 30 } },
    { title: '動到中間的人，中位數才會動', text: '把 4.5 萬那位加薪到 5.5 萬，排序後第 5 位變成 5 萬，中位數才跟著改變。', values: { p0: 3, p1: 3.5, p2: 4, p3: 4, p4: 5.5, p5: 5, p6: 5.5, p7: 6, p8: 30 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const vals = PKEYS.map((k) => v[k]);
    const mean = vals.reduce((a, b) => a + b, 0) / 9;
    const med = [...vals].sort((a, b) => a - b)[4];
    const ticks = Array.from({ length: 31 }, (_, i) => i);
    return (
      <g>
        <line x1={MM.l - 10} y1={ML} x2={MM.r + 10} y2={ML} stroke={C.axis} strokeWidth={1.5} />
        {ticks.map((t) => (
          <g key={t}>
            <line x1={X(MM, t)} y1={ML - (t % 5 === 0 ? 6 : 3)} x2={X(MM, t)} y2={ML + (t % 5 === 0 ? 6 : 3)} stroke={C.axis} strokeWidth={t === 0 ? 2 : 1} />
            {t % 5 === 0 && <text x={X(MM, t)} y={ML + 20} fontSize={11} fill={t === 0 ? C.navy : C.muted} fontWeight={t === 0 ? 700 : 400} textAnchor="middle">{t}</text>}
          </g>
        ))}
        <text x={MM.r + 14} y={ML + 20} fontSize={11} fill={C.muted}>萬</text>
        {dotLayout(v).map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={11} fill={C.accent} opacity={0.18} />
            <circle cx={x} cy={y} r={6.5} fill={C.accent} stroke="#fff" strokeWidth={1.5} style={{ cursor: 'grab' }} />
          </g>
        ))}
        {/* 平均數與中位數 */}
        <g>
          <line x1={X(MM, mean)} y1={ML + 28} x2={X(MM, mean)} y2={ML - 120} stroke={C.red} strokeWidth={1.5} strokeDasharray="4 4" />
          <polygon points={`${X(MM, mean)},${ML + 30} ${X(MM, mean) - 8},${ML + 44} ${X(MM, mean) + 8},${ML + 44}`} fill={C.red} />
          <text x={X(MM, mean)} y={ML + 62} fontSize={13} fill={C.red} fontWeight={700} textAnchor="middle">平均 {fx(mean, 2)}</text>
        </g>
        <g>
          <line x1={X(MM, med)} y1={ML + 28} x2={X(MM, med)} y2={ML - 120} stroke={C.blue} strokeWidth={1.5} strokeDasharray="4 4" />
          <rect x={X(MM, med) - 7} y={ML + 76} width={14} height={14} fill={C.blue} transform={`rotate(45 ${X(MM, med)} ${ML + 83})`} />
          <text x={X(MM, med)} y={ML + 108} fontSize={13} fill={C.blue} fontWeight={700} textAnchor="middle">中位數 {fx(med, 2)}</text>
        </g>
        <text x={16} y={26} fontSize={15} fill={C.navy} fontWeight={700}>9 位員工的月薪（萬元）</text>
        <text x={16} y={48} fontSize={13} fill={C.muted}>拖任何一個橘點改那個人的月薪</text>
      </g>
    );
  },
  readout: (v) => {
    const vals = PKEYS.map((k) => v[k]);
    const sorted = [...vals].sort((a, b) => a - b);
    const sum = vals.reduce((a, b) => a + b, 0);
    const mean = sum / 9;
    const med = sorted[4];
    const below = vals.filter((x) => x < mean - 1e-9).length;
    return [
      { label: '由小到大', value: sorted.map((x) => fx(x, 1)).join('、'), strong: true },
      { label: '平均數', value: `⟦${fx(sum, 1)}|9⟧ ≈ ${fx(mean, 2)} 萬`, strong: true },
      { label: '中位數（第 5 位）', value: `${fx(med, 2)} 萬`, strong: true },
      { label: '領不到平均的人', value: `${below} 位` },
    ];
  },
  onDrag: (px, py, v, start): Values => {
    const pts = dotLayout(v);
    const g = start ? nearest(px, py, pts) : (v._g ?? 0);
    return { _g: g, [PKEYS[g]]: clamp(invX(MM, px), 0, 30) };
  },
  dragHint: '左右拖任何一個橘點',
  mistakes: [
    '以為平均數一定代表大多數人。有極端值時，大部分人可能都低於平均。',
    '算中位數忘記先排序。要先由小到大排好，再取正中間那一個。',
    '資料是偶數筆時只取一個。偶數筆的中位數是中間兩筆的平均。',
  ],
  faq: [
    { q: '什麼時候用中位數比平均數好？', a: '資料有極端值或分布很偏的時候，例如薪資、房價。平均數會被少數很大的值拉高，中位數只看排在正中間的值，比較能代表一般情況。' },
    { q: '平均數和中位數哪個受極端值影響？', a: '平均數會受影響，因為每一筆都加進總和；中位數幾乎不受影響，只要排序後中間那筆沒變，中位數就不變。' },
  ],
};

/* ═════════ 數據分析：標準化（先猜） ═════════ */

const ZF: Frame = { l: 40, r: 500, t: 0, b: 0, x0: 0, x1: 100, y0: 0, y1: 1 };
const PANELS = [
  { y: 170, name: '國文', m: 'm1', s: 's1', x: 'x1', col: C.blue },
  { y: 330, name: '數學', m: 'm2', s: 's2', x: 'x2', col: C.green },
];
/** 標準常態累積機率（近似） */
function phi(z: number) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}
const zOf = (v: Values, i: number) => (v[PANELS[i].x] - v[PANELS[i].m]) / v[PANELS[i].s];

const zScore: ToolDef = {
  slug: 'standard-score-compare',
  title: '標準化：兩科分數哪一科比較好',
  short: '先猜國文 72 和數學 70 哪科考得好，再揭曉標準分數，看分數要跟全班的分散程度比。',
  book: '第二冊',
  chapter: '數據分析',
  track: '高一下',
  seoTitle: '標準分數互動圖解｜z 分數怎麼算、不同科目的成績怎麼比',
  seoDescription:
    '國文 72 分、數學 70 分，哪一科考得比較好？先猜再揭曉：把分數減掉平均再除以標準差得到標準分數 z，才能比較不同科目。可調整平均與標準差、拖動分數，附常見錯誤，老師可投影或嵌入上課使用。',
  question: '全班國文平均 60 分、標準差 8 分；數學平均 45 分、標準差 20 分。小明國文 72 分、數學 70 分，哪一科相對全班考得比較好？',
  params: [
    { key: 'm1', label: '國文平均', min: 30, max: 80, step: 1 },
    { key: 's1', label: '國文標準差', min: 5, max: 25, step: 1 },
    { key: 'm2', label: '數學平均', min: 30, max: 80, step: 1 },
    { key: 's2', label: '數學標準差', min: 5, max: 25, step: 1 },
    { key: 'x1', label: '國文分數', min: 0, max: 100, step: 1, hidden: true },
    { key: 'x2', label: '數學分數', min: 0, max: 100, step: 1, hidden: true },
    { key: 'rev', label: '揭曉', min: 0, max: 1, step: 1, kind: 'toggle', hidden: true },
  ],
  guess: {
    prompt: '看圖上小明的兩科分數。跟全班比，哪一科考得比較好？',
    options: ['國文', '數學', '一樣好', '看不出來'],
    answer: (v) => {
      const d = zOf(v, 0) - zOf(v, 1);
      return Math.abs(d) < 0.05 ? 2 : d > 0 ? 0 : 1;
    },
    reveal: 'rev',
  },
  steps: [
    { title: '先看原始分數', text: '國文比平均多 12 分，數學比平均多 25 分，看起來數學比較好。先在上面選你的答案，再按揭曉。', values: { m1: 60, s1: 8, m2: 45, s2: 20, x1: 72, x2: 70, rev: 0 } },
    { title: '換成標準分數', text: 'z = ⟦分數 − 平均|標準差⟧。國文 z = ⟦72 − 60|8⟧ = 1.5，數學 z = ⟦70 − 45|20⟧ = 1.25。國文贏過更多同學。', values: { m1: 60, s1: 8, m2: 45, s2: 20, x1: 72, x2: 70, rev: 1 } },
    { title: '為什麼要除以標準差', text: '數學分數很分散，多 25 分只有 1.25 個標準差；國文擠在一起，多 12 分就是 1.5 個標準差，贏過的人比較多。', values: { m1: 60, s1: 8, m2: 45, s2: 20, x1: 72, x2: 70, rev: 1 } },
    { title: '數學分數集中時', text: '數學標準差改成 10，同樣多 25 分，z = 2.5，這時數學反而比較好。', values: { m1: 60, s1: 8, m2: 45, s2: 10, x1: 72, x2: 70, rev: 1 } },
    { title: '一樣好的情況', text: '數學考 75 分，z = ⟦75 − 45|20⟧ = 1.5，和國文一樣，兩科在班上的相對位置相同。', values: { m1: 60, s1: 8, m2: 45, s2: 20, x1: 72, x2: 75, rev: 1 } },
  ],
  viewBox: [540, 380],
  render: (v) => {
    const rev = v.rev === 1;
    return (
      <g>
        {PANELS.map((P) => {
          const m = v[P.m];
          const s = v[P.s];
          const x = v[P.x];
          const H = 110 * (6 / s) ** 0.8;
          const hgt = (t: number) => Math.min(125, H * Math.exp(-(((t - m) / s) ** 2) / 2));
          const pts: [number, number][] = [];
          for (let t = 0; t <= 100; t += 0.5) pts.push([X(ZF, t), P.y - hgt(t)]);
          const area: [number, number][] = [[X(ZF, 0), P.y], ...pts.filter(([px]) => px <= X(ZF, x)), [X(ZF, x), P.y - hgt(x)], [X(ZF, x), P.y]];
          const z = (x - m) / s;
          return (
            <g key={P.name}>
              {rev && <polygon points={polyline(area)} fill={P.col} opacity={0.18} />}
              <polyline points={polyline(pts)} fill="none" stroke={P.col} strokeWidth={2.4} />
              <line x1={ZF.l - 6} y1={P.y} x2={ZF.r + 6} y2={P.y} stroke={C.axis} strokeWidth={1.3} />
              {[0, 20, 40, 60, 80, 100].map((t) => (
                <text key={t} x={X(ZF, t)} y={P.y + 15} fontSize={10} fill={C.muted} textAnchor="middle">{t}</text>
              ))}
              {/* 平均與標準差 */}
              <line x1={X(ZF, m)} y1={P.y} x2={X(ZF, m)} y2={P.y - hgt(m)} stroke={P.col} strokeWidth={1.2} strokeDasharray="4 3" />
              {rev &&
                [1, 2, -1, -2].map((k) => {
                  const t = m + k * s;
                  return t >= 0 && t <= 100 ? <line key={k} x1={X(ZF, t)} y1={P.y} x2={X(ZF, t)} y2={P.y - 8} stroke={P.col} strokeWidth={1.5} /> : null;
                })}
              <text x={16} y={P.y - 118} fontSize={14} fill={P.col} fontWeight={700}>{P.name}</text>
              <text x={58} y={P.y - 118} fontSize={12} fill={C.muted}>平均 {m}、標準差 {s}</text>
              <line x1={X(ZF, x)} y1={P.y} x2={X(ZF, x)} y2={P.y - 115} stroke={C.accent} strokeWidth={1.5} />
              <Handle x={X(ZF, x)} y={P.y} />
              <text x={X(ZF, x) + (x > 75 ? -8 : 8)} y={P.y - 100} fontSize={13} fill={C.navy} fontWeight={700} textAnchor={x > 75 ? 'end' : 'start'}>
                {`小明 ${x} 分`}
              </text>
              <text x={X(ZF, x) + (x > 75 ? -8 : 8)} y={P.y - 82} fontSize={12} fill={rev ? C.accent : C.muted} fontWeight={700} textAnchor={x > 75 ? 'end' : 'start'}>
                {rev ? `z = ${fx(z, 2)}，贏過約 ${pct(phi(z))}` : `比平均 ${x >= m ? '多' : '少'} ${Math.abs(x - m)} 分`}
              </text>
            </g>
          );
        })}
      </g>
    );
  },
  readout: (v) => {
    const rev = v.rev === 1;
    const z1 = zOf(v, 0);
    const z2 = zOf(v, 1);
    return [
      { label: '國文 z', value: rev ? `⟦${v.x1} − ${v.m1}|${v.s1}⟧ = ${fx(z1, 2)}` : '揭曉後顯示' },
      { label: '數學 z', value: rev ? `⟦${v.x2} − ${v.m2}|${v.s2}⟧ = ${fx(z2, 2)}` : '揭曉後顯示' },
      { label: '相對全班', value: rev ? (Math.abs(z1 - z2) < 0.05 ? '兩科一樣好' : z1 > z2 ? '國文比較好' : '數學比較好') : '先猜再揭曉', strong: true },
    ];
  },
  onDrag: (px, py, v, start): Values => {
    const pts: [number, number][] = PANELS.map((P) => [X(ZF, v[P.x]), P.y - 40]);
    const g = start ? (py < 250 ? 0 : 1) : (v._g ?? nearest(px, py, pts));
    return { _g: g, [PANELS[g].x]: clamp(invX(ZF, px), 0, 100) };
  },
  dragHint: '左右拖橘點改小明的分數',
  mistakes: [
    '直接比「多幾分」。不同科目分數的分散程度不同，要除以標準差才能比。',
    'z 分數算成 ⟦平均 − 分數|標準差⟧，正負號相反。高於平均時 z 是正的。',
    '以為 z = 1.5 是考了 1.5 分。z 的單位是「幾個標準差」。',
  ],
  faq: [
    { q: '標準分數（z 分數）怎麼算？', a: 'z = ⟦分數 − 平均|標準差⟧。z = 0 代表剛好平均，z = 1 代表高出平均一個標準差。標準化後整組資料的平均是 0、標準差是 1。' },
    { q: '為什麼不同科目要用標準分數比較？', a: '每科的平均和分散程度都不同。同樣比平均多 10 分，在大家分數很集中的科目裡贏過的人比較多。除以標準差後，兩科就能放在同一把尺上比。' },
  ],
};

/* ═════════ 排列組合：生日問題（先猜） ═════════ */

const BD: Frame = { l: 60, r: 500, t: 210, b: 360, x0: 0, x1: 70, y0: 0, y1: 1 };
const CAL = { x: 30, y: 62, cols: 37, cell: 12.4 };

/** 固定種子的亂數（mulberry32），同一班每次打開都一樣 */
function birthdays(n: number, seed: number) {
  let t = (seed * 2654435761) >>> 0;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    out.push(Math.floor((((r ^ (r >>> 14)) >>> 0) / 4294967296) * 365));
  }
  return out;
}
const pShared = (n: number) => {
  let q = 1;
  for (let i = 0; i < n; i++) q *= (365 - i) / 365;
  return 1 - q;
};

const birthday: ToolDef = {
  slug: 'birthday-problem',
  title: '生日問題：幾個人就可能同一天生日',
  short: '先猜幾個人時有人同天生日的機率過半，再揭曉曲線，點月曆可以重抽一班。',
  book: '第二冊',
  chapter: '排列組合',
  track: '高一下',
  seoTitle: '生日問題互動圖解｜23 個人就有一半機率兩人同天生日',
  seoDescription:
    '班上要有幾個人，才有一半機會兩個人同一天生日？先猜再揭曉，用餘事件 1 − 365 × 364 × … 除以 365 的 n 次方算出機率曲線，還可以點月曆重抽一班實際看看。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '一個班有 n 個人（一年以 365 天計），至少兩人同一天生日的機率是多少？n 至少要多少，機率才會超過一半？',
  params: [
    { key: 'n', label: '班上人數 n', min: 2, max: 70, step: 1, smooth: false, play: 6, tickStep: 5, labelStep: 10 },
    { key: 'sd', label: '換一班', min: 1, max: 999, step: 1, hidden: true, smooth: false },
    { key: 'rev', label: '揭曉', min: 0, max: 1, step: 1, kind: 'toggle', hidden: true },
  ],
  guess: {
    prompt: '班上至少要有幾個人，「有人同一天生日」的機率才會超過一半？',
    options: ['23 人', '57 人', '183 人', '366 人'],
    answer: 0,
    reveal: 'rev',
  },
  steps: [
    { title: '先猜', text: '一年 365 天，直覺會猜要一百多人。先在上面選答案，也可以點月曆抽幾班看看。', values: { n: 23, sd: 1, rev: 0 } },
    { title: '揭曉：23 人就超過一半', text: '23 人時，至少兩人同天生日的機率約 50.7%。', values: { n: 23, sd: 1, rev: 1 } },
    { title: '用餘事件算', text: '「全部不同天」比較好算：第 1 人隨便，第 2 人要避開 1 天，…，第 n 人避開 n − 1 天。P(有人同天) = 1 − ⟦365 × 364 × … × (365 − n + 1)|365ⁿ⟧。', values: { n: 23, sd: 3, rev: 1 } },
    { title: '為什麼這麼少人就夠', text: '23 個人可以配出 C(23, 2) = 253 對，每一對都有機會同天。人數多一點，配對數就暴增。50 人時機率約 97%。', values: { n: 50, sd: 2, rev: 1 } },
    { title: '和「有人跟我同天」不一樣', text: '指定某一天（你的生日）就難多了：23 人裡有人跟你同天的機率只有 1 − (⟦364|365⟧)²² ≈ 5.9%。生日問題是任兩人之間，不是跟某個特定的人。', values: { n: 23, sd: 5, rev: 1 } },
  ],
  viewBox: [520, 390],
  render: (v) => {
    const n = Math.round(v.n);
    const days = birthdays(n, Math.round(v.sd));
    const cnt: Record<number, number> = {};
    days.forEach((d) => (cnt[d] = (cnt[d] ?? 0) + 1));
    const pairs = Object.values(cnt).filter((c) => c >= 2).length;
    const rev = v.rev === 1;
    const curve: [number, number][] = [];
    for (let k = 1; k <= 70; k++) curve.push([X(BD, k), Y(BD, pShared(k))]);
    const p = pShared(n);
    const n50 = 23;
    return (
      <g>
        <text x={16} y={26} fontSize={15} fill={C.navy} fontWeight={700}>{`這一班 ${n} 人的生日`}</text>
        <text x={16} y={48} fontSize={13} fill={pairs ? C.red : C.green} fontWeight={700}>
          {pairs ? `有 ${pairs} 天不只一人生日（紅色）` : '這一班沒有人同一天生日'}
        </text>
        {Array.from({ length: 365 }, (_, d) => {
          const c = cnt[d] ?? 0;
          const x = CAL.x + (d % CAL.cols) * CAL.cell;
          const y = CAL.y + Math.floor(d / CAL.cols) * CAL.cell;
          return <rect key={d} x={x} y={y} width={CAL.cell - 2} height={CAL.cell - 2} rx={2} fill={c >= 2 ? C.red : c === 1 ? C.blue : '#efece6'} style={{ cursor: 'pointer' }} />;
        })}
        <text x={CAL.x + CAL.cols * CAL.cell - 2} y={48} fontSize={12} fill={C.muted} textAnchor="end">點月曆換一班</text>
        {/* 機率曲線 */}
        <line x1={BD.l} y1={BD.b} x2={BD.r} y2={BD.b} stroke={C.axis} strokeWidth={1.3} />
        <line x1={BD.l} y1={BD.t} x2={BD.l} y2={BD.b} stroke={C.axis} strokeWidth={1.3} />
        {[0, 10, 20, 30, 40, 50, 60, 70].map((k) => (
          <text key={k} x={X(BD, k)} y={BD.b + 15} fontSize={10} fill={C.muted} textAnchor="middle">{k}</text>
        ))}
        {[0, 0.5, 1].map((q) => (
          <g key={q}>
            <line x1={BD.l} y1={Y(BD, q)} x2={BD.r} y2={Y(BD, q)} stroke={q === 0.5 ? C.muted : C.grid} strokeWidth={1} strokeDasharray={q === 0.5 ? '5 4' : undefined} />
            <text x={BD.l - 6} y={Y(BD, q) + 4} fontSize={10} fill={C.muted} textAnchor="end">{q === 0.5 ? '50%' : q === 1 ? '100%' : '0'}</text>
          </g>
        ))}
        <text x={BD.r + 4} y={BD.b + 4} fontSize={11} fill={C.muted}>人數</text>
        {rev ? (
          <g>
            <polyline points={polyline(curve)} fill="none" stroke={C.accent} strokeWidth={2.6} />
            <line x1={X(BD, n50)} y1={Y(BD, 0.5)} x2={X(BD, n50)} y2={BD.b} stroke={C.navy} strokeWidth={1} strokeDasharray="3 3" />
            <circle cx={X(BD, n)} cy={Y(BD, p)} r={6} fill={C.accent} stroke="#fff" strokeWidth={2} />
            <text x={X(BD, n) + (n > 55 ? -10 : 10)} y={Y(BD, p) + (p > 0.85 ? 18 : -8)} fontSize={13} fill={C.navy} fontWeight={700} textAnchor={n > 55 ? 'end' : 'start'}>{`${n} 人：${pct(p)}`}</text>
          </g>
        ) : (
          <text x={(BD.l + BD.r) / 2} y={(BD.t + BD.b) / 2 - 24} fontSize={15} fill={C.muted} textAnchor="middle">先猜答案，按「揭曉答案」才會畫出機率曲線</text>
        )}
      </g>
    );
  },
  readout: (v) => {
    const n = Math.round(v.n);
    const rev = v.rev === 1;
    return [
      { label: '班上人數', value: `${n} 人` },
      { label: '任選兩人的配對數', value: `C(${n}, 2) = ${(n * (n - 1)) / 2} 對` },
      { label: '至少兩人同天生日的機率', value: rev ? `1 − ⟦365 × 364 × … × ${365 - n + 1}|365ⁿ⟧ ≈ ${pct(pShared(n))}` : '揭曉後顯示', strong: true },
    ];
  },
  onDrag: (px, py, v, start) => {
    if (!start || py > CAL.y + 10 * CAL.cell + 6) return null;
    return { sd: (Math.round(v.sd) % 999) + 1 };
  },
  dragHint: '點月曆換一班重新抽生日',
  mistakes: [
    '把「有人跟我同一天」和「任兩人同一天」搞混。前者 23 人只有約 6%，後者約 51%。',
    '直接算「至少兩人同天」的情況，分成兩人、三人、兩組……越算越亂。用餘事件「全部不同天」一次算完。',
    '分母寫成 365 × 364 × …。每個人都有 365 種生日，樣本空間是 365ⁿ。',
  ],
  faq: [
    { q: '生日問題的答案為什麼是 23 人？', a: 'P(有人同天) = 1 − ⟦365 × 364 × … × (365 − n + 1)|365ⁿ⟧，n = 22 時約 47.6%，n = 23 時約 50.7%，所以 23 人就超過一半。' },
    { q: '為什麼直覺會猜錯？', a: '直覺想的是「有人跟我同天」，但題目問的是任兩人。23 個人可以組成 253 對，每一對都可能同天，配對數比人數多很多。' },
  ],
};

/* ═════════ 排列組合：取捨原理（點選） ═════════ */

const VC = { A: [125, 162], B: [215, 162], C: [170, 242], r: 82 } as const;
const TERMS = [
  { key: 'tA', label: 'n(A)', val: 50, sign: 1, sets: ['A'] },
  { key: 'tB', label: 'n(B)', val: 33, sign: 1, sets: ['B'] },
  { key: 'tC', label: 'n(C)', val: 20, sign: 1, sets: ['C'] },
  { key: 'tAB', label: 'n(A ∩ B)', val: 16, sign: -1, sets: ['A', 'B'] },
  { key: 'tAC', label: 'n(A ∩ C)', val: 10, sign: -1, sets: ['A', 'C'] },
  { key: 'tBC', label: 'n(B ∩ C)', val: 6, sign: -1, sets: ['B', 'C'] },
  { key: 'tABC', label: 'n(A ∩ B ∩ C)', val: 3, sign: 1, sets: ['A', 'B', 'C'] },
];
/** 七個區塊：屬於哪些集合、有幾個數、標籤位置 */
const REGIONS = [
  { in: ['A'], n: 27, at: [92, 140] },
  { in: ['B'], n: 14, at: [248, 140] },
  { in: ['C'], n: 7, at: [170, 294] },
  { in: ['A', 'B'], n: 13, at: [170, 122] },
  { in: ['A', 'C'], n: 7, at: [122, 226] },
  { in: ['B', 'C'], n: 3, at: [218, 226] },
  { in: ['A', 'B', 'C'], n: 3, at: [170, 189] },
];
const BTN = { x: 352, y: 50, w: 172, h: 38, gap: 6 };
const tally = (v: Values, inSets: string[]) =>
  TERMS.reduce((s, t) => (v[t.key] === 1 && t.sets.every((x) => inSets.includes(x)) ? s + t.sign : s), 0);
const TALLY_COL: Record<number, string> = { 0: '#ffffff', 1: 'rgba(46,139,87,0.85)', 2: 'rgba(232,144,39,0.95)', 3: 'rgba(210,69,59,0.9)' };

const inclusion: ToolDef = {
  slug: 'inclusion-exclusion-venn',
  title: '取捨原理：每一區都只算一次',
  short: '點右邊的算式一項一項加減，看文氏圖每一區被算了幾次，全部變成 1 才算對。',
  book: '第二冊',
  chapter: '排列組合',
  track: '高一下',
  seoTitle: '取捨原理互動圖解｜三個集合 n(A ∪ B ∪ C) 為什麼要加回中間那塊',
  seoDescription:
    '用 1 到 100 中 2、3、5 的倍數當例子，點選 n(A)、n(A ∩ B) 等各項，文氏圖每一區即時顯示被算了幾次：先加三個、再扣兩兩交集、最後補回三者交集，每區剛好算一次。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '1 到 100 的整數中，是 2、3 或 5 的倍數的有幾個？',
  params: TERMS.map((t) => ({ key: t.key, label: t.label, min: 0, max: 1, step: 1, kind: 'toggle' as const, hidden: true })),
  steps: [
    { title: '三個集合', text: 'A：2 的倍數，B：3 的倍數，C：5 的倍數。每一區的小數字是那一區有幾個數。點右邊的算式開始。', values: { tA: 0, tB: 0, tC: 0, tAB: 0, tAC: 0, tBC: 0, tABC: 0 } },
    { title: '先把三個加起來', text: '50 + 33 + 20 = 103，比 100 還多。兩兩重疊的區被算了 2 次，正中間被算了 3 次。', values: { tA: 1, tB: 1, tC: 1, tAB: 0, tAC: 0, tBC: 0, tABC: 0 } },
    { title: '扣掉兩兩交集', text: '扣掉 16、10、6 之後是 71。兩兩重疊的區變回 1 次，但正中間被加 3 次又扣 3 次，變成 0 次。', values: { tA: 1, tB: 1, tC: 1, tAB: 1, tAC: 1, tBC: 1, tABC: 0 } },
    { title: '把中間補回來', text: '加回 n(A ∩ B ∩ C) = 3（30 的倍數），答案 74。現在每一區都剛好算一次。', values: { tA: 1, tB: 1, tC: 1, tAB: 1, tAC: 1, tBC: 1, tABC: 1 } },
    { title: '兩個集合的版本', text: '只看 A、B：n(A ∪ B) = n(A) + n(B) − n(A ∩ B) = 50 + 33 − 16 = 67。C 獨有的區還沒算，所以是 0。', values: { tA: 1, tB: 1, tC: 0, tAB: 1, tAC: 0, tBC: 0, tABC: 0 } },
  ],
  viewBox: [540, 400],
  render: (v) => {
    const total = TERMS.reduce((s, t) => (v[t.key] === 1 ? s + t.sign * t.val : s), 0);
    const allOne = REGIONS.every((r) => tally(v, r.in) === 1);
    return (
      <g>
        <text x={16} y={26} fontSize={15} fill={C.navy} fontWeight={700}>1 到 100 中 2、3 或 5 的倍數</text>
        {(['A', 'B', 'C'] as const).map((k) => (
          <g key={k}>
            <circle cx={VC[k][0]} cy={VC[k][1]} r={VC.r} fill={k === 'A' ? C.blueSoft : k === 'B' ? 'rgba(46,139,87,0.1)' : 'rgba(232,144,39,0.1)'} stroke={k === 'A' ? C.blue : k === 'B' ? C.green : C.accent} strokeWidth={2} />
          </g>
        ))}
        <text x={20} y={62} fontSize={14} fill={C.blue} fontWeight={700}>A：2 的倍數</text>
        <text x={320} y={62} fontSize={14} fill={C.green} fontWeight={700} textAnchor="end">B：3 的倍數</text>
        <text x={170} y={346} fontSize={14} fill={C.accent} fontWeight={700} textAnchor="middle">C：5 的倍數</text>
        {REGIONS.map((r) => {
          const t = tally(v, r.in);
          const col = TALLY_COL[t] ?? 'rgba(90,90,122,0.6)';
          return (
            <g key={r.in.join('')}>
              <circle cx={r.at[0]} cy={r.at[1]} r={14} fill={col} stroke={t === 0 ? C.muted : '#fff'} strokeWidth={1.5} />
              <text x={r.at[0]} y={r.at[1] + 5} fontSize={14} fontWeight={700} textAnchor="middle" fill={t === 0 ? C.muted : '#fff'}>{minus(String(t))}</text>
              <text x={r.at[0]} y={r.at[1] + 28} fontSize={10} fill={C.muted} textAnchor="middle">{r.n} 個</text>
            </g>
          );
        })}
        {/* 算式按鈕 */}
        <text x={BTN.x} y={BTN.y - 12} fontSize={13} fill={C.navy} fontWeight={700}>點算式加進來</text>
        {TERMS.map((t, i) => {
          const on = v[t.key] === 1;
          const y = BTN.y + i * (BTN.h + BTN.gap);
          return (
            <g key={t.key} style={{ cursor: 'pointer' }}>
              <rect x={BTN.x} y={y} width={BTN.w} height={BTN.h} rx={8} fill={on ? C.accentSoft : '#fff'} stroke={on ? C.accent : C.grid} strokeWidth={on ? 2 : 1.5} />
              <text x={BTN.x + 12} y={y + 24} fontSize={14} fill={on ? C.navy : C.muted} fontWeight={on ? 700 : 400}>
                {`${t.sign > 0 ? '+' : '−'} ${t.label}`}
              </text>
              <text x={BTN.x + BTN.w - 12} y={y + 24} fontSize={14} fill={on ? C.navy : C.muted} fontWeight={700} textAnchor="end">{t.val}</text>
            </g>
          );
        })}
        <text x={BTN.x} y={BTN.y + 7 * (BTN.h + BTN.gap) + 18} fontSize={15} fill={allOne ? C.green : C.navy} fontWeight={700}>
          {`合計 ${total}${allOne ? '，每區剛好一次' : ''}`}
        </text>
        <text x={16} y={374} fontSize={12} fill={C.muted}>圓圈裡的數字：這一區被算了幾次</text>
        <text x={16} y={392} fontSize={12} fill={C.muted}>綠 1 次、橘 2 次、紅 3 次</text>
      </g>
    );
  },
  readout: (v) => {
    const on = TERMS.filter((t) => v[t.key] === 1);
    const total = on.reduce((s, t) => s + t.sign * t.val, 0);
    const expr = on.length ? on.map((t, i) => `${i === 0 ? (t.sign < 0 ? '−' : '') : t.sign > 0 ? ' + ' : ' − '}${t.val}`).join('') : '還沒點任何一項';
    const bad = REGIONS.filter((r) => tally(v, r.in) !== 1);
    return [
      { label: '目前的算式', value: on.length ? `${expr} = ${total}` : expr, strong: true },
      { label: '每一區都只算一次了嗎', value: bad.length === 0 ? '是，答案 74' : `還有 ${bad.length} 區不是 1 次` },
    ];
  },
  onDrag: (px, py, v, start) => {
    if (!start || px < BTN.x || px > BTN.x + BTN.w) return null;
    const i = Math.floor((py - BTN.y) / (BTN.h + BTN.gap));
    if (i < 0 || i >= TERMS.length) return null;
    if (py - BTN.y - i * (BTN.h + BTN.gap) > BTN.h) return null;
    const key = TERMS[i].key;
    return { [key]: v[key] === 1 ? 0 : 1 };
  },
  dragHint: '點右邊的算式，加進來或拿掉',
  mistakes: [
    '只扣兩兩交集就停，答案 71。中間那塊被加 3 次又扣 3 次，變成沒算到，要補回 n(A ∩ B ∩ C)。',
    'n(A ∩ B) 算錯。2 和 3 的公倍數是 6 的倍數，1 到 100 有 16 個，不是 2 × 3 = 6 個。',
    '把 n(A ∩ B) 當成「只屬於 A 和 B」的區。n(A ∩ B) 包含正中間那塊，所以中間會被扣兩次以上。',
  ],
  faq: [
    { q: '三個集合的取捨原理公式是什麼？', a: 'n(A ∪ B ∪ C) = n(A) + n(B) + n(C) − n(A ∩ B) − n(A ∩ C) − n(B ∩ C) + n(A ∩ B ∩ C)。加單一、扣兩兩、加三個，讓每一區剛好被算一次。' },
    { q: '1 到 100 中是 2、3 或 5 的倍數有幾個？', a: '50 + 33 + 20 − 16 − 10 − 6 + 3 = 74 個。反過來，不是 2、3、5 任何一個倍數的有 100 − 74 = 26 個。' },
  ],
};

export const MATH_BOOK2_TOOLS: ToolDef[] = [lawCos, lawSines, arithSeries, induction, meanMedian, zScore, birthday, inclusion];
