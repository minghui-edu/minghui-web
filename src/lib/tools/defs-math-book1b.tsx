import type { ToolDef, Values } from './types';
import { C } from './types';
import { fx, clamp, X, Y, invX, invY, Plane, Handle, nearest, polyline, minus, type Frame } from './defs-math-chapters';
import { frac, HALO } from './defs-math-book4c';

/* 第一冊補到每章 5 支（上半）：數與式、多項式函數 */

const BOOK = '第一冊';
const TRACK = '高一上';

/* ═════════ 數與式：算幾不等式的半圓 ═════════ */

const AG = { l: 40, r: 480, base: 280 };

const amgm: ToolDef = {
  slug: 'am-gm-inequality-semicircle',
  title: '算幾不等式：半圓裡的兩條線',
  short: '拖直徑上的分點，半徑是算術平均，垂線是幾何平均，垂線永遠不會比半徑長。',
  book: BOOK,
  chapter: '數與式',
  track: TRACK,
  seoTitle: '算幾不等式互動圖解｜a + b = 10 時 ab 最大是多少、等號何時成立',
  seoDescription:
    '直徑長 a + b 的半圓，從分點往上畫的垂線長 √(ab)，半徑長 (a + b)/2。拖動分點，看垂線怎麼樣都不超過半徑，只有分在正中間時兩者相等。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '設 a、b 為正數且 a + b = 10，求 ab 的最大值，並說明此時 a、b 的值。',
  params: [
    { key: 'a', label: 'a', min: 0.5, max: 11.5, step: 0.1, maxFn: (v) => v.s - 0.5 },
    { key: 's', label: 'a + b（直徑）', min: 4, max: 12, step: 1 },
  ],
  steps: [
    { title: '把 a、b 接成直徑', text: '長度 a 和 b 接成一條直徑，畫半圓。半徑等於 ⟦a + b|2⟧，就是 a、b 的算術平均。', values: { a: 2, s: 10 } },
    { title: '分點往上畫垂線', text: '從分點往上畫垂線碰到半圓，由直角三角形的相似可得垂線長的平方 = ab，垂線長 = √⟨ab⟩，就是幾何平均。a = 2、b = 8 時垂線長 4。', values: { a: 2, s: 10 } },
    { title: '垂線不會比半徑長', text: '半徑是圓心到半圓最高點的距離，任何一條垂線都碰不到比它更高的地方，所以 √⟨ab⟩ ≤ ⟦a + b|2⟧。', values: { a: 3.5, s: 10 } },
    { title: '等號：分在正中間', text: 'a = b = 5 時，分點就是圓心，垂線就是半徑，√⟨ab⟩ = 5。所以 ab ≤ 25，最大值 25 出現在 a = b = 5。', values: { a: 5, s: 10 } },
    { title: '分得越不平均，乘積越小', text: 'a = 9、b = 1 時 ab = 9，垂線很矮。和固定時，兩數越接近，乘積越大。', values: { a: 9, s: 10 } },
  ],
  viewBox: [520, 320],
  render: (v) => {
    const s = v.s;
    const a = clamp(v.a, 0.5, s - 0.5);
    const b = s - a;
    const k = (AG.r - AG.l) / s;
    const R = (s / 2) * k;
    const cx = (AG.l + AG.r) / 2;
    const px = AG.l + a * k;
    const h = Math.sqrt(a * b) * k;
    const eq = Math.abs(a - b) < 0.05;
    return (
      <g>
        <path d={`M ${AG.l} ${AG.base} A ${R} ${R} 0 0 1 ${AG.r} ${AG.base}`} fill={C.blueSoft} stroke={C.blue} strokeWidth={2} />
        <line x1={AG.l} y1={AG.base} x2={px} y2={AG.base} stroke={C.navy} strokeWidth={4} />
        <line x1={px} y1={AG.base} x2={AG.r} y2={AG.base} stroke={C.muted} strokeWidth={4} />
        <text x={(AG.l + px) / 2} y={AG.base + 22} fontSize={15} fontWeight={700} fill={C.navy} textAnchor="middle">a = {fx(a, 1)}</text>
        <text x={(px + AG.r) / 2} y={AG.base + 22} fontSize={15} fontWeight={700} fill={C.muted} textAnchor="middle">b = {fx(b, 1)}</text>
        {/* 半徑：算術平均 */}
        <line x1={cx} y1={AG.base} x2={cx} y2={AG.base - R} stroke={C.blue} strokeWidth={2.5} strokeDasharray="6 4" />
        <text x={cx + 8} y={AG.base - R + 18} fontSize={14} fontWeight={700} fill={C.blue} {...HALO}>半徑 = 算術平均</text>
        {/* 垂線：幾何平均 */}
        <line x1={AG.l} y1={AG.base} x2={px} y2={AG.base - h} stroke={C.muted} strokeWidth={1.2} />
        <line x1={AG.r} y1={AG.base} x2={px} y2={AG.base - h} stroke={C.muted} strokeWidth={1.2} />
        <line x1={px} y1={AG.base} x2={px} y2={AG.base - h} stroke={C.accent} strokeWidth={4} />
        <circle cx={px} cy={AG.base - h} r={4} fill={C.accent} />
        <text x={px + (a < s / 2 ? -8 : 8)} y={AG.base - h / 2} fontSize={14} fontWeight={700} fill={C.accent} textAnchor={a < s / 2 ? 'end' : 'start'} {...HALO}>
          垂線 = 幾何平均
        </text>
        <circle cx={cx} cy={AG.base} r={3.5} fill={C.blue} />
        <Handle x={px} y={AG.base} />
        <text x={AG.l} y={30} fontSize={16} fontWeight={700} fill={eq ? C.green : C.navy}>
          {eq ? '分在正中間：垂線 = 半徑，等號成立' : '垂線 < 半徑'}
        </text>
      </g>
    );
  },
  readout: (v) => {
    const a = clamp(v.a, 0.5, v.s - 0.5);
    const b = v.s - a;
    return [
      { label: 'a、b', value: `${fx(a, 1)}、${fx(b, 1)}` },
      { label: '算術平均', value: `⟦a + b|2⟧ = ${fx(v.s / 2, 2)}`, strong: true },
      { label: '幾何平均', value: `√⟨ab⟩ = ${fx(Math.sqrt(a * b), 3)}`, strong: true },
      { label: '乘積 ab', value: `${fx(a * b, 2)}（最大 ${fx((v.s / 2) ** 2, 2)}）` },
    ];
  },
  onDrag: (px, _py, v) => ({ a: clamp(Math.round(((px - AG.l) / (AG.r - AG.l)) * v.s * 10) / 10, 0.5, v.s - 0.5) }),
  dragHint: '左右拖直徑上的橘色分點',
  mistakes: [
    '忘了 a、b 要是正數。a、b 可以是負數時，ab 沒有最大值的限制也不成立。',
    '求出 ab ≤ 25 就停，沒寫等號何時成立。要說明 a = b = 5 時真的取得到 25，才能說最大值是 25。',
    '和不固定時亂用。算幾不等式要「和固定求積的最大」或「積固定求和的最小」，兩個都會變時不能直接套。',
  ],
  faq: [
    { q: '為什麼垂線長是 √⟨ab⟩？', a: '分點到半圓上那一點的垂線把直角三角形分成兩個相似三角形，對應邊成比例得 h² = ab，所以 h = √⟨ab⟩。直徑所對的圓周角是直角。' },
    { q: '代數怎麼證明？', a: '(√⟨a⟩ − √⟨b⟩)² ≥ 0 展開得 a + b − 2√⟨ab⟩ ≥ 0，移項就是 ⟦a + b|2⟧ ≥ √⟨ab⟩，等號在 √⟨a⟩ = √⟨b⟩ 也就是 a = b 時成立。' },
  ],
};

/* ═════════ 數與式：數線上的內分點 ═════════ */

const SP: Frame = { l: 30, r: 490, t: 0, b: 0, x0: -10, x1: 12, y0: 0, y1: 1 };
const SPY = 170;

