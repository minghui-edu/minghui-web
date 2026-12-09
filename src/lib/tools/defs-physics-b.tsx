import type { ToolDef, Values } from './types';
import { C } from './types';
import { fx, clamp, X, Y, Handle, polyline, type Frame } from './defs-math-chapters';
import { T, r1, rad, deg, rev } from './defs-earth';
import { Arrow, waveColor, rng } from './defs-physics-a';

/* 物理互動圖解（二）：選修物理Ⅱ 力學二與熱學、選修物理Ⅲ 波動、光及聲音，各 5 支。 */

const P2 = '選修物理Ⅱ';
const P3 = '選修物理Ⅲ';
const EXAM = '分科測驗';

/* ═════════ 選修物理Ⅱ 1：彈簧簡諧運動 ═════════ */

const SH: Frame = { l: 60, r: 520, t: 150, b: 270, x0: 0, x1: 2, y0: -0.25, y1: 0.25 };
const SX = { wall: 40, eq: 260, s: 500 };

const shm: ToolDef = {
  subject: '物理',
  slug: 'simple-harmonic-motion-spring-mass-period',
  title: '彈簧振子：週期只看質量和彈力常數',
  short: '拖木塊拉開彈簧再按播放，看位置隨時間畫出餘弦曲線、動能和位能互換。改振幅週期不變，質量變 4 倍週期才變 2 倍。',
  book: P2,
  chapter: '簡諧運動',
  track: EXAM,
  seoTitle: '簡諧運動互動圖解｜彈簧週期 T = 2π√(m/k)，振幅不影響週期，動能位能互換',
  seoDescription:
    '水平彈簧上的木塊做簡諧運動，位置隨時間呈餘弦曲線。拖動木塊改振幅、調整質量與彈力常數，看週期、最大速率與動能位能的變化。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '彈簧振子的質量變成 4 倍，週期變成幾倍？振幅拉大一倍呢？',
  guess: { prompt: '質量變 4 倍，週期變成？', options: ['2 倍', '4 倍', '一半', '不變'], answer: 0, reveal: 'rev' },
  params: [
    { key: 't', label: '時間（s）', min: 0, max: 2, step: 0.01, play: 6 },
    { key: 'A', label: '振幅（m）', min: 0.05, max: 0.2, step: 0.01, hidden: true },
    { key: 'm', label: '質量（kg）', min: 0.25, max: 4, step: 0.25 },
    { key: 'k', label: '彈力常數（N/m）', min: 10, max: 100, step: 5 },
    rev,
  ],
  steps: [
    { title: '先猜', text: '1 kg 木塊、k = 40 N/m，拉開 0.15 m 放手。先選答案。', values: { t: 0, A: 0.15, m: 1, k: 40, rev: 0 } },
    { title: '來回擺動', text: '放手後木塊來回振動，位置畫出來是餘弦曲線。週期 T = 2π√(⟦m|k⟧) ≈ 0.99 s。', values: { t: 1.2, A: 0.15, m: 1, k: 40, rev: 1 } },
    { title: '質量 4 倍，週期 2 倍', text: '週期正比於 √m，質量變 4 倍，週期變 2 倍。', values: { t: 2, A: 0.15, m: 4, k: 40, rev: 1 } },
    { title: '振幅不影響週期', text: '拉得比較開，回復力也比較大、跑得比較快，一來一回剛好抵消，週期不變。這叫等時性。', values: { t: 2, A: 0.08, m: 1, k: 40, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const w = Math.sqrt(v.k / v.m);
    const x = v.A * Math.cos(w * v.t);
    const bx = SX.eq + x * SX.s;
    const coils = 14;
    const pts: [number, number][] = [[SX.wall, 70]];
    for (let i = 1; i < coils; i++) pts.push([SX.wall + ((bx - 25 - SX.wall) * i) / coils, 70 + (i % 2 ? -12 : 12)]);
    pts.push([bx - 25, 70]);
    const curve: [number, number][] = [];
    for (let i = 0; i <= 200; i++) {
      const t = (i / 200) * v.t;
      curve.push([X(SH, t), Y(SH, v.A * Math.cos(w * t))]);
    }
    const KE = 0.5 * v.k * (v.A * v.A - x * x);
    const PE = 0.5 * v.k * x * x;
    const E = 0.5 * v.k * v.A * v.A || 1;
    return (
      <g>
        <rect x={SX.wall - 10} y={30} width={10} height={70} fill={C.axis} />
        <line x1={SX.wall} y1={100} x2={520} y2={100} stroke={C.axis} />
        <polyline points={polyline(pts)} fill="none" stroke={C.navy} strokeWidth={2} />
        <line x1={SX.eq} y1={40} x2={SX.eq} y2={104} stroke={C.muted} strokeDasharray="3 3" />
        <T x={SX.eq} y={118} anchor="middle" size={10} color={C.muted}>
          平衡點
        </T>
        <rect x={r1(bx - 25)} y={48} width={50} height={50} fill={C.navyLight} />
        <Handle x={r1(bx)} y={73} />
        <line x1={SH.l} y1={r1(Y(SH, 0))} x2={SH.r} y2={r1(Y(SH, 0))} stroke={C.grid} />
        <line x1={SH.l} y1={SH.t} x2={SH.l} y2={SH.b} stroke={C.axis} />
        {[0.5, 1, 1.5, 2].map((k) => (
          <T key={k} x={X(SH, k)} y={SH.b + 14} anchor="middle" size={10} color={C.muted}>
            {k} s
          </T>
        ))}
        <polyline points={polyline(curve)} fill="none" stroke={C.blue} strokeWidth={2} />
        <rect x={430} y={20} width={100} height={70} rx={8} fill="#ffffff" stroke={C.grid} />
        <T x={438} y={38} size={10} color={C.green}>
          動能
        </T>
        <rect x={470} y={30} width={r1((KE / E) * 52)} height={10} fill={C.green} />
        <T x={438} y={60} size={10} color={C.accent}>
          位能
        </T>
        <rect x={470} y={52} width={r1((PE / E) * 52)} height={10} fill={C.accent} />
        <T x={438} y={82} size={10} color={C.muted}>
          總和不變
        </T>
      </g>
    );
  },
  readout: (v) => {
    const Tp = 2 * Math.PI * Math.sqrt(v.m / v.k);
    return [
      { label: '週期', value: v.rev ? `T = 2π√⟨⟦${fx(v.m, 2)}|${v.k}⟧⟩ ≈ ${fx(Tp, 2)} s` : '先猜再揭曉', strong: true },
      { label: '最大速率', value: `v = Aω = ${fx(v.A, 2)} × ${fx(Math.sqrt(v.k / v.m), 2)} ≈ ${fx(v.A * Math.sqrt(v.k / v.m), 2)} m/s（在平衡點）` },
      { label: '總能量', value: `⟦1|2⟧kA² = ${fx(0.5 * v.k * v.A * v.A, 3)} J` },
    ];
  },
  onDrag: (px) => ({ A: Math.round(clamp(Math.abs(px - SX.eq) / SX.s, 0.05, 0.2) * 100) / 100, t: 0 }),
  dragHint: '左右拖木塊改振幅，再按播放',
  mistakes: [
    '以為振幅越大週期越長。彈簧振子的週期 T = 2π√(⟦m|k⟧)，和振幅無關。',
    '以為在端點速度最大。端點速度為零、加速度最大；平衡點速度最大、加速度為零。',
    '把彈簧振子的週期公式用到單擺。單擺是 T = 2π√(⟦L|g⟧)，和擺錘質量無關。',
  ],
  faq: [
    { q: '為什麼叫簡諧運動？', a: '回復力和位移成正比、方向相反（F = −kx），運動方程式的解是正弦或餘弦函數，這種運動叫簡諧運動。' },
    { q: '鉛直掛著的彈簧週期一樣嗎？', a: '一樣。重力只改變平衡點的位置，不改變週期。' },
  ],
};

/* ═════════ 選修物理Ⅱ 2：一維碰撞 ═════════ */

const CO = { y: 120, s: 60, x0: 270 };

const collision: ToolDef = {
  subject: '物理',
  slug: 'one-dimensional-collision-elastic-inelastic-momentum',
  title: '碰撞：動量一定守恆，動能不一定',
  short: '按播放看兩台車相撞。切換彈性碰撞或黏在一起，比較撞前撞後的動量和動能。等質量彈性碰撞會交換速度。',
  book: P2,
  chapter: '動量與碰撞',
  track: EXAM,
  seoTitle: '一維碰撞互動圖解｜動量守恆，彈性碰撞動能守恆，完全非彈性碰撞黏在一起',
  seoDescription:
    '甲車以 4 m/s 撞向靜止的乙車。調整兩車質量、切換彈性碰撞與完全非彈性碰撞，播放碰撞過程，比較碰撞前後的速度、總動量與總動能。等質量彈性碰撞會交換速度。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '兩台一樣重的車，甲以 4 m/s 撞向靜止的乙，發生彈性碰撞。撞完兩台車的速度各是多少？',
  guess: { prompt: '等質量彈性碰撞，撞完會？', options: ['兩台一起以 2 m/s 前進', '甲停下，乙以 4 m/s 前進', '甲反彈，乙以 2 m/s 前進'], answer: 1, reveal: 'rev' },
  params: [
    { key: 't', label: '時間（0 是碰撞瞬間）', min: -1, max: 1, step: 0.02, play: 4 },
    { key: 'm1', label: '甲車質量（kg）', min: 1, max: 6, step: 1 },
    { key: 'm2', label: '乙車質量（kg）', min: 1, max: 6, step: 1 },
    { key: 'stick', label: '黏在一起（完全非彈性）', min: 0, max: 1, step: 1, kind: 'toggle' },
    rev,
  ],
  steps: [
    { title: '先猜', text: '甲、乙都是 2 kg，甲以 4 m/s 撞向靜止的乙，彈性碰撞。先選答案。', values: { t: -1, m1: 2, m2: 2, stick: 0, rev: 0 } },
    { title: '交換速度', text: '等質量的彈性碰撞，甲停下、乙以 4 m/s 前進，像撞球正面對撞。動量和動能都守恆。', values: { t: 1, m1: 2, m2: 2, stick: 0, rev: 1 } },
    { title: '黏在一起', text: '黏在一起時共同速度 = ⟦2 × 4|2 + 2⟧ = 2 m/s。動量守恆，但動能從 16 J 變 8 J，一半變成熱和形變。', values: { t: 1, m1: 2, m2: 2, stick: 1, rev: 1 } },
    { title: '輕撞重', text: '1 kg 彈性撞 5 kg，輕的反彈回來，重的慢慢往前。', values: { t: 1, m1: 1, m2: 5, stick: 0, rev: 1 } },
  ],
  viewBox: [540, 260],
  render: (v) => {
    const u = 4;
    let v1 = u;
    let v2 = 0;
    if (v.stick) {
      v1 = v2 = (v.m1 * u) / (v.m1 + v.m2);
    } else {
      v1 = ((v.m1 - v.m2) / (v.m1 + v.m2)) * u;
      v2 = ((2 * v.m1) / (v.m1 + v.m2)) * u;
    }
    const w1 = 30 + v.m1 * 6;
    const w2 = 30 + v.m2 * 6;
    const c1 = v.t < 0 ? CO.x0 + u * v.t * CO.s : CO.x0 + v1 * v.t * CO.s;
    const c2 = v.t < 0 ? CO.x0 : CO.x0 + v2 * v.t * CO.s;
    const after = v.t >= 0;
    return (
      <g>
        <line x1={10} y1={CO.y + 30} x2={530} y2={CO.y + 30} stroke={C.axis} />
        <rect x={r1(c1 - w1)} y={CO.y - 10} width={w1} height={40} rx={6} fill={C.blue} />
        <T x={c1 - w1 / 2} y={CO.y + 15} anchor="middle" color="#ffffff" bold>
          甲 {v.m1}
        </T>
        <rect x={r1(c2)} y={CO.y - 10} width={w2} height={40} rx={6} fill={C.accent} />
        <T x={c2 + w2 / 2} y={CO.y + 15} anchor="middle" color="#ffffff" bold>
          乙 {v.m2}
        </T>
        {(after ? v1 : u) !== 0 && <Arrow x1={c1 - w1 / 2} y1={CO.y - 22} x2={c1 - w1 / 2 + (after ? v1 : u) * 14} y2={CO.y - 22} col={C.blue} label={`${fx(after ? v1 : u, 2)} m/s`} />}
        {after && v2 !== 0 && <Arrow x1={c2 + w2 / 2} y1={CO.y - 40} x2={c2 + w2 / 2 + v2 * 14} y2={CO.y - 40} col={C.accent} label={`${fx(v2, 2)} m/s`} />}
        <rect x={20} y={190} width={500} height={56} rx={8} fill="#ffffff" stroke={C.grid} />
        <T x={30} y={212} size={12} bold>
          總動量：撞前 {v.m1 * u}，撞後 {fx(v.m1 * v1 + v.m2 * v2, 2)} kg·m/s
        </T>
        <T x={30} y={236} size={12} color={v.stick ? C.red : C.green} bold>
          總動能：撞前 {fx(0.5 * v.m1 * u * u, 2)} J，撞後 {fx(0.5 * v.m1 * v1 * v1 + 0.5 * v.m2 * v2 * v2, 2)} J
        </T>
      </g>
    );
  },
  readout: (v) => {
    const u = 4;
    const v1 = v.stick ? (v.m1 * u) / (v.m1 + v.m2) : ((v.m1 - v.m2) / (v.m1 + v.m2)) * u;
    const v2 = v.stick ? v1 : ((2 * v.m1) / (v.m1 + v.m2)) * u;
    return [
      { label: '撞後速度', value: v.stick ? `一起 ${fx(v1, 2)} m/s` : `甲 ${fx(v1, 2)} m/s、乙 ${fx(v2, 2)} m/s`, strong: true },
      { label: '動能損失', value: `${fx(0.5 * v.m1 * u * u - 0.5 * v.m1 * v1 * v1 - 0.5 * v.m2 * v2 * v2, 2)} J` },
      { label: '等質量彈性碰撞', value: v.rev ? '甲停下、乙以 4 m/s 前進（交換速度）' : '先猜再揭曉', strong: true },
    ];
  },
  mistakes: [
    '以為非彈性碰撞動量不守恆。只要沒有外力，任何碰撞動量都守恆；不守恆的是動能。',
    '速度忘了帶正負號。反彈的速度是負的，算動量時要帶進去。',
    '以為黏在一起損失的動能最少。完全非彈性碰撞損失的動能最多。',
  ],
  faq: [
    { q: '彈性碰撞的速度公式怎麼來？', a: '同時用動量守恆和動能守恆兩個式子解，得 v₁′ = ⟦m₁ − m₂|m₁ + m₂⟧u、v₂′ = ⟦2m₁|m₁ + m₂⟧u。' },
    { q: '恢復係數是什麼？', a: '分離速率除以接近速率。彈性碰撞是 1，黏在一起是 0，一般碰撞介於兩者之間。' },
  ],
};

/* ═════════ 選修物理Ⅱ 3：牛頓大砲與軌道 ═════════ */

const OR = { cx: 230, cy: 160, s: 95, Re: 0.83 };
function orbit(k: number, tmax: number) {
  let x = 0;
  let y = 1;
  let vx = k;
  let vy = 0;
  const dt = 0.004;
  const n = Math.round(tmax / dt);
  const pts: [number, number][] = [[x, y]];
  let crashed = false;
  for (let i = 0; i < n; i++) {
    const r3 = Math.pow(x * x + y * y, 1.5);
    vx -= (x / r3) * dt * 0.5;
    vy -= (y / r3) * dt * 0.5;
    x += vx * dt;
    y += vy * dt;
    const r3b = Math.pow(x * x + y * y, 1.5);
    vx -= (x / r3b) * dt * 0.5;
    vy -= (y / r3b) * dt * 0.5;
    if (i % 8 === 7) pts.push([x, y]);
    if (x * x + y * y < OR.Re * OR.Re) {
      crashed = true;
      break;
    }
    if (x * x + y * y > 20) break;
  }
  return { pts, x, y, crashed };
}

const cannon: ToolDef = {
  subject: '物理',
  slug: 'newton-cannon-orbital-escape-velocity',
  title: '牛頓大砲：丟多快就不會掉下來',
  short: '從高山上水平發射砲彈，拉發射速度：太慢掉回地面，剛好繞圓，更快變橢圓，√2 倍就逃走。按播放看軌道。',
  book: P2,
  chapter: '萬有引力',
  track: EXAM,
  seoTitle: '牛頓大砲互動圖解｜圓周軌道速度、橢圓軌道與脫離速度為圓周速度的 √2 倍',
  seoDescription:
    '從高山上水平發射砲彈，速度不夠會掉回地面，等於圓周速度時繞地球做圓周運動，再快變成橢圓，達到圓周速度的 √2 倍就脫離地球。拉動發射速度並播放，看軌道形狀與能量。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '發射速度是圓周軌道速度的 √2 倍（約 1.41 倍），砲彈會繞圓、變橢圓，還是離開地球？',
  guess: { prompt: '發射速度是圓周速度的 √2 倍，會？', options: ['繞圓', '更扁的橢圓，還會回來', '脫離地球一去不回'], answer: 2, reveal: 'rev' },
  params: [
    { key: 't', label: '時間', min: 0, max: 14, step: 0.1, play: 8 },
    { key: 'k', label: '發射速度（圓周速度的幾倍）', min: 0.5, max: 1.5, step: 0.01 },
    rev,
  ],
  steps: [
    { title: '先猜', text: '從高山頂水平發射。速度用「繞圓所需速度」當 1。先選答案。', values: { t: 0, k: 1, rev: 0 } },
    { title: '太慢：掉下來', text: '0.7 倍時，重力把它拉彎得比地表彎得快，撞回地面。', values: { t: 14, k: 0.7, rev: 1 } },
    { title: '剛好：繞圓', text: '1 倍時，往下掉的量剛好等於地表彎下去的量，一直掉卻一直掉不到，這就是人造衛星。', values: { t: 14, k: 1, rev: 1 } },
    { title: '再快：橢圓', text: '1.2 倍時軌道變成橢圓，發射點是近地點，會繞回來。', values: { t: 14, k: 1.2, rev: 1 } },
    { title: '√2 倍：脫離', text: '動能等於引力位能的大小時，總力學能為零，砲彈一去不回。脫離速度是圓周速度的 √2 倍。', values: { t: 14, k: 1.42, rev: 1 } },
  ],
  viewBox: [540, 330],
  render: (v) => {
    const o = orbit(v.k, v.t);
    const P = (x: number, y: number) => [OR.cx + x * OR.s, OR.cy - y * OR.s] as [number, number];
    const [bx, by] = P(o.x, o.y);
    return (
      <g>
        <defs>
          <clipPath id="or-clip">
            <rect x={0} y={0} width={540} height={330} />
          </clipPath>
        </defs>
        <circle cx={OR.cx} cy={OR.cy} r={r1(OR.Re * OR.s)} fill="#5b9bd5" />
        <path d={`M ${OR.cx - 14} ${r1(OR.cy - OR.Re * OR.s + 2)} L ${OR.cx} ${r1(OR.cy - OR.s)} L ${OR.cx + 14} ${r1(OR.cy - OR.Re * OR.s + 2)} Z`} fill="#8a6d4a" />
        <circle cx={OR.cx} cy={r1(OR.cy - OR.s)} r={r1(OR.s)} fill="none" stroke={C.grid} strokeDasharray="4 4" />
        <polyline points={polyline(o.pts.map(([x, y]) => P(x, y)))} fill="none" stroke={C.accent} strokeWidth={2} clipPath="url(#or-clip)" />
        <circle cx={r1(bx)} cy={r1(by)} r={6} fill={C.red} />
        <T x={420} y={40} size={12} bold>
          {v.k < 0.999 ? '會掉回地面' : v.k < 1.005 ? '圓周軌道' : v.k < 1.414 ? '橢圓軌道' : '脫離地球'}
        </T>
        {o.crashed && (
          <T x={bx + 10} y={by} size={12} color={C.red} bold>
            撞地
          </T>
        )}
      </g>
    );
  },
  readout: (v) => {
    const KE = 0.5 * v.k * v.k;
    const E = KE - 1;
    return [
      { label: '總力學能（圓周時動能 = ⟦1|2⟧）', value: `動能 ${fx(KE, 3)}、位能 −1，總和 ${fx(E, 3)}`, strong: true },
      { label: '軌道', value: E < -0.001 ? '總能量為負，被地球束縛' : '總能量不為負，脫離地球' },
      { label: '√2 倍時', value: v.rev ? '總能量剛好為零，脫離地球' : '先猜再揭曉', strong: true },
    ];
  },
  mistakes: [
    '以為衛星不掉下來是因為太空中沒有重力。衛星一直在往下掉，只是速度夠快，地表彎下去跟它掉的一樣多。',
    '以為脫離速度是圓周速度的 2 倍。是 √2 倍：⟦1|2⟧mv² = ⟦GMm|r⟧。',
    '以為橢圓軌道上速度不變。近地點最快、遠地點最慢（克卜勒第二定律）。',
  ],
  faq: [
    { q: '地表的圓周速度和脫離速度是多少？', a: '貼著地表的圓周速度約 7.9 km/s（第一宇宙速度），脫離速度約 11.2 km/s（第二宇宙速度）。' },
    { q: '為什麼總能量為負就跑不掉？', a: '引力位能取無窮遠為零，越近越負。總能量為負時，跑到無窮遠需要的動能是負的，不可能，所以會被拉回來。' },
  ],
};

/* ═════════ 選修物理Ⅱ 4：氣體動力論 ═════════ */

const GB = { l: 40, t: 40, h: 200, maxW: 320 };
const PARTS = (() => {
  const r = rng(99);
  return Array.from({ length: 36 }, () => ({ x: r(), y: r(), a: r() * Math.PI * 2, s: 0.6 + r() * 0.8 }));
})();
const tri = (u: number, L: number) => {
  const m = ((u % (2 * L)) + 2 * L) % (2 * L);
  return m <= L ? m : 2 * L - m;
};

const gas: ToolDef = {
  subject: '物理',
  slug: 'ideal-gas-kinetic-theory-pressure-volume-temperature',
  title: '氣體動力論：分子撞牆就是壓力',
  short: '按播放看氣體分子亂撞，拖活塞壓縮體積、拉溫度讓分子變快。PV = nRT 的每一項都看得到。先猜再揭曉。',
  book: P2,
  chapter: '熱學',
  track: EXAM,
  seoTitle: '氣體動力論互動圖解｜分子撞牆產生壓力，PV = nRT，溫度決定分子平均動能',
  seoDescription:
    '容器中的氣體分子不停碰撞器壁，撞得越頻繁、越用力，壓力越大。拖動活塞改變體積、調整溫度改變分子速率，看壓力怎麼變，對照理想氣體方程式 PV = nRT。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '溫度不變，把活塞往內推，體積變一半，壓力變幾倍？為什麼？',
  guess: { prompt: '溫度不變、體積變一半，壓力變成？', options: ['2 倍', '一半', '4 倍', '不變'], answer: 0, reveal: 'rev' },
  params: [
    { key: 't', label: '時間', min: 0, max: 10, step: 0.02, play: 10 },
    { key: 'V', label: '體積（相對）', min: 0.3, max: 1, step: 0.05, hidden: true },
    { key: 'Tk', label: '溫度（K）', min: 150, max: 600, step: 30 },
    rev,
  ],
  steps: [
    { title: '先猜', text: '300 K、體積 1。分子到處亂撞，每撞一次牆就推牆一下。先選答案。', values: { t: 0, V: 1, Tk: 300, rev: 0 } },
    { title: '體積一半', text: '分子跑到牆的距離變短、撞牆變頻繁，單位面積受力變 2 倍：PV = 定值（波以耳定律）。', values: { t: 4, V: 0.5, Tk: 300, rev: 1 } },
    { title: '溫度加倍', text: '溫度是分子平均動能的量度。600 K 時分子平均動能變 2 倍，速率變 √2 倍，壓力也變 2 倍。', values: { t: 4, V: 1, Tk: 600, rev: 1 } },
  ],
  viewBox: [540, 290],
  render: (v) => {
    const W = GB.maxW * v.V;
    const sp = Math.sqrt(v.Tk / 300) * 0.35;
    const P = (v.Tk / 300) / v.V;
    return (
      <g>
        <rect x={GB.l} y={GB.t} width={GB.maxW + 30} height={GB.h} fill="none" stroke={C.axis} strokeWidth={3} />
        <rect x={GB.l} y={GB.t} width={r1(W)} height={GB.h} fill={`rgba(232,144,39,${r1(0.05 + (v.Tk / 600) * 0.15)})`} />
        {PARTS.map((p, i) => {
          const x = GB.l + 6 + tri(p.x * W + Math.cos(p.a) * p.s * sp * v.t * 100, W - 12);
          const y = GB.t + 6 + tri(p.y * GB.h + Math.sin(p.a) * p.s * sp * v.t * 100, GB.h - 12);
          return <circle key={i} cx={r1(x)} cy={r1(y)} r={4} fill={C.blue} />;
        })}
        <rect x={r1(GB.l + W)} y={GB.t} width={12} height={GB.h} fill={C.navyLight} style={{ cursor: 'grab' }} />
        <rect x={r1(GB.l + W + 12)} y={GB.t + GB.h / 2 - 5} width={r1(GB.maxW + 30 - W)} height={10} fill={C.muted} />
        <Handle x={r1(GB.l + W + 6)} y={GB.t + GB.h / 2} />
        <rect x={410} y={50} width={120} height={150} rx={10} fill="#ffffff" stroke={C.grid} />
        <T x={420} y={72} size={12} bold>
          壓力（相對）
        </T>
        <rect x={430} y={r1(190 - Math.min(P, 4) * 28)} width={30} height={r1(Math.min(P, 4) * 28)} fill={C.red} />
        <T x={470} y={185} size={14} color={C.red} bold>
          {fx(P, 2)}
        </T>
        <T x={GB.l} y={270} size={11} color={C.muted}>
          拖深色活塞改體積
        </T>
      </g>
    );
  },
  readout: (v) => {
    const P = (v.Tk / 300) / v.V;
    return [
      { label: '壓力（以 300 K、體積 1 為 1）', value: `P = ⟦${v.Tk} ÷ 300|${fx(v.V, 2)}⟧ = ${fx(P, 2)}`, strong: true },
      { label: '分子平均動能', value: `正比於溫度：300 K 的 ${fx(v.Tk / 300, 2)} 倍` },
      { label: '體積一半', value: v.rev ? '壓力 2 倍：撞牆更頻繁' : '先猜再揭曉', strong: true },
    ];
  },
  onDrag: (px) => ({ V: Math.round(clamp((px - GB.l) / GB.maxW, 0.3, 1) * 20) / 20 }),
  dragHint: '拖活塞改體積，按播放看分子運動',
  mistakes: [
    '溫度用攝氏代入 PV = nRT。氣體定律的溫度一定要用絕對溫度（K）。',
    '以為溫度變 2 倍分子速率也變 2 倍。平均動能正比於溫度，方均根速率正比於 √T。',
    '以為壓力來自分子之間互相推擠。理想氣體分子間沒有作用力，壓力來自分子撞擊器壁的動量變化。',
  ],
  faq: [
    { q: '理想氣體方程式怎麼記？', a: 'PV = nRT：n 是莫耳數，R ≈ 8.31 J/(mol·K)。溫度不變時 PV 定值，體積不變時 P 正比於 T。' },
    { q: '溫度到底是什麼？', a: '從分子角度看，絕對溫度正比於分子的平均移動動能：⟦3|2⟧kT。' },
  ],
};

/* ═════════ 選修物理Ⅱ 5：力矩平衡 ═════════ */

const TB = { cx: 270, y: 150, s: 50 };

const torque: ToolDef = {
  subject: '物理',
  slug: 'torque-balance-seesaw-lever',
  title: '力矩平衡：蹺蹺板要坐哪裡',
  short: '左右拖兩個砝碼的位置、調質量，看力矩誰大、蹺蹺板往哪邊倒。質量乘距離相等就平衡。先猜再揭曉。',
  book: P2,
  chapter: '靜力平衡',
  track: EXAM,
  seoTitle: '力矩平衡互動圖解｜力矩 = 力 × 力臂，蹺蹺板與槓桿的平衡條件',
  seoDescription:
    '在蹺蹺板兩側放砝碼，拖動位置與調整質量，看順時針與逆時針力矩的大小、蹺蹺板往哪邊傾斜。兩邊力矩相等時達到轉動平衡。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '左邊 3 kg 放在離支點 2 m 處，右邊 2 kg 要放在離支點多遠才平衡？',
  guess: { prompt: '左 3 kg 在 2 m，右 2 kg 要放多遠？', options: ['2 m', '3 m', '4 m', '6 m'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'xl', label: '左邊距離（m）', min: 0.5, max: 4, step: 0.5, hidden: true },
    { key: 'xr', label: '右邊距離（m）', min: 0.5, max: 4, step: 0.5, hidden: true },
    { key: 'ml', label: '左邊質量（kg）', min: 1, max: 6, step: 1 },
    { key: 'mr', label: '右邊質量（kg）', min: 1, max: 6, step: 1 },
    rev,
  ],
  steps: [
    { title: '先猜', text: '左邊 3 kg 在 2 m 處，右邊 2 kg 先放 2 m，蹺蹺板往左倒。先選答案，再拖右邊砝碼試試。', values: { xl: 2, xr: 2, ml: 3, mr: 2, rev: 0 } },
    { title: '平衡', text: '3 × 2 = 2 × 3，右邊放 3 m 時兩邊力矩都是 60 N·m，平衡。輕的人要坐遠一點。', values: { xl: 2, xr: 3, ml: 3, mr: 2, rev: 1 } },
    { title: '槓桿省力', text: '右邊 1 kg 放 4 m，可以撐起左邊 4 kg 放 1 m。力臂長 4 倍，力只要四分之一。', values: { xl: 1, xr: 4, ml: 4, mr: 1, rev: 1 } },
  ],
  viewBox: [540, 280],
  render: (v) => {
    const tl = v.ml * 10 * v.xl;
    const tr = v.mr * 10 * v.xr;
    const ang = clamp((tr - tl) * 0.15, -14, 14);
    const c = Math.cos(rad(ang));
    const s = Math.sin(rad(ang));
    const P = (d: number) => [TB.cx + d * TB.s * c, TB.y + d * TB.s * s] as const;
    const [lx, ly] = P(-v.xl);
    const [rx, ry] = P(v.xr);
    const [ex1, ey1] = P(-4.5);
    const [ex2, ey2] = P(4.5);
    const box = (x: number, y: number, m: number, col: string) => {
      const h = 16 + m * 4;
      return (
        <g>
          <rect x={r1(x - 16)} y={r1(y - h - 4)} width={32} height={h} fill={col} />
          <T x={x} y={y - h / 2} anchor="middle" color="#ffffff" size={11} bold>
            {m}kg
          </T>
        </g>
      );
    };
    return (
      <g>
        <polygon points={`${TB.cx},${TB.y + 4} ${TB.cx - 22},${TB.y + 50} ${TB.cx + 22},${TB.y + 50}`} fill={C.axis} />
        <line x1={0} y1={TB.y + 50} x2={540} y2={TB.y + 50} stroke={C.axis} />
        <line x1={r1(ex1)} y1={r1(ey1)} x2={r1(ex2)} y2={r1(ey2)} stroke="#8a6d4a" strokeWidth={8} />
        {[-4, -3, -2, -1, 1, 2, 3, 4].map((d) => {
          const [x, y] = P(d);
          return (
            <T key={d} x={x} y={y + 20} anchor="middle" size={10} color={C.muted}>
              {Math.abs(d)}
            </T>
          );
        })}
        {box(lx, ly, v.ml, C.blue)}
        {box(rx, ry, v.mr, C.accent)}
        <Handle x={r1(lx)} y={r1(ly)} />
        <Handle x={r1(rx)} y={r1(ry)} />
        <T x={20} y={250} size={12} color={C.blue} bold>
          逆時針力矩 {v.ml} × 10 × {v.xl} = {fx(tl, 0)} N·m
        </T>
        <T x={520} y={250} anchor="end" size={12} color={C.accent} bold>
          順時針力矩 {v.mr} × 10 × {v.xr} = {fx(tr, 0)} N·m
        </T>
      </g>
    );
  },
  readout: (v) => {
    const tl = v.ml * 10 * v.xl;
    const tr = v.mr * 10 * v.xr;
    return [
      { label: '結果', value: tl === tr ? '平衡' : tl > tr ? '往左邊倒' : '往右邊倒', strong: true },
      { label: '平衡條件', value: `${v.ml} × ${v.xl} ${tl === tr ? '=' : tl > tr ? '>' : '<'} ${v.mr} × ${v.xr}` },
      { label: '右邊要放', value: v.rev ? `⟦${v.ml} × ${v.xl}|${v.mr}⟧ = ${fx((v.ml * v.xl) / v.mr, 2)} m` : '先猜再揭曉', strong: true },
    ];
  },
  onDrag: (px, _py, v, start): Values | null => {
    const d = (px - TB.cx) / TB.s;
    if (start) return { _g: d < 0 ? 0 : 1 };
    const val = Math.round(clamp(Math.abs(d), 0.5, 4) * 2) / 2;
    return v._g === 0 ? { xl: val } : { xr: val };
  },
  dragHint: '左右拖兩個砝碼改位置',
  mistakes: [
    '只比較重量不比較距離。轉動效果看力矩：力 × 力臂。',
    '力臂量到力的作用點就好。力臂是支點到力的作用線的垂直距離。',
    '以為力矩平衡就一定靜止。力矩平衡只保證不轉動，還要合力為零才會完全靜力平衡。',
  ],
  faq: [
    { q: '靜力平衡要滿足哪兩個條件？', a: '合力為零（不移動）和合力矩為零（不轉動）。' },
    { q: '支點的力要算力矩嗎？', a: '以支點為轉軸時，支點的力力臂為零，力矩為零，不用算。選轉軸時常選在未知力所在的位置。' },
  ],
};

/* ═════════ 選修物理Ⅲ 1：弦上駐波 ═════════ */

const SW: Frame = { l: 50, r: 490, t: 50, b: 190, x0: 0, x1: 1, y0: -1.2, y1: 1.2 };

const standing: ToolDef = {
  subject: '物理',
  slug: 'standing-waves-string-harmonics-nodes',
  title: '弦上駐波：第 n 諧音有幾個波節',
  short: '點弦上的位置或拉諧音數，看駐波怎麼振動、波節和波腹在哪。頻率是基音的整數倍。先猜再揭曉。',
  book: P3,
  chapter: '波動',
  track: EXAM,
  seoTitle: '弦上駐波互動圖解｜兩端固定 L = nλ/2，第 n 諧音頻率 f = nv/2L，波節與波腹',
  seoDescription:
    '兩端固定的弦只能形成弦長是半波長整數倍的駐波。播放振動、切換諧音數，看波節、波腹、波長與頻率。第 n 諧音頻率是基音的 n 倍。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '弦長 0.6 m、波速 120 m/s。基音頻率是多少？第 3 諧音有幾個波節（含兩端）？',
  guess: { prompt: '第 3 諧音有幾個波節（含兩端）？', options: ['3 個', '4 個', '5 個', '6 個'], answer: 1, reveal: 'rev' },
  params: [
    { key: 't', label: '時間', min: 0, max: 4, step: 0.01, play: 8 },
    { key: 'n', label: '第幾諧音', min: 1, max: 6, step: 1, smooth: false },
    rev,
  ],
  steps: [
    { title: '先猜', text: '弦長 0.6 m、波速 120 m/s。先看基音：只有一個波腹在中間。先選答案。', values: { t: 0, n: 1, rev: 0 } },
    { title: '第 3 諧音', text: '弦上有 3 個「半波長」，波節 4 個（含兩端）、波腹 3 個。λ = ⟦2L|3⟧ = 0.4 m。', values: { t: 0, n: 3, rev: 1 } },
    { title: '頻率是整數倍', text: 'f = ⟦nv|2L⟧ = n × 100 Hz。第 3 諧音 300 Hz，是基音的 3 倍。', values: { t: 1, n: 3, rev: 1 } },
    { title: '波節不動', text: '按播放，波節一直不動，波腹振幅最大。駐波的能量不往前傳。', values: { t: 2, n: 4, rev: 1 } },
  ],
  viewBox: [540, 260],
  render: (v) => {
    const ph = Math.cos(v.t * 2 * Math.PI * 1.2 * Math.sqrt(v.n));
    const wave = (k: number) => {
      const o: [number, number][] = [];
      for (let i = 0; i <= 200; i++) {
        const x = i / 200;
        o.push([X(SW, x), Y(SW, k * Math.sin(v.n * Math.PI * x))]);
      }
      return polyline(o);
    };
    return (
      <g>
        <polyline points={wave(1)} fill="none" stroke={C.grid} strokeWidth={1.5} />
        <polyline points={wave(-1)} fill="none" stroke={C.grid} strokeWidth={1.5} />
        <polyline points={wave(ph)} fill="none" stroke={C.blue} strokeWidth={3} />
        <rect x={SW.l - 12} y={90} width={12} height={60} fill={C.axis} />
        <rect x={SW.r} y={90} width={12} height={60} fill={C.axis} />
        {Array.from({ length: v.n + 1 }, (_, i) => (
          <g key={i}>
            <circle cx={r1(X(SW, i / v.n))} cy={r1(Y(SW, 0))} r={6} fill={v.rev ? C.red : C.muted} />
            {v.rev === 1 && (
              <T x={X(SW, i / v.n)} y={Y(SW, 0) + 24} anchor="middle" size={10} color={C.red}>
                節
              </T>
            )}
          </g>
        ))}
        {v.rev === 1 &&
          Array.from({ length: v.n }, (_, i) => (
            <T key={i} x={X(SW, (i + 0.5) / v.n)} y={Y(SW, 1.1) - 4} anchor="middle" size={10} color={C.green}>
              腹
            </T>
          ))}
        <T x={SW.l} y={236} size={12} color={C.muted}>
          點弦上任一處可換諧音
        </T>
      </g>
    );
  },
  readout: (v) => [
    { label: '波長', value: `λ = ⟦2 × 0.6|${v.n}⟧ = ${fx(1.2 / v.n, 3)} m` },
    { label: '頻率', value: `f = ⟦${v.n} × 120|2 × 0.6⟧ = ${v.n * 100} Hz`, strong: true },
    { label: '波節（含兩端）', value: v.rev ? `${v.n + 1} 個，波腹 ${v.n} 個` : '先猜再揭曉', strong: true },
  ],
  onDrag: (px, _py, v, start): Values | null => {
    if (!start) return null;
    if (px < SW.l || px > SW.r) return null;
    return { n: (v.n % 6) + 1 };
  },
  dragHint: '按播放看振動；點弦換下一個諧音',
  mistakes: [
    '以為弦長等於一個波長。兩端固定時弦長是半波長的整數倍：L = ⟦nλ|2⟧。',
    '以為改變諧音波速也會變。波速由弦的張力和線密度決定，改變的是波長與頻率。',
    '把波節數和諧音數搞混。第 n 諧音有 n + 1 個波節（含兩端）、n 個波腹。',
  ],
  faq: [
    { q: '弦上波速怎麼算？', a: 'v = √⟨⟦F|μ⟧⟩，F 是張力、μ 是線密度。吉他弦轉緊（張力變大），波速變大、音調變高。' },
    { q: '駐波是怎麼形成的？', a: '往右的波和在端點反射回來的波疊加，形成位置固定的波節和波腹。' },
  ],
};

/* ═════════ 選修物理Ⅲ 2：雙狹縫干涉 ═════════ */

const DS: Frame = { l: 320, r: 520, t: 30, b: 250, x0: 0, x1: 1, y0: -12, y1: 12 };

const doubleSlit: ToolDef = {
  subject: '物理',
  slug: 'double-slit-interference-fringe-spacing',
  title: '雙狹縫干涉：亮紋間距 Δy = λL/d',
  short: '拉波長和狹縫間距，看屏幕上的亮暗紋怎麼變。紅光條紋比藍光寬，狹縫越近條紋越寬。先猜再揭曉。',
  book: P3,
  chapter: '物理光學',
  track: EXAM,
  seoTitle: '雙狹縫干涉互動圖解｜亮紋間距 Δy = λL/d，波長越長、縫距越小條紋越寬',
  seoDescription:
    '單色光通過雙狹縫在屏幕上形成等間距的亮暗紋，亮紋間距 Δy = λL/d。拖動波長與狹縫間距，看條紋顏色、間距與光強度分布。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '雙狹縫間距 0.2 mm、屏幕距離 1 m，用 600 nm 的光。亮紋間距多少？狹縫間距縮小一半呢？',
  guess: { prompt: '狹縫間距縮小一半，亮紋間距？', options: ['變 2 倍', '變一半', '不變', '變 4 倍'], answer: 0, reveal: 'rev' },
  params: [
    { key: 'lam', label: '波長（nm）', min: 400, max: 700, step: 10 },
    { key: 'd', label: '狹縫間距（mm）', min: 0.1, max: 0.5, step: 0.05 },
    rev,
  ],
  steps: [
    { title: '先猜', text: '600 nm 橙紅光、縫距 0.2 mm、屏幕 1 m 外。先選答案。', values: { lam: 600, d: 0.2, rev: 0 } },
    { title: '亮紋間距', text: 'Δy = ⟦λL|d⟧ = ⟦600 × 10⁻⁹ × 1|0.2 × 10⁻³⟧ = 3 mm。', values: { lam: 600, d: 0.2, rev: 1 } },
    { title: '縫距一半', text: 'd 變 0.1 mm，間距變 6 mm，兩倍寬。', values: { lam: 600, d: 0.1, rev: 1 } },
    { title: '換藍光', text: '450 nm 的藍光波長比較短，條紋比較密。', values: { lam: 450, d: 0.2, rev: 1 } },
  ],
  viewBox: [540, 280],
  render: (v) => {
    const dy = (v.lam * 1e-9 * 1) / (v.d * 1e-3) * 1000;
    const col = waveColor(v.lam);
    const I = (y: number) => Math.pow(Math.cos((Math.PI * y) / dy), 2);
    const bars: { y: number; o: number }[] = [];
    for (let y = -12; y <= 12; y += 0.2) bars.push({ y, o: I(y) });
    const curve: [number, number][] = [];
    for (let y = -12; y <= 12; y += 0.1) curve.push([X(DS, 0.35 + I(y) * 0.6), Y(DS, y)]);
    const gap = 10 + v.d * 60;
    return (
      <g>
        <rect x={20} y={130} width={40} height={20} fill={col} opacity={0.6} />
        <T x={40} y={170} anchor="middle" size={11}>
          光源
        </T>
        <rect x={140} y={30} width={8} height={r1(140 - gap / 2 - 3)} fill={C.navy} />
        <rect x={140} y={r1(140 - gap / 2 + 3)} width={8} height={r1(gap - 6)} fill={C.navy} />
        <rect x={140} y={r1(140 + gap / 2 + 3)} width={8} height={r1(250 - 140 - gap / 2 - 3)} fill={C.navy} />
        {[-1, 1].map((sg) =>
          [20, 45, 70, 95, 120, 145].map((r) => (
            <path key={`${sg}${r}`} d={`M ${148 + r * 0.7} ${r1(140 + (sg * gap) / 2 - r)} A ${r} ${r} 0 0 1 ${148 + r * 0.7} ${r1(140 + (sg * gap) / 2 + r)}`} fill="none" stroke={col} strokeWidth={1} opacity={0.35} />
          )),
        )}
        <rect x={DS.l} y={DS.t} width={30} height={DS.b - DS.t} fill="#111" />
        {bars.map((b, i) => (
          <rect key={i} x={DS.l} y={r1(Y(DS, b.y) - 2)} width={30} height={4} fill={col} opacity={r1(b.o)} />
        ))}
        <polyline points={polyline(curve)} fill="none" stroke={col} strokeWidth={2} />
        <line x1={DS.l + 34} y1={r1(Y(DS, 0))} x2={DS.l + 34} y2={r1(Y(DS, dy))} stroke={C.navy} strokeWidth={2} />
        <T x={DS.l + 40} y={(Y(DS, 0) + Y(DS, dy)) / 2 + 4} size={11} bold>
          Δy
        </T>
        <T x={DS.l} y={DS.b + 18} size={11} color={C.muted}>
          屏幕（上下 ±12 mm）
        </T>
      </g>
    );
  },
  readout: (v) => {
    const dy = (v.lam * 1e-9) / (v.d * 1e-3) * 1000;
    return [
      { label: '亮紋間距', value: `Δy = ⟦${v.lam} × 10⁻⁹ × 1|${fx(v.d, 2)} × 10⁻³⟧ = ${fx(dy, 2)} mm`, strong: true },
      { label: '中央亮紋', value: '兩縫光程差為零，最亮' },
      { label: '縫距一半', value: v.rev ? '亮紋間距變 2 倍' : '先猜再揭曉', strong: true },
    ];
  },
  mistakes: [
    '以為狹縫越寬（間距越大）條紋越寬。Δy 和 d 成反比，間距越大條紋越密。',
    '以為暗紋是光被擋住。暗紋是兩道光光程差半波長的奇數倍，互相抵消。',
    '把 nm、mm 單位混在一起算。先全部換成公尺再代入。',
  ],
  faq: [
    { q: '亮紋位置的條件？', a: '兩縫到屏幕某點的光程差 d sin θ = nλ 時建設性干涉，是亮紋；= (n + ⟦1|2⟧)λ 時是暗紋。' },
    { q: '用白光會看到什麼？', a: '中央是白色亮紋，兩側是彩色條紋，因為不同顏色波長不同、條紋間距不同。' },
  ],
};

/* ═════════ 選修物理Ⅲ 3：折射與全反射 ═════════ */

const SN = { cx: 270, cy: 150, R: 120 };
const NW = 1.33;

const snell: ToolDef = {
  subject: '物理',
  slug: 'snell-law-refraction-total-internal-reflection',
  title: '折射與全反射：光從水裡射出來',
  short: '拖光線改入射角，看折射角怎麼變。切換光從水射向空氣，超過臨界角就全部反射回去。先猜再揭曉。',
  book: P3,
  chapter: '幾何光學',
  track: EXAM,
  seoTitle: '折射與全反射互動圖解｜司乃耳定律 n₁ sin θ₁ = n₂ sin θ₂，臨界角與光纖',
  seoDescription:
    '光從空氣進入水會偏向法線，從水射向空氣會偏離法線。拖動入射光線改變入射角，切換光的方向，看折射角與反射光。光從水射向空氣時，入射角超過臨界角約 48.8° 發生全反射。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '光從水中以 60° 入射角射向水面，會折射到空氣中，還是全部反射回水裡？（水的折射率 1.33）',
  guess: { prompt: '光從水中以 60° 射向水面，會？', options: ['折射進空氣，偏離法線', '全部反射回水裡', '直直穿過不偏折'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'a', label: '入射角', min: 0, max: 89, step: 1, fmt: (n) => `${n}°` },
    { key: 'up', label: '光從水射向空氣', min: 0, max: 1, step: 1, kind: 'toggle' },
    rev,
  ],
  steps: [
    { title: '先猜', text: '光從水底往上射，入射角 60°。先選答案。', values: { a: 60, up: 1, rev: 0 } },
    { title: '空氣進水：偏向法線', text: '光從空氣以 45° 進入水中，sin θ₂ = ⟦sin 45°|1.33⟧，折射角約 32°，偏向法線。', values: { a: 45, up: 0, rev: 1 } },
    { title: '水到空氣：偏離法線', text: '光從水以 30° 射出，折射角約 42°。入射角越大，折射角越快接近 90°。', values: { a: 30, up: 1, rev: 1 } },
    { title: '臨界角', text: 'sin θc = ⟦1|1.33⟧，θc ≈ 48.8°。這時折射光貼著水面跑。', values: { a: 49, up: 1, rev: 1 } },
    { title: '全反射', text: '入射角 60° 超過臨界角，沒有折射光，光全部反射回水中。光纖就是用全反射把光關在裡面。', values: { a: 60, up: 1, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const a = rad(v.a);
    const n1 = v.up ? NW : 1;
    const n2 = v.up ? 1 : NW;
    const s2 = (n1 * Math.sin(a)) / n2;
    const tir = s2 > 1;
    const b = tir ? 0 : Math.asin(s2);
    const dirIn = v.up ? 1 : -1;
    const sx = SN.cx - SN.R * Math.sin(a);
    const sy = SN.cy + dirIn * SN.R * Math.cos(a);
    const rx = SN.cx + SN.R * Math.sin(a);
    const ry = sy;
    const tx = SN.cx + SN.R * Math.sin(b);
    const ty = SN.cy - dirIn * SN.R * Math.cos(b);
    return (
      <g>
        <rect x={20} y={SN.cy} width={500} height={130} fill="#cfe4f7" />
        <T x={30} y={SN.cy - 10} size={12} color={C.muted}>
          空氣 n = 1
        </T>
        <T x={30} y={SN.cy + 24} size={12} color={C.blue}>
          水 n = 1.33
        </T>
        <line x1={SN.cx} y1={SN.cy - 130} x2={SN.cx} y2={SN.cy + 130} stroke={C.muted} strokeDasharray="4 4" />
        <line x1={r1(sx)} y1={r1(sy)} x2={SN.cx} y2={SN.cy} stroke={C.accent} strokeWidth={3} />
        <Handle x={r1(sx)} y={r1(sy)} label={`入射 ${v.a}°`} dx={-12} />
        <line x1={SN.cx} y1={SN.cy} x2={r1(rx)} y2={r1(ry)} stroke={C.accent} strokeWidth={tir ? 3 : 1.2} opacity={tir ? 1 : 0.45} />
        {!tir && <line x1={SN.cx} y1={SN.cy} x2={r1(tx)} y2={r1(ty)} stroke={C.red} strokeWidth={3} />}
        {!tir && (
          <T x={tx + 8} y={ty + (v.up ? 4 : 14)} size={12} color={C.red} bold>
            折射 {fx(deg(b), 1)}°
          </T>
        )}
        {tir && (
          <T x={rx + 8} y={ry} size={12} color={C.accent} bold>
            全反射
          </T>
        )}
      </g>
    );
  },
  readout: (v) => {
    const n1 = v.up ? NW : 1;
    const n2 = v.up ? 1 : NW;
    const s2 = (n1 * Math.sin(rad(v.a))) / n2;
    return [
      { label: '司乃耳定律', value: `${n1} × sin ${v.a}° = ${n2} × sin θ₂`, strong: true },
      { label: '折射角', value: s2 > 1 ? `sin θ₂ = ${fx(s2, 2)} > 1，沒有折射光：全反射` : `θ₂ = ${fx(deg(Math.asin(s2)), 1)}°` },
      { label: '水中 60° 射向水面', value: v.rev ? `全反射（臨界角 ${fx(deg(Math.asin(1 / NW)), 1)}°）` : '先猜再揭曉', strong: true },
    ];
  },
  onDrag: (px, py, v) => {
    const dy = v.up ? py - SN.cy : SN.cy - py;
    return { a: Math.round(clamp(deg(Math.atan2(SN.cx - px, Math.max(dy, 1))), 0, 89)) };
  },
  dragHint: '拖橘色光源改入射角；切換開關改光的方向',
  mistakes: [
    '以為光從空氣進水也會全反射。全反射只發生在光從折射率大的介質射向折射率小的介質。',
    '角度量到界面。入射角、折射角都是和法線的夾角。',
    '以為全反射時還有一點點折射光。超過臨界角時能量全部反射，沒有折射光。',
  ],
  faq: [
    { q: '為什麼池底看起來比較淺？', a: '池底的光從水射向空氣時偏離法線，眼睛順著折射後的光往回看，覺得光來自比較淺的位置。' },
    { q: '鑽石為什麼特別閃？', a: '鑽石折射率約 2.42，臨界角只有約 24°，光在裡面很容易全反射，多次反射後才射出。' },
  ],
};

/* ═════════ 選修物理Ⅲ 4：凸透鏡成像 ═════════ */

const LN = { cx: 270, y: 160, f: 70 };

const lens: ToolDef = {
  subject: '物理',
  slug: 'convex-lens-image-formation-ray-diagram',
  title: '凸透鏡成像：物體放哪裡，像就在哪裡',
  short: '左右拖蠟燭，三條特殊光線自動畫出來，看像是正立倒立、放大縮小、實像虛像。先猜再揭曉。',
  book: P3,
  chapter: '幾何光學',
  track: EXAM,
  seoTitle: '凸透鏡成像互動圖解｜1/p + 1/q = 1/f，三條特殊光線、實像與虛像、放大率',
  seoDescription:
    '拖動物體到凸透鏡前不同位置，自動畫出平行光、過焦點、過鏡心三條特殊光線，看像的位置、大小、正倒與虛實。物體在焦點內成正立放大虛像，就是放大鏡。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '物體放在凸透鏡前 1 倍焦距和 2 倍焦距之間，像是放大還是縮小？正立還是倒立？',
  guess: { prompt: '物體在 1 倍和 2 倍焦距之間，成像是？', options: ['倒立放大實像', '倒立縮小實像', '正立放大虛像', '不成像'], answer: 0, reveal: 'rev' },
  params: [
    { key: 'p', label: '物距（焦距的幾倍）', min: 0.3, max: 3.5, step: 0.05, fmt: (n) => `${fx(n, 2)} f` },
    rev,
  ],
  steps: [
    { title: '先猜', text: '蠟燭放在 1.5 倍焦距處。先選答案。', values: { p: 1.5, rev: 0 } },
    { title: '1f 到 2f：倒立放大', text: '像在 2 倍焦距外，倒立放大實像。投影機、幻燈機就是這樣。', values: { p: 1.5, rev: 1 } },
    { title: '2f 外：倒立縮小', text: '物體在 2 倍焦距外，像在 1f 到 2f 之間，倒立縮小實像。照相機、眼睛就是這樣。', values: { p: 3, rev: 1 } },
    { title: '剛好 2f', text: '物距等於 2 倍焦距時，像也在 2 倍焦距，倒立、一樣大。', values: { p: 2, rev: 1 } },
    { title: '焦點內：放大鏡', text: '物體在焦點內，光線射出後發散，眼睛往回看到正立放大的虛像，像和物體在同一側。', values: { p: 0.6, rev: 1 } },
  ],
  viewBox: [540, 300],
  render: (v) => {
    const f = LN.f;
    const p = v.p * f;
    const h = 40;
    const ox = LN.cx - p;
    const q = v.p === 1 ? 1e6 : (p * f) / (p - f);
    const m = -q / p;
    const ix = LN.cx + q;
    const ih = m * h;
    const far = Math.abs(q) > 2000;
    const clip = (x: number) => clamp(x, -200, 800);
    return (
      <g>
        <defs>
          <clipPath id="ln-clip">
            <rect x={0} y={0} width={540} height={300} />
          </clipPath>
        </defs>
        <line x1={0} y1={LN.y} x2={540} y2={LN.y} stroke={C.axis} />
        <ellipse cx={LN.cx} cy={LN.y} rx={10} ry={110} fill="#cfe4f7" stroke={C.blue} />
        {[-2, -1, 1, 2].map((k) => (
          <g key={k}>
            <circle cx={LN.cx + k * f} cy={LN.y} r={3.5} fill={C.navy} />
            <T x={LN.cx + k * f} y={LN.y + 18} anchor="middle" size={10} color={C.muted}>
              {Math.abs(k) === 1 ? 'F' : '2F'}
            </T>
          </g>
        ))}
        <g clipPath="url(#ln-clip)">
          <line x1={r1(ox)} y1={LN.y - h} x2={LN.cx} y2={LN.y - h} stroke={C.red} strokeWidth={1.5} />
          <line x1={LN.cx} y1={LN.y - h} x2={r1(clip(LN.cx + 600))} y2={r1(LN.y - h + (h / f) * 600)} stroke={C.red} strokeWidth={1.5} />
          <line x1={r1(ox)} y1={LN.y - h} x2={r1(clip(LN.cx + 600))} y2={r1(LN.y - h + (h / p) * (600 + p))} stroke={C.green} strokeWidth={1.5} />
          {p > f + 1 && (
            <g>
              <line x1={r1(ox)} y1={LN.y - h} x2={LN.cx} y2={r1(LN.y - h + (h / (p - f)) * p)} stroke={C.blue} strokeWidth={1.5} />
              <line x1={LN.cx} y1={r1(LN.y - h + (h / (p - f)) * p)} x2={540} y2={r1(LN.y - h + (h / (p - f)) * p)} stroke={C.blue} strokeWidth={1.5} />
            </g>
          )}
          {q < 0 && (
            <g>
              <line x1={LN.cx} y1={LN.y - h} x2={r1(ix)} y2={r1(LN.y - ih)} stroke={C.red} strokeDasharray="4 3" />
              <line x1={r1(ox)} y1={LN.y - h} x2={r1(ix)} y2={r1(LN.y - ih)} stroke={C.green} strokeDasharray="4 3" />
            </g>
          )}
          {!far && <Arrow x1={ix} y1={LN.y} x2={ix} y2={LN.y - ih} col={q > 0 ? C.accent : '#c9a06a'} w={4} label={q > 0 ? '實像' : '虛像'} />}
        </g>
        <Arrow x1={ox} y1={LN.y} x2={ox} y2={LN.y - h} col={C.navy} w={4} />
        <Handle x={r1(ox)} y={LN.y - h} label="物體" dx={-12} />
      </g>
    );
  },
  readout: (v) => {
    if (Math.abs(v.p - 1) < 0.01) return [{ label: '像', value: '物體在焦點上，折射光平行，不成像', strong: true }];
    const q = v.p / (v.p - 1);
    const m = -q / v.p;
    return [
      { label: '透鏡公式', value: `⟦1|${fx(v.p, 2)}f⟧ + ⟦1|q⟧ = ⟦1|f⟧，q = ${fx(q, 2)}f`, strong: true },
      { label: '放大率', value: `${fx(Math.abs(m), 2)} 倍，${m < 0 ? '倒立' : '正立'}${q > 0 ? '實像' : '虛像'}` },
      { label: '1f 到 2f 之間', value: v.rev ? '倒立放大實像' : '先猜再揭曉', strong: true },
    ];
  },
  onDrag: (px) => ({ p: Math.round(clamp((LN.cx - px) / LN.f, 0.3, 3.5) * 20) / 20 }),
  dragHint: '左右拖蠟燭改物距',
  mistakes: [
    '以為實像一定是正立的。凸透鏡成的實像都是倒立的，虛像才是正立。',
    '以為擋住半個透鏡，像就少一半。像還是完整的，只是變暗，因為每一部分透鏡都會把光聚到像上。',
    '虛像的 q 忘了用負值。虛像和物體在同側，代入公式時 q 為負。',
  ],
  faq: [
    { q: '三條特殊光線是哪三條？', a: '平行主軸的光折射後通過焦點；通過焦點的光折射後平行主軸；通過鏡心的光直線前進。' },
    { q: '近視眼鏡是凸透鏡嗎？', a: '不是，近視眼鏡是凹透鏡，讓光先發散一點，成像才會往後落在視網膜上。老花眼鏡才是凸透鏡。' },
  ],
};

/* ═════════ 選修物理Ⅲ 5：開管與閉管共鳴 ═════════ */

const TU = { l: 80, r: 460, y: 140, h: 60 };

const pipes: ToolDef = {
  subject: '物理',
  slug: 'air-column-resonance-open-closed-pipe',
  title: '空氣柱共鳴：開管和閉管差在哪',
  short: '切換開管或閉管、選第幾個共振模式，看管內空氣的駐波和頻率。閉管只有奇數倍。先猜再揭曉。',
  book: P3,
  chapter: '聲波',
  track: EXAM,
  seoTitle: '空氣柱共鳴互動圖解｜開管 f = nv/2L、閉管 f = (2n−1)v/4L，閉管只有奇數諧音',
  seoDescription:
    '兩端開口的開管兩端都是波腹，一端封閉的閉管封閉端是波節。切換開管與閉管、播放振動，看管內空氣位移駐波與共振頻率。閉管只有奇數倍諧音，基音比同長開管低一個八度。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '長 0.85 m 的管子，聲速 340 m/s。開管和閉管的基音頻率各是多少？',
  guess: { prompt: '同長度的管子，閉管基音是開管的幾倍？', options: ['2 倍', '一半', '一樣'], answer: 1, reveal: 'rev' },
  params: [
    { key: 't', label: '時間', min: 0, max: 4, step: 0.01, play: 8 },
    { key: 'cl', label: '右端封閉（閉管）', min: 0, max: 1, step: 1, kind: 'toggle' },
    { key: 'n', label: '第幾個共振模式', min: 1, max: 4, step: 1, smooth: false },
    rev,
  ],
  steps: [
    { title: '先猜', text: '0.85 m 的開管，兩端開口都是波腹（空氣振動最大）。先選答案。', values: { t: 0, cl: 0, n: 1, rev: 0 } },
    { title: '開管基音', text: '管長是半個波長：λ = 1.7 m，f = ⟦340|1.7⟧ = 200 Hz。', values: { t: 1, cl: 0, n: 1, rev: 1 } },
    { title: '閉管基音', text: '封閉端空氣不能動，是波節。管長只有四分之一波長：λ = 3.4 m，f = 100 Hz，是開管的一半。', values: { t: 1, cl: 1, n: 1, rev: 1 } },
    { title: '閉管只有奇數倍', text: '閉管下一個共振是 3 倍（300 Hz），沒有 2 倍。開管則是 200、400、600 Hz 都有。', values: { t: 1, cl: 1, n: 2, rev: 1 } },
  ],
  viewBox: [540, 280],
  render: (v) => {
    const L = TU.r - TU.l;
    const k = v.cl ? ((2 * v.n - 1) * Math.PI) / (2 * L) : (v.n * Math.PI) / L;
    const ph = Math.cos(v.t * 2 * Math.PI * 1.2);
    const env = (s: number) => {
      const o: [number, number][] = [];
      for (let i = 0; i <= 120; i++) {
        const x = (i / 120) * L;
        o.push([TU.l + x, TU.y + s * (TU.h / 2 - 4) * Math.cos(k * x)]);
      }
      return polyline(o);
    };
    const dots: { x: number; y: number }[] = [];
    for (let i = 0; i <= 38; i++) {
      const x0 = (i / 38) * L;
      for (let j = 0; j < 3; j++) dots.push({ x: TU.l + x0 + 9 * ph * Math.cos(k * x0), y: TU.y - 18 + j * 18 });
    }
    return (
      <g>
        <line x1={TU.l} y1={TU.y - TU.h / 2} x2={TU.r} y2={TU.y - TU.h / 2} stroke={C.navy} strokeWidth={4} />
        <line x1={TU.l} y1={TU.y + TU.h / 2} x2={TU.r} y2={TU.y + TU.h / 2} stroke={C.navy} strokeWidth={4} />
        {v.cl === 1 && <line x1={TU.r} y1={TU.y - TU.h / 2} x2={TU.r} y2={TU.y + TU.h / 2} stroke={C.navy} strokeWidth={6} />}
        {dots.map((d, i) => (
          <circle key={i} cx={r1(clamp(d.x, TU.l + 2, TU.r - 2))} cy={d.y} r={2.5} fill={C.blue} opacity={0.7} />
        ))}
        <polyline points={env(1)} fill="none" stroke={C.accent} strokeWidth={1.5} />
        <polyline points={env(-1)} fill="none" stroke={C.accent} strokeWidth={1.5} />
        <T x={TU.l} y={TU.y + 60} size={11} color={C.muted}>
          開口：波腹
        </T>
        <T x={TU.r} y={TU.y + 60} anchor="end" size={11} color={C.muted}>
          {v.cl ? '封閉端：波節' : '開口：波腹'}
        </T>
        <T x={TU.l} y={40} size={12} bold>
          橘線：空氣振動的振幅；藍點：空氣分子
        </T>
      </g>
    );
  },
  readout: (v) => {
    const f = v.cl ? ((2 * v.n - 1) * 340) / (4 * 0.85) : (v.n * 340) / (2 * 0.85);
    return [
      { label: '共振頻率', value: v.cl ? `f = ⟦${2 * v.n - 1} × 340|4 × 0.85⟧ = ${fx(f, 0)} Hz` : `f = ⟦${v.n} × 340|2 × 0.85⟧ = ${fx(f, 0)} Hz`, strong: true },
      { label: '可能的頻率', value: v.cl ? '100、300、500、700 Hz（奇數倍）' : '200、400、600、800 Hz（整數倍）' },
      { label: '閉管基音', value: v.rev ? '是同長開管的一半' : '先猜再揭曉', strong: true },
    ];
  },
  mistakes: [
    '以為封閉端空氣振動最大。封閉端空氣被擋住不能動，是位移的波節。',
    '閉管也寫出偶數倍諧音。閉管只有基音的奇數倍。',
    '直接用管長當波長。開管基音 L = ⟦λ|2⟧，閉管基音 L = ⟦λ|4⟧。',
  ],
  faq: [
    { q: '共鳴管實驗怎麼測聲速？', a: '用音叉在閉管口振動，調整水位找到相鄰兩次共鳴的空氣柱長度差，它等於半個波長，再乘頻率得聲速。' },
    { q: '管樂器怎麼改變音高？', a: '按孔或拉動滑管改變有效空氣柱長度；長度變短，共振頻率變高。' },
  ],
};

export const PHYSICS_B_TOOLS: ToolDef[] = [shm, collision, cannon, gas, torque, standing, doubleSlit, snell, lens, pipes];
