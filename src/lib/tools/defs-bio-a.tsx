import type { ReactNode } from 'react';
import type { ToolDef, Values } from './types';
import { C } from './types';
import { fx, clamp, X, Y, invX, polyline, type Frame } from './defs-math-chapters';

/* 生物互動圖解：基礎生物 5 支（孟德爾棋盤方格在 defs-bio-earth）。 */

export const BIO_BASIC = '基礎生物';
export const r1 = (n: number) => Math.round(n * 10) / 10;

export function T({ x, y, children, color = C.navy, size = 13, anchor = 'start', bold = false }: { x: number; y: number; children: ReactNode; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; bold?: boolean }) {
  return (
    <text x={r1(x)} y={r1(y)} fontSize={size} fill={color} textAnchor={anchor} fontWeight={bold ? 700 : 400}>
      {children}
    </text>
  );
}

export const rev = { key: 'rev', label: '揭曉', min: 0, max: 1, step: 1, kind: 'toggle' as const, hidden: true };

/** 固定種子的亂數（Park-Miller），伺服器和瀏覽器畫出來一樣 */
export function rng(seed: number) {
  let s = Math.floor(seed) % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** 箭頭 */
export function Arrow({ x1, y1, x2, y2, col = C.navy, w = 2 }: { x1: number; y1: number; x2: number; y2: number; col?: string; w?: number }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 7 + w;
  const p1 = [x2 - h * Math.cos(a - 0.4), y2 - h * Math.sin(a - 0.4)];
  const p2 = [x2 - h * Math.cos(a + 0.4), y2 - h * Math.sin(a + 0.4)];
  return (
    <g>
      <line x1={r1(x1)} y1={r1(y1)} x2={r1(x2 - (h / 2) * Math.cos(a))} y2={r1(y2 - (h / 2) * Math.sin(a))} stroke={col} strokeWidth={w} />
      <polygon points={`${r1(x2)},${r1(y2)} ${r1(p1[0])},${r1(p1[1])} ${r1(p2[0])},${r1(p2[1])}`} fill={col} />
    </g>
  );
}

/** 簡單座標框：外框、x 軸與 y 軸名稱、刻度 */
export function Box({ F, xs, ys, xName, yName, xFmt = (n) => String(n), yFmt = (n) => String(n) }: { F: Frame; xs: number[]; ys: number[]; xName: string; yName: string; xFmt?: (n: number) => string; yFmt?: (n: number) => string }) {
  return (
    <g>
      {ys.map((y) => (
        <g key={`y${y}`}>
          <line x1={F.l} x2={F.r} y1={r1(Y(F, y))} y2={r1(Y(F, y))} stroke={C.grid} />
          <T x={F.l - 5} y={Y(F, y) + 4} size={10} color={C.axis} anchor="end">{yFmt(y)}</T>
        </g>
      ))}
      {xs.map((x) => (
        <T key={`x${x}`} x={X(F, x)} y={F.b + 14} size={10} color={C.axis} anchor="middle">{xFmt(x)}</T>
      ))}
      <line x1={F.l} x2={F.r} y1={F.b} y2={F.b} stroke={C.axis} strokeWidth={1.4} />
      <line x1={F.l} x2={F.l} y1={F.t} y2={F.b} stroke={C.axis} strokeWidth={1.4} />
      <T x={F.r} y={F.b + 28} size={11} color={C.axis} anchor="end">{xName}</T>
      <T x={F.l} y={F.t - 8} size={11} color={C.axis}>{yName}</T>
    </g>
  );
}

/* ═════════ 基礎生物 1：滲透作用（紅血球與植物細胞） ═════════ */

const INSIDE = 0.9;
const tonic = (o: number) => (Math.abs(o - INSIDE) < 0.05 ? '等張' : o < INSIDE ? '低張' : '高張');
/** 動物細胞體積比：外液越稀，吸水越多；超過 1.6 倍就破 */
const animalVol = (o: number) => (o <= 0.02 ? 9 : INSIDE / o);

const osmosis: ToolDef = {
  subject: '生物',
  slug: 'osmosis-red-blood-cell-plant-cell-tonicity',
  title: '滲透作用：紅血球和植物細胞泡在不同濃度的水裡',
  short: '拉外液的食鹽濃度，看水往哪邊跑。紅血球會脹破或皺縮，植物細胞有細胞壁撐住，高張時出現質壁分離。先猜再揭曉。',
  book: BIO_BASIC,
  chapter: '細胞',
  track: '學測範圍',
  seoTitle: '滲透作用互動圖解｜低張、等張、高張溶液中的紅血球與植物細胞、質壁分離',
  seoDescription:
    '調整外液濃度，即時看到水分從低濃度往高濃度淨移動：紅血球在低張溶液脹破、高張溶液皺縮；植物細胞有細胞壁，低張時膨壓撐住，高張時質壁分離。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '紅血球的細胞內液約相當於 0.9% 食鹽水。把紅血球放進蒸餾水，會發生什麼事？換成洋蔥表皮細胞呢？',
  guess: { prompt: '把紅血球放進蒸餾水，會怎樣？', options: ['皺縮', '不變', '吸水脹破', '先脹大再恢復原狀'], answer: 2, reveal: 'rev' },
  params: [
    { key: 'o', label: '外液食鹽濃度', min: 0, max: 3, step: 0.1, play: 6, fmt: (n) => `${fx(n, 1)}%` },
    { key: 'plant', label: '換成植物細胞（洋蔥表皮）', min: 0, max: 1, step: 1, kind: 'toggle' },
    rev,
  ],
  steps: [
    { title: '先猜', text: '細胞膜讓水自由通過，食鹽卻過不去。水會從溶質濃度低的一側，往溶質濃度高的一側淨移動。先選答案。', values: { o: 0.9, plant: 0, rev: 0 } },
    { title: '蒸餾水：紅血球脹破', text: '外液比細胞內稀，是低張溶液。水不斷進入紅血球，動物細胞沒有細胞壁撐住，最後脹破，叫作溶血。', values: { o: 0, plant: 0, rev: 1 } },
    { title: '0.9%：等張', text: '內外濃度相同，水進出的量相等，淨移動為零，紅血球維持原本的雙凹圓盤。生理食鹽水就是 0.9%。', values: { o: 0.9, plant: 0, rev: 1 } },
    { title: '高張：紅血球皺縮', text: '外液比細胞內濃，水往外跑，紅血球縮小、表面皺起來。', values: { o: 2.5, plant: 0, rev: 1 } },
    { title: '植物細胞：低張不會破', text: '植物細胞吸水後，液胞脹大把細胞膜壓在細胞壁上，產生膨壓。細胞壁撐住，所以不會破。', values: { o: 0, plant: 1, rev: 1 } },
    { title: '植物細胞：質壁分離', text: '放進高張溶液，液胞失水，原生質體縮小，細胞膜和細胞壁分開，叫作質壁分離。再放回清水可以恢復。', values: { o: 2.5, plant: 1, rev: 1 } },
  ],
  viewBox: [520, 360],
  render: (v) => {
    const o = v.o;
    const dir = Math.abs(o - INSIDE) < 0.05 ? 0 : o < INSIDE ? 1 : -1; // 1：水進細胞
    const R = rng(7);
    const dots = Array.from({ length: Math.round(o * 22) }, () => {
      let x = 0;
      let y = 0;
      do {
        x = 30 + R() * 460;
        y = 40 + R() * 280;
      } while (Math.hypot(x - 260, y - 180) < 120);
      return [r1(x), r1(y)];
    });
    const cx = 260;
    const cy = 180;
    let cell: ReactNode;
    if (!v.plant) {
      const vol = animalVol(o);
      const burst = vol > 1.6;
      const r = 62 * Math.sqrt(Math.min(vol, 1.6));
      if (burst) {
        cell = (
          <g>
            {Array.from({ length: 7 }, (_, i) => {
              const a = (i / 7) * Math.PI * 2;
              const x = cx + 92 * Math.cos(a);
              const y = cy + 92 * Math.sin(a);
              return <path key={i} d={`M ${r1(x - 14)} ${r1(y)} q 14 -12 28 0`} fill="none" stroke={C.red} strokeWidth={3} />;
            })}
            <T x={cx} y={cy + 5} anchor="middle" color={C.red} bold size={15}>脹破（溶血）</T>
          </g>
        );
      } else {
        const wr = o > 1.2 ? clamp((o - 1.2) * 6, 0, 8) : 0;
        const pts = Array.from({ length: 48 }, (_, i) => {
          const a = (i / 48) * Math.PI * 2;
          const rr = r + (i % 2 ? -wr : wr * 0.4);
          return [cx + rr * Math.cos(a), cy + rr * Math.sin(a) * 0.92] as [number, number];
        });
        cell = (
          <g>
            <polygon points={polyline(pts)} fill="#e86a5c" stroke={C.red} strokeWidth={2} />
            {vol < 1.15 && wr < 2 && <ellipse cx={cx} cy={cy} rx={r * 0.45} ry={r * 0.4} fill="#c8473b" opacity={0.6} />}
            <T x={cx} y={cy + r + 22} anchor="middle" bold>{o > 1.2 ? '皺縮' : vol > 1.15 ? '吸水脹大' : '雙凹圓盤，維持原狀'}</T>
          </g>
        );
      }
    } else {
      const shrink = o > INSIDE ? clamp(INSIDE / o, 0.35, 1) : 1;
      const w = 170;
      const h = 120;
      const iw = w * Math.sqrt(shrink) - 10;
      const ih = h * Math.sqrt(shrink) - 10;
      cell = (
        <g>
          <rect x={cx - w / 2 - 6} y={cy - h / 2 - 6} width={w + 12} height={h + 12} rx={6} fill="#eef6e4" stroke={C.green} strokeWidth={5} />
          <rect x={r1(cx - iw / 2)} y={r1(cy - ih / 2)} width={r1(iw)} height={r1(ih)} rx={shrink < 1 ? 26 : 4} fill="#bfe3a5" stroke="#3b7a2a" strokeWidth={2} />
          <rect x={r1(cx - iw / 2 + 12)} y={r1(cy - ih / 2 + 10)} width={r1(Math.max(iw - 24, 4))} height={r1(Math.max(ih - 20, 4))} rx={12} fill="#d9ecff" opacity={0.85} />
          <circle cx={r1(cx - iw / 2 + 14)} cy={r1(cy + ih / 2 - 14)} r={7} fill="#6d4c9b" />
          <T x={cx} y={cy + 4} anchor="middle" size={11} color={C.blue}>液胞</T>
          <T x={cx - w / 2 - 6} y={cy - h / 2 - 12} size={11} color={C.green}>細胞壁</T>
          <T x={cx} y={cy + h / 2 + 30} anchor="middle" bold>{o > INSIDE + 0.05 ? (shrink < 0.85 ? '質壁分離' : '開始失水') : o < INSIDE - 0.05 ? '吸水，膨壓撐住細胞壁' : '水進出平衡'}</T>
        </g>
      );
    }
    const arrows = dir === 0 ? [] : [0, 1, 2, 3, 4, 5];
    const showAns = v.rev === 1 || !(v.plant === 0 && v.o === 0);
    return (
      <g>
        <rect x={20} y={30} width={480} height={300} rx={14} fill="#eaf3fb" stroke={C.blue} strokeWidth={1.5} />
        {dots.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={3} fill={C.accent} />
        ))}
        {showAns ? cell : <T x={cx} y={cy + 5} anchor="middle" bold size={16}>？</T>}
        {showAns &&
          arrows.map((i) => {
            const a = (i / 6) * Math.PI * 2 + 0.5;
            const rIn = v.plant ? 128 : 100;
            const rOut = v.plant ? 172 : 150;
            const [a1, a2] = dir === 1 ? [rOut, rIn] : [rIn, rOut];
            return <Arrow key={i} x1={cx + a1 * Math.cos(a)} y1={cy + a1 * Math.sin(a) * 0.8} x2={cx + a2 * Math.cos(a)} y2={cy + a2 * Math.sin(a) * 0.8} col={C.blue} w={2.5} />;
          })}
        <T x={30} y={22} size={12} color={C.axis}>橘點：外液的食鹽（過不了細胞膜）　藍箭頭：水的淨移動</T>
      </g>
    );
  },
  readout: (v) => [
    { label: '外液相對於細胞內液', value: `${tonic(v.o)}溶液（外 ${fx(v.o, 1)}%，內約 0.9%）`, strong: true },
    { label: '水的淨移動', value: Math.abs(v.o - INSIDE) < 0.05 ? '進出相等，淨移動為零' : v.o < INSIDE ? '由外液進入細胞' : '由細胞流到外液' },
    { label: '紅血球放進蒸餾水', value: v.rev ? '低張，吸水脹破（溶血）' : '先猜再揭曉', strong: true },
  ],
  onDrag: (px) => ({ o: Math.round(clamp(((px - 20) / 480) * 3, 0, 3) * 10) / 10 }),
  dragHint: '在圖上左右拖，改外液濃度（左稀右濃）',
  mistakes: [
    '把滲透的方向背成「水往濃度高的地方跑」後又講成「溶液往稀的地方擴散」。滲透只講水：水從溶質濃度低的一側往溶質濃度高的一側淨移動。',
    '以為等張時水就不動。水仍然一直進出，只是進出的量相等，淨移動為零。',
    '以為植物細胞放進清水也會脹破。細胞壁撐住，產生膨壓，所以不會破。',
  ],
  faq: [
    { q: '為什麼打點滴用 0.9% 食鹽水？', a: '0.9% 食鹽水和血液等張，紅血球不會吸水脹破也不會失水皺縮。' },
    { q: '質壁分離可以恢復嗎？', a: '細胞還活著時，把它放回清水或低張溶液，液胞會再吸水，原生質體又貼回細胞壁，叫作質壁分離復原。' },
  ],
};

