import type { ToolDef, Values } from './types';
import { C } from './types';
import { fx, clamp, X, Y, invX, polyline, type Frame } from './defs-math-chapters';
import { T, r1, rev, Arrow, Box } from './defs-bio-a';

/* 生物互動圖解：選修生物Ⅰ（細胞與遺傳）5 支、選修生物Ⅱ（植物）5 支。 */

const E1 = '選修生物Ⅰ';
const E2 = '選修生物Ⅱ';
const TRACK = '分科測驗';

/* ═════════ 選修生物Ⅰ 1：物質通過細胞膜的方式 ═════════ */

const MODES = ['簡單擴散', '促進性擴散', '主動運輸'];
const MT: Frame = { l: 290, r: 505, t: 50, b: 250, x0: -5, x1: 10, y0: -5, y1: 10 };
const simple = (c: number) => 0.55 * c;
const facil = (c: number) => (Math.sign(c) * 8 * Math.abs(c)) / (2 + Math.abs(c));
const active = (atp: boolean) => (atp ? 5 : 0);
const rate = (m: number, c: number, atp: boolean) => (m === 0 ? simple(c) : m === 1 ? facil(c) : active(atp) + simple(c) * 0.05);

const transport: ToolDef = {
  subject: '生物',
  slug: 'membrane-transport-diffusion-facilitated-active',
  title: '物質進出細胞膜：擴散、促進性擴散、主動運輸',
  short: '拉膜內外的濃度差，比較三種運輸方式的速率曲線。促進性擴散會飽和，主動運輸能逆著濃度梯度，但關掉 ATP 就停了。先猜再揭曉。',
  book: E1,
  chapter: '細胞',
  track: TRACK,
  seoTitle: '細胞膜運輸互動圖解｜簡單擴散、促進性擴散、主動運輸的速率與濃度關係',
  seoDescription:
    '調整細胞外與細胞內的濃度差，比較簡單擴散（速率與濃度差成正比）、促進性擴散（需要通道或載體蛋白、會飽和）、主動運輸（逆濃度梯度、消耗 ATP）。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '細胞外某物質的濃度比細胞內低，細胞仍持續把它運進來。這是哪一種運輸方式？加入呼吸作用抑制劑後會怎樣？',
  guess: { prompt: '細胞外濃度比細胞內低時，哪一種方式還能把物質運進細胞？', options: ['簡單擴散', '促進性擴散', '主動運輸', '三種都可以'], answer: 2, reveal: 'rev' },
  params: [
    { key: 'c', label: '濃度差（細胞外減細胞內）', min: -5, max: 10, step: 0.5, play: 6, fmt: (n) => fx(n, 1) },
    { key: 'm', label: '運輸方式', min: 0, max: 2, step: 1, smooth: false, ticks: [0, 1, 2], tickLabel: (n) => MODES[n], fmt: (n) => MODES[Math.round(n)] },
    { key: 'atp', label: '細胞有 ATP（關掉 = 加呼吸抑制劑）', min: 0, max: 1, step: 1, kind: 'toggle' },
    rev,
  ],
  steps: [
    { title: '先猜', text: '橫軸是細胞外減細胞內的濃度差，負的表示細胞內比較濃。縱軸是物質進入細胞的速率，負的表示往外跑。先選答案。', values: { c: -3, m: 0, atp: 1, rev: 0 } },
    { title: '簡單擴散', text: '氧氣、二氧化碳這類小分子直接穿過磷脂雙層，順著濃度梯度移動，速率和濃度差成正比。濃度差為負時就往外跑。', values: { c: 6, m: 0, atp: 1, rev: 1 } },
    { title: '促進性擴散會飽和', text: '葡萄糖、離子要靠通道或載體蛋白，一樣順著濃度梯度、不耗能。載體數量有限，濃度差再大，速率也有上限。', values: { c: 9, m: 1, atp: 1, rev: 1 } },
    { title: '主動運輸：逆著濃度梯度', text: '細胞內已經比較濃，載體蛋白仍消耗 ATP 把物質打進來，例如鈉鉀幫浦、根毛吸收礦物離子。', values: { c: -3, m: 2, atp: 1, rev: 1 } },
    { title: '沒有 ATP 就停了', text: '加入呼吸作用抑制劑，ATP 不足，主動運輸幾乎停止。兩種擴散不受影響，這是分辨主動運輸最直接的實驗。', values: { c: -3, m: 2, atp: 0, rev: 1 } },
  ],
  viewBox: [520, 300],
  render: (v) => {
    const m = Math.round(v.m);
    const atp = v.atp === 1;
    const rt = rate(m, v.c, atp);
    const outN = Math.round(clamp(6 + v.c, 1, 16));
    const inN = 6;
    const show = v.rev === 1 || m !== 2 || v.c >= 0;
    return (
      <g>
        {/* 膜 */}
        <rect x={20} y={132} width={240} height={36} fill="#f6e1c4" />
        {Array.from({ length: 16 }, (_, i) => (
          <g key={i}>
            <circle cx={28 + i * 15} cy={136} r={4} fill={C.accent} />
            <circle cx={28 + i * 15} cy={164} r={4} fill={C.accent} />
          </g>
        ))}
        {m > 0 && <rect x={120} y={124} width={30} height={52} rx={8} fill={m === 1 ? C.green : '#8e3b8a'} />}
        {m === 2 && atp && <T x={160} y={190} size={11} color="#8e3b8a" bold>ATP → ADP</T>}
        <T x={24} y={40} size={12} color={C.axis}>細胞外</T>
        <T x={24} y={290} size={12} color={C.axis}>細胞內</T>
        {Array.from({ length: outN }, (_, i) => (
          <circle key={`o${i}`} cx={40 + ((i * 53) % 210)} cy={60 + ((i * 37) % 60)} r={5} fill={C.blue} />
        ))}
        {Array.from({ length: inN }, (_, i) => (
          <circle key={`i${i}`} cx={40 + ((i * 61) % 210)} cy={200 + ((i * 29) % 70)} r={5} fill={C.blue} />
        ))}
        {show && Math.abs(rt) > 0.05 && <Arrow x1={135} y1={rt > 0 ? 95 : 205} x2={135} y2={rt > 0 ? 205 : 95} col={C.red} w={2 + Math.min(Math.abs(rt), 8) / 2} />}
        <Box F={MT} xs={[-5, 0, 5, 10]} ys={[-5, 0, 5, 10]} xName="濃度差" yName="進入速率" yFmt={(n) => fx(n, 0)} />
        <line x1={r1(X(MT, 0))} x2={r1(X(MT, 0))} y1={MT.t} y2={MT.b} stroke={C.axis} strokeDasharray="3 3" />
        <line x1={MT.l} x2={MT.r} y1={r1(Y(MT, 0))} y2={r1(Y(MT, 0))} stroke={C.axis} strokeDasharray="3 3" />
        {[0, 1, 2].map((k) => {
          if (k === 2 && !show) return null;
          const pts = Array.from({ length: 31 }, (_, i) => {
            const c = -5 + i * 0.5;
            return [X(MT, c), Y(MT, clamp(rate(k, c, atp), -5, 10))] as [number, number];
          });
          const col = [C.blue, C.green, '#8e3b8a'][k];
          return <polyline key={k} points={polyline(pts)} fill="none" stroke={col} strokeWidth={k === m ? 3 : 1.3} opacity={k === m ? 1 : 0.45} />;
        })}
        <circle cx={r1(X(MT, v.c))} cy={r1(Y(MT, clamp(show ? rt : 0, -5, 10)))} r={6} fill={C.accent} stroke="#fff" strokeWidth={2} />
      </g>
    );
  },
  readout: (v) => {
    const m = Math.round(v.m);
    const rt = rate(m, v.c, v.atp === 1);
    return [
      { label: MODES[m], value: m === 2 && !v.rev && v.c < 0 ? '先猜再揭曉' : Math.abs(rt) < 0.05 ? '幾乎沒有淨移動' : rt > 0 ? `進入細胞，速率 ${fx(rt, 1)}` : `離開細胞，速率 ${fx(-rt, 1)}`, strong: true },
      { label: '需要膜蛋白', value: m === 0 ? '不需要' : m === 1 ? '需要通道或載體蛋白' : '需要載體蛋白（幫浦）' },
      { label: '消耗 ATP', value: m === 2 ? '需要，可逆著濃度梯度' : '不需要，只能順著濃度梯度' },
    ];
  },
  onDrag: (px, py): Values | null => (px < MT.l - 10 || py > MT.b + 10 ? null : { c: Math.round(clamp(invX(MT, px), -5, 10) * 2) / 2 }),
  dragHint: '在右邊圖上左右拖改濃度差',
  mistakes: [
    '以為促進性擴散要消耗能量，因為有用到蛋白質。促進性擴散一樣順著濃度梯度，不耗 ATP；要逆濃度梯度才是主動運輸。',
    '以為擴散到濃度相等後分子就不動了。分子仍持續隨機運動，只是兩邊進出量相等，淨移動為零。',
    '看到有飽和現象就判定是主動運輸。促進性擴散也會飽和，要看是否逆濃度梯度、是否受 ATP 影響。',
  ],
  faq: [
    { q: '為什麼促進性擴散會有上限？', a: '膜上的通道或載體蛋白數量有限，全部都在忙的時候，濃度差再大也運不快，曲線就趨於平緩。' },
    { q: '水分子怎麼通過細胞膜？', a: '少部分直接穿過磷脂雙層，大部分經由水通道蛋白，屬於促進性擴散的一種，方向一樣由水勢高往水勢低。' },
  ],
};

/* ═════════ 選修生物Ⅰ 2：酵素抑制劑（競爭型與非競爭型） ═════════ */

const INH = ['沒有抑制劑', '競爭型抑制劑', '非競爭型抑制劑'];
const VM = 10;
const KM = 2;
const vel = (S: number, k: number, I: number) => (k === 1 ? (VM * S) / (KM * (1 + I) + S) : k === 2 ? (VM / (1 + I)) * (S / (KM + S)) : (VM * S) / (KM + S));
const IG: Frame = { l: 60, r: 330, t: 40, b: 260, x0: 0, x1: 30, y0: 0, y1: 11 };