const sectionPoint: ToolDef = {
  slug: 'section-point-number-line',
  title: '數線上的分點：AP : PB = m : n',
  short: '拖 A、B 兩點，把線段切成 m + n 等份，P 就在第 m 份的位置。',
  book: BOOK,
  chapter: '數與式',
  track: TRACK,
  seoTitle: '分點公式互動圖解｜數線上 AP : PB = m : n，P 的坐標怎麼算',
  seoDescription:
    '數線上 A(a)、B(b)，把 AB 切成 m + n 等份，P 在從 A 數過去第 m 份。拖動 A、B，調整 m、n，P 的坐標 (na + mb)/(m + n) 即時算出來，看懂為什麼 a 配 n、b 配 m。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '數線上 A(−2)、B(10)，P 在線段 AB 上且 AP : PB = 1 : 3，求 P 的坐標。',
  params: [
    { key: 'a', label: 'A 的坐標 a', min: -10, max: 12, step: 1, hidden: true },
    { key: 'b', label: 'B 的坐標 b', min: -10, max: 12, step: 1, hidden: true },
    { key: 'm', label: 'm', min: 1, max: 6, step: 1, smooth: false },
    { key: 'n', label: 'n', min: 1, max: 6, step: 1, smooth: false },
  ],
  steps: [
    { title: '把 AB 切成 m + n 份', text: 'AB 長 12，比例 1 : 3 一共 4 份，每份長 3。', values: { a: -2, b: 10, m: 1, n: 3 } },
    { title: 'P 在第 m 份', text: '從 A 往 B 走 1 份：−2 + 3 = 1，所以 P 的坐標是 1。', values: { a: -2, b: 10, m: 1, n: 3 } },
    { title: '寫成公式', text: 'P = a + ⟦m|m + n⟧(b − a) = ⟦na + mb|m + n⟧。代入：⟦3 × (−2) + 1 × 10|4⟧ = 1。注意 a 配的是 n，b 配的是 m。', values: { a: -2, b: 10, m: 1, n: 3 } },
    { title: '比例反過來', text: 'AP : PB = 3 : 1 時，P 在離 B 比較近的地方：⟦1 × (−2) + 3 × 10|4⟧ = 7。', values: { a: -2, b: 10, m: 3, n: 1 } },
    { title: '中點是 1 : 1', text: 'm = n = 1 時，P = ⟦a + b|2⟧，就是中點公式。', values: { a: -2, b: 10, m: 1, n: 1 } },
  ],
  viewBox: [520, 260],
  render: (v) => {
    const { a, b, m, n } = v;
    const p = (n * a + m * b) / (m + n);
    const ticks = Array.from({ length: 23 }, (_, i) => i - 10);
    const parts = Array.from({ length: m + n + 1 }, (_, i) => a + ((b - a) * i) / (m + n));
    return (
      <g>
        <line x1={SP.l - 10} y1={SPY} x2={SP.r + 10} y2={SPY} stroke={C.axis} strokeWidth={1.5} />
        {ticks.map((t) => (
          <g key={t}>
            <line x1={X(SP, t)} y1={SPY - 4} x2={X(SP, t)} y2={SPY + 4} stroke={C.axis} />
            {t % 2 === 0 && <text x={X(SP, t)} y={SPY + 40} fontSize={11} fill={C.muted} textAnchor="middle">{minus(String(t))}</text>}
          </g>
        ))}
        <line x1={X(SP, a)} y1={SPY} x2={X(SP, p)} y2={SPY} stroke={C.accent} strokeWidth={8} opacity={0.85} />
        <line x1={X(SP, p)} y1={SPY} x2={X(SP, b)} y2={SPY} stroke={C.blue} strokeWidth={8} opacity={0.6} />
        {parts.map((t, i) => (
          <line key={i} x1={X(SP, t)} y1={SPY - 12} x2={X(SP, t)} y2={SPY + 12} stroke={C.navy} strokeWidth={1.5} />
        ))}
        {/* 份數標籤 */}
        {parts.slice(0, -1).map((t, i) => (
          <text key={`p${i}`} x={(X(SP, t) + X(SP, parts[i + 1])) / 2} y={SPY - 18} fontSize={12} fontWeight={700} textAnchor="middle" fill={i < m ? C.accent : C.blue}>
            {i + 1}
          </text>
        ))}
        <text x={(X(SP, a) + X(SP, p)) / 2} y={SPY - 50} fontSize={15} fontWeight={700} textAnchor="middle" fill={C.accent}>m = {m} 份</text>
        <text x={(X(SP, p) + X(SP, b)) / 2} y={SPY - 50} fontSize={15} fontWeight={700} textAnchor="middle" fill={C.blue}>n = {n} 份</text>
        <circle cx={X(SP, p)} cy={SPY} r={7} fill={C.navy} stroke="#fff" strokeWidth={2} />
        <text x={X(SP, p)} y={SPY + 26} fontSize={14} fontWeight={700} textAnchor="middle" fill={C.navy}>P({fx(p, 2)})</text>
        <Handle x={X(SP, a)} y={SPY} label={`A(${minus(String(a))})`} dx={0} dy={60} />
        <Handle x={X(SP, b)} y={SPY} label={`B(${minus(String(b))})`} dx={0} dy={60} />
      </g>
    );
  },
  readout: (v) => {
    const { a, b, m, n } = v;
    return [
      { label: 'AP : PB', value: `${m} : ${n}` },
      { label: 'P 的坐標', value: `⟦na + mb|m + n⟧ = ⟦${n} × (${minus(String(a))}) + ${m} × (${minus(String(b))})|${m + n}⟧ = ${frac(n * a + m * b, m + n)}`, strong: true },
      { label: 'AB 長、每份長', value: `${Math.abs(b - a)}、${frac(Math.abs(b - a), m + n)}` },
    ];
  },
  onDrag: (px, py, v, start): Values => {
    const x = clamp(Math.round(invX(SP, px)), -10, 12);
    if (start) {
      const g = nearest(px, py, [[X(SP, v.a), SPY], [X(SP, v.b), SPY]]);
      return g === 0 ? { _g: 0, a: x } : { _g: 1, b: x };
    }
    return v._g === 0 ? { a: x } : { b: x };
  },
  dragHint: '左右拖 A、B，再用拉桿改 m、n',
  mistakes: [
    '把公式寫成 ⟦ma + nb|m + n⟧。P 離 A 近時 a 的權重要比較大，而離 A 近代表 m 小，所以 a 要配 n。',
    'A 在 B 右邊時不會算。公式 ⟦na + mb|m + n⟧ 不管 a、b 誰大都適用，不用先排大小。',
    '把 AP : PB = 1 : 3 看成 AP 佔全長的 ⟦1|3⟧。全長一共 1 + 3 = 4 份，AP 佔 ⟦1|4⟧。',
  ],
  faq: [
    { q: '平面上的分點公式也一樣嗎？', a: '一樣，x、y 坐標分開各算一次：P = (⟦nx₁ + mx₂|m + n⟧, ⟦ny₁ + my₂|m + n⟧)。到了第三冊向量，會寫成 OP = ⟦n|m + n⟧OA + ⟦m|m + n⟧OB。' },
    { q: '外分點怎麼算？', a: 'P 在 AB 延長線上且 AP : PB = m : n 時，P = ⟦−na + mb|m − n⟧，m ≠ n。可以想成把 n 換成 −n。' },
  ],
};

/* ═════════ 數與式：0.999… 等於 1 嗎 ═════════ */

const NINE = { l: 30, w: 380, top: 96, gap: 62, h: 22 };
const sup = (n: number) => String(n).split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]).join('');