/* ═════════ 基礎生物 2：酵素活性與溫度、pH ═════════ */

const ENZ = [
  { name: '唾液澱粉酶', pH: 7, col: C.blue },
  { name: '胃蛋白酶', pH: 2, col: C.red },
];
const fT = (t: number) => (t <= 37 ? Math.pow(2, (t - 37) / 10) : Math.max(0, 1 - Math.pow((t - 37) / 23, 2)));
const fP = (p: number, opt: number) => Math.exp(-Math.pow((p - opt) / 1.6, 2));
const ET: Frame = { l: 50, r: 250, t: 60, b: 230, x0: 0, x1: 80, y0: 0, y1: 1.05 };
const EP: Frame = { l: 300, r: 500, t: 60, b: 230, x0: 0, x1: 14, y0: 0, y1: 1.05 };

const enzyme: ToolDef = {
  subject: '生物',
  slug: 'enzyme-activity-temperature-ph-optimum',
  title: '酵素活性：溫度和 pH 的最適值',
  short: '拉溫度、拉 pH，兩張圖同步顯示酵素活性。超過最適溫度後活性急降，胃蛋白酶和唾液澱粉酶的最適 pH 差很多。',
  book: BIO_BASIC,
  chapter: '細胞',
  track: '學測範圍',
  seoTitle: '酵素活性互動圖解｜最適溫度、最適 pH、高溫變性、胃蛋白酶與唾液澱粉酶',
  seoDescription:
    '調整溫度與 pH，即時看到酵素活性曲線與活化位形狀：低溫活性低但沒有變性，高溫使酵素變性失去活性。胃蛋白酶最適 pH 約 2、唾液澱粉酶約 7。附常見錯誤，老師可投影或嵌入上課使用。',
  question: '唾液澱粉酶在 37°C 時活性最高。把它放到 70°C 再冷卻回 37°C，活性會恢復嗎？放到 0°C 再回溫呢？',
  params: [
    { key: 't', label: '溫度', min: 0, max: 80, step: 1, play: 8, fmt: (n) => `${Math.round(n)}°C` },
    { key: 'p', label: 'pH', min: 1, max: 13, step: 0.5, fmt: (n) => fx(n, 1) },
    { key: 'e', label: '換成胃蛋白酶', min: 0, max: 1, step: 1, kind: 'toggle' },
  ],
  steps: [
    { title: '最適條件', text: '唾液澱粉酶在 37°C、pH 7 附近活性最高。左圖是溫度，右圖是 pH，橘點是目前的條件。', values: { t: 37, p: 7, e: 0 } },
    { title: '低溫：慢，但沒壞', text: '0°C 附近分子運動慢，酵素和受質碰撞少，活性很低。酵素的形狀沒有被破壞，回溫後活性就恢復。', values: { t: 2, p: 7, e: 0 } },
    { title: '高溫：變性', text: '超過最適溫度，酵素蛋白質的立體結構被破壞，活化位變形，受質嵌不進去。變性後冷卻也回不來。', values: { t: 65, p: 7, e: 0 } },
    { title: 'pH 不對也會失去活性', text: '唾液澱粉酶到了胃裡（pH 約 2），活性幾乎為零。過酸或過鹼都會改變酵素的形狀。', values: { t: 37, p: 2, e: 0 } },
    { title: '胃蛋白酶喜歡酸', text: '胃蛋白酶的最適 pH 約 2，到了中性的小腸反而沒有活性。不同酵素的最適 pH 跟它工作的位置有關。', values: { t: 37, p: 2, e: 1 } },
  ],
  viewBox: [520, 360],
  render: (v) => {
    const en = ENZ[v.e ? 1 : 0];
    const act = fT(v.t) * fP(v.p, en.pH);
    const tc = Array.from({ length: 81 }, (_, i) => [X(ET, i), Y(ET, fT(i) * fP(v.p, en.pH))] as [number, number]);
    const pcs = ENZ.map((z) => Array.from({ length: 121 }, (_, i) => [X(EP, 1 + i / 10), Y(EP, fT(v.t) * fP(1 + i / 10, z.pH))] as [number, number]));
    const den = v.t > 50 || Math.abs(v.p - en.pH) > 3.5;
    const bend = clamp((v.t - 45) / 20, 0, 1) + clamp((Math.abs(v.p - en.pH) - 2) / 3, 0, 1);
    return (
      <g>
        <Box F={ET} xs={[0, 20, 40, 60, 80]} ys={[0, 0.5, 1]} xName="溫度（°C）" yName="相對活性" yFmt={(n) => `${n * 100}%`} />
        <polyline points={polyline(tc)} fill="none" stroke={en.col} strokeWidth={2.5} />
        <line x1={r1(X(ET, v.t))} x2={r1(X(ET, v.t))} y1={ET.t} y2={ET.b} stroke={C.accent} strokeDasharray="4 4" />
        <circle cx={r1(X(ET, v.t))} cy={r1(Y(ET, act))} r={7} fill={C.accent} stroke="#fff" strokeWidth={2} />
        <Box F={EP} xs={[0, 2, 4, 6, 8, 10, 12, 14]} ys={[0, 0.5, 1]} xName="pH" yName="" yFmt={() => ''} />
        {pcs.map((pc, i) => (
          <polyline key={i} points={polyline(pc)} fill="none" stroke={ENZ[i].col} strokeWidth={ENZ[i] === en ? 2.5 : 1.2} opacity={ENZ[i] === en ? 1 : 0.4} />
        ))}
        <T x={X(EP, 2)} y={EP.t - 8} size={11} color={C.red} anchor="middle">胃蛋白酶</T>
        <T x={X(EP, 8)} y={EP.t - 8} size={11} color={C.blue} anchor="middle">唾液澱粉酶</T>
        <line x1={r1(X(EP, v.p))} x2={r1(X(EP, v.p))} y1={EP.t} y2={EP.b} stroke={C.accent} strokeDasharray="4 4" />
        <circle cx={r1(X(EP, v.p))} cy={r1(Y(EP, act))} r={7} fill={C.accent} stroke="#fff" strokeWidth={2} />
        {/* 酵素與受質 */}
        <g transform="translate(200 300)">
          <path d={`M -40 -20 L 40 -20 L 40 20 L 12 20 L ${r1(12 - bend * 8)} ${r1(2 + bend * 6)} L ${r1(-12 + bend * 8)} ${r1(2 + bend * 6)} L -12 20 L -40 20 Z`} fill={en.col} opacity={0.85} transform={`rotate(${r1(bend * 8)})`} />
          <rect x={-12} y={den ? 30 : 22 - act * 4} width={24} height={18} rx={3} fill={C.accent} />
          <T x={70} y={4} size={12}>{den ? '活化位變形，受質嵌不進去' : act < 0.3 ? '形狀正常，但碰撞太少或環境不對' : '受質嵌進活化位'}</T>
        </g>
      </g>
    );
  },
  readout: (v) => {
    const en = ENZ[v.e ? 1 : 0];
    const act = fT(v.t) * fP(v.p, en.pH);
    return [
      { label: `${en.name}相對活性`, value: `${Math.round(act * 100)}%`, strong: true },
      { label: '最適條件', value: `約 37°C、pH ${en.pH}` },
      { label: '酵素狀態', value: v.t > 50 ? '高溫變性，冷卻也不會恢復' : v.t < 15 ? '低溫抑制，回溫可恢復' : Math.abs(v.p - en.pH) > 3.5 ? 'pH 偏離太多，結構改變' : '結構正常' },
    ];
  },
  onDrag: (px, py): Values | null => {    if (py > ET.b + 20) return null;
    if (px < 275) return { t: Math.round(clamp(invX(ET, px), 0, 80)) };
    return { p: Math.round(clamp(invX(EP, px), 1, 13) * 2) / 2 };
  },
  dragHint: '在左圖左右拖改溫度、在右圖左右拖改 pH',
  mistakes: [
    '以為低溫也會讓酵素變性。低溫只是讓反應變慢，結構沒壞，回溫活性就恢復；高溫變性才回不去。',
    '以為所有酵素的最適 pH 都是 7。胃蛋白酶約 2，小腸裡的胰蛋白酶偏鹼性。',
    '以為溫度越高反應一定越快。超過最適溫度後酵素開始變性，活性急速下降。',
  ],
  faq: [
    { q: '酵素反應後會被用掉嗎？', a: '不會。酵素是催化劑，反應前後本身不變，可以重複使用，所以少量就夠。' },
    { q: '為什麼人的酵素最適溫度大約是 37°C？', a: '人體溫度約 37°C，在這個溫度工作得最好的酵素被保留下來。生活在溫泉的細菌，酵素的最適溫度可以高達 70°C 以上。' },
  ],
};