const inhibition: ToolDef = {
  subject: '生物',
  slug: 'enzyme-inhibition-competitive-noncompetitive',
  title: '酵素抑制劑：競爭型和非競爭型',
  short: '加入抑制劑，再把受質濃度一路拉高。競爭型的最大速率追得回來，非競爭型永遠被壓低。右邊同步畫出抑制劑卡在哪裡。',
  book: E1,
  chapter: '細胞的能量',
  track: TRACK,
  seoTitle: '酵素抑制劑互動圖解｜競爭型與非競爭型抑制的反應速率曲線、增加受質濃度的效果',
  seoDescription:
    '比較競爭型抑制劑（和受質搶活化位，增加受質可恢復最大速率）與非競爭型抑制劑（結合在別處改變酵素形狀，最大速率下降）。拖動受質濃度、調整抑制劑濃度，即時看反應速率曲線。老師可投影或嵌入上課使用。',
  question: '在酵素反應中加入某抑制劑，反應變慢；再大量增加受質濃度，反應速率回到原本的最大值。這是哪一型抑制劑？',
  guess: { prompt: '受質濃度很高時，哪一種抑制劑的影響幾乎消失？', options: ['競爭型', '非競爭型', '兩種都消失', '兩種都不會消失'], answer: 0, reveal: 'rev' },
  params: [
    { key: 'S', label: '受質濃度', min: 0, max: 30, step: 0.5, play: 6, fmt: (n) => fx(n, 1) },
    { key: 'k', label: '抑制劑種類', min: 0, max: 2, step: 1, smooth: false, ticks: [0, 1, 2], tickLabel: (n) => ['無', '競爭型', '非競爭型'][n], fmt: (n) => INH[Math.round(n)] },
    { key: 'I', label: '抑制劑濃度', min: 0, max: 3, step: 0.5, fmt: (n) => fx(n, 1) },
    rev,
  ],
  steps: [
    { title: '先猜', text: '黑色虛線是沒有抑制劑的曲線：受質越多反應越快，最後趨近最大速率。先選答案，再看兩種抑制劑。', values: { S: 4, k: 0, I: 1, rev: 0 } },
    { title: '競爭型：和受質搶位置', text: '抑制劑的形狀像受質，佔住活化位。受質少的時候被搶得厲害，速率掉很多。', values: { S: 3, k: 1, I: 2, rev: 1 } },
    { title: '競爭型：受質夠多就搶贏', text: '受質濃度拉到很高，受質佔滿活化位的機會遠大於抑制劑，速率追回接近原本的最大速率。', values: { S: 30, k: 1, I: 2, rev: 1 } },
    { title: '非競爭型：改變酵素形狀', text: '抑制劑結合在活化位以外的地方，使活化位變形。被抑制的酵素等於失效，受質再多也救不回來，最大速率下降。', values: { S: 30, k: 2, I: 2, rev: 1 } },
  ],
  viewBox: [520, 300],
  render: (v) => {
    const k = Math.round(v.k);
    const base = Array.from({ length: 61 }, (_, i) => [X(IG, i / 2), Y(IG, vel(i / 2, 0, 0))] as [number, number]);
    const cur = Array.from({ length: 61 }, (_, i) => [X(IG, i / 2), Y(IG, vel(i / 2, k, v.I))] as [number, number]);
    const hidden = v.rev === 0 && k !== 0;
    const now = vel(v.S, k, v.I);
    return (
      <g>
        <Box F={IG} xs={[0, 10, 20, 30]} ys={[0, 5, 10]} xName="受質濃度" yName="反應速率" />
        <line x1={IG.l} x2={IG.r} y1={r1(Y(IG, VM))} y2={r1(Y(IG, VM))} stroke={C.muted} strokeDasharray="2 4" />
        <T x={IG.r} y={Y(IG, VM) - 6} size={10} anchor="end" color={C.muted}>最大速率</T>
        <polyline points={polyline(base)} fill="none" stroke={C.navy} strokeWidth={1.6} strokeDasharray="6 4" />
        {k > 0 && !hidden && <polyline points={polyline(cur)} fill="none" stroke={k === 1 ? C.blue : C.red} strokeWidth={3} />}
        {k > 0 && !hidden && k === 2 && <line x1={IG.l} x2={IG.r} y1={r1(Y(IG, VM / (1 + v.I)))} y2={r1(Y(IG, VM / (1 + v.I)))} stroke={C.red} strokeDasharray="2 4" />}
        <circle cx={r1(X(IG, v.S))} cy={r1(Y(IG, hidden ? vel(v.S, 0, 0) : now))} r={7} fill={C.accent} stroke="#fff" strokeWidth={2} />
        {/* 酵素示意 */}
        <g transform="translate(430 150)">
          <path d={k === 2 && v.I > 0 ? 'M -50 -30 L 50 -30 L 50 30 L 14 30 L 8 14 L -8 22 L -14 30 L -50 30 Z' : 'M -50 -30 L 50 -30 L 50 30 L 14 30 L 14 10 L -14 10 L -14 30 L -50 30 Z'} fill="#6fa8dc" />
          <T x={0} y={-8} size={11} anchor="middle" color="#fff" bold>酵素</T>
          {k === 1 && v.I > 0 ? (
            <g>
              <path d="M -12 32 L 12 32 L 12 12 L 0 4 L -12 12 Z" fill={C.blue} stroke="#fff" />
              <T x={0} y={62} size={11} anchor="middle" color={C.blue}>抑制劑佔住活化位</T>
            </g>
          ) : (
            <rect x={-12} y={14} width={24} height={20} rx={3} fill={k === 2 && v.I > 0 ? '#bbb' : C.accent} />
          )}
          {k === 2 && v.I > 0 && (
            <g>
              <circle cx={50} cy={-30} r={12} fill={C.red} />
              <T x={0} y={62} size={11} anchor="middle" color={C.red}>結合在別處，活化位變形</T>
            </g>
          )}
          {k !== 0 && v.I > 0 && <rect x={-12} y={80} width={24} height={20} rx={3} fill={C.accent} />}
          {k !== 0 && v.I > 0 && <T x={20} y={95} size={11}>受質</T>}
        </g>
      </g>
    );
  },
  readout: (v) => {
    const k = Math.round(v.k);
    const r0 = vel(v.S, 0, 0);
    const r = vel(v.S, k, v.I);
    const hidden = v.rev === 0 && k !== 0;
    return [
      { label: '反應速率', value: hidden ? '先猜再揭曉' : `${fx(r, 2)}（沒有抑制劑時 ${fx(r0, 2)}）`, strong: true },
      { label: '剩下的比例', value: hidden ? '—' : `${Math.round((r / r0 || 1) * 100)}%` },
      { label: '最大速率', value: k === 2 ? `下降為 ${fx(VM / (1 + v.I), 2)}` : `不變，仍是 ${VM}` },
    ];
  },
  onDrag: (px, py): Values | null => (px > IG.r + 20 || py > IG.b + 10 ? null : { S: Math.round(clamp(invX(IG, px), 0, 30) * 2) / 2 }),
  dragHint: '在左邊圖上左右拖改受質濃度',
  mistakes: [
    '以為非競爭型抑制劑只要加多一點受質就能克服。它不佔活化位，受質再多也進不了變形的活化位，最大速率永遠被壓低。',
    '以為競爭型抑制劑會讓最大速率下降。受質濃度夠高時速率能回到原本的最大值，差在要更多受質才達到一半速率。',
    '把抑制劑和高溫變性混為一談。可逆的抑制劑移除後酵素就恢復，高溫變性回不去。',
  ],
  faq: [
    { q: '生活中有競爭型抑制劑的例子嗎？', a: '許多藥物就是。例如有些抗生素的形狀和細菌酵素的受質相似，搶走活化位，讓細菌無法合成需要的物質。' },
    { q: '回饋抑制是什麼？', a: '一連串反應的最終產物累積太多時，回頭抑制前面某個酵素，讓整條路徑慢下來，避免浪費原料。' },
  ],
};

/* ═════════ 選修生物Ⅰ 3：DNA 半保留複製（梅瑟生－史塔爾實驗） ═════════ */

const MODELS = ['半保留', '全保留', '分散'];
/** 每個模型在第 g 代的條帶：位置 0 = 重（15N/15N）、0.5 = 中間、1 = 輕；比例 */
function bands(model: number, g: number): [number, number][] {
  if (g === 0) return [[0, 1]];
  const n = Math.pow(2, g);
  if (model === 0) return g === 1 ? [[0.5, 1]] : [[0.5, 2 / n], [1, 1 - 2 / n]];
  if (model === 1) return [[0, 1 / n], [1, 1 - 1 / n]];
  return [[1 - 1 / n, 1]];
}
const BAND_NAME = (p: number) => (p < 0.05 ? '重' : Math.abs(p - 0.5) < 0.05 ? '中' : p > 0.95 ? '輕' : '偏輕');