const nines: ToolDef = {
  slug: 'repeating-decimal-0-999-equals-1',
  title: '0.999… 到底等不等於 1',
  short: '先猜 0.999… 和 1 誰大，再播放每多一個 9，差距縮小十倍，放大鏡也看不到縫。',
  book: BOOK,
  chapter: '數與式',
  track: TRACK,
  seoTitle: '0.999… = 1 互動圖解｜循環小數化分數，為什麼 0.9 循環等於 1',
  seoDescription:
    '先猜 0.999…（9 無限循環）和 1 哪個大，再播放：每多一個 9，和 1 的差距就縮小成十分之一，放大十倍、一百倍、一千倍都還補得滿。最後用循環小數化分數 10x − x = 9 證明 0.999… = 1。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '把循環小數 0.9̅（9 無限循環）化成分數。它和 1 哪一個比較大？',
  params: [
    { key: 'n', label: '寫到第幾個 9', min: 1, max: 12, step: 1, smooth: false, play: 6 },
    { key: 'rev', label: '揭曉', min: 0, max: 1, step: 1, kind: 'toggle', hidden: true },
  ],
  guess: {
    prompt: '0.999…（9 無限循環）和 1 比，哪一個比較大？',
    options: ['1 比較大', '一樣大', '0.999… 比較大'],
    answer: 1,
    reveal: 'rev',
  },
  steps: [
    { title: '先猜', text: '很多人覺得 0.999… 永遠差一點點才到 1。先選你的答案，再按揭曉。', values: { n: 1, rev: 0 } },
    { title: '寫到 1 個 9', text: '0.9 和 1 差 0.1，最上面那條還缺最後一小段。', values: { n: 1, rev: 1 } },
    { title: '每多一個 9，差距變成十分之一', text: '0.99 差 0.01，0.999 差 0.001。第二條把最後 0.1 放大十倍，第三條再放大十倍，缺口一直往更小的地方躲。按播放看到 12 個 9。', values: { n: 3, rev: 1 } },
    { title: '無限多個 9：找不到差距', text: '如果 0.999… 比 1 小，差距一定是某個正數 d。可是寫夠多個 9，差距就小於 d，矛盾。所以兩者沒有差距，0.999… = 1。', values: { n: 12, rev: 1 } },
    { title: '用化分數證明', text: '設 x = 0.999…，10x = 9.999…，相減得 9x = 9，x = 1。也可以看 ⟦1|3⟧ = 0.333…，兩邊乘 3 就是 1 = 0.999…。', values: { n: 12, rev: 1 } },
  ],
  viewBox: [520, 360],
  render: (v) => {
    const n = Math.round(v.n);
    const rev = v.rev === 1;
    const rows = [0, 1, 2, 3];
    return (
      <g>
        <text x={NINE.l} y={42} fontSize={24} fontWeight={700} fill={C.navy}>0.{'9'.repeat(n)}</text>
        <text x={NINE.l} y={70} fontSize={15} fill={C.muted}>和 1 差 10⁻{sup(n)}</text>
        {rows.map((j) => {
          const y = NINE.top + j * NINE.gap;
          // 第 j 列看的是 [1 − 10^−j, 1]
          const fill = j >= n ? 0 : 1 - 10 ** (j - n);
          const lo = j === 0 ? '0' : `0.${'9'.repeat(j)}`;
          return (
            <g key={j}>
              <rect x={NINE.l} y={y} width={NINE.w} height={NINE.h} rx={4} fill="#fff" stroke={C.navy} strokeWidth={1.4} />
              <rect x={NINE.l} y={y} width={NINE.w * fill} height={NINE.h} rx={4} fill={C.accent} opacity={0.85} />
              {fill < 1 && fill > 0 && (
                <rect x={NINE.l + NINE.w * fill} y={y} width={NINE.w * (1 - fill)} height={NINE.h} fill={C.red} opacity={0.25} />
              )}
              <text x={NINE.l} y={y + NINE.h + 15} fontSize={12} fill={C.muted}>{lo}</text>
              <text x={NINE.l + NINE.w} y={y + NINE.h + 15} fontSize={12} fill={C.muted} textAnchor="end">1</text>
              <text x={NINE.l + NINE.w + 8} y={y + 16} fontSize={12} fill={C.navy}>{j === 0 ? '原尺寸' : `放大 ${10 ** j} 倍`}</text>
              {j > 0 && (
                <line x1={NINE.l + NINE.w * (1 - 0.1)} y1={y - NINE.gap + NINE.h} x2={NINE.l} y2={y} stroke={C.muted} strokeDasharray="3 3" />
              )}
              {j > 0 && <line x1={NINE.l + NINE.w} y1={y - NINE.gap + NINE.h} x2={NINE.l + NINE.w} y2={y} stroke={C.muted} strokeDasharray="3 3" />}
            </g>
          );
        })}
        {rev && n >= 12 && (
          <text x={NINE.l} y={NINE.top + 4 * NINE.gap + 4} fontSize={15} fontWeight={700} fill={C.green}>
            9 寫無限多個：每一條都補滿，0.999… = 1
          </text>
        )}
      </g>
    );
  },
  readout: (v) => {
    const n = Math.round(v.n);
    const rows = [
      { label: '寫到第 n 個 9', value: `0.${'9'.repeat(n)}` },
      { label: '和 1 的差', value: `0.${'0'.repeat(n - 1)}1`, strong: true },
    ];
    if (v.rev !== 1) return [...rows, { label: '0.999… 和 1', value: '先在上面選答案，再按揭曉' }];
    return [...rows, { label: '化成分數', value: '10x − x = 9.999… − 0.999… = 9，x = 1', strong: true }];
  },
  mistakes: [
    '以為「無限接近」就是「還沒到」。0.999… 是一個確定的數，不是一個一直在跑的過程，它的值就是 1。',
    '循環小數化分數時把 10x − x 算成 9.999… − 0.999… = 9.000…1。小數點後的 9 都是無限多個，相減後一個也不剩。',
    '以為 1 的小數表示法只有一種。1 = 1.000… = 0.999…，有限小數都有兩種寫法。',
  ],
  faq: [
    { q: '純循環小數怎麼化成分數？', a: '循環節有幾位就乘 10 的幾次方，再和原數相減。例如 0.121212… 乘 100 再減原數，99x = 12，x = ⟦12|99⟧ = ⟦4|33⟧。' },
    { q: '0.999… 和 1 之間有沒有別的數？', a: '沒有。兩個不同的實數之間一定還有別的數（例如它們的平均），0.999… 和 1 之間找不到任何數，所以它們相等。' },
  ],
};

/* ═════════ 數與式：|x − 1| + |x − 3| 的最小值 ═════════ */

const AS: Frame = { l: 40, r: 490, t: 30, b: 300, x0: -3, x1: 9, y0: 0, y1: 12 };

const absSum: ToolDef = {
  slug: 'sum-of-absolute-values-minimum',
  title: '|x − 1| + |x − 3| 的最小值',
  short: '把每個絕對值看成到一個點的距離，拖 x 找距離和最小的位置。',
  book: BOOK,
  chapter: '數與式',
  track: TRACK,
  seoTitle: '絕對值和的最小值互動圖解｜|x − 1| + |x − 3| 最小值為什麼是 2',
  seoDescription:
    '|x − 1| + |x − 3| 就是數線上 x 到 1 和到 3 的距離和。拖動 x，兩段距離和函數圖形同時畫出來：x 在 1 和 3 之間時距離和都是 2，跑出去就變大。三個點時最小值在中間那一點。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '求 f(x) = |x − 1| + |x − 3| 的最小值，以及取得最小值的 x 範圍。',
  params: [
    { key: 'x', label: 'x', min: -3, max: 9, step: 0.1, hidden: true },
    { key: 'p', label: '點 p', min: -2, max: 8, step: 1, smooth: false },
    { key: 'q', label: '點 q', min: -2, max: 8, step: 1, smooth: false },
    { key: 'three', label: '加第三個點 r = 6', min: 0, max: 1, step: 1, kind: 'toggle' },
  ],
  steps: [
    { title: '絕對值就是距離', text: '|x − 1| 是 x 到 1 的距離，|x − 3| 是 x 到 3 的距離。x = 5 時兩段是 4 和 2，和是 6。', values: { x: 5, p: 1, q: 3, three: 0 } },
    { title: '走進 1 和 3 中間', text: 'x = 2 時兩段是 1 和 1，和是 2。x 在 1 和 3 之間時，兩段剛好拼成 1 到 3 這整段，和一定是 2。', values: { x: 2, p: 1, q: 3, three: 0 } },
    { title: '跑到外面就變大', text: 'x = −1 時兩段都往同一邊量，重疊了一段，和是 2 + 2 × 2 = 6。所以最小值是 2，在 1 ≤ x ≤ 3 時取得。', values: { x: -1, p: 1, q: 3, three: 0 } },
    { title: '三個點：站在中間那一點', text: '|x − 1| + |x − 3| + |x − 6|：x 從 1 走到 3 時，離 1 遠了、離 3 和 6 都近了，總和還在變小，到 3 才停。最小值在中位數 x = 3，等於 2 + 3 = 5。', values: { x: 3, p: 1, q: 3, three: 1 } },
    { title: '圖形是折線', text: '函數圖形在每個點轉彎，兩個點時底部是一段平的，三個點時底部尖在中間那點。', values: { x: 4.5, p: 1, q: 3, three: 1 } },
  ],
  viewBox: [520, 340],
  render: (v) => {
    const { x, p, q, three } = v;
    const pts = three ? [p, q, 6] : [p, q];
    const f = (t: number) => pts.reduce((s, c) => s + Math.abs(t - c), 0);
    const curve: [number, number][] = [];
    for (let t = AS.x0; t <= AS.x1 + 1e-9; t += 0.05) curve.push([X(AS, t), Y(AS, Math.min(f(t), AS.y1 + 2))]);
    const cols = [C.accent, C.blue, C.green];
    const ax = Y(AS, 0);
    return (
      <g>
        <defs>
          <clipPath id="as-clip"><rect x={AS.l} y={AS.t} width={AS.r - AS.l} height={AS.b - AS.t + 2} /></clipPath>
        </defs>
        <Plane F={AS} step={1} label={2} />
        <polyline points={polyline(curve)} fill="none" stroke={C.navy} strokeWidth={2.4} clipPath="url(#as-clip)" />
        {/* 到每個點的距離，排在 x 軸下方 */}
        {pts.map((c, i) => (
          <g key={i}>
            <line x1={X(AS, Math.min(x, c))} y1={ax + 22 + i * 9} x2={X(AS, Math.max(x, c))} y2={ax + 22 + i * 9} stroke={cols[i]} strokeWidth={6} strokeLinecap="round" opacity={0.85} />
            <circle cx={X(AS, c)} cy={ax} r={6} fill={cols[i]} stroke="#fff" strokeWidth={2} />
          </g>
        ))}
        <line x1={X(AS, x)} y1={ax} x2={X(AS, x)} y2={Y(AS, Math.min(f(x), AS.y1))} stroke={C.navy} strokeDasharray="4 3" />
        <circle cx={X(AS, x)} cy={Y(AS, Math.min(f(x), AS.y1))} r={5} fill={C.navy} />
        <text x={X(AS, x) + 8} y={Y(AS, Math.min(f(x), AS.y1)) - 8} fontSize={14} fontWeight={700} fill={C.navy} {...HALO}>
          {fx(f(x), 1)}
        </text>
        <Handle x={X(AS, x)} y={ax} />
      </g>
    );
  },
  readout: (v) => {
    const { x, p, q, three } = v;
    const pts = three ? [p, q, 6] : [p, q];
    const f = pts.reduce((s, c) => s + Math.abs(x - c), 0);
    const sorted = [...pts].sort((a, b) => a - b);
    const name = pts.map((c) => `|x ${c < 0 ? '+' : '−'} ${Math.abs(c)}|`).join(' + ');
    const where = three ? `x = ${minus(String(sorted[1]))}` : sorted[0] === sorted[1] ? `x = ${minus(String(sorted[0]))}` : `${minus(String(sorted[0]))} ≤ x ≤ ${minus(String(sorted[1]))}`;
    const min = three ? sorted[2] - sorted[0] : sorted[1] - sorted[0];
    return [
      { label: '函數', value: `f(x) = ${name}` },
      { label: `f(${fx(x, 1)})`, value: fx(f, 2), strong: true },
      { label: '最小值', value: `${min}，在 ${where} 時取得`, strong: true },
    ];
  },
  onDrag: (px) => ({ x: clamp(Math.round(invX(AS, px) * 10) / 10, -3, 9) }),
  dragHint: '沿 x 軸左右拖橘色的 x',
  mistakes: [
    '只代 x = 1 和 x = 3 兩點就說最小值在端點。兩個點時整段 1 ≤ x ≤ 3 都是最小值，答案要寫成範圍。',
    '三個點時以為最小值在三點的平均。距離和的最小值在中位數，平均數是讓距離平方和最小的位置。',
    '分段去絕對值時區間切錯。分界點就是讓絕對值裡面等於 0 的 x，切成 x < 1、1 ≤ x < 3、x ≥ 3 三段。',
  ],
  faq: [
    { q: '|x − 1| − |x − 3| 呢？', a: '距離差的範圍是 −2 到 2。x ≤ 1 時差是 −2，x ≥ 3 時差是 2，中間線性變化。所以最大值 2、最小值 −2。' },
    { q: '點更多時怎麼找？', a: '偶數個點時，最小值在中間兩點之間整段都成立；奇數個點時，在正中間那一點。生活例子：一條街上幾戶人家要蓋一個郵筒，讓大家走路總距離最短。' },
  ],
};