/* ═════════ 基礎生物 3：細胞分裂（有絲分裂與減數分裂） ═════════ */

type Chr = { x: number; y: number; len: number; col: string; dup: boolean; rot?: number };
const RED = '#d2453b';
const BLU = '#2f6fd6';
function Chromo({ c }: { c: Chr }) {
  const w = 6;
  const g = c.dup ? 4 : 0;
  const parts = c.dup ? [-g / 2 - w / 2, g / 2 + w / 2] : [0];
  return (
    <g transform={`translate(${r1(c.x)} ${r1(c.y)}) rotate(${c.rot ?? 0})`}>
      {parts.map((dx, i) => (
        <rect key={i} x={r1(dx - w / 2)} y={r1(-c.len / 2)} width={w} height={c.len} rx={3} fill={c.col} />
      ))}
      {c.dup && <circle cx={0} cy={0} r={3.5} fill="#333" />}
    </g>
  );
}

type Stage = { name: string; cells: { cx: number; cy: number; rx: number; ry: number; nuc: boolean; chr: Chr[]; spindle?: boolean }[]; dna: number; n: number };
const L = 34;
const S = 20;
const sc = (cx: number, cy: number, dup: boolean, pair: 'all' | 'a' | 'b' = 'all'): Chr[] => {
  const all: Chr[] = [
    { x: -28, y: -18, len: L, col: RED, dup, rot: 20 },
    { x: 22, y: -22, len: L, col: BLU, dup, rot: -15 },
    { x: -18, y: 26, len: S, col: BLU, dup, rot: 70 },
    { x: 26, y: 22, len: S, col: RED, dup, rot: -50 },
  ];
  const pick = pair === 'all' ? all : pair === 'a' ? [all[0], all[2]] : [all[1], all[3]];
  return pick.map((c) => ({ ...c, x: c.x * (pair === 'all' ? 1 : 0.8) + cx, y: c.y + cy }));
};
const one = (cx: number, chr: Chr[], nuc: boolean, spindle = false) => [{ cx, cy: 150, rx: 120, ry: 100, nuc, chr, spindle }];
const MIT: Stage[] = [
  { name: '間期 G1', cells: one(180, sc(180, 150, false), true), dna: 2, n: 4 },
  { name: '間期 S、G2（DNA 已複製）', cells: one(180, sc(180, 150, true), true), dna: 4, n: 4 },
  { name: '前期', cells: one(180, sc(180, 150, true).map((c) => ({ ...c, len: c.len * 0.85 })), false, true), dna: 4, n: 4 },
  { name: '中期', cells: one(180, [-45, -15, 15, 45].map((y, i) => ({ x: 180, y: 150 + y, len: i < 2 ? L * 0.8 : S, col: i % 2 ? BLU : RED, dup: true, rot: 90 })), false, true), dna: 4, n: 4 },
  {
    name: '後期',
    cells: one(
      180,
      [-45, -15, 15, 45].flatMap((y, i) => [-1, 1].map((s) => ({ x: 180 + s * 62, y: 150 + y * 0.8, len: i < 2 ? L * 0.8 : S, col: i % 2 ? BLU : RED, dup: false, rot: 90 }))),
      false,
      true,
    ),
    dna: 4,
    n: 8,
  },
  {
    name: '末期與細胞質分裂',
    cells: [-1, 1].map((s) => ({ cx: 180 + s * 85, cy: 150, rx: 78, ry: 78, nuc: true, chr: sc(180 + s * 85, 150, false).map((c) => ({ ...c, x: 180 + s * 85 + (c.x - 180 - s * 85) * 0.7, y: 150 + (c.y - 150) * 0.7, len: c.len * 0.8 })) })),
    dna: 2,
    n: 4,
  },
];
const homo = (cx: number, cy: number, side: number, spread: number, dup: boolean) => [
  { x: cx - spread, y: cy - 22, len: L * 0.8, col: side > 0 ? BLU : RED, dup, rot: 90 },
  { x: cx + spread, y: cy - 22, len: L * 0.8, col: side > 0 ? RED : BLU, dup, rot: 90 },
  { x: cx - spread, y: cy + 24, len: S, col: side > 0 ? RED : BLU, dup, rot: 90 },
  { x: cx + spread, y: cy + 24, len: S, col: side > 0 ? BLU : RED, dup, rot: 90 },
];
const two = (rx: number, chrFor: (cx: number) => Chr[], nuc: boolean, spindle = false) => [-1, 1].map((s) => ({ cx: 180 + s * 85, cy: 150, rx, ry: rx, nuc, chr: chrFor(180 + s * 85), spindle }));
const MEI: Stage[] = [
  MIT[0],
  MIT[1],
  {
    name: '前期 I（同源染色體聯會，形成四分體）',
    cells: one(180, [
      { x: 160, y: 128, len: L, col: RED, dup: true, rot: 10 },
      { x: 178, y: 128, len: L, col: BLU, dup: true, rot: 10 },
      { x: 196, y: 180, len: S, col: RED, dup: true, rot: -20 },
      { x: 214, y: 180, len: S, col: BLU, dup: true, rot: -20 },
    ], false, true),
    dna: 4,
    n: 4,
  },
  { name: '中期 I（成對排在中央）', cells: one(180, homo(180, 150, 1, 12, true).map((c) => ({ ...c, rot: 0 })), false, true), dna: 4, n: 4 },
  { name: '後期 I（同源染色體分開）', cells: one(180, homo(180, 150, 1, 60, true).map((c) => ({ ...c, rot: 0 })), false, true), dna: 4, n: 4 },
  {
    name: '末期 I（兩個細胞，染色體數減半）',
    cells: two(70, (cx) => [
      { x: cx, y: 128, len: L * 0.8, col: cx < 180 ? BLU : RED, dup: true },
      { x: cx, y: 174, len: S, col: cx < 180 ? RED : BLU, dup: true },
    ], true),
    dna: 2,
    n: 2,
  },
  {
    name: '後期 II（姊妹染色分體分開）',
    cells: two(70, (cx) => [-1, 1].flatMap((s) => [
      { x: cx + s * 32, y: 128, len: L * 0.8, col: cx < 180 ? BLU : RED, dup: false },
      { x: cx + s * 32, y: 172, len: S, col: cx < 180 ? RED : BLU, dup: false },
    ]), false, true),
    dna: 2,
    n: 4,
  },
  {
    name: '末期 II（四個子細胞，n）',
    cells: [0, 1, 2, 3].map((i) => {
      const cx = 52 + i * 85;
      return { cx, cy: 150, rx: 40, ry: 40, nuc: true, chr: [{ x: cx - 9, y: 150, len: L * 0.7, col: i < 2 ? BLU : RED, dup: false }, { x: cx + 9, y: 152, len: S * 0.9, col: i < 2 ? RED : BLU, dup: false }] };
    }),
    dna: 1,
    n: 2,
  },
];
const stageOf = (v: Values) => {
  const list = v.mei ? MEI : MIT;
  return { list, i: clamp(Math.floor(v.s + 1e-6), 0, list.length - 1) };
};
const DG: Frame = { l: 400, r: 505, t: 70, b: 230, x0: 0, x1: 1, y0: 0, y1: 4.4 };