const replication: ToolDef = {
  subject: '生物',
  slug: 'dna-replication-semiconservative-meselson-stahl',
  title: 'DNA 半保留複製：離心管裡的條帶',
  short: '細菌先養在重氮，再換到輕氮繁殖。按播放一代一代看離心管的條帶，切換三種假說比較預測，看哪一種符合實驗。',
  book: E1,
  chapter: '分子遺傳',
  track: TRACK,
  seoTitle: 'DNA 半保留複製互動圖解｜梅瑟生與史塔爾實驗、15N 與 14N 離心條帶、三種複製假說',
  seoDescription:
    '大腸桿菌在 15N 培養後移到 14N，逐代萃取 DNA 做密度梯度離心。比較半保留、全保留、分散三種假說的條帶預測：第一代只有中間一條帶排除全保留，第二代出現中、輕兩條帶排除分散。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '大腸桿菌在 15N 培養很多代後移到 14N 培養。若 DNA 是半保留複製，第一代和第二代的 DNA 離心後各出現幾條帶？位置在哪裡？',
  guess: { prompt: '換到 14N 後的第一代，實際離心結果是？', options: ['只有重的一條帶', '重、輕各一條帶', '只有中間一條帶', '中間和輕各一條帶'], answer: 2, reveal: 'rev' },
  params: [
    { key: 'g', label: '換到 14N 後的世代', min: 0, max: 3, step: 1, smooth: false, ticks: [0, 1, 2, 3], play: 6, fmt: (n) => `第 ${Math.round(n)} 代` },
    { key: 'm', label: '假說', min: 0, max: 2, step: 1, smooth: false, ticks: [0, 1, 2], tickLabel: (n) => MODELS[n], fmt: (n) => `${MODELS[Math.round(n)]}複製` },
    rev,
  ],
  steps: [
    { title: '先猜', text: '第 0 代細菌的 DNA 兩股都含 15N，比較重，離心後沉在下面。換到 14N 後，新合成的股含 14N。先選第一代的結果。', values: { g: 0, m: 0, rev: 0 } },
    { title: '第一代：只有中間一條', text: '實驗結果只有一條中間帶。半保留複製下，每個 DNA 都是一股舊的重股配一股新的輕股，密度剛好在中間。', values: { g: 1, m: 0, rev: 1 } },
    { title: '全保留被排除', text: '若是全保留，舊的雙股整條保留，第一代應該出現一條重帶和一條輕帶，和實驗不符。', values: { g: 1, m: 1, rev: 1 } },
    { title: '第二代：中、輕各一半', text: '半保留預測第二代有中間帶和輕帶，比例 1：1，實驗結果正是如此。', values: { g: 2, m: 0, rev: 1 } },
    { title: '分散被排除', text: '分散假說預測每個 DNA 都是新舊混雜，第二代只會有一條偏輕的帶，和實驗不符。所以 DNA 是半保留複製。', values: { g: 2, m: 2, rev: 1 } },
  ],
  viewBox: [520, 300],
  render: (v) => {
    const g = Math.round(v.g);
    const m = Math.round(v.m);
    const bs = bands(m, g);
    const show = v.rev === 1 || g === 0;
    const n = Math.min(Math.pow(2, g), 8);
    return (
      <g>
        {/* DNA 分子示意（半保留） */}
        <T x={20} y={24} size={12} bold>{`${MODELS[m]}複製下的 DNA（第 ${g} 代，最多畫 8 個）`}</T>
        {show &&
          Array.from({ length: n }, (_, i) => {
            const x = 30 + i * 36;
            const strands: [string, string] =
              m === 0
                ? g === 0
                  ? [C.blue, C.blue]
                  : i < 2
                    ? [C.blue, C.accent]
                    : [C.accent, C.accent]
                : m === 1
                  ? i === 0
                    ? [C.blue, C.blue]
                    : [C.accent, C.accent]
                  : ['mix', 'mix'];
            return (
              <g key={i}>
                {strands.map((col, j) =>
                  col === 'mix' ? (
                    Array.from({ length: 6 }, (_, s) => (
                      <rect key={`${j}${s}`} x={x + j * 12} y={40 + s * 20} width={7} height={20} fill={(s + j + i) % Math.pow(2, g) === 0 ? C.blue : C.accent} />
                    ))
                  ) : (
                    <rect key={j} x={x + j * 12} y={40} width={7} height={120} fill={col} />
                  ),
                )}
                {Array.from({ length: 6 }, (_, s) => (
                  <line key={s} x1={x + 7} x2={x + 12} y1={50 + s * 20} y2={50 + s * 20} stroke={C.muted} />
                ))}
              </g>
            );
          })}
        <rect x={30} y={180} width={12} height={12} fill={C.blue} />
        <T x={48} y={191} size={11}>含 15N 的舊股（重）</T>
        <rect x={170} y={180} width={12} height={12} fill={C.accent} />
        <T x={188} y={191} size={11}>含 14N 的新股（輕）</T>
        {/* 離心管 */}
        <path d="M 400 30 L 400 240 Q 430 280 460 240 L 460 30" fill="#f7f4ee" stroke={C.axis} strokeWidth={2} />
        {[['輕', 1], ['中', 0.5], ['重', 0]].map(([name, p]) => (
          <g key={name as string}>
            <line x1={465} x2={475} y1={70 + (1 - (p as number)) * 140} y2={70 + (1 - (p as number)) * 140} stroke={C.muted} />
            <T x={480} y={74 + (1 - (p as number)) * 140} size={11} color={C.muted}>{name as string}</T>
          </g>
        ))}
        {show
          ? bs.map(([p, f], i) => <rect key={i} x={404} y={r1(66 + (1 - p) * 140)} width={52} height={r1(3 + f * 7)} rx={2} fill={C.navy} />)
          : <T x={430} y={145} anchor="middle" bold size={18}>？</T>}
        <T x={430} y={290} anchor="middle" size={11} color={C.axis}>密度梯度離心</T>
      </g>
    );
  },
  readout: (v) => {
    const g = Math.round(v.g);
    const m = Math.round(v.m);
    const bs = bands(m, g);
    const ok = m === 0;
    return [
      { label: `${MODELS[m]}的預測`, value: v.rev || g === 0 ? bs.map(([p, f]) => `${BAND_NAME(p)}帶 ${fx(f * 100, 1)}%`).join('、') : '先猜再揭曉', strong: true },
      { label: '和實驗相符嗎', value: !v.rev && g > 0 ? '—' : g === 0 ? '第 0 代三種假說都一樣' : ok ? '相符' : g === 1 && m === 2 ? '第一代相符，要看第二代才能排除' : '不符，排除' },
    ];
  },
  mistakes: [
    '以為第一代只有中間帶就證明了半保留。第一代只能排除全保留，分散假說也預測一條中間帶，要到第二代才能區分。',
    '以為第二代以後就沒有中間帶了。最早的兩股重股一直保留，所以每代都恰好有 2 個 DNA 帶著舊股，比例越來越小但不會消失。',
    '把「半保留」記成「一半的 DNA 保留」。意思是每個新 DNA 分子保留一股舊股、配一股新股。',
  ],
  faq: [
    { q: '為什麼用氮來標記？', a: 'DNA 的含氮鹼基含有大量氮。15N 比 14N 重，含 15N 的 DNA 密度較大，離心時沉得比較深，就能用位置分辨新舊股。' },
    { q: '第 n 代中間帶占多少？', a: '第 n 代共有 2ⁿ 個 DNA，其中只有 2 個帶舊股，所以中間帶占 ⟦2|2ⁿ⟧，其餘是輕帶。' },
  ],
};

/* ═════════ 選修生物Ⅰ 4：轉錄、轉譯與突變 ═════════ */

const CODE = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
const AA3: Record<string, string> = { F: 'Phe', L: 'Leu', S: 'Ser', Y: 'Tyr', '*': '終止', C: 'Cys', W: 'Trp', P: 'Pro', H: 'His', Q: 'Gln', R: 'Arg', I: 'Ile', M: 'Met', T: 'Thr', N: 'Asn', K: 'Lys', V: 'Val', A: 'Ala', D: 'Asp', E: 'Glu', G: 'Gly' };
const BI: Record<string, number> = { U: 0, C: 1, A: 2, G: 3 };
const codonAA = (c: string) => (c.length < 3 ? '' : AA3[CODE[BI[c[0]] * 16 + BI[c[1]] * 4 + BI[c[2]]]]);
const BASE_MRNA = 'AUGGCUUGGAAAUACGGAUAA';
const MUTS = [
  { name: '沒有突變', seq: BASE_MRNA, at: -1 },
  { name: '同義突變', seq: 'AUGGCCUGGAAAUACGGAUAA', at: 5 },
  { name: '錯義突變', seq: 'AUGGCUUGGGAAUACGGAUAA', at: 9 },
  { name: '無義突變', seq: 'AUGGCUUGGAAAUAGGGAUAA', at: 14 },
  { name: '插入一個鹼基（框移）', seq: 'AUGGCUGUGGAAAUACGGAUAA', at: 6 },
];
const COMP: Record<string, string> = { A: 'T', U: 'A', G: 'C', C: 'G' };
function translate(seq: string) {
  const out: string[] = [];
  for (let i = 0; i + 3 <= seq.length; i += 3) {
    const a = codonAA(seq.slice(i, i + 3));
    out.push(a);
    if (a === '終止') break;
  }
  return out;
}