/* ═════════ 多項式函數：二次函數的頂點與開口 ═════════ */

const QV: Frame = { l: 30, r: 410, t: 20, b: 400, x0: -5, x1: 5, y0: -6, y1: 8 };

const quadVertex: ToolDef = {
  slug: 'quadratic-vertex-form',
  title: '二次函數：拖頂點，看配方',
  short: '拖頂點、調 a，頂點式和一般式同時變，開口、對稱軸、和 x 軸交點一起看。',
  book: BOOK,
  chapter: '多項式函數',
  track: TRACK,
  seoTitle: '二次函數頂點式互動圖解｜y = 2x² − 8x + 5 配方、頂點、最小值',
  seoDescription:
    '拖動頂點 (h, k)、調整 a，y = a(x − h)² + k 和展開後的一般式即時對照：a 決定開口方向和寬窄，頂點決定位置與最大最小值，判別式決定和 x 軸有幾個交點。附配方常見錯誤，老師可投影或嵌入上課使用。',
  question: '把 y = 2x² − 8x + 5 配方，求頂點坐標、對稱軸與最小值。',
  params: [
    { key: 'a', label: 'a', min: -3, max: 3, step: 0.5 },
    { key: 'h', label: '頂點 h', min: -4, max: 4, step: 0.5, hidden: true },
    { key: 'k', label: '頂點 k', min: -5, max: 7, step: 0.5, hidden: true },
  ],
  steps: [
    { title: '題目：y = 2x² − 8x + 5', text: '配方：2(x² − 4x) + 5 = 2(x² − 4x + 4) − 8 + 5 = 2(x − 2)² − 3。括號裡補了 4，外面乘 2，所以要減 8。', values: { a: 2, h: 2, k: -3 } },
    { title: '頂點 (2, −3)、對稱軸 x = 2', text: 'a = 2 > 0，開口向上，頂點是最低點，最小值是 −3，在 x = 2 時取得。', values: { a: 2, h: 2, k: -3 } },
    { title: 'a 決定開口', text: 'a 變成 −2，開口向下，頂點變最高點。|a| 越大開口越窄。', values: { a: -2, h: 2, k: -3 } },
    { title: '頂點決定和 x 軸的交點', text: '開口向上、頂點在 x 軸上方時，整條拋物線碰不到 x 軸，判別式 b² − 4ac < 0。', values: { a: 1, h: -1, k: 2 } },
    { title: '頂點剛好在 x 軸上', text: 'k = 0 時拋物線和 x 軸相切，判別式 = 0，方程式有重根。', values: { a: 1, h: -1, k: 0 } },
  ],
  viewBox: [440, 420],
  render: (v) => {
    const { a, h, k } = v;
    const f = (x: number) => a * (x - h) ** 2 + k;
    const pts: [number, number][] = [];
    for (let x = QV.x0; x <= QV.x1 + 1e-9; x += 0.05) pts.push([X(QV, x), Y(QV, clamp(f(x), QV.y0 - 3, QV.y1 + 3))]);
    const roots = a !== 0 && -k / a >= 0 ? [h - Math.sqrt(-k / a), h + Math.sqrt(-k / a)] : [];
    return (
      <g>
        <defs>
          <clipPath id="qv-clip"><rect x={QV.l} y={QV.t} width={QV.r - QV.l} height={QV.b - QV.t} /></clipPath>
        </defs>
        <Plane F={QV} step={1} label={2} />
        <line x1={X(QV, h)} y1={QV.t} x2={X(QV, h)} y2={QV.b} stroke={C.blue} strokeDasharray="6 4" />
        <text x={X(QV, h) + 6} y={QV.t + 14} fontSize={13} fill={C.blue} {...HALO}>x = {fx(h, 1)}</text>
        <g clipPath="url(#qv-clip)">
          <polyline points={polyline(pts)} fill="none" stroke={C.navy} strokeWidth={2.6} />
          {roots.map((r, i) => (
            <circle key={i} cx={X(QV, r)} cy={Y(QV, 0)} r={5} fill={C.green} />
          ))}
        </g>
        <Handle x={X(QV, h)} y={Y(QV, k)} label={`(${fx(h, 1)}, ${fx(k, 1)})`} dx={12} dy={a >= 0 ? 20 : -12} />
      </g>
    );
  },
  readout: (v) => {
    const { a, h, k } = v;
    const b = -2 * a * h;
    const c = a * h * h + k;
    const D = b * b - 4 * a * c;
    const term = (n: number, s: string, first = false) => {
      if (Math.abs(n) < 1e-9) return '';
      const abs = Math.abs(n);
      const num = s && abs === 1 ? '' : fx(abs, 2);
      return first ? `${n < 0 ? '−' : ''}${num}${s}` : ` ${n < 0 ? '−' : '+'} ${num}${s}`;
    };
    if (a === 0) return [{ label: '提醒', value: 'a = 0 就不是二次函數，圖形是水平線 y = k' }];
    const coef = fx(a, 2) === '1' ? '' : fx(a, 2) === '−1' ? '−' : fx(a, 2);
    const vtx = `${coef}${h === 0 ? 'x' : `(x ${h < 0 ? '+' : '−'} ${fx(Math.abs(h), 2)})`}²${term(k, '')}`;
    return [
      { label: '頂點式', value: `y = ${vtx}`, strong: true },
      { label: '一般式', value: `y = ${term(a, 'x²', true)}${term(b, 'x')}${term(c, '')}` },
      { label: '開口', value: a > 0 ? '向上，頂點是最低點' : '向下，頂點是最高點' },
      { label: a > 0 ? '最小值' : '最大值', value: `${fx(k, 2)}（x = ${fx(h, 2)} 時）`, strong: true },
      { label: '判別式 b² − 4ac', value: `${fx(D, 2)}，和 x 軸 ${Math.abs(D) < 1e-9 ? '相切' : D > 0 ? '交兩點' : '沒有交點'}` },
    ];
  },
  onDrag: (px, py) => ({
    h: clamp(Math.round(invX(QV, px) * 2) / 2, -4, 4),
    k: clamp(Math.round(invY(QV, py) * 2) / 2, -5, 7),
  }),
  dragHint: '拖橘色的頂點，拉桿調 a',
  mistakes: [
    '配方時括號裡補了 4，外面忘了乘 a 再扣掉。2(x² − 4x + 4) 多出來的是 8，要減 8 才平衡。',
    '頂點式 y = 2(x − 2)² − 3 的頂點寫成 (−2, −3)。括號裡是 x − h，頂點的 x 坐標是 h = 2。',
    '只看 a 的正負就說有最大值或最小值，忘了定義域。如果題目限制 x 的範圍，要另外比較端點。',
  ],
  faq: [
    { q: '一般式怎麼直接看出頂點？', a: 'y = ax² + bx + c 的頂點 x 坐標是 −⟦b|2a⟧，代回去求 y 坐標。這就是把配方的過程寫成公式。' },
    { q: '判別式和頂點有什麼關係？', a: '頂點 y 坐標 k = −⟦b² − 4ac|4a⟧。開口向上時，k < 0 代表頂點在 x 軸下方，一定穿過 x 軸兩次，也就是判別式 > 0。' },
  ],
};