const division: ToolDef = {
  subject: '生物',
  slug: 'mitosis-meiosis-chromosome-dna-content',
  title: '細胞分裂：有絲分裂與減數分裂',
  short: '按播放一期一期看染色體怎麼排、怎麼分開，右邊同步畫出每個細胞的 DNA 量。切換成減數分裂，看四分體和染色體數減半。',
  book: BIO_BASIC,
  chapter: '細胞',
  track: '學測範圍',
  seoTitle: '有絲分裂與減數分裂互動圖解｜各期染色體排列、DNA 含量變化、同源染色體聯會',
  seoDescription:
    '逐期播放有絲分裂與減數分裂：間期 DNA 複製、中期排列、後期分開，同步畫出每個細胞 DNA 含量與染色體數。減數分裂看同源染色體聯會形成四分體、第一次分裂後染色體數減半。老師可投影或嵌入上課使用。',
  question: '2n = 4 的細胞進行減數分裂，最後得到幾個子細胞？每個子細胞有幾條染色體？和有絲分裂哪裡不同？',
  params: [
    { key: 's', label: '分裂時期', min: 0, max: 7, step: 1, smooth: false, play: 10, maxFn: (v) => (v.mei ? MEI.length - 1 : MIT.length - 1), fmt: (n) => String(Math.round(n) + 1) },
    { key: 'mei', label: '減數分裂', min: 0, max: 1, step: 1, kind: 'toggle' },
  ],
  steps: [
    { title: '間期：DNA 複製', text: '細胞在間期的 S 期複製 DNA，每條染色體變成由著絲點連在一起的兩條姊妹染色分體。染色體數不變，DNA 量變兩倍。紅色來自父方、藍色來自母方，長短相同的一對是同源染色體。', values: { s: 1, mei: 0 } },
    { title: '有絲分裂中期', text: '染色體排在細胞中央的赤道板上，每條都由紡錘絲從兩極拉住。', values: { s: 3, mei: 0 } },
    { title: '有絲分裂後期', text: '著絲點分開，姊妹染色分體被拉向兩極，這時細胞裡的染色體數暫時變成 8。', values: { s: 4, mei: 0 } },
    { title: '有絲分裂結果', text: '得到 2 個子細胞，染色體組成和親代完全一樣，都是 2n = 4。', values: { s: 5, mei: 0 } },
    { title: '減數分裂 I：同源染色體分開', text: '前期 I 同源染色體聯會成四分體；後期 I 分開的是同源染色體，姊妹染色分體還連著。末期 I 每個細胞只剩 2 條，染色體數減半。', values: { s: 4, mei: 1 } },
    { title: '減數分裂結果', text: '減數分裂 II 再把姊妹染色分體分開，最後得到 4 個子細胞，每個只有 n = 2 條染色體，DNA 量是原本 G1 期的一半。', values: { s: 7, mei: 1 } },
  ],
  viewBox: [520, 300],
  render: (v) => {
    const { list, i } = stageOf(v);
    const st = list[i];
    const pts: [number, number][] = [];
    list.forEach((x, k) => {
      const x0 = k / list.length;
      const x1 = (k + 1) / list.length;
      pts.push([X(DG, x0), Y(DG, x.dna)], [X(DG, x1), Y(DG, x.dna)]);
    });
    return (
      <g>
        {st.cells.map((c, k) => (
          <g key={k}>
            <ellipse cx={c.cx} cy={c.cy} rx={c.rx} ry={c.ry} fill="#fdf6ec" stroke={C.accent} strokeWidth={2} />
            {c.nuc && <ellipse cx={c.cx} cy={c.cy} rx={c.rx * 0.62} ry={c.ry * 0.62} fill="none" stroke={C.muted} strokeDasharray="4 3" />}
            {c.spindle &&
              [-50, -25, 0, 25, 50].map((dy) => (
                <g key={dy}>
                  <line x1={c.cx - c.rx + 12} y1={c.cy} x2={c.cx} y2={c.cy + dy} stroke={C.grid} strokeWidth={1.2} />
                  <line x1={c.cx + c.rx - 12} y1={c.cy} x2={c.cx} y2={c.cy + dy} stroke={C.grid} strokeWidth={1.2} />
                </g>
              ))}
            {c.chr.map((ch, j) => (
              <Chromo key={j} c={ch} />
            ))}
          </g>
        ))}
        <T x={180} y={280} anchor="middle" bold size={14}>{st.name}</T>
        <T x={DG.l} y={30} size={12} bold>每個細胞的 DNA 量</T>
        <T x={DG.l} y={46} size={10} color={C.muted}>（G1 期 = 2）</T>
        {[1, 2, 4].map((y) => (
          <g key={y}>
            <line x1={DG.l} x2={DG.r} y1={r1(Y(DG, y))} y2={r1(Y(DG, y))} stroke={C.grid} />
            <T x={DG.l - 4} y={Y(DG, y) + 4} size={10} anchor="end" color={C.axis}>{y}</T>
          </g>
        ))}
        <line x1={DG.l} x2={DG.r} y1={DG.b} y2={DG.b} stroke={C.axis} />
        <polyline points={polyline(pts)} fill="none" stroke={C.blue} strokeWidth={2.2} />
        <rect x={r1(X(DG, i / list.length))} y={DG.t} width={r1((DG.r - DG.l) / list.length)} height={DG.b - DG.t} fill={C.accent} opacity={0.2} />
        <T x={(DG.l + DG.r) / 2} y={DG.b + 16} size={10} anchor="middle" color={C.axis}>時期 →</T>
      </g>
    );
  },
  readout: (v) => {
    const { list, i } = stageOf(v);
    const st = list[i];
    return [
      { label: '時期', value: `${i + 1}／${list.length}：${st.name}`, strong: true },
      { label: '每個細胞的染色體數', value: `${st.n} 條${st.n === 8 ? '（後期暫時加倍）' : ''}` },
      { label: '每個細胞的 DNA 量', value: `${st.dna}（G1 期 = 2）` },
      { label: '最後結果', value: v.mei ? '4 個子細胞，各 n = 2，遺傳組成彼此不同' : '2 個子細胞，各 2n = 4，和親代相同' },
    ];
  },
  mistakes: [
    '把染色體數和 DNA 量混在一起。間期複製後 DNA 量加倍，染色體數不變；要到著絲點分開，染色體數才加倍。',
    '以為減數分裂 I 分開的是姊妹染色分體。減數分裂 I 分開同源染色體，減數分裂 II 才分開姊妹染色分體。',
    '以為減數分裂 II 之前又複製一次 DNA。兩次分裂之間沒有 DNA 複製，所以最後 DNA 量只剩一半。',
  ],
  faq: [
    { q: '什麼是同源染色體？', a: '大小、形狀相同，上面基因座位置相同的一對染色體，一條來自父方、一條來自母方。圖上紅、藍各一條長的就是一對。' },
    { q: '減數分裂為什麼讓子代更多樣？', a: '中期 I 每對同源染色體排列方向是隨機的，加上前期 I 可能發生互換，配子的組合非常多。' },
  ],
};