const centralDogma: ToolDef = {
  subject: '生物',
  slug: 'transcription-translation-codon-point-mutation-frameshift',
  title: '轉錄、轉譯與突變：改一個鹼基會怎樣',
  short: '按播放看核糖體沿著 mRNA 一次讀三個鹼基接上胺基酸。切換突變類型，看同義、錯義、無義、框移突變各改變了什麼。',
  book: E1,
  chapter: '分子遺傳',
  track: TRACK,
  seoTitle: '轉錄轉譯與基因突變互動圖解｜密碼子、同義突變、錯義突變、無義突變、框移突變',
  seoDescription:
    '從 DNA 模板股轉錄出 mRNA，核糖體每三個鹼基讀一個密碼子接上胺基酸。切換點突變與插入突變，比較同義突變（胺基酸不變）、錯義突變（換一個胺基酸）、無義突變（提早終止）、框移突變（後面全變）。老師可投影或嵌入上課使用。',
  question: '一段 mRNA 是 AUG GCU UGG AAA UAC GGA UAA。若第 15 個鹼基 C 突變成 G，轉譯出來的多肽會有什麼改變？若在第 6 個鹼基後插入一個 G 呢？',
  guess: { prompt: '只改一個鹼基，下列哪一種影響通常最大？', options: ['同義突變', '錯義突變', '無義突變（很前面就終止）', '以上影響都一樣'], answer: 2, reveal: 'rev' },
  params: [
    { key: 'mut', label: '突變類型', min: 0, max: 4, step: 1, smooth: false, ticks: [0, 1, 2, 3, 4], tickLabel: (n) => ['無', '同義', '錯義', '無義', '框移'][n], fmt: (n) => MUTS[Math.round(n)].name },
    { key: 'r', label: '核糖體讀到第幾個密碼子', min: 0, max: 7, step: 1, smooth: false, play: 7, fmt: (n) => `${Math.round(n)}` },
    rev,
  ],
  steps: [
    { title: '轉錄', text: 'RNA 聚合酶以 DNA 模板股為模板，依鹼基配對合成 mRNA：DNA 的 A 配 U、T 配 A、C 配 G、G 配 C。', values: { mut: 0, r: 0, rev: 0 } },
    { title: '轉譯', text: '核糖體從起始密碼子 AUG 開始，每三個鹼基讀一個密碼子，tRNA 帶來對應的胺基酸，讀到終止密碼子就停。按播放看一次。', values: { mut: 0, r: 7, rev: 0 } },
    { title: '同義突變', text: 'GCU 變成 GCC，兩者都對應 Ala，胺基酸序列完全不變。一個胺基酸常有好幾個密碼子，第三個鹼基改了常常沒影響。', values: { mut: 1, r: 7, rev: 1 } },
    { title: '錯義突變', text: 'AAA 變成 GAA，Lys 換成 Glu。只換一個胺基酸，可能影響很小，也可能像鐮形血球貧血症一樣改變蛋白質性質。', values: { mut: 2, r: 7, rev: 1 } },
    { title: '無義突變', text: 'UAC 變成 UAG，原本的 Tyr 變成終止密碼子，蛋白質提早結束，通常失去功能。', values: { mut: 3, r: 7, rev: 1 } },
    { title: '框移突變', text: '插入一個鹼基，之後的讀框整個位移，後面每個密碼子都變了，連終止密碼子也不見了，影響通常最大。', values: { mut: 4, r: 7, rev: 1 } },
  ],
  viewBox: [520, 300],
  render: (v) => {
    const mu = MUTS[Math.round(v.mut)];
    const seq = mu.seq;
    const aas = translate(seq);
    const nRead = Math.min(Math.round(v.r), aas.length);
    const w = 22;
    const x0 = 22;
    const ribX = x0 + Math.max(0, nRead - 1) * 3 * w;
    const col = (b: string) => ({ A: '#e86a5c', U: '#f2c14e', T: '#f2c14e', G: '#5aa469', C: '#6fa8dc' })[b] ?? C.muted;
    return (
      <g>
        <T x={x0} y={22} size={11} color={C.axis}>DNA 模板股（3′ → 5′）</T>
        {seq.split('').map((b, i) => (
          <g key={`d${i}`}>
            <rect x={x0 + i * w} y={28} width={w - 2} height={22} rx={3} fill={col(COMP[b])} opacity={0.85} />
            <T x={x0 + i * w + (w - 2) / 2} y={44} size={12} anchor="middle" bold color="#fff">{COMP[b]}</T>
          </g>
        ))}
        <T x={x0} y={76} size={11} color={C.axis}>mRNA（5′ → 3′）</T>
        {seq.split('').map((b, i) => (
          <g key={`m${i}`}>
            <rect x={x0 + i * w} y={82} width={w - 2} height={22} rx={3} fill={col(b)} stroke={i === mu.at ? C.navy : 'none'} strokeWidth={3} />
            <T x={x0 + i * w + (w - 2) / 2} y={98} size={12} anchor="middle" bold color="#fff">{b}</T>
          </g>
        ))}
        {Array.from({ length: Math.ceil(seq.length / 3) }, (_, k) => (
          <line key={k} x1={x0 + k * 3 * w - 1} x2={x0 + k * 3 * w - 1} y1={80} y2={108} stroke={C.navy} strokeWidth={1.5} />
        ))}
        {nRead > 0 && <ellipse cx={ribX + 1.5 * w} cy={118} rx={44} ry={20} fill="#8e3b8a" opacity={0.25} />}
        {nRead > 0 && <T x={ribX + 1.5 * w} y={146} size={10} anchor="middle" color="#8e3b8a">核糖體</T>}
        {aas.slice(0, nRead).map((a, k) => {
          const x = x0 + k * 3 * w + 1.5 * w;
          const stop = a === '終止';
          const changed = v.mut > 0 && translate(BASE_MRNA)[k] !== a;
          return (
            <g key={`a${k}`}>
              {stop ? (
                <T x={x} y={196} anchor="middle" bold color={C.red}>終止</T>
              ) : (
                <>
                  <circle cx={x} cy={190} r={22} fill={changed && v.rev ? C.red : C.accent} />
                  <T x={x} y={195} anchor="middle" bold color="#fff" size={12}>{a}</T>
                </>
              )}
              {k > 0 && !stop && <line x1={x - 3 * w + 22} x2={x - 22} y1={190} y2={190} stroke={C.navy} strokeWidth={2} />}
            </g>
          );
        })}
        <T x={x0} y={250} size={12} bold>{`原本：${translate(BASE_MRNA).join('－')}`}</T>
        <T x={x0} y={274} size={12} bold color={v.mut > 0 ? C.red : C.navy}>{`這次：${v.rev || v.mut === 0 ? aas.join('－') : '先猜再揭曉'}`}</T>
      </g>
    );
  },
  readout: (v) => {
    const mu = MUTS[Math.round(v.mut)];
    const a = translate(mu.seq);
    const b = translate(BASE_MRNA);
    const diff = a.filter((x, i) => x !== b[i]).length;
    return [
      { label: mu.name, value: v.mut === 0 ? '原始序列' : !v.rev ? '先猜再揭曉' : diff === 0 ? '胺基酸序列不變' : `改變 ${diff} 個位置，共 ${a.filter((x) => x !== '終止').length} 個胺基酸（原本 ${b.length - 1} 個）`, strong: true },
      { label: '鹼基配對', value: 'DNA A–mRNA U、T–A、C–G、G–C' },
    ];
  },
  mistakes: [
    '寫 mRNA 時用了 T。RNA 沒有 T，和 DNA 的 A 配對的是 U。',
    '以為所有點突變都會改變蛋白質。同一個胺基酸常有多個密碼子，同義突變完全不改變胺基酸。',
    '以為插入一個鹼基只影響一個胺基酸。讀框一位移，之後所有密碼子都改變，這就是框移突變。',
  ],
  faq: [
    { q: '為什麼是三個鹼基一個密碼子？', a: '4 種鹼基若兩個一組只有 16 種組合，不夠對應 20 種胺基酸；三個一組有 64 種，足夠且有剩，所以多個密碼子可對應同一個胺基酸。' },
    { q: '插入三個鹼基也會框移嗎？', a: '插入或刪除 3 的倍數個鹼基，讀框不會位移，只會多出或少了胺基酸，影響通常比框移小。' },
  ],
};

/* ═════════ 選修生物Ⅰ 5：乳糖操縱組 ═════════ */

const LAC_MUT = ['正常', '抑制蛋白壞掉', '操作子突變（抑制蛋白接不上）'];

const lacOperon: ToolDef = {
  subject: '生物',
  slug: 'lac-operon-repressor-lactose-gene-regulation',
  title: '乳糖操縱組：有乳糖才開工',
  short: '加不加乳糖、要不要讓抑制蛋白或操作子突變，看 RNA 聚合酶能不能通過、細菌會不會製造分解乳糖的酵素。按播放看轉錄。',
  book: E1,
  chapter: '分子遺傳',
  track: TRACK,
  seoTitle: '乳糖操縱組互動圖解｜抑制蛋白、操作子、啟動子、乳糖誘導、基因表現的調控',
  seoDescription:
    '大腸桿菌的乳糖操縱組：沒有乳糖時抑制蛋白結合操作子，RNA 聚合酶無法轉錄；有乳糖時乳糖與抑制蛋白結合使其脫落，開始轉錄分解乳糖的酵素。加入抑制蛋白或操作子突變，看基因如何一直表現。老師可投影或嵌入上課使用。',
  question: '大腸桿菌的調節基因突變，使抑制蛋白無法和操作子結合。在沒有乳糖的環境中，分解乳糖的酵素會被製造嗎？',
  guess: { prompt: '抑制蛋白壞掉、環境沒有乳糖時，細菌會？', options: ['不製造分解乳糖的酵素', '一直製造分解乳糖的酵素', '要等乳糖出現才製造', '細菌無法存活'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'lac', label: '環境中有乳糖', min: 0, max: 1, step: 1, kind: 'toggle' },
    { key: 'mut', label: '突變', min: 0, max: 2, step: 1, smooth: false, ticks: [0, 1, 2], tickLabel: (n) => ['正常', '抑制蛋白', '操作子'][n], fmt: (n) => LAC_MUT[Math.round(n)] },
    { key: 'x', label: 'RNA 聚合酶前進', min: 0, max: 1, step: 0.01, play: 4, fmt: (n) => `${Math.round(n * 100)}%` },
    rev,
  ],
  steps: [
    { title: '沒有乳糖：關著', text: '調節基因持續製造抑制蛋白，抑制蛋白結合在操作子上，擋住 RNA 聚合酶。按播放，聚合酶走不過去。', values: { lac: 0, mut: 0, x: 0, rev: 0 } },
    { title: '有乳糖：打開', text: '乳糖（實際是它的異構物）和抑制蛋白結合，抑制蛋白變形脫落。RNA 聚合酶通過操作子，轉錄出三個分解與運輸乳糖的基因。', values: { lac: 1, mut: 0, x: 1, rev: 0 } },
    { title: '先猜：抑制蛋白壞掉', text: '調節基因突變，做出的抑制蛋白接不上操作子。沒有乳糖時會怎樣？先選答案。', values: { lac: 0, mut: 1, x: 0, rev: 0 } },
    { title: '一直開著', text: '沒有東西擋住操作子，不論有沒有乳糖都會轉錄，酵素一直被製造，浪費能量和原料。', values: { lac: 0, mut: 1, x: 1, rev: 1 } },
    { title: '操作子突變也一樣', text: '操作子的序列改變，正常的抑制蛋白也接不上，結果同樣是一直表現。', values: { lac: 0, mut: 2, x: 1, rev: 1 } },
  ],
  viewBox: [520, 300],
  render: (v) => {
    const mut = Math.round(v.mut);
    const blocked = !v.lac && mut === 0;
    const hide = v.rev === 0 && mut !== 0;
    const segs = [
      { n: '調節基因', x: 20, w: 70, c: '#9aa0b5' },
      { n: '啟動子', x: 120, w: 60, c: '#f2c14e' },
      { n: '操作子', x: 180, w: 50, c: mut === 2 ? C.red : '#e89027' },
      { n: '基因 Z', x: 230, w: 90, c: '#6fa8dc' },
      { n: '基因 Y', x: 320, w: 80, c: '#5aa469' },
      { n: '基因 A', x: 400, w: 80, c: '#8e3b8a' },
    ];
    const stop = 160;
    const polX = blocked ? Math.min(130 + v.x * 330, stop) : 130 + v.x * 330;
    const mrnaEnd = blocked ? 0 : clamp(polX - 230, 0, 250);
    const repOn = blocked;
    return (
      <g>
        <T x={20} y={30} size={12} color={C.axis}>大腸桿菌 DNA</T>
        {segs.map((s) => (
          <g key={s.n}>
            <rect x={s.x} y={140} width={s.w} height={26} fill={s.c} stroke="#fff" />
            <T x={s.x + s.w / 2} y={186} size={11} anchor="middle">{s.n}</T>
          </g>
        ))}
        <line x1={90} x2={120} y1={153} y2={153} stroke={C.muted} strokeWidth={4} />
        {/* 抑制蛋白 */}
        {hide ? null : repOn ? (
          <g>
            <path d="M 180 140 L 230 140 L 222 110 L 188 110 Z" fill="#c0392b" />
            <T x={205} y={104} size={11} anchor="middle" color="#c0392b" bold>抑制蛋白</T>
          </g>
        ) : (
          <g>
            <path d={mut === 1 ? 'M 60 70 L 110 70 L 98 46 L 66 50 Z' : 'M 60 70 L 110 70 L 102 40 L 68 40 Z'} fill={mut === 1 ? '#bbb' : '#c0392b'} />
            {v.lac === 1 && mut !== 1 && <circle cx={85} cy={80} r={9} fill={C.accent} />}
            <T x={120} y={60} size={11} color={mut === 1 ? C.muted : '#c0392b'}>{mut === 1 ? '抑制蛋白形狀錯誤' : v.lac ? '抑制蛋白＋乳糖，脫落' : '抑制蛋白接不上操作子'}</T>
          </g>
        )}
        {v.lac === 1 && <T x={420} y={60} size={11} color={C.accent} bold>● 乳糖</T>}
        {/* RNA 聚合酶 */}
        <ellipse cx={r1(polX)} cy={128} rx={24} ry={16} fill={C.green} opacity={0.85} />
        <T x={polX} y={132} size={10} anchor="middle" color="#fff" bold>聚合酶</T>
        {mrnaEnd > 0 && !hide && <path d={`M 230 210 ${Array.from({ length: Math.ceil(mrnaEnd / 10) }, (_, i) => `l 5 ${i % 2 ? -4 : 4} l 5 0`).join(' ')}`} fill="none" stroke={C.red} strokeWidth={2.5} />}
        {mrnaEnd > 0 && !hide && <T x={230} y={236} size={11} color={C.red}>mRNA</T>}
        {!hide && !blocked && v.x > 0.98 && <T x={260} y={276} size={13} bold color={C.green}>製造分解、運輸乳糖的酵素</T>}
        {!hide && blocked && v.x > 0.05 && <T x={240} y={276} size={13} bold color={C.red}>被操作子上的抑制蛋白擋住</T>}
        {hide && <T x={300} y={276} size={16} bold anchor="middle">？</T>}
      </g>
    );
  },
  readout: (v) => {
    const mut = Math.round(v.mut);
    const on = v.lac === 1 || mut !== 0;
    return [
      { label: '乳糖相關基因', value: v.rev === 0 && mut !== 0 ? '先猜再揭曉' : on ? '轉錄中（開）' : '不轉錄（關）', strong: true },
      { label: '抑制蛋白', value: mut === 1 ? '突變，無法結合操作子' : mut === 2 ? '正常，但操作子突變接不上' : v.lac ? '和乳糖結合後脫落' : '結合在操作子上' },
      { label: '這種調控的好處', value: '需要時才製造酵素，節省能量與原料' },
    ];
  },
  mistakes: [
    '以為乳糖直接打開基因。乳糖是和抑制蛋白結合，讓抑制蛋白離開操作子，RNA 聚合酶才能通過。',
    '把啟動子和操作子搞混。啟動子是 RNA 聚合酶結合的地方，操作子是抑制蛋白結合的地方。',
    '以為調節基因也屬於被調控的那段。調節基因有自己的啟動子，抑制蛋白一直少量製造。',
  ],
  faq: [
    { q: '為什麼三個基因會一起被開關？', a: '它們排在同一個啟動子和操作子後面，轉錄成同一條 mRNA，所以一起表現。這樣的一整組就叫操縱組。' },
    { q: '真核生物也有操縱組嗎？', a: '操縱組主要在原核生物。真核生物的基因多半各自有啟動子，調控方式更多，例如轉錄因子、染色質的鬆緊。' },
  ],
};