/* ═════════ 多項式函數：三次方程式的實根個數 ═════════ */

const CR: Frame = { l: 30, r: 410, t: 20, b: 400, x0: -3.5, x1: 3.5, y0: -6, y1: 6 };

const cubicRoots: ToolDef = {
  slug: 'cubic-equation-number-of-real-roots',
  title: '三次方程式有幾個實根',
  short: '把 x³ − 3x = k 看成曲線和水平線的交點，拖水平線數交點。',
  book: BOOK,
  chapter: '多項式函數',
  track: TRACK,
  seoTitle: '三次方程式實根個數互動圖解｜x³ − 3x = k 有三相異實根時 k 的範圍',
  seoDescription:
    '把方程式 x³ − 3x = k 拆成曲線 y = x³ − 3x 和水平線 y = k，拖動水平線，交點個數就是實根個數：夾在兩個轉折點之間有 3 個，碰到轉折點有重根，跑出去只剩 1 個。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '方程式 x³ − 3x − k = 0 有三個相異實根，求 k 的範圍。',
  params: [
    { key: 'k', label: '水平線 y = k', min: -5, max: 5, step: 0.1, hidden: true },
    { key: 'p', label: '曲線 y = x³ − px 的 p', min: -3, max: 6, step: 1, smooth: false },
  ],
  steps: [
    { title: '把方程式拆成兩個圖形', text: 'x³ − 3x − k = 0 改寫成 x³ − 3x = k。左邊是曲線，右邊是水平線，交點的 x 坐標就是方程式的實根。', values: { k: 1, p: 3 } },
    { title: '找兩個轉折點', text: 'y = x³ − 3x 在 x = −1 時是 2，在 x = 1 時是 −2。曲線先上去到 2，再下來到 −2，再往上。', values: { k: 1, p: 3 } },
    { title: '−2 < k < 2：三個交點', text: '水平線夾在兩個轉折點高度之間，會切過曲線三次，所以有三相異實根。答案 −2 < k < 2。', values: { k: -1, p: 3 } },
    { title: 'k = 2：重根', text: '水平線碰到轉折點，只剩兩個交點：x = −1 是重根，x = 2 是另一個根。x³ − 3x − 2 = (x + 1)²(x − 2)。', values: { k: 2, p: 3 } },
    { title: '|k| > 2：只剩一個', text: '水平線高過轉折點，只交一次。三次方程式至少有一個實根，因為曲線從左下一路通到右上。', values: { k: 3.5, p: 3 } },
    { title: '沒有轉折點的三次函數', text: 'p ≤ 0 時 y = x³ − px 一路往上，不管 k 是多少都只有一個交點。', values: { k: 1, p: -1 } },
  ],
  viewBox: [440, 420],
  render: (v) => {
    const { k, p } = v;
    const f = (x: number) => x ** 3 - p * x;
    const pts: [number, number][] = [];
    for (let x = CR.x0; x <= CR.x1 + 1e-9; x += 0.03) pts.push([X(CR, x), Y(CR, clamp(f(x), CR.y0 - 3, CR.y1 + 3))]);
    const roots = cubicRootsOf(p, k);
    const xe = p > 0 ? Math.sqrt(p / 3) : 0;
    const M = p > 0 ? f(-xe) : 0;
    const col = roots.length === 3 ? C.accent : roots.length === 2 ? C.green : C.red;
    return (
      <g>
        <defs>
          <clipPath id="cr-clip"><rect x={CR.l} y={CR.t} width={CR.r - CR.l} height={CR.b - CR.t} /></clipPath>
        </defs>
        <Plane F={CR} step={1} label={1} />
        {p > 0 && (
          <g>
            <rect x={CR.l} y={Y(CR, M)} width={CR.r - CR.l} height={Y(CR, -M) - Y(CR, M)} fill={C.accentSoft} />
            {[-1, 1].map((s) => (
              <g key={s}>
                <line x1={CR.l} y1={Y(CR, -s * M)} x2={CR.r} y2={Y(CR, -s * M)} stroke={C.muted} strokeDasharray="3 3" />
                <circle cx={X(CR, s * xe)} cy={Y(CR, -s * M)} r={4.5} fill={C.blue} />
              </g>
            ))}
          </g>
        )}
        <g clipPath="url(#cr-clip)">
          <polyline points={polyline(pts)} fill="none" stroke={C.navy} strokeWidth={2.6} />
          <line x1={CR.l} y1={Y(CR, k)} x2={CR.r} y2={Y(CR, k)} stroke={col} strokeWidth={2.4} />
        </g>
        {roots.map((r, i) => (
          <g key={i}>
            <line x1={X(CR, r)} y1={Y(CR, k)} x2={X(CR, r)} y2={Y(CR, 0)} stroke={col} strokeDasharray="3 3" />
            <circle cx={X(CR, r)} cy={Y(CR, k)} r={6} fill={col} stroke="#fff" strokeWidth={2} />
          </g>
        ))}
        <Handle x={CR.r - 24} y={Y(CR, k)} label={`y = ${fx(k, 1)}`} dx={-14} dy={k > 0 ? 20 : -10} />
        <text x={CR.l + 6} y={CR.t + 18} fontSize={16} fontWeight={700} fill={col} {...HALO}>
          {roots.length} 個交點
        </text>
      </g>
    );
  },
  readout: (v) => {
    const { k, p } = v;
    const roots = cubicRootsOf(p, k);
    const M = p > 0 ? (2 * p / 3) * Math.sqrt(p / 3) : 0;
    return [
      { label: '方程式', value: `x³ ${p === 0 ? '' : `${p > 0 ? '−' : '+'} ${Math.abs(p) === 1 ? '' : Math.abs(p)}x `}= ${fx(k, 1)}` },
      { label: '轉折點高度', value: p > 0 ? `${fx(M, 2)} 和 ${fx(-M, 2)}` : '沒有轉折點（一路遞增）' },
      { label: '實根', value: roots.map((r) => fx(r, 3)).join('、') + (roots.length === 2 ? '（其中一個是重根）' : ''), strong: true },
      { label: '相異實根個數', value: String(roots.length), strong: true },
    ];
  },
  onDrag: (_px, py) => ({ k: clamp(Math.round(invY(CR, py) * 10) / 10, -5, 5) }),
  dragHint: '上下拖右邊的橘色點，移動水平線 y = k',
  mistakes: [
    '把 k 的範圍寫成 −2 ≤ k ≤ 2。k = ±2 時只有兩個相異實根（一個是重根），題目要三相異實根就不能取等號。',
    '轉折點的 y 坐標算錯符號。x = −1 代入 x³ − 3x 是 −1 + 3 = 2，所以左邊那個轉折點比較高。',
    '以為三次方程式可能沒有實根。三次函數兩端一個往下一個往上，一定會穿過 x 軸，至少一個實根。',
  ],
  faq: [
    { q: '轉折點怎麼找？', a: '高一可以用配方或圖形對稱看出 x³ − 3x 在 x = ±1 轉彎；學了第四冊導數以後，令 f′(x) = 3x² − 3 = 0 就能直接求出。' },
    { q: '這招叫什麼？', a: '把「方程式的解」轉成「兩個圖形的交點」叫做圖解法，把含參數的那一邊單獨放成水平線最好用，因為水平線只會上下移動。' },
  ],
};

/** x³ − px = k 的實根（重根只列一次），由小到大 */
function cubicRootsOf(p: number, k: number) {
  const g = (x: number) => x ** 3 - p * x - k;
  const out: number[] = [];
  const xe = p > 0 ? Math.sqrt(p / 3) : 0;
  const M = p > 0 ? (2 * p / 3) * xe : 0;
  if (p > 0 && Math.abs(Math.abs(k) - M) < 0.05) {
    // 相切：重根在轉折點，另一根 2 × (∓xe)
    const d = k > 0 ? -xe : xe;
    return [d, -2 * d].sort((a, b) => a - b);
  }
  const lo = -6;
  const hi = 6;
  const N = 600;
  let prev = g(lo);
  for (let i = 1; i <= N; i++) {
    const x = lo + ((hi - lo) * i) / N;
    const cur = g(x);
    if (prev === 0) out.push(x - (hi - lo) / N);
    else if (prev * cur < 0) {
      let a = x - (hi - lo) / N;
      let b = x;
      for (let j = 0; j < 40; j++) {
        const m = (a + b) / 2;
        if (g(a) * g(m) <= 0) b = m;
        else a = m;
      }
      out.push((a + b) / 2);
    }
    prev = cur;
  }
  return out;
}