/* ═════════ 基礎生物 4：天擇（樺尺蛾與工業黑化） ═════════ */

/** 深色 D 對淺色 d 為顯性；回傳每一代深色蛾的比例 */
function mothRun(q0: number, s: number, dark: boolean, gens: number) {
  const out: number[] = [];
  let q = q0;
  for (let g = 0; g <= gens; g++) {
    const p = 1 - q;
    out.push(1 - q * q);
    const wD = dark ? 1 : 1 - s;
    const wd = dark ? 1 - s : 1;
    const AA = p * p * wD;
    const Aa = 2 * p * q * wD;
    const aa = q * q * wd;
    const tot = AA + Aa + aa;
    q = (Aa / 2 + aa) / tot;
  }
  return out;
}
const MG: Frame = { l: 325, r: 505, t: 50, b: 250, x0: 0, x1: 60, y0: 0, y1: 1 };

const selection: ToolDef = {
  subject: '生物',
  slug: 'natural-selection-peppered-moth-industrial-melanism',
  title: '天擇：樹幹變黑，深色蛾變多',
  short: '切換樹幹顏色、調整鳥的捕食壓力，按播放看一代一代深色蛾比例怎麼變。先猜再揭曉，搞清楚天擇選的是什麼。',
  book: BIO_BASIC,
  chapter: '演化',
  track: '學測範圍',
  seoTitle: '天擇互動圖解｜樺尺蛾工業黑化、捕食壓力、族群中性狀比例的改變',
  seoDescription:
    '樹幹被煤煙燻黑後，淺色蛾容易被鳥吃掉，深色蛾的比例一代一代上升。調整捕食壓力與世代數，看天擇如何改變族群的性狀比例；突變不是因為需要才產生。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '工業革命後，英國工業區的樹幹被煤煙燻黑，樺尺蛾族群中深色個體的比例大幅上升。這是因為蛾為了躲避天敵而變黑嗎？',
  guess: { prompt: '樹幹燻黑後，深色蛾比例上升的原因是？', options: ['淺色蛾為了躲鳥而變成深色', '族群裡原本就有深色蛾，淺色蛾較易被吃，深色蛾留下較多後代', '煤煙直接把蛾染黑，並遺傳給後代', '深色蛾的突變率因煤煙提高'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'g', label: '經過的世代', min: 0, max: 60, step: 1, play: 8, fmt: (n) => `${Math.round(n)} 代` },
    { key: 's', label: '鳥的捕食壓力（不顯眼的那一型被吃掉的比例差）', min: 0, max: 0.5, step: 0.05, fmt: (n) => `${Math.round(n * 100)}%` },
    { key: 'dark', label: '樹幹被煤煙燻黑', min: 0, max: 1, step: 1, kind: 'toggle' },
    rev,
  ],
  steps: [
    { title: '先猜', text: '一開始深色蛾很少，大約 1%。樹幹燻黑後，按播放看 60 代的變化。先選答案。', values: { g: 0, s: 0.3, dark: 1, rev: 0 } },
    { title: '深色蛾比例上升', text: '在黑樹幹上淺色蛾很顯眼，被鳥吃掉較多，深色蛾留下較多後代，深色的等位基因一代一代變多。', values: { g: 40, s: 0.3, dark: 1, rev: 1 } },
    { title: '捕食壓力小，變化就慢', text: '把捕食壓力降到 10%，同樣 40 代，深色蛾比例上升得慢很多。天擇的速度取決於存活和繁殖的差距。', values: { g: 40, s: 0.1, dark: 1, rev: 1 } },
    { title: '樹幹乾淨：深色蛾維持很少', text: '空氣汙染改善、樹幹恢復淺色後，換成深色蛾顯眼，深色蛾就一直維持很少。環境改變，被選中的性狀也跟著改變。', values: { g: 40, s: 0.3, dark: 0, rev: 1 } },
  ],
  viewBox: [520, 300],
  render: (v) => {
    const gens = Math.round(v.g);
    const run = mothRun(0.995, v.s, v.dark === 1, 60);
    const f = run[gens];
    const R = rng(11);
    const moths = Array.from({ length: 30 }, (_, i) => ({ x: 30 + (i % 6) * 40 + R() * 14, y: 40 + Math.floor(i / 6) * 46 + R() * 10, r: R() }));
    const nDark = Math.round(f * 30);
    const order = moths.map((m, i) => ({ i, r: m.r })).sort((a, b) => a.r - b.r);
    const isDark = new Set(order.slice(0, nDark).map((o) => o.i));
    const visible = v.rev === 1 || gens === 0;
    return (
      <g>
        <rect x={15} y={25} width={260} height={250} rx={10} fill={v.dark ? '#3b3530' : '#d8d2c0'} />
        {[60, 140, 220].map((x) => (
          <path key={x} d={`M ${x} 25 q 10 120 -6 250`} fill="none" stroke={v.dark ? '#2a2521' : '#bdb59e'} strokeWidth={10} />
        ))}
        {moths.map((m, i) => (
          <g key={i} transform={`translate(${r1(m.x)} ${r1(m.y)})`}>
            <path d="M 0 0 l -14 -8 l -4 14 z M 0 0 l 14 -8 l 4 14 z" fill={isDark.has(i) ? '#1d1a17' : '#f1ece0'} stroke={isDark.has(i) ? '#55504a' : '#a49c86'} strokeWidth={1} />
          </g>
        ))}
        <Box F={MG} xs={[0, 20, 40, 60]} ys={[0, 0.5, 1]} xName="世代" yName="深色蛾比例" yFmt={(n) => `${n * 100}%`} />
        {visible && <polyline points={polyline(run.slice(0, gens + 1).map((y, x) => [X(MG, x), Y(MG, y)] as [number, number]))} fill="none" stroke={C.navy} strokeWidth={2.5} />}
        <circle cx={r1(X(MG, gens))} cy={r1(Y(MG, visible ? f : run[0]))} r={6} fill={C.accent} stroke="#fff" strokeWidth={2} />
      </g>
    );
  },
  readout: (v) => {
    const run = mothRun(0.995, v.s, v.dark === 1, 60);
    const f = run[Math.round(v.g)];
    return [
      { label: '深色蛾比例', value: v.rev || v.g === 0 ? `${fx(f * 100, 1)}%` : '先猜再揭曉', strong: true },
      { label: '這一代比較容易被吃掉的', value: v.s === 0 ? '沒有差別，比例不變' : v.dark ? '淺色蛾（在黑樹幹上顯眼）' : '深色蛾（在淺色樹幹上顯眼）' },
      { label: '原因', value: v.rev ? '變異先存在，環境只決定誰留下較多後代' : '先猜再揭曉', strong: true },
    ];
  },
  mistakes: [
    '說「蛾為了生存而變黑」。個體不會因為需要而改變基因，深色的變異原本就存在，天擇只是讓它留下較多後代。',
    '以為天擇作用在單一個體身上，讓個體慢慢變黑。改變的是族群裡不同性狀的比例，一隻蛾一輩子顏色不變。',
    '以為被選中的性狀永遠是好的。環境一變，原本有利的深色反而變成不利。',
  ],
  faq: [
    { q: '天擇需要哪些條件？', a: '族群中有可遺傳的變異、個體生出的後代比環境能養活的多、不同變異的存活與生殖機會不同。三者都有，性狀比例就會一代一代改變。' },
    { q: '深色一開始是怎麼來的？', a: '來自隨機的突變。突變不會因為環境需要而特別發生，煤煙沒有讓蛾的突變變多。' },
  ],
};