/* ═════════ 選修生物Ⅱ 1：光合作用與光強度（光補償點、光飽和） ═════════ */

const RD = 3;
const KL = 20;
const pmax = (co2: boolean) => (co2 ? 16 : 10);
const net = (L: number, co2: boolean) => (pmax(co2) * L) / (L + KL) - RD;
const comp = (co2: boolean) => (RD * KL) / (pmax(co2) - RD);
const PH: Frame = { l: 250, r: 505, t: 40, b: 250, x0: 0, x1: 100, y0: -4, y1: 14 };

const photo: ToolDef = {
  subject: '生物',
  slug: 'photosynthesis-light-intensity-compensation-saturation',
  title: '光合作用與光強度：光補償點和光飽和',
  short: '把光調亮調暗，看葉子吐出還是吸進二氧化碳。找到光合等於呼吸的光補償點，再提高二氧化碳濃度看光飽和往上抬。先猜再揭曉。',
  book: E2,
  chapter: '植物的構造與功能',
  track: TRACK,
  seoTitle: '光合作用與光強度互動圖解｜淨光合速率、光補償點、光飽和點、二氧化碳濃度',
  seoDescription:
    '調整光強度，即時看到葉片淨光合速率與氣體進出：黑暗中只有呼吸作用釋出二氧化碳，光補償點時光合等於呼吸，光強再高趨於光飽和。提高二氧化碳濃度，飽和速率上升、光補償點下降。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '在光補償點的光強度下，葉片有沒有在進行光合作用？測得的氧氣淨釋放量是多少？',
  guess: { prompt: '光補償點時，葉片的狀態是？', options: ['沒有光合作用，只有呼吸作用', '光合作用速率等於呼吸作用速率', '光合作用停止，呼吸作用也停止', '光合作用達到最大值'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'L', label: '光強度（相對值）', min: 0, max: 100, step: 1, play: 8, fmt: (n) => `${Math.round(n)}` },
    { key: 'co2', label: '提高二氧化碳濃度', min: 0, max: 1, step: 1, kind: 'toggle' },
    rev,
  ],
  steps: [
    { title: '黑暗：只有呼吸', text: '沒有光，葉片只進行呼吸作用，吸入氧氣、放出二氧化碳，淨光合速率是負的。', values: { L: 0, co2: 0, rev: 0 } },
    { title: '先猜：光補償點', text: '把光慢慢調亮，曲線會穿過 0。那一點叫光補償點，先選答案。', values: { L: 4, co2: 0, rev: 0 } },
    { title: '光補償點', text: '光合作用固定的二氧化碳剛好等於呼吸作用放出的二氧化碳，量不到氣體淨進出，但兩種作用都在進行。', values: { L: Math.round(comp(false)), co2: 0, rev: 1 } },
    { title: '光飽和', text: '光再強，速率漸漸不再上升。這時限制速率的因子已經換成二氧化碳濃度、溫度或酵素數量。', values: { L: 95, co2: 0, rev: 1 } },
    { title: '提高二氧化碳', text: '提高二氧化碳濃度，光飽和時的速率上升，光補償點往左移。溫室施放二氧化碳就是利用這一點。', values: { L: 95, co2: 1, rev: 1 } },
  ],
  viewBox: [520, 300],
  render: (v) => {
    const co2 = v.co2 === 1;
    const n = net(v.L, co2);
    const cp = comp(co2);
    const curve = (c: boolean) => Array.from({ length: 101 }, (_, i) => [X(PH, i), Y(PH, net(i, c))] as [number, number]);
    const bubbles = Math.max(0, Math.round(n));
    return (
      <g>
        {/* 葉子與光 */}
        <circle cx={60} cy={60} r={24} fill="#f6d44a" opacity={0.25 + (v.L / 100) * 0.75} />
        {Array.from({ length: Math.round(v.L / 20) + 1 }, (_, i) => (
          <line key={i} x1={78 + i * 6} y1={78} x2={110 + i * 6} y2={118} stroke="#f2c14e" strokeWidth={2} />
        ))}
        <path d="M 60 200 Q 110 120 200 160 Q 130 240 60 200 Z" fill="#5aa469" stroke="#2e7a3e" strokeWidth={2} />
        <line x1={60} y1={200} x2={190} y2={162} stroke="#2e7a3e" />
        {Math.abs(n) > 0.25 && (
          <g>
            <Arrow x1={n > 0 ? 220 : 160} y1={n > 0 ? 240 : 200} x2={n > 0 ? 160 : 220} y2={n > 0 ? 200 : 240} col={C.axis} w={2 + Math.abs(n) / 4} />
            <T x={170} y={270} size={11} color={C.axis}>{n > 0 ? 'CO₂ 淨吸收' : 'CO₂ 淨釋出'}</T>
          </g>
        )}
        {Array.from({ length: bubbles }, (_, i) => (
          <circle key={i} cx={150 + (i % 4) * 12} cy={130 - Math.floor(i / 4) * 14} r={4} fill="none" stroke={C.blue} strokeWidth={1.5} />
        ))}
        {bubbles > 0 && <T x={150} y={90 - Math.floor((bubbles - 1) / 4) * 14} size={11} color={C.blue}>O₂</T>}
        <Box F={PH} xs={[0, 25, 50, 75, 100]} ys={[0, 5, 10]} xName="光強度" yName="淨光合速率" />
        <line x1={PH.l} x2={PH.r} y1={r1(Y(PH, 0))} y2={r1(Y(PH, 0))} stroke={C.axis} />
        <polyline points={polyline(curve(false))} fill="none" stroke={C.green} strokeWidth={co2 ? 1.3 : 3} opacity={co2 ? 0.45 : 1} />
        {co2 && <polyline points={polyline(curve(true))} fill="none" stroke={C.blue} strokeWidth={3} />}
        {v.rev === 1 && (
          <g>
            <circle cx={r1(X(PH, cp))} cy={r1(Y(PH, 0))} r={5} fill="none" stroke={C.red} strokeWidth={2} />
            <T x={X(PH, cp) + 6} y={Y(PH, 0) + 18} size={10} color={C.red}>光補償點</T>
          </g>
        )}
        <circle cx={r1(X(PH, v.L))} cy={r1(Y(PH, n))} r={7} fill={C.accent} stroke="#fff" strokeWidth={2} />
      </g>
    );
  },
  readout: (v) => {
    const co2 = v.co2 === 1;
    const n = net(v.L, co2);
    return [
      { label: '淨光合速率', value: fx(n, 2), strong: true },
      { label: '總光合速率（淨 ＋ 呼吸）', value: fx(n + RD, 2) },
      { label: '光補償點', value: v.rev ? `光強度約 ${fx(comp(co2), 1)}，光合 = 呼吸` : '先猜再揭曉', strong: true },
    ];
  },
  onDrag: (px, py): Values | null => (px < PH.l - 10 || py > PH.b + 10 ? null : { L: Math.round(clamp(invX(PH, px), 0, 100)) }),
  dragHint: '在右邊圖上左右拖改光強度',
  mistakes: [
    '以為光補償點時沒有光合作用。光合作用在進行，只是和呼吸作用的氣體交換互相抵銷。',
    '以為植物白天只做光合作用、晚上才做呼吸作用。呼吸作用日夜都在進行。',
    '以為光飽和之後再加光就會更快。這時的限制因子已經是二氧化碳或溫度，要改善它們才會更快。',
  ],
  faq: [
    { q: '陰生植物的光補償點為什麼比較低？', a: '陰生植物呼吸速率較低，只需要較弱的光，光合作用就能抵過呼吸作用，所以能在樹蔭下生長。' },
    { q: '淨光合速率和總光合速率差在哪？', a: '儀器量到的是氣體淨進出，也就是淨光合速率；加上同時間呼吸作用的量，才是總光合速率。' },
  ],
};

/* ═════════ 選修生物Ⅱ 2：蒸散作用與氣孔 ═════════ */

const stomaOpen = (v: Values) => (v.dry ? 0.1 : clamp(v.L / 100, 0.05, 1));
const transp = (v: Values) => stomaOpen(v) * (1 - v.h / 100) * (0.6 + v.w / 100) * 10;