/* ═════════ 多項式函數：勘根定理與二分法 ═════════ */

const BI: Frame = { l: 40, r: 490, t: 20, b: 250, x0: 0.6, x1: 2.1, y0: -3, y1: 8 };
const bisF = (x: number) => x ** 3 + x - 3;
function bisSteps(n: number) {
  const out: [number, number][] = [[1, 2]];
  let [a, b] = [1, 2];
  for (let i = 0; i < n; i++) {
    const m = (a + b) / 2;
    if (bisF(a) * bisF(m) <= 0) b = m;
    else a = m;
    out.push([a, b]);
  }
  return out;
}

const bisection: ToolDef = {
  slug: 'intermediate-value-bisection-method',
  title: '勘根定理與二分法：一路對半切',
  short: '按播放，每切一次區間長度減半，看根被夾在越來越小的範圍裡。',
  book: BOOK,
  chapter: '多項式函數',
  track: TRACK,
  seoTitle: '勘根定理與二分法互動圖解｜x³ + x − 3 = 0 的根在哪兩個數之間',
  seoDescription:
    'f(1) < 0、f(2) > 0，連續函數一定在 1 和 2 之間穿過 x 軸，這是勘根定理。按播放用二分法每次取中點、看正負號，區間一路減半，根被夾到小數點後兩、三位。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '證明方程式 x³ + x − 3 = 0 在 1 與 2 之間有實根，並用二分法求出這個根到小數點後第一位。',
  params: [{ key: 'n', label: '切了幾次', min: 0, max: 8, step: 1, smooth: false, play: 8 }],
  steps: [
    { title: '勘根定理', text: 'f(1) = 1 + 1 − 3 = −1 < 0，f(2) = 8 + 2 − 3 = 7 > 0。多項式函數的圖形連續不斷，從負變正一定穿過 x 軸，所以 1 和 2 之間有根。', values: { n: 0 } },
    { title: '切第一次', text: '取中點 1.5：f(1.5) = 3.375 + 1.5 − 3 = 1.875 > 0。正負號在 1 和 1.5 之間改變，根在 (1, 1.5)。', values: { n: 1 } },
    { title: '切第二次', text: '中點 1.25：f(1.25) ≈ 0.20 > 0，根在 (1, 1.25)。', values: { n: 2 } },
    { title: '切到第四次', text: '區間變成 (1.1875, 1.25)，長度 ⟦1|16⟧。兩端四捨五入都是 1.2，所以根 ≈ 1.2。', values: { n: 4 } },
    { title: '一直切下去', text: '每切一次長度減半，切 8 次長度只剩 ⟦1|256⟧ ≈ 0.004。按播放從頭看一遍。', values: { n: 8 } },
  ],
  viewBox: [520, 400],
  render: (v) => {
    const n = Math.round(v.n);
    const ivs = bisSteps(n);
    const [a, b] = ivs[ivs.length - 1];
    const pts: [number, number][] = [];
    for (let x = BI.x0; x <= BI.x1 + 1e-9; x += 0.01) pts.push([X(BI, x), Y(BI, clamp(bisF(x), BI.y0 - 1, BI.y1 + 1))]);
    const strip = { l: 40, r: 490, top: 278, h: 11 };
    const SX = (x: number) => strip.l + ((x - 1) / 1) * (strip.r - strip.l);
    return (
      <g>
        <Plane F={BI} step={0.5} label={1} />
        <rect x={X(BI, a)} y={BI.t} width={Math.max(1, X(BI, b) - X(BI, a))} height={BI.b - BI.t} fill={C.accentSoft} />
        <polyline points={polyline(pts)} fill="none" stroke={C.navy} strokeWidth={2.4} />
        {[a, b].map((t, i) => (
          <g key={i}>
            <line x1={X(BI, t)} y1={Y(BI, 0)} x2={X(BI, t)} y2={Y(BI, bisF(t))} stroke={bisF(t) < 0 ? C.blue : C.red} strokeWidth={2} />
            <circle cx={X(BI, t)} cy={Y(BI, bisF(t))} r={4.5} fill={bisF(t) < 0 ? C.blue : C.red} />
          </g>
        ))}
        {/* 每一次的區間，疊成一排一排 */}
        <text x={strip.l} y={strip.top - 4} fontSize={11} fill={C.muted}>1</text>
        <text x={strip.r} y={strip.top - 4} fontSize={11} fill={C.muted} textAnchor="end">2</text>
        {ivs.map(([p, q], i) => (
          <g key={i}>
            <rect x={SX(p)} y={strip.top + i * (strip.h + 2)} width={Math.max(1.5, SX(q) - SX(p))} height={strip.h} fill={i === ivs.length - 1 ? C.accent : C.blue} opacity={i === ivs.length - 1 ? 0.95 : 0.35} />
          </g>
        ))}
        <text x={BI.l + 6} y={BI.t + 16} fontSize={14} fontWeight={700} fill={C.navy} {...HALO}>
          f(x) = x³ + x − 3
        </text>
      </g>
    );
  },
  readout: (v) => {
    const n = Math.round(v.n);
    const ivs = bisSteps(n);
    const [a, b] = ivs[ivs.length - 1];
    return [
      { label: '目前區間', value: `(${a}, ${b})`, strong: true },
      { label: 'f(左端)、f(右端)', value: `${fx(bisF(a), 4)}、${fx(bisF(b), 4)}` },
      { label: '區間長度', value: n === 0 ? '1' : `⟦1|${2 ** n}⟧ ≈ ${fx(1 / 2 ** n, 4)}` },
      { label: '真正的根', value: '≈ 1.2134' },
    ];
  },
  mistakes: [
    '只說 f(1) 和 f(2) 異號就有根，沒交代函數連續。勘根定理要求函數在區間上連續，多項式函數一定連續所以可以用。',
    '以為 f(a)、f(b) 同號就一定沒有根。同號時區間裡也可能有兩個根，勘根定理只保證異號時至少一個。',
    '二分法取中點後保留錯邊。要保留「兩端函數值異號」的那一半。',
  ],
  faq: [
    { q: '切幾次能精確到小數點後一位？', a: '長度要小於 0.05 才保證兩端四捨五入一樣，⟦1|2ⁿ⟧ < 0.05 需要 n ≥ 5。這題運氣好，切 4 次兩端已經都是 1.2。' },
    { q: '勘根定理能告訴我有幾個根嗎？', a: '只能保證至少一個。要知道確切個數，要配合函數的增減，例如 x³ + x − 3 一路遞增，所以只有一個實根。' },
  ],
};

/* ═════════ 多項式函數：多項式不等式（穿根法） ═════════ */

const PI: Frame = { l: 30, r: 490, t: 20, b: 260, x0: -5, x1: 6, y0: -12, y1: 12 };
const PIY = 320;