/* ═════════ 基礎生物 5：能量塔與生物放大 ═════════ */

const LEVELS = ['生產者', '初級消費者', '次級消費者', '三級消費者', '四級消費者'];
const EG = { cx: 210, base: 290, h: 42 };

const pyramid: ToolDef = {
  subject: '生物',
  slug: 'energy-pyramid-ten-percent-biomagnification',
  title: '能量塔：每往上一層只剩一成',
  short: '調整能量傳遞效率和營養階層數，點任一層看它分到多少能量。打開生物放大，看 DDT 在頂端消費者體內累積到上萬倍。',
  book: BIO_BASIC,
  chapter: '生態',
  track: '學測範圍',
  seoTitle: '能量塔互動圖解｜能量傳遞效率約 10%、營養階層、食物鏈長度與生物放大',
  seoDescription:
    '生產者固定的能量每往上一個營養階層只剩約 10%，所以食物鏈很少超過五層。調整傳遞效率與階層數，點選任一層看能量；打開生物放大，看難分解的毒物在高階消費者體內累積。老師可投影或嵌入上課使用。',
  question: '生產者固定了 10000 kJ 的能量，能量傳遞效率 10%。三級消費者能得到多少能量？為什麼老鷹體內的 DDT 濃度比水草高很多？',
  params: [
    { key: 'eff', label: '能量傳遞效率', min: 5, max: 20, step: 1, fmt: (n) => `${Math.round(n)}%` },
    { key: 'n', label: '營養階層數', min: 3, max: 5, step: 1, smooth: false, ticks: [3, 4, 5], fmt: (n) => `${Math.round(n)} 層` },
    { key: 'sel', label: '選取的階層', min: 1, max: 5, step: 1, smooth: false, hidden: true },
    { key: 'bm', label: '顯示生物放大（DDT）', min: 0, max: 1, step: 1, kind: 'toggle' },
  ],
  steps: [
    { title: '一成定律', text: '生產者固定 10000 kJ。每往上一層，大部分能量用在呼吸作用、變成熱散失或留在沒被吃掉的部分，只有約 10% 傳到下一層。', values: { eff: 10, n: 4, sel: 4, bm: 0 } },
    { title: '三級消費者只剩 10 kJ', text: '10000 → 1000 → 100 → 10 kJ。同樣一片草原，能養活的老鷹遠比兔子少。', values: { eff: 10, n: 4, sel: 4, bm: 0 } },
    { title: '為什麼食物鏈很少超過五層', text: '到第五層只剩 1 kJ，不夠養活一個族群。效率就算提高到 20%，第五層也只剩 16 kJ。', values: { eff: 10, n: 5, sel: 5, bm: 0 } },
    { title: '生物放大', text: 'DDT 這類難分解、會留在脂肪裡的毒物，每一層吃下大量下一層的生物，毒物卻排不掉，濃度一層一層放大，頂端消費者受害最深。', values: { eff: 10, n: 4, sel: 4, bm: 1 } },
  ],
  viewBox: [520, 320],
  render: (v) => {
    const n = Math.round(v.n);
    const e = v.eff / 100;
    const sel = Math.min(Math.round(v.sel), n);
    return (
      <g>
        {Array.from({ length: n }, (_, k) => {
          const E = 10000 * Math.pow(e, k);
          const w = 40 + (Math.log10(E) + 1) * 64;
          const y = EG.base - (k + 1) * EG.h;
          const on = sel === k + 1;
          const col = k === 0 ? '#5aa469' : ['#f2c14e', '#e89027', '#d2453b', '#8e3b8a'][k - 1];
          return (
            <g key={k}>
              <rect x={r1(EG.cx - w / 2)} y={y} width={r1(w)} height={EG.h - 4} rx={4} fill={col} opacity={on ? 1 : 0.75} stroke={on ? C.navy : 'none'} strokeWidth={3} style={{ cursor: 'pointer' }} />
              <T x={EG.cx} y={y + 24} anchor="middle" bold color={k === 0 || k >= 3 ? '#fff' : C.navy}>{`${LEVELS[k]} ${fx(E, 2)} kJ`}</T>
              {v.bm === 1 && (
                <T x={EG.cx + 200} y={y + 24} anchor="start" color={C.red} bold size={12}>{`DDT ${fx(0.04 * Math.pow(1 / e, k), 2)} ppm`}</T>
              )}
            </g>
          );
        })}
        <T x={20} y={20} size={11} color={C.muted}>寬度用對數比例畫，否則上層會細到看不見</T>
        {Array.from({ length: n - 1 }, (_, k) => (
          <T key={k} x={EG.cx - 205} y={EG.base - (k + 1) * EG.h - 4} size={11} color={C.axis}>{`× ${Math.round(v.eff)}%`}</T>
        ))}
        {v.bm === 1 && <T x={EG.cx + 200} y={EG.base + 18} size={10} color={C.muted}>假設毒物全部留在體內</T>}
      </g>
    );
  },
  readout: (v) => {
    const n = Math.round(v.n);
    const sel = Math.min(Math.round(v.sel), n);
    const e = v.eff / 100;
    const E = 10000 * Math.pow(e, sel - 1);
    return [
      { label: `選取：${LEVELS[sel - 1]}`, value: `${fx(E, 2)} kJ，占生產者的 ${fx((E / 10000) * 100, 3)}%`, strong: true },
      { label: '頂層能量', value: `${fx(10000 * Math.pow(e, n - 1), 2)} kJ` },
      { label: '生物放大', value: v.bm ? `頂層 DDT 濃度是生產者的 ${fx(Math.pow(1 / e, n - 1), 0)} 倍` : '打開開關看毒物累積' },
    ];
  },
  onDrag: (_px, py, v, start): Values | null => {
    if (!start) return null;
    const k = Math.floor((EG.base - py) / EG.h) + 1;
    if (k < 1 || k > Math.round(v.n)) return null;
    return { sel: k };
  },
  dragHint: '點任一層，看它分到多少能量',
  mistakes: [
    '把能量塔和生物量塔、數量塔混為一談。能量塔一定是下寬上窄；數量塔可以倒過來，例如一棵樹上有幾千隻毛毛蟲。',
    '以為沒傳到下一層的能量消失了。它們大多在呼吸作用中變成熱散失，或留在遺骸中由分解者利用。',
    '以為生物放大是毒物在生物體內「增加」了。毒物總量沒有變多，是頂端消費者吃下大量獵物，排不掉的毒物越積越濃。',
  ],
  faq: [
    { q: '能量可以循環嗎？', a: '不行。物質（碳、氮）可以在生態系中循環，能量是單向流動，最後以熱的形式散失，所以生態系需要太陽不斷輸入能量。' },
    { q: '吃素為什麼比較省資源？', a: '直接吃生產者是第二層，可以拿到較多能量；吃肉要多隔一層，同樣的農地養活的人約只有十分之一。' },
  ],
};

export const BIO_A_TOOLS: ToolDef[] = [osmosis, enzyme, division, selection, pyramid];