const transpiration: ToolDef = {
  subject: '生物',
  slug: 'transpiration-stomata-guard-cell-water-transport',
  title: '蒸散作用：氣孔開關和水往上爬',
  short: '調光線、濕度、風，看保衛細胞把氣孔打開多少、蒸散有多快。打開缺水，離層酸讓氣孔關上。按播放看木質部的水柱往上走。',
  book: E2,
  chapter: '植物的構造與功能',
  track: TRACK,
  seoTitle: '蒸散作用互動圖解｜氣孔與保衛細胞、光照濕度風速的影響、離層酸、蒸散拉力',
  seoDescription:
    '調整光照、相對濕度與風速，即時看保衛細胞膨壓改變使氣孔開閉、蒸散速率變化；缺水時離層酸使氣孔關閉。播放木質部水柱在蒸散拉力與水分子內聚力下往上運送。老師可投影或嵌入上課使用。',
  question: '天氣晴朗、乾燥又有風時，植物的蒸散作用會變快還是變慢？土壤缺水時，植物如何減少水分散失？',
  params: [
    { key: 'L', label: '光照', min: 0, max: 100, step: 5, fmt: (n) => `${Math.round(n)}%` },
    { key: 'h', label: '空氣相對濕度', min: 20, max: 100, step: 5, fmt: (n) => `${Math.round(n)}%` },
    { key: 'w', label: '風速', min: 0, max: 100, step: 5, fmt: (n) => `${Math.round(n)}` },
    { key: 'dry', label: '土壤缺水（離層酸增加）', min: 0, max: 1, step: 1, kind: 'toggle' },
    { key: 't', label: '時間（按播放看水往上走）', min: 0, max: 10, step: 0.1, play: 10, fmt: (n) => `${fx(n, 1)} 秒` },
  ],
  steps: [
    { title: '晴天：氣孔打開', text: '照光時保衛細胞吸收鉀離子，水跟著進入，膨壓增加，靠氣孔那側較厚的細胞壁使保衛細胞彎曲，氣孔張開。', values: { L: 90, h: 50, w: 20, dry: 0, t: 0 } },
    { title: '乾燥又有風：蒸散最快', text: '空氣越乾，葉內外水蒸氣濃度差越大；風把葉面附近的水氣吹走，蒸散更快。', values: { L: 90, h: 25, w: 90, dry: 0, t: 0 } },
    { title: '濕度 100%：幾乎不蒸散', text: '空氣已經飽和，水蒸氣沒有濃度差，就算氣孔全開，蒸散也接近零。', values: { L: 90, h: 100, w: 20, dry: 0, t: 0 } },
    { title: '缺水：離層酸關氣孔', text: '根部缺水時製造離層酸，保衛細胞失去鉀離子和水，膨壓下降，氣孔關閉，減少水分散失，但二氧化碳也進不來。', values: { L: 90, h: 25, w: 90, dry: 1, t: 0 } },
  ],
  viewBox: [520, 300],
  render: (v) => {
    const op = stomaOpen(v);
    const tr = transp(v);
    const gap = 4 + op * 22;
    const sp = (v.t * tr) % 40;
    return (
      <g>
        {/* 保衛細胞 */}
        <T x={20} y={24} size={12} bold>葉片下表皮的氣孔</T>
        <ellipse cx={120} cy={130} rx={95} ry={80} fill="#eef6e4" />
        <path d={`M ${120 - gap / 2} 70 Q ${120 - gap / 2 - 50} 130 ${120 - gap / 2} 190 Q ${120 - gap / 2 - 22} 130 ${120 - gap / 2} 70 Z`} fill="#5aa469" stroke="#2e7a3e" strokeWidth={2} transform={`translate(${r1(-gap / 2)} 0)`} />
        <path d={`M ${120 + gap / 2} 70 Q ${120 + gap / 2 + 50} 130 ${120 + gap / 2} 190 Q ${120 + gap / 2 + 22} 130 ${120 + gap / 2} 70 Z`} fill="#5aa469" stroke="#2e7a3e" strokeWidth={2} transform={`translate(${r1(gap / 2)} 0)`} />
        <ellipse cx={120} cy={130} rx={r1(gap / 2)} ry={r1(30 + op * 20)} fill="#2b3a2e" />
        <T x={120} y={226} size={12} anchor="middle" bold>{op > 0.6 ? '氣孔張開' : op > 0.25 ? '半開' : '氣孔關閉'}</T>
        {v.dry === 1 && <T x={120} y={244} size={11} anchor="middle" color={C.red}>離層酸：保衛細胞失水</T>}
        {/* 植物與水柱 */}
        <rect x={330} y={60} width={14} height={200} fill="#c9a66b" />
        <rect x={334} y={60} width={6} height={200} fill="#d9ecff" />
        {Array.from({ length: 6 }, (_, i) => {
          const y = 255 - ((i * 40 + sp) % 200);
          return <circle key={i} cx={337} cy={r1(y)} r={3} fill={C.blue} />;
        })}
        <path d="M 344 80 Q 420 40 470 90 Q 410 110 344 80 Z" fill="#5aa469" />
        <path d="M 330 120 Q 260 90 230 130 Q 280 150 330 120 Z" fill="#5aa469" />
        {tr > 0.3 &&
          Array.from({ length: Math.min(8, Math.round(tr)) }, (_, i) => (
            <circle key={i} cx={430 + (i % 4) * 14 + v.w / 5} cy={r1(60 - Math.floor(i / 4) * 14 - ((v.t * 8 + i * 5) % 20))} r={3.5} fill="none" stroke={C.blue} />
          ))}
        <T x={430} y={30} size={11} color={C.blue}>水蒸氣</T>
        <path d="M 300 262 q 37 22 80 0" fill="none" stroke="#8b6b3a" strokeWidth={3} />
        <T x={350} y={290} size={11} anchor="middle" color={C.axis}>根吸水</T>
        <T x={360} y={170} size={11} color={C.axis}>木質部水柱</T>
        <rect x={20} y={270} width={200} height={14} rx={4} fill={C.grid} />
        <rect x={20} y={270} width={r1(Math.min(tr / 10, 1) * 200)} height={14} rx={4} fill={C.blue} />
        <T x={20} y={264} size={11}>蒸散速率</T>
      </g>
    );
  },
  readout: (v) => [
    { label: '蒸散速率（相對值）', value: fx(transp(v), 2), strong: true },
    { label: '氣孔開度', value: `${Math.round(stomaOpen(v) * 100)}%` },
    { label: '水往上的動力', value: '葉片蒸散產生拉力，水分子內聚力讓水柱不斷，根壓輔助' },
  ],
  mistakes: [
    '以為保衛細胞吸水膨脹會把氣孔擠小。保衛細胞靠氣孔那側細胞壁較厚，吸水後向外彎曲，氣孔反而張開。',
    '以為蒸散只是浪費水。蒸散提供把水和礦物質往上拉的主要動力，也幫葉片降溫。',
    '以為氣孔關閉只影響水分。氣孔關閉後二氧化碳也進不來，光合作用跟著變慢。',
  ],
  faq: [
    { q: '高大的樹怎麼把水送到幾十公尺高？', a: '葉片蒸散產生拉力，木質部裡的水分子彼此有內聚力、和管壁有附著力，形成連續的水柱被一路拉上去，這叫內聚力－張力學說。' },
    { q: '為什麼移植樹木常剪掉部分葉子？', a: '移植時根受損、吸水能力下降，減少葉片可以降低蒸散，避免植物失水萎凋。' },
  ],
};

/* ═════════ 選修生物Ⅱ 3：向光性與生長素實驗 ═════════ */

const EXPS = ['完整芽鞘', '切除尖端', '不透光帽蓋住尖端', '不透光套套在尖端下方', '雲母片插入背光側', '切除尖端，含生長素的瓊脂塊放左側'];
/** 回傳彎曲方向：1 向右、-1 向左、0 直立；grow 是否伸長 */
function tropism(e: number, light: boolean): { bend: number; grow: boolean; why: string } {
  if (e === 1) return { bend: 0, grow: false, why: '沒有尖端就沒有生長素，不生長也不彎曲' };
  if (e === 5) return { bend: 1, grow: true, why: '生長素從左側往下運輸，左側伸長較快，向右彎（和光無關）' };
  if (!light) return { bend: 0, grow: true, why: '生長素平均往下運輸，兩側伸長一樣快，直立生長' };
  if (e === 2) return { bend: 0, grow: true, why: '尖端感受不到單側光，生長素平均分布，直立生長' };
  if (e === 4) return { bend: 0, grow: true, why: '背光側的生長素被雲母片擋住下不去，兩側一樣慢，不彎曲' };
  return { bend: 1, grow: true, why: '尖端感光，生長素移向背光側，背光側伸長較快，向光彎曲' };
}