const signChart: ToolDef = {
  slug: 'polynomial-inequality-sign-chart',
  title: '多項式不等式：根把數線切段',
  short: '拖三個根，看曲線在每一段是正是負；偶次方的根碰一下就彈回去。',
  book: BOOK,
  chapter: '多項式函數',
  track: TRACK,
  seoTitle: '多項式不等式互動圖解｜(x + 2)(x − 1)(x − 3) > 0 怎麼解、重根要不要穿',
  seoDescription:
    '(x + 2)(x − 1)(x − 3) > 0：三個根把數線切成四段，從最右邊往左正負交替。拖動三個根看曲線和正負號表一起變，切換成 (x − 1)² 看偶次方的根為什麼不變號。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '解不等式 (x + 2)(x − 1)(x − 3) > 0；再解 (x + 2)(x − 1)²(x − 3) > 0。',
  params: [
    { key: 'r1', label: '根 a', min: -4, max: 5, step: 1, hidden: true },
    { key: 'r2', label: '根 b', min: -4, max: 5, step: 1, hidden: true },
    { key: 'r3', label: '根 c', min: -4, max: 5, step: 1, hidden: true },
    { key: 'sq', label: '中間的根改成平方', min: 0, max: 1, step: 1, kind: 'toggle' },
    { key: 'lt', label: '改解 < 0', min: 0, max: 1, step: 1, kind: 'toggle' },
  ],
  steps: [
    { title: '先找根', text: '(x + 2)(x − 1)(x − 3) = 0 的根是 −2、1、3，把數線切成四段。', values: { r1: -2, r2: 1, r3: 3, sq: 0, lt: 0 } },
    { title: '最右邊一定是正', text: 'x 很大時每個括號都是正的，乘起來是正。往左每經過一個根，就有一個括號變號，整個式子跟著變號：+、−、+、−。', values: { r1: -2, r2: 1, r3: 3, sq: 0, lt: 0 } },
    { title: '取正的那幾段', text: '> 0 要取曲線在 x 軸上方的段：−2 < x < 1 或 x > 3。', values: { r1: -2, r2: 1, r3: 3, sq: 0, lt: 0 } },
    { title: '重根不穿過去', text: '(x − 1)² 不管 x 在 1 的哪一邊都是正的，經過 1 時不變號，曲線碰到 x 軸就彈回去。−2 到 3 之間整段都是負的，解變成 x < −2 或 x > 3。如果題目是 ≥ 0，還要把 x = −2、1、3 加回去。', values: { r1: -2, r2: 1, r3: 3, sq: 1, lt: 0 } },
    { title: '改成 < 0', text: '取曲線在 x 軸下方的段。(x + 2)(x − 1)(x − 3) < 0 的解是 x < −2 或 1 < x < 3。', values: { r1: -2, r2: 1, r3: 3, sq: 0, lt: 1 } },
  ],
  viewBox: [520, 380],
  render: (v) => {
    const { r1, r2, r3, sq, lt } = v;
    const f = (x: number) => (x - r1) * (x - r2) ** (sq ? 2 : 1) * (x - r3);
    // 依 x 範圍內的最大值縮放，讓曲線看得到起伏
    let mx = 1;
    for (let x = PI.x0; x <= PI.x1; x += 0.1) mx = Math.max(mx, Math.abs(f(x)));
    const sc = 10 / Math.min(mx, 40);
    const pts: [number, number][] = [];
    for (let x = PI.x0; x <= PI.x1 + 1e-9; x += 0.03) pts.push([X(PI, x), Y(PI, clamp(f(x) * sc, -13, 13))]);
    const cuts = [PI.x0, ...[r1, r2, r3].sort((a, b) => a - b), PI.x1];
    const segs = cuts.slice(0, -1).map((c, i) => [c, cuts[i + 1]] as [number, number]).filter(([a, b]) => b - a > 1e-9);
    return (
      <g>
        <defs>
          <clipPath id="pi-clip"><rect x={PI.l} y={PI.t} width={PI.r - PI.l} height={PI.b - PI.t} /></clipPath>
        </defs>
        <Plane F={PI} step={1} label={1} yName="" yFmt={() => ''} />
        <polyline points={polyline(pts)} fill="none" stroke={C.navy} strokeWidth={2.4} clipPath="url(#pi-clip)" />
        {/* 正負號表 */}
        <line x1={PI.l} y1={PIY} x2={PI.r} y2={PIY} stroke={C.axis} strokeWidth={1.4} />
        {segs.map(([a, b], i) => {
          const s = f((a + b) / 2);
          const good = lt ? s < 0 : s > 0;
          return (
            <g key={i}>
              {good && <line x1={X(PI, a)} y1={PIY} x2={X(PI, b)} y2={PIY} stroke={C.accent} strokeWidth={8} opacity={0.85} />}
              <text x={(X(PI, a) + X(PI, b)) / 2} y={PIY - 14} fontSize={20} fontWeight={700} textAnchor="middle" fill={s > 0 ? C.red : C.blue}>
                {s > 0 ? '+' : '−'}
              </text>
            </g>
          );
        })}
        {[r1, r2, r3].map((r, i) => (
          <g key={i}>
            <line x1={X(PI, r)} y1={Y(PI, 0)} x2={X(PI, r)} y2={PIY} stroke={C.muted} strokeDasharray="3 3" />
            <circle cx={X(PI, r)} cy={PIY} r={6} fill="#fff" stroke={C.navy} strokeWidth={2} />
            <text x={X(PI, r)} y={PIY + 24} fontSize={13} fontWeight={700} textAnchor="middle" fill={C.navy}>{minus(String(r))}{i === 1 && sq ? '（平方）' : ''}</text>
          </g>
        ))}
        {[r1, r2, r3].map((r, i) => (
          <Handle key={`h${i}`} x={X(PI, r)} y={Y(PI, 0)} />
        ))}
      </g>
    );
  },
  readout: (v) => {
    const { r1, r2, r3, sq, lt } = v;
    const fac = (r: number, pow = 1) => `(x ${r < 0 ? '+' : '−'} ${Math.abs(r)})${pow === 2 ? '²' : ''}`.replace('(x − 0)', 'x').replace('(x + 0)', 'x');
    const f = (x: number) => (x - r1) * (x - r2) ** (sq ? 2 : 1) * (x - r3);
    const cuts = [-Infinity, ...[r1, r2, r3].sort((a, b) => a - b), Infinity];
    const parts: string[] = [];
    for (let i = 0; i < cuts.length - 1; i++) {
      const [a, b] = [cuts[i], cuts[i + 1]];
      if (b - a < 1e-9) continue;
      const mid = a === -Infinity ? b - 1 : b === Infinity ? a + 1 : (a + b) / 2;
      const s = f(mid);
      if (lt ? s < 0 : s > 0) {
        if (a === -Infinity) parts.push(`x < ${minus(String(b))}`);
        else if (b === Infinity) parts.push(`x > ${minus(String(a))}`);
        else parts.push(`${minus(String(a))} < x < ${minus(String(b))}`);
      }
    }
    return [
      { label: '不等式', value: `${fac(r1)}${fac(r2, sq ? 2 : 1)}${fac(r3)} ${lt ? '<' : '>'} 0` },
      { label: '解', value: parts.length ? parts.join(' 或 ') : '無解', strong: true },
    ];
  },
  onDrag: (px, py, v, start) => {
    const x = clamp(Math.round(invX(PI, px)), -4, 5);
    const keys = ['r1', 'r2', 'r3'];
    if (start) {
      const g = nearest(px, py, [v.r1, v.r2, v.r3].map((r) => [X(PI, r), Y(PI, 0)] as [number, number]));
      return { _g: g, [keys[g]]: x };
    }
    return { [keys[v._g ?? 0]]: x };
  },
  dragHint: '沿 x 軸左右拖三個根',
  mistakes: [
    '最高次項係數是負的還從「最右邊是正」開始。要先把 x 的係數都化成正的，例如 (2 − x) 要改寫成 −(x − 2)，不等號跟著反向。',
    '遇到平方的根照樣變號。偶次方的根兩側同號，奇次方的根兩側才異號。',
    '> 0 時把根也算進去。式子等於 0 的點不滿足 > 0，端點要用空心。',
  ],
  faq: [
    { q: '為什麼最右邊一定是正的？', a: '把每個因式都寫成 (x − 根) 的樣子，x 比所有根都大時每個括號都是正數，乘起來是正。' },
    { q: '遇到 x² + x + 1 這種沒有實根的因式怎麼辦？', a: '判別式 < 0 且首項係數為正，它永遠是正的，可以直接把它從不等式兩邊約掉，不影響正負。' },
  ],
};

/* ═════════ 絕對值函數疊合：兩個 V 加成一個盆 ═════════ */

const AV: Frame = { l: 40, r: 515, t: 60, b: 300, x0: -10, x1: 7, y0: -1, y1: 17 };
const avStage = (k: number) => (k < 0.15 ? 0 : k < 0.6 ? 1 : 2);
const AV_STAGE = ['疊合前：兩個 V 分開畫', '疊合中：把藍色的高度一段一段加到紅色上', '疊合後：兩個 V 加成一個盆'];
/** |x + m| 的寫法 */
const absTerm = (m: number) => (m === 0 ? '|x|' : `|x ${m > 0 ? '+' : '−'} ${Math.abs(m)}|`);