const phototropism: ToolDef = {
  subject: '生物',
  slug: 'phototropism-auxin-coleoptile-experiments',
  title: '向光性：燕麥芽鞘的生長素實驗',
  short: '從達爾文到溫特，六種芽鞘處理一次比較。開關單側光、按播放讓芽鞘長，看它往哪彎，橘點顯示生長素跑到哪一側。先猜再揭曉。',
  book: E2,
  chapter: '植物的生殖與發育',
  track: TRACK,
  seoTitle: '向光性與生長素互動圖解｜燕麥芽鞘實驗、切除尖端、不透光帽、雲母片、瓊脂塊',
  seoDescription:
    '單側光照射燕麥芽鞘，尖端感光後生長素移向背光側，背光側細胞伸長較快而向光彎曲。比較切除尖端、蓋住尖端、雲母片阻斷、瓊脂塊等六種經典實驗的結果。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '在燕麥芽鞘背光側插入雲母片，阻斷尖端往下的運輸，再從右側照光。芽鞘會向光彎曲嗎？',
  guess: { prompt: '雲母片插在背光側、右邊照光，芽鞘會？', options: ['向右（向光）彎', '向左（背光）彎', '直立生長，不彎曲', '完全不生長'], answer: 2, reveal: 'rev' },
  params: [
    { key: 'e', label: '實驗處理', min: 0, max: 5, step: 1, smooth: false, ticks: [0, 1, 2, 3, 4, 5], tickLabel: (n) => String(n + 1), fmt: (n) => EXPS[Math.round(n)] },
    { key: 'light', label: '右側單側光', min: 0, max: 1, step: 1, kind: 'toggle' },
    { key: 't', label: '生長時間', min: 0, max: 1, step: 0.01, play: 4, fmt: (n) => `${Math.round(n * 100)}%` },
    rev,
  ],
  steps: [
    { title: '完整芽鞘向光彎', text: '光從右邊來，尖端感光，生長素往背光的左側移動，再往下運輸。左側細胞伸長得快，芽鞘向右彎。', values: { e: 0, light: 1, t: 1, rev: 0 } },
    { title: '感光的是尖端', text: '用不透光的帽蓋住尖端就直立生長；只套住尖端下方仍會向光彎。達爾文父子由此推論感光部位在尖端。', values: { e: 2, light: 1, t: 1, rev: 0 } },
    { title: '先猜：雲母片', text: '雲母片不讓化學物質通過。把它插在背光側，切斷尖端往下的運輸，先選答案再按播放。', values: { e: 4, light: 1, t: 0, rev: 0 } },
    { title: '背光側被擋住', text: '移到背光側的生長素下不去，兩側伸長一樣，芽鞘不彎曲。證明使它彎曲的是由尖端往下運輸的化學物質。', values: { e: 4, light: 1, t: 1, rev: 1 } },
    { title: '溫特：瓊脂塊', text: '把收集了生長素的瓊脂塊放在切掉尖端的芽鞘左側，黑暗中也會向右彎，證明是生長素造成兩側伸長不均。', values: { e: 5, light: 0, t: 1, rev: 1 } },
  ],
  viewBox: [520, 300],
  render: (v) => {
    const e = Math.round(v.e);
    const light = v.light === 1;
    const r = tropism(e, light);
    const hide = v.rev === 0 && e === 4;
    const t = v.t;
    const h0 = e === 1 || e === 5 ? 100 : 110;
    const h = h0 + (r.grow ? t * 70 : 0);
    const bend = hide ? 0 : r.bend * t * 35;
    const bx = 240;
    const by = 270;
    const topX = bx + bend;
    const topY = by - h + Math.abs(bend) * 0.3;
    const path = `M ${bx - 12} ${by} Q ${bx - 12} ${r1(by - h * 0.6)} ${r1(topX - 12)} ${r1(topY + 18)} L ${r1(topX + 12)} ${r1(topY + 18)} Q ${bx + 12} ${r1(by - h * 0.6)} ${bx + 12} ${by} Z`;
    const hasTip = e !== 1 && e !== 5;
    const leftAux = e === 5 ? 6 : light && e !== 2 && hasTip ? 5 : 3;
    const rightAux = e === 5 ? 0 : light && e !== 2 && hasTip ? 1 : 3;
    const blockLeft = e === 4;
    return (
      <g>
        {light &&
          [0, 1, 2, 3].map((i) => <Arrow key={i} x1={500} y1={110 + i * 30} x2={400} y2={110 + i * 30} col="#f2c14e" w={3} />)}
        {light && <T x={500} y={96} size={12} anchor="end" color="#c99a1a" bold>單側光</T>}
        <rect x={150} y={270} width={180} height={20} fill="#b58b5a" />
        <path d={path} fill="#cfe6a8" stroke="#6a9a3a" strokeWidth={2} />
        {hasTip && <path d={`M ${r1(topX - 12)} ${r1(topY + 18)} Q ${r1(topX)} ${r1(topY - 10)} ${r1(topX + 12)} ${r1(topY + 18)} Z`} fill={e === 2 ? '#333' : '#cfe6a8'} stroke="#6a9a3a" strokeWidth={2} />}
        {e === 3 && <rect x={bx - 15} y={r1(topY + 18)} width={30} height={40} fill="#333" opacity={0.85} transform={`rotate(${r1(bend * 0.4)} ${bx} ${by})`} />}
        {e === 5 && <rect x={r1(topX - 14)} y={r1(topY + 6)} width={14} height={12} fill="#f2c14e" stroke="#c99a1a" />}
        {e === 4 && <rect x={r1(bx - 13 + bend * 0.5)} y={r1(by - h * 0.62)} width={13} height={4} fill="#9aa0b5" />}
        {/* 生長素點 */}
        {!hide && (r.grow || e === 1) &&
          Array.from({ length: leftAux }, (_, i) => (
            <circle key={`l${i}`} cx={r1(bx - 6 + bend * (1 - (i + 1) / (leftAux + 1)) * 0.9)} cy={r1(topY + 30 + ((blockLeft ? 0.35 : 0.9) * (by - topY - 40) * (i + 1)) / (leftAux + 1))} r={3.5} fill={C.accent} />
          ))}
        {!hide && (r.grow || e === 1) &&
          Array.from({ length: rightAux }, (_, i) => (
            <circle key={`r${i}`} cx={r1(bx + 6 + bend * (1 - (i + 1) / (rightAux + 1)) * 0.9)} cy={r1(topY + 30 + (0.9 * (by - topY - 40) * (i + 1)) / (rightAux + 1))} r={3.5} fill={C.accent} />
          ))}
        <T x={20} y={30} size={13} bold>{`${e + 1}. ${EXPS[e]}`}</T>
        <T x={20} y={52} size={11} color={C.accent}>● 生長素</T>
        <T x={20} y={290} size={12} color={hide ? C.navy : C.green} bold>{hide ? '結果：？' : t > 0.5 ? (r.bend > 0 ? '結果：向右彎' : r.grow ? '結果：直立生長' : '結果：不生長') : ''}</T>
      </g>
    );
  },
  readout: (v) => {
    const e = Math.round(v.e);
    const r = tropism(e, v.light === 1);
    const hide = v.rev === 0 && e === 4;
    return [
      { label: '結果', value: hide ? '先猜再揭曉' : r.bend > 0 ? '向右彎曲' : r.grow ? '直立生長' : '不生長、不彎曲', strong: true },
      { label: '原因', value: hide ? '—' : r.why },
    ];
  },
  mistakes: [
    '以為光照那側長得比較快，所以向光彎。其實是背光側生長素多、細胞伸長較快，才把芽鞘推向光。',
    '以為感光和彎曲發生在同一個部位。感光在尖端，彎曲發生在尖端下方的伸長區。',
    '以為生長素越多一定長越快。生長素濃度過高反而抑制生長，而且根和莖對濃度的敏感度不同。',
  ],
  faq: [
    { q: '根為什麼往下長？', a: '根和莖對生長素的敏感度不同。橫放時生長素累積在下側，對莖是促進、所以莖往上彎；對根是過量抑制，下側長得慢，根就往下彎。' },
    { q: '雲母片和瓊脂塊差在哪？', a: '雲母片不讓化學物質通過，用來阻斷運輸；瓊脂塊能讓化學物質擴散，用來收集或傳遞生長素。' },
  ],
};

/* ═════════ 選修生物Ⅱ 4：光週期與開花 ═════════ */

const CRIT = 12;
const longestDark = (night: number, flash: boolean) => (flash ? night / 2 : night);
const blooms = (night: number, flash: boolean, sd: boolean) => (sd ? longestDark(night, flash) >= CRIT : longestDark(night, flash) < CRIT);

const photoperiod: ToolDef = {
  subject: '生物',
  slug: 'photoperiodism-short-day-long-day-night-break',
  title: '光週期：決定開花的是夜長',
  short: '拉長或縮短黑夜，看短日植物和長日植物開不開花。在夜裡閃一下光，看為什麼決定開花的是連續黑暗的長度。先猜再揭曉。',
  book: E2,
  chapter: '植物的生殖與發育',
  track: TRACK,
  seoTitle: '光週期互動圖解｜短日植物、長日植物、臨界夜長、暗期中斷與菊花電照',
  seoDescription:
    '調整一天中的黑夜長度，比較短日植物（連續黑暗超過臨界夜長才開花）與長日植物（黑暗短於臨界夜長才開花）。在黑夜中間閃光中斷暗期，看短日植物為何不開花，了解花農用電照延後菊花花期。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '某短日植物的臨界夜長是 12 小時。若每天給它 14 小時黑夜，但在半夜照光幾分鐘，它會開花嗎？',
  guess: { prompt: '短日植物：14 小時黑夜，但半夜閃光一下，會開花嗎？', options: ['會，因為黑夜總長超過 12 小時', '不會，因為連續黑暗只剩 7 小時', '會，閃光促進開花', '要看白天有多長'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'night', label: '黑夜長度', min: 6, max: 18, step: 0.5, play: 6, fmt: (n) => `${fx(n, 1)} 小時` },
    { key: 'sd', label: '短日植物（關掉 = 長日植物）', min: 0, max: 1, step: 1, kind: 'toggle' },
    { key: 'flash', label: '半夜閃光（中斷暗期）', min: 0, max: 1, step: 1, kind: 'toggle' },
    rev,
  ],
  steps: [
    { title: '短日植物：長夜才開花', text: '菊花是短日植物，臨界夜長設為 12 小時。秋天夜長超過 12 小時，就開花。', values: { night: 14, sd: 1, flash: 0, rev: 1 } },
    { title: '夏天夜短：不開花', text: '夏天黑夜只有約 10 小時，短於臨界夜長，菊花不開花。', values: { night: 10, sd: 1, flash: 0, rev: 1 } },
    { title: '先猜：半夜閃光', text: '一樣 14 小時黑夜，但在半夜照光幾分鐘。先選答案。', values: { night: 14, sd: 1, flash: 1, rev: 0 } },
    { title: '暗期被切成兩段', text: '最長的連續黑暗只剩 7 小時，菊花「以為」是夏天，不開花。花農用夜間電照延後菊花的花期，就是這個原理。', values: { night: 14, sd: 1, flash: 1, rev: 1 } },
    { title: '長日植物剛好相反', text: '長日植物要連續黑暗短於臨界夜長才開花。長夜加上半夜閃光，反而讓它開花。', values: { night: 14, sd: 0, flash: 1, rev: 1 } },
  ],
  viewBox: [520, 300],
  render: (v) => {
    const sd = v.sd === 1;
    const fl = v.flash === 1;
    const ok = blooms(v.night, fl, sd);
    const hide = v.rev === 0 && fl;
    const W = 460;
    const x0 = 30;
    const day = 24 - v.night;
    const dx = (h: number) => x0 + (h / 24) * W;
    return (
      <g>
        <T x={x0} y={30} size={12} bold>一天 24 小時</T>
        <rect x={x0} y={40} width={r1((day / 24) * W)} height={36} fill="#f6d44a" />
        <rect x={r1(dx(day))} y={40} width={r1((v.night / 24) * W)} height={36} fill="#1c2b4a" />
        {fl && <rect x={r1(dx(day + v.night / 2) - 3)} y={36} width={6} height={44} fill="#fff59d" stroke="#c99a1a" />}
        <T x={dx(day / 2)} y={64} size={12} anchor="middle" bold>{`白天 ${fx(day, 1)} 時`}</T>
        <T x={dx(day + v.night / 2)} y={96} size={11} anchor="middle" color={C.axis}>{fl ? `連續黑暗最長 ${fx(v.night / 2, 1)} 時` : `連續黑暗 ${fx(v.night, 1)} 時`}</T>
        <line x1={r1(dx(24 - CRIT))} x2={r1(dx(24 - CRIT))} y1={36} y2={84} stroke={C.red} strokeDasharray="4 3" strokeWidth={2} />
        <T x={dx(24 - CRIT)} y={112} size={10} anchor="middle" color={C.red}>臨界夜長 12 時</T>
        {/* 植物 */}
        <line x1={260} y1={290} x2={260} y2={170} stroke="#4e8a3a" strokeWidth={5} />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <ellipse cx={240} cy={260 - i * 35} rx={20} ry={8} fill="#5aa469" transform={`rotate(-25 240 ${260 - i * 35})`} />
            <ellipse cx={280} cy={245 - i * 35} rx={20} ry={8} fill="#5aa469" transform={`rotate(25 280 ${245 - i * 35})`} />
          </g>
        ))}
        {hide ? (
          <T x={260} y={160} size={18} anchor="middle" bold>？</T>
        ) : ok ? (
          <g>
            {Array.from({ length: 10 }, (_, i) => (
              <ellipse key={i} cx={r1(260 + 16 * Math.cos((i / 10) * Math.PI * 2))} cy={r1(160 + 16 * Math.sin((i / 10) * Math.PI * 2))} rx={10} ry={5} fill={sd ? '#f2c14e' : '#e86a9a'} transform={`rotate(${i * 36} ${r1(260 + 16 * Math.cos((i / 10) * Math.PI * 2))} ${r1(160 + 16 * Math.sin((i / 10) * Math.PI * 2))})`} />
            ))}
            <circle cx={260} cy={160} r={8} fill="#a0522d" />
          </g>
        ) : (
          <ellipse cx={260} cy={166} rx={6} ry={10} fill="#5aa469" />
        )}
        <T x={330} y={180} size={14} bold color={ok ? C.green : C.muted}>{hide ? '' : ok ? '開花' : '不開花'}</T>
        <T x={330} y={202} size={11} color={C.axis}>{sd ? '短日植物（例：菊花）' : '長日植物（例：菠菜）'}</T>
      </g>
    );
  },
  readout: (v) => {
    const sd = v.sd === 1;
    const fl = v.flash === 1;
    const ok = blooms(v.night, fl, sd);
    return [
      { label: '是否開花', value: v.rev === 0 && fl ? '先猜再揭曉' : ok ? '開花' : '不開花', strong: true },
      { label: '最長連續黑暗', value: `${fx(longestDark(v.night, fl), 1)} 小時` },
      { label: '開花條件', value: sd ? '連續黑暗 ≥ 臨界夜長' : '連續黑暗 < 臨界夜長' },
    ];
  },
  mistakes: [
    '以為短日植物看的是白天長度。實驗證明真正關鍵是連續黑暗的長度，所以也有人說短日植物其實是長夜植物。',
    '以為短日植物的臨界值一定小於長日植物。短日、長日是看條件方向，不是看數字大小，兩者的臨界夜長可能一樣。',
    '以為白天中間遮光一下也會影響開花。打斷白天幾乎沒影響，打斷黑夜才有。',
  ],
  faq: [
    { q: '植物用什麼感測光？', a: '葉片中的光敏素會在紅光與遠紅光照射下互相轉換，夜晚的長短改變兩種形式的比例，影響開花訊息的產生。' },
    { q: '中日性植物是什麼？', a: '開花與否不受夜長影響，只要長到一定大小就開花，例如番茄、玉米。' },
  ],
};