const absAnim: ToolDef = {
  slug: 'absolute-value-graph-superposition-animation',
  title: '絕對值函數疊合：兩個 V 加成一個盆',
  short: '按播放，看 |x + 1| 和 |x + 5| 兩個 V 加起來，變成中間一段平的圖形。',
  book: BOOK,
  chapter: '數與式',
  track: TRACK,
  seoTitle: '絕對值函數疊合動畫｜y = |x + 1| + |x + 5| 的圖形與最小值 4',
  seoDescription:
    '按播放看兩個絕對值函數相加的過程：疊合前是 |x + 1| 與 |x + 5| 兩個 V 形，疊合中把一個 V 的高度逐點加到另一個上，疊合後變成兩邊斜率 ±2、中間一段平的圖形，最小值等於兩個轉折點的距離 4。可調整兩個轉折點，附常見錯誤，老師可投影或嵌入上課使用。',
  question: 'y = |x + 1| + |x + 5| 的圖形長什麼樣子？最小值是多少？在哪些 x 取到？',
  params: [
    { key: 'k', label: '疊合進度', min: 0, max: 1, step: 0.01, play: 6, ticks: [0, 0.6, 1], tickLabel: (n) => (n === 0 ? '疊合前' : n === 1 ? '疊合後' : '加完'), fmt: (n) => ['疊合前', '疊合中', '疊合後'][avStage(n)] },
    { key: 'm', label: '紅色 |x + m| 的 m', min: -4, max: 6, step: 1, smooth: false },
    { key: 'n', label: '藍色 |x + n| 的 n', min: -4, max: 6, step: 1, smooth: false },
  ],
  steps: [
    { title: '疊合前', text: '紅色 y = |x + 1| 的轉折點在 x = −1，藍色 y = |x + 5| 的轉折點在 x = −5。兩個都是 V 形，斜率 −1 和 1。', values: { k: 0, m: 1, n: 5 } },
    { title: '一點一點加上去', text: '每個 x 都把藍色的高度加到紅色上（藍色箭頭）。兩個轉折點把數線切成三段，每段的斜率各自相加。', values: { k: 0.4, m: 1, n: 5 } },
    { title: '疊合後', text: 'x ≤ −5：斜率 −1 + (−1) = −2；−5 ≤ x ≤ −1：斜率 1 + (−1) = 0，是平的；x ≥ −1：斜率 2。所以圖形像一個盆，最小值 4。', values: { k: 1, m: 1, n: 5 } },
    { title: '最小值就是距離', text: '|x + 1| + |x + 5| 是 x 到 −1 和到 −5 的距離和。x 夾在兩點中間時，距離和剛好是兩點的距離 4。', values: { k: 1, m: 1, n: 5 } },
    { title: '轉折點靠近一點', text: '|x − 2| + |x + 1|：轉折點在 2 和 −1，平的那段變成 −1 ≤ x ≤ 2，最小值 3。把 m、n 調成一樣，平的那段縮成一個點，最小值 0。', values: { k: 1, m: -2, n: 1 } },
  ],
  viewBox: [540, 350],
  render: (v) => {
    const k = clamp(v.k, 0, 1);
    const m = Math.round(v.m);
    const n = Math.round(v.n);
    const F = AV;
    const st = avStage(k);
    const t = st === 0 ? 0 : st === 1 ? (k - 0.15) / 0.45 : 1;
    const u = st === 2 ? (k - 0.6) / 0.4 : 0;
    const partOp = 1 - 0.8 * u;
    const f1 = (x: number) => Math.abs(x + m);
    const f2 = (x: number) => Math.abs(x + n);
    const line = (f: (x: number) => number) => {
      const xs = [F.x0, -m, -n, F.x1].filter((x) => x >= F.x0 && x <= F.x1).sort((a, b) => a - b);
      return polyline(xs.map((x) => [X(F, x), Y(F, clamp(f(x), F.y0 - 3, F.y1 + 3))]));
    };
    const lo = Math.min(-m, -n);
    const hi = Math.max(-m, -n);
    const minV = hi - lo;
    const xs: number[] = [];
    for (let x = -9; x <= 6; x++) xs.push(x);
    return (
      <g>
        <defs>
          <clipPath id="av-clip"><rect x={F.l} y={F.t} width={F.r - F.l} height={F.b - F.t} /></clipPath>
          <marker id="av-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill={C.blue} /></marker>
        </defs>
        <text x={F.l} y={22} fontSize={15} fontWeight={700} fill={C.navy}>{AV_STAGE[st]}</text>
        <text x={F.l} y={44} fontSize={13} fontWeight={700}>
          <tspan fill={C.muted}>y = </tspan>
          <tspan fill={C.red}>{absTerm(m)}</tspan>
          <tspan fill={C.muted}> + </tspan>
          <tspan fill={C.blue}>{absTerm(n)}</tspan>
        </text>
        <Plane F={F} step={1} label={2} />
        <g clipPath="url(#av-clip)">
          <polyline points={line(f1)} fill="none" stroke={C.red} strokeWidth={st === 0 ? 2.6 : 1.6} opacity={partOp} />
          <polyline points={line(f2)} fill="none" stroke={C.blue} strokeWidth={st === 0 ? 2.6 : 1.6} opacity={partOp} />
          {st === 1 && xs.map((x) => {
            const d = t * f2(x);
            if (d < 0.15 || f1(x) + d > F.y1) return null;
            return <line key={x} x1={X(F, x)} y1={Y(F, f1(x))} x2={X(F, x)} y2={Y(F, f1(x) + d)} stroke={C.blue} strokeWidth={1.8} markerEnd="url(#av-ar)" />;
          })}
          {st >= 1 && <polyline points={line((x) => f1(x) + t * f2(x))} fill="none" stroke={C.accent} strokeWidth={3.2} />}
        </g>
        {st === 0 && (
          <g>
            <circle cx={X(F, -m)} cy={Y(F, 0)} r={4} fill={C.red} />
            <circle cx={X(F, -n)} cy={Y(F, 0)} r={4} fill={C.blue} />
          </g>
        )}
        {u > 0.3 && (
          <g opacity={Math.min(1, (u - 0.3) / 0.4)}>
            <line x1={X(F, lo)} y1={Y(F, 0)} x2={X(F, lo)} y2={Y(F, minV)} stroke={C.navy} strokeDasharray="3 3" />
            <line x1={X(F, hi)} y1={Y(F, 0)} x2={X(F, hi)} y2={Y(F, minV)} stroke={C.navy} strokeDasharray="3 3" />
            <line x1={X(F, lo)} y1={Y(F, minV)} x2={X(F, hi)} y2={Y(F, minV)} stroke={C.accent} strokeWidth={6} opacity={0.35} />
            <circle cx={X(F, lo)} cy={Y(F, minV)} r={4.5} fill={C.accent} />
            <circle cx={X(F, hi)} cy={Y(F, minV)} r={4.5} fill={C.accent} />
            <text x={X(F, (lo + hi) / 2)} y={Y(F, minV) - 10} fontSize={12} fontWeight={700} fill={C.accent} textAnchor="middle" {...HALO}>{`最小值 ${minV}`}</text>
            {minV > 0 && <text x={X(F, (lo + hi) / 2)} y={Y(F, minV) + 18} fontSize={11} fill={C.navy} textAnchor="middle" {...HALO}>斜率 0</text>}
            <text x={X(F, Math.max(F.x0 + 1.2, lo - 3.2))} y={Y(F, Math.min(F.y1 - 1, minV + 2 * (lo - Math.max(F.x0 + 1.2, lo - 3.2)) ))} fontSize={11} fill={C.navy} textAnchor="middle" {...HALO}>斜率 −2</text>
            <text x={X(F, Math.min(F.x1 - 1.2, hi + 3.2))} y={Y(F, Math.min(F.y1 - 1, minV + 2 * (Math.min(F.x1 - 1.2, hi + 3.2) - hi)))} fontSize={11} fill={C.navy} textAnchor="middle" {...HALO}>斜率 2</text>
          </g>
        )}
        <text x={F.r} y={F.b + 38} fontSize={12} textAnchor="end">
          <tspan fill={C.red} fontWeight={700}>{absTerm(m)}</tspan>
          <tspan fill={C.muted}>　+　</tspan>
          <tspan fill={C.blue} fontWeight={700}>{absTerm(n)}</tspan>
          <tspan fill={C.muted}>　=　</tspan>
          <tspan fill={C.accent} fontWeight={700}>兩者的和</tspan>
        </text>
      </g>
    );
  },
  readout: (v) => {
    const m = Math.round(v.m);
    const n = Math.round(v.n);
    const lo = Math.min(-m, -n);
    const hi = Math.max(-m, -n);
    const st = avStage(v.k);
    return [
      { label: '目前', value: ['疊合前', '疊合中', '疊合後'][st] },
      { label: '函數', value: `y = ${absTerm(m)} + ${absTerm(n)}` },
      { label: '轉折點', value: lo === hi ? `x = ${minus(String(lo))}` : `x = ${minus(String(lo))}、x = ${minus(String(hi))}` },
      { label: '三段斜率', value: lo === hi ? '−2、2' : '−2、0、2' },
      { label: '最小值', value: lo === hi ? `0（只在 x = ${minus(String(lo))}）` : `${hi - lo}（${minus(String(lo))} ≤ x ≤ ${minus(String(hi))} 都取到）`, strong: true },
    ];
  },
  mistakes: [
    '以為最小值只在一個點取到。兩個轉折點中間整段都是最小值，答案要寫成一個範圍。',
    '把最小值算成兩個轉折點的和。|x + 1| + |x + 5| 的最小值是 −1 和 −5 的距離 4，不是 1 + 5。',
    '畫圖時中間那段畫成 V。兩段斜率 1 和 −1 在中間抵消，那一段是水平線。',
  ],
  faq: [
    { q: '三個絕對值相加呢？', a: '例如 |x − 1| + |x − 2| + |x − 6|，轉折點有三個，斜率依序是 −3、−1、1、3，最小值在中間那個轉折點 x = 2 取到，平的那段縮成一個點。' },
    { q: '一定要畫圖嗎？', a: '只問最小值時，用「距離和」最快：x 夾在兩點之間，距離和就是兩點的距離。要畫圖或解 |x + 1| + |x + 5| = k 時，分三段去絕對值。' },
  ],
};

export const MATH_BOOK1B_TOOLS: ToolDef[] = [amgm, sectionPoint, nines, absSum, absAnim, quadVertex, cubicRoots, bisection, signChart];