/* ═════════ 選修生物Ⅱ 5：被子植物的雙重受精 ═════════ */

const FERT = ['花粉落在柱頭', '花粉管往下長', '花粉管從珠孔進入胚珠', '釋出兩個精細胞', '雙重受精完成'];

const doubleFert: ToolDef = {
  subject: '生物',
  slug: 'double-fertilization-angiosperm-endosperm-3n',
  title: '雙重受精：一個精細胞配卵，一個配兩個極核',
  short: '按播放看花粉管一路長進胚珠，兩個精細胞各自和卵細胞、兩個極核結合。點選看合子和胚乳核各是幾倍體，先猜再揭曉。',
  book: E2,
  chapter: '植物的生殖與發育',
  track: TRACK,
  seoTitle: '雙重受精互動圖解｜花粉管、胚囊、卵細胞、極核、合子 2n 與胚乳 3n',
  seoDescription:
    '播放被子植物的受精過程：花粉在柱頭萌發，花粉管經花柱從珠孔進入胚珠，釋出兩個精細胞，一個與卵細胞結合成合子（2n），另一個與兩個極核結合成胚乳核（3n）。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '某被子植物的體細胞染色體數是 2n = 24。它的胚乳細胞有幾條染色體？胚的細胞呢？',
  guess: { prompt: '胚乳細胞是幾倍體？', options: ['n', '2n', '3n', '4n'], answer: 2, reveal: 'rev' },
  params: [
    { key: 's', label: '過程', min: 0, max: 4, step: 0.01, play: 8, fmt: (n) => FERT[Math.min(4, Math.floor(n + 1e-6))] },
    { key: 'n', label: '體細胞染色體數 2n', min: 4, max: 48, step: 2, fmt: (n) => String(Math.round(n)) },
    rev,
  ],
  steps: [
    { title: '花粉萌發', text: '花粉落在柱頭上萌發，長出花粉管。花粉粒裡的生殖細胞分裂成兩個精細胞，都是 n。', values: { s: 0.5, n: 24, rev: 0 } },
    { title: '花粉管進入胚珠', text: '花粉管穿過花柱，從珠孔進入胚珠。胚囊裡有卵細胞、兩個助細胞、中央細胞裡的兩個極核和三個反足細胞。', values: { s: 2.5, n: 24, rev: 0 } },
    { title: '先猜', text: '兩個精細胞各有任務，先選胚乳是幾倍體，再按播放。', values: { s: 3, n: 24, rev: 0 } },
    { title: '雙重受精', text: '一個精細胞和卵細胞結合成合子（2n），將來發育成胚；另一個和兩個極核結合成胚乳核（n + n + n = 3n），發育成儲存養分的胚乳。', values: { s: 4, n: 24, rev: 1 } },
  ],
  viewBox: [520, 320],
  render: (v) => {
    const s = v.s;
    const st = Math.min(4, Math.floor(s + 1e-6));
    const tubeLen = clamp(s / 3, 0, 1);
    const pts: [number, number][] = [
      [180, 40],
      [180, 120],
      [178, 190],
      [200, 236],
      [236, 250],
    ];
    const upto = tubeLen * (pts.length - 1);
    const shown: [number, number][] = [];
    for (let i = 0; i < pts.length; i++) {
      if (i <= upto) shown.push(pts[i]);
      else {
        const f = upto - (i - 1);
        if (f > 0) shown.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]);
        break;
      }
    }
    const tip = shown[shown.length - 1];
    const done = s >= 3.95;
    const showPloidy = v.rev === 1 && done;
    const half = Math.round(v.n / 2);
    return (
      <g>
        {/* 雌蕊 */}
        <path d="M 165 40 Q 180 20 195 40 L 192 150 Q 300 160 310 240 Q 300 310 220 310 Q 140 310 140 240 Q 145 170 168 150 Z" fill="#f6e1ec" stroke="#c76b98" strokeWidth={2} />
        <T x={200} y={32} size={11} color="#c76b98">柱頭</T>
        <T x={200} y={110} size={11} color="#c76b98">花柱</T>
        <T x={318} y={300} size={11} color="#c76b98">子房</T>
        {/* 胚珠與胚囊 */}
        <ellipse cx={240} cy={250} rx={60} ry={46} fill="#fdf6ec" stroke={C.accent} strokeWidth={2} />
        <ellipse cx={252} cy={250} rx={42} ry={30} fill="#fff" stroke={C.muted} />
        <circle cx={224} cy={244} r={7} fill={done ? '#8e3b8a' : '#e86a9a'} />
        <circle cx={220} cy={258} r={4} fill="#ccc" />
        <circle cx={228} cy={262} r={4} fill="#ccc" />
        {done ? (
          <circle cx={254} cy={250} r={9} fill="#f2c14e" stroke="#c99a1a" />
        ) : (
          <g>
            <circle cx={250} cy={248} r={5} fill="#6fa8dc" />
            <circle cx={260} cy={252} r={5} fill="#6fa8dc" />
          </g>
        )}
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={284} cy={238 + i * 10} r={3.5} fill="#bbb" />
        ))}
        <T x={180} y={236} size={10} anchor="end">{done ? '合子' : '卵'}</T>
        <T x={256} y={212} size={10} anchor="middle">{done ? '胚乳核' : '兩個極核'}</T>
        {/* 花粉與花粉管 */}
        <circle cx={180} cy={34} r={10} fill="#f2c14e" stroke="#c99a1a" />
        {shown.length > 1 && <polyline points={polyline(shown)} fill="none" stroke="#c99a1a" strokeWidth={4} strokeLinecap="round" />}
        {!done && st >= 1 && (
          <g>
            <circle cx={r1(tip[0] - 4)} cy={r1(tip[1] - 6)} r={3.5} fill={C.navy} />
            <circle cx={r1(tip[0] + 4)} cy={r1(tip[1] - 8)} r={3.5} fill={C.navy} />
          </g>
        )}
        {s >= 3 && s < 3.95 && (
          <g>
            <line x1={236} y1={250} x2={r1(236 - 10 * (s - 3))} y2={r1(250 - 4 * (s - 3))} stroke={C.navy} strokeDasharray="2 2" />
            <line x1={236} y1={250} x2={r1(236 + 16 * (s - 3))} y2={250} stroke={C.navy} strokeDasharray="2 2" />
          </g>
        )}
        <T x={20} y={30} size={13} bold>{FERT[st]}</T>
        {/* 倍數表 */}
        <g transform="translate(360 60)">
          {[
            ['精細胞', `n = ${half}`],
            ['卵細胞', `n = ${half}`],
            ['極核（各）', `n = ${half}`],
            ['合子 → 胚', showPloidy ? `2n = ${half * 2}` : '？'],
            ['胚乳核 → 胚乳', showPloidy ? `3n = ${half * 3}` : '？'],
          ].map(([a, b], i) => (
            <g key={a}>
              <T x={0} y={i * 26} size={12}>{a}</T>
              <T x={150} y={i * 26} size={12} anchor="end" bold color={i >= 3 ? C.red : C.navy}>{b}</T>
            </g>
          ))}
        </g>
      </g>
    );
  },
  readout: (v) => {
    const half = Math.round(v.n / 2);
    return [
      { label: '合子（胚）', value: v.rev ? `2n = ${half * 2}` : '先猜再揭曉', strong: true },
      { label: '胚乳', value: v.rev ? `3n = ${half * 3}` : '先猜再揭曉', strong: true },
      { label: '種皮、果皮', value: `由母體組織發育，2n = ${half * 2}` },
    ];
  },
  mistakes: [
    '以為兩個精細胞都和卵細胞結合。一個配卵細胞成合子，另一個配兩個極核成胚乳核，所以叫雙重受精。',
    '把胚乳和子葉搞混。雙子葉植物如豆類，胚乳的養分在種子成熟時多被子葉吸收；單子葉植物如玉米，胚乳保留下來。',
    '以為果皮、種皮也是受精後的新組織。果皮由子房壁、種皮由珠被發育，遺傳組成和母株一樣。',
  ],
  faq: [
    { q: '裸子植物也有雙重受精嗎？', a: '沒有。雙重受精是被子植物的特徵，裸子植物的胚乳由雌配子體發育，是 n。' },
    { q: '胚珠和子房各發育成什麼？', a: '受精後胚珠發育成種子，子房發育成果實。' },
  ],
};

export const BIO_B_TOOLS: ToolDef[] = [transport, inhibition, replication, centralDogma, lacOperon, photo, transpiration, phototropism, photoperiod, doubleFert];
