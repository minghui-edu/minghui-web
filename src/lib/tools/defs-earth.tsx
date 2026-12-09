import type { ReactNode } from 'react';
import type { ToolDef, Values } from './types';
import { C } from './types';
import { fx, clamp, X, Y, invX, invY, Handle, polyline, type Frame } from './defs-math-chapters';

/* 地科互動圖解：基礎地球科學 5 支、選修地球科學 5 支。 */

const BASIC = '基礎地球科學';
const ELECT = '選修地球科學';
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const r1 = (n: number) => Math.round(n * 10) / 10;
const hm = (h: number) => {
  const m = Math.round((((h % 24) + 24) % 24) * 60) % 1440;
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
};

function T({ x, y, children, color = C.navy, size = 13, anchor = 'start', bold = false }: { x: number; y: number; children: ReactNode; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; bold?: boolean }) {
  return (
    <text x={r1(x)} y={r1(y)} fontSize={size} fill={color} textAnchor={anchor} fontWeight={bold ? 700 : 400}>
      {children}
    </text>
  );
}

const rev = { key: 'rev', label: '揭曉', min: 0, max: 1, step: 1, kind: 'toggle' as const, hidden: true };

/* ═════════ 基礎地科 1：月相成因 ═════════ */

const PHASES: [number, string][] = [
  [0, '新月'],
  [45, '眉月'],
  [90, '上弦月'],
  [135, '盈凸月'],
  [180, '滿月'],
  [225, '虧凸月'],
  [270, '下弦月'],
  [315, '殘月'],
];
const phaseName = (a: number) => {
  const n = ((a % 360) + 360) % 360;
  let best = PHASES[0];
  for (const p of PHASES) if (Math.abs(p[0] - n) < Math.abs(best[0] - n)) best = p;
  if (Math.abs(360 - n) < Math.abs(best[0] - n)) best = PHASES[0];
  return best[1];
};

/** 從地球看到的月亮：亮的部分畫成路徑（北半球看） */
function moonDisc(cx: number, cy: number, r: number, a: number) {
  const n = ((a % 360) + 360) % 360;
  const c = Math.cos(rad(n));
  const rx = r1(Math.abs(c) * r);
  const top = `${r1(cx)} ${r1(cy - r)}`;
  const bot = `${r1(cx)} ${r1(cy + r)}`;
  if (n < 0.5 || n > 359.5) return '';
  if (n <= 180) {
    // 右半邊亮
    const back = n < 90 ? 0 : 1;
    return `M ${top} A ${r} ${r} 0 0 1 ${bot} A ${rx} ${r} 0 0 ${back} ${top} Z`;
  }
  const back = n > 270 ? 1 : 0;
  return `M ${top} A ${r} ${r} 0 0 0 ${bot} A ${rx} ${r} 0 0 ${back} ${top} Z`;
}

const MO = { cx: 190, cy: 200, R: 125 };
const moonPos = (a: number) => [MO.cx + MO.R * Math.cos(rad(a)), MO.cy - MO.R * Math.sin(rad(a))] as const;

const moonPhase: ToolDef = {
  subject: '地科',
  slug: 'moon-phases-sun-earth-moon',
  title: '月相：月亮繞地球一圈',
  short: '拖月亮繞地球走一圈，右邊同步顯示從地球看到的樣子。先猜上弦月時月亮在哪裡，再看新月、滿月和日月食。',
  book: BASIC,
  chapter: '宇宙與天文',
  track: '學測範圍',
  seoTitle: '月相成因互動圖解｜新月、上弦月、滿月、下弦月的日地月位置與月出時間',
  seoDescription:
    '從北極上空看太陽、地球、月亮的位置，拖動月亮繞地球公轉，同步看到從地球看到的月相、月出時間與中天時間。新月可能日食、滿月可能月食。先猜再揭曉，附常見錯誤，老師可投影或嵌入上課使用。',
  question: '從北極上空往下看，太陽在右邊。上弦月時，月亮在地球的哪一邊？那天的月亮大約幾點升起？',
  guess: { prompt: '上弦月時，月亮在圖上的哪個位置？', options: ['甲（靠太陽那側）', '乙（地球上方）', '丙（背對太陽那側）', '丁（地球下方）'], answer: 1, reveal: 'rev' },
  params: [{ key: 'a', label: '月亮繞到的角度（從新月算起）', min: 0, max: 360, step: 5, play: 12, fmt: (n) => `${n}°` }, rev],
  steps: [
    { title: '先猜', text: '太陽光從右邊照過來。月亮永遠是朝太陽那半邊亮，但我們從地球只看得到朝地球的那半邊。先選答案。', values: { a: 0, rev: 0 } },
    { title: '新月', text: '月亮在甲，夾在太陽和地球中間。亮的那半邊背對我們，看不到月亮。月亮和太陽一起升落，若三者剛好在同一直線上就會發生日食。', values: { a: 0, rev: 1 } },
    { title: '上弦月', text: '月亮繞到乙，太陽、地球、月亮成直角。從地球看到右半邊亮，中午升起、傍晚在南方天空最高、半夜落下。', values: { a: 90, rev: 1 } },
    { title: '滿月', text: '月亮在丙，地球在太陽和月亮中間，看到整個亮面。傍晚升起、半夜最高、清晨落下。若剛好在同一直線上就是月食。', values: { a: 180, rev: 1 } },
    { title: '下弦月', text: '月亮在丁，看到左半邊亮。半夜升起、清晨在南方天空最高、中午落下。', values: { a: 270, rev: 1 } },
  ],
  viewBox: [540, 400],
  render: (v) => {
    const [mx, my] = moonPos(v.a);
    const mr = 14;
    const marks: [string, number][] = [
      ['甲', 0],
      ['乙', 90],
      ['丙', 180],
      ['丁', 270],
    ];
    return (
      <g>
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={530} y1={90 + i * 55} x2={360 - 40} y2={90 + i * 55} stroke={C.accent} strokeWidth={1.2} strokeDasharray="6 5" opacity={0.5} />
        ))}
        <T x={520} y={70} color={C.accent} anchor="end" bold>
          太陽光 ←
        </T>
        <circle cx={MO.cx} cy={MO.cy} r={MO.R} fill="none" stroke={C.grid} strokeWidth={2} strokeDasharray="4 4" />
        <path d={`M ${MO.cx + MO.R + 18} ${MO.cy - 30} l 0 -18 l 8 10`} fill="none" stroke={C.muted} strokeWidth={1.5} />
        <T x={MO.cx + MO.R + 30} y={MO.cy - 40} color={C.muted} size={11}>
          逆時針公轉
        </T>
        {marks.map(([n, a]) => {
          const [x, y] = moonPos(a);
          const dx = Math.cos(rad(a)) * 30;
          const dy = -Math.sin(rad(a)) * 30;
          return (
            <T key={n} x={x + dx} y={y + dy + 5} anchor="middle" color={C.muted} bold>
              {n}
            </T>
          );
        })}
        {/* 地球：右半邊白天 */}
        <circle cx={MO.cx} cy={MO.cy} r={30} fill="#1c2b4a" />
        <path d={`M ${MO.cx} ${MO.cy - 30} A 30 30 0 0 1 ${MO.cx} ${MO.cy + 30} Z`} fill="#5b9bd5" />
        <T x={MO.cx} y={MO.cy + 50} anchor="middle" color={C.navy} bold>
          地球
        </T>
        {/* 月亮：朝太陽那半邊亮 */}
        <circle cx={r1(mx)} cy={r1(my)} r={mr} fill="#3a3a4a" />
        <path d={`M ${r1(mx)} ${r1(my - mr)} A ${mr} ${mr} 0 0 1 ${r1(mx)} ${r1(my + mr)} Z`} fill="#f6e7a8" />
        <line x1={MO.cx} y1={MO.cy} x2={r1(mx)} y2={r1(my)} stroke={C.muted} strokeDasharray="3 3" />
        <circle cx={r1(mx)} cy={r1(my)} r={mr + 6} fill={C.accent} opacity={0.18} style={{ cursor: 'grab' }} />
        {/* 從地球看到的月亮 */}
        <rect x={380} y={250} width={140} height={140} rx={14} fill="#0e1430" />
        <T x={450} y={272} anchor="middle" color="#ffffff" size={12}>
          從地球看到
        </T>
        <circle cx={450} cy={325} r={40} fill="#33364a" />
        <path d={moonDisc(450, 325, 40, v.a)} fill="#f6e7a8" />
        <T x={450} y={384} anchor="middle" color="#f6e7a8" size={13} bold>
          {v.rev || v.a !== 0 ? phaseName(v.a) : '？'}
        </T>
      </g>
    );
  },
  readout: (v) => {
    const a = ((v.a % 360) + 360) % 360;
    const rise = 6 + a / 15;
    const extra = a === 0 ? '可能發生日食（要剛好同一直線）' : a === 180 ? '可能發生月食（要剛好同一直線）' : '不會有日月食';
    return [
      { label: '月相', value: phaseName(a), strong: true },
      { label: '月出、中天、月落（約）', value: `${hm(rise)} 升起、${hm(rise + 6)} 最高、${hm(rise + 12)} 落下` },
      { label: '農曆約', value: `${Math.max(1, Math.round((a / 360) * 29.5) + 1)} 日，${extra}` },
      { label: '上弦月的位置', value: v.rev ? '乙：日、地、月成直角，右半邊亮' : '先猜再揭曉', strong: true },
    ];
  },
  onDrag: (px, py) => {
    let a = deg(Math.atan2(MO.cy - py, px - MO.cx));
    if (a < 0) a += 360;
    return { a: Math.round(a / 5) * 5 };
  },
  dragHint: '拖月亮繞地球走，右下角是從地球看到的月相',
  mistakes: [
    '以為月相是地球的影子遮住月亮。地球影子只在月食時才落到月亮上，平常的月相是「亮的半邊有多少朝向地球」。',
    '把日食的月相說成滿月。日食時月亮在太陽和地球中間，是新月；月食才是滿月【114-12】。',
    '上弦月、下弦月左右搞反。北半球看，上弦月右半邊亮、傍晚在天上；下弦月左半邊亮、清晨在天上。',
  ],
  faq: [
    { q: '為什麼不是每個月都有日食和月食？', a: '月亮公轉軌道和地球公轉軌道面夾約 5°，新月、滿月時三者大多不在同一直線，只有剛好在交點附近才會發生日食或月食。' },
    { q: '月亮每天晚多久升起？', a: '月亮約 29.5 天繞一圈（以太陽為準），每天往東移約 12°，地球要多轉約 50 分鐘才看得到它升起。' },
  ],
};

/* ═════════ 基礎地科 2：視星等與絕對星等 ═════════ */

const MAG = { l: 40, r: 500, y: 300 };
const magX = (m: number) => MAG.l + ((m + 4) / 18) * (MAG.r - MAG.l);
const DIST = { l: 60, r: 480, y: 170 };
const distX = (e: number) => DIST.l + (e / 3) * (DIST.r - DIST.l);
const starR = (m: number) => clamp(14 - m * 1.4, 2, 22);

const magnitude: ToolDef = {
  subject: '地科',
  slug: 'apparent-absolute-magnitude-distance',
  title: '視星等與絕對星等：搬動恆星看亮度',
  short: '把恆星拖遠拖近，看視星等怎麼變、絕對星等為什麼不變。差 5 等亮度差 100 倍，先猜再揭曉。',
  book: BASIC,
  chapter: '宇宙與天文',
  track: '學測範圍',
  seoTitle: '視星等與絕對星等互動圖解｜差 5 等亮度差 100 倍、距離 10 秒差距的星等',
  seoDescription:
    '拖動恆星的距離與發光能力，即時看到視星等、絕對星等和兩顆星的亮度比。星等數值越小越亮，差 5 等亮度差 100 倍，絕對星等是放在 10 秒差距處的星等。先猜再揭曉，附常見錯誤，老師可投影或嵌入上課使用。',
  question: '甲星放在 10 秒差距，視星等 0 等。乙星和甲星一模一樣，但放在 100 秒差距。乙星的視星等是幾等？甲星比乙星亮幾倍？',
  guess: { prompt: '一樣的恆星從 10 秒差距搬到 100 秒差距，看起來會？', options: ['暗 10 倍，視星等加 1', '暗 100 倍，視星等加 5', '暗 100 倍，視星等減 5', '一樣亮，因為恆星沒變'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'e', label: '乙星距離', min: 0, max: 3, step: 0.05, play: 6, fmt: (n) => `${fx(Math.pow(10, n), n < 1 ? 1 : 0)} 秒差距` },
    { key: 'M', label: '乙星絕對星等（發光能力）', min: -4, max: 10, step: 0.5, fmt: (n) => `${fx(n, 1)} 等` },
    rev,
  ],
  steps: [
    { title: '先猜', text: '甲、乙兩星一模一樣（絕對星等都是 0 等），甲在 10 秒差距、乙也先放在 10 秒差距，看起來一樣亮。先選答案。', values: { e: 1, M: 0, rev: 0 } },
    { title: '搬到 100 秒差距', text: '距離變 10 倍，亮度和距離平方成反比，變暗 100 倍。差 100 倍就是差 5 等，視星等從 0 變 5。', values: { e: 2, M: 0, rev: 1 } },
    { title: '絕對星等不變', text: '絕對星等是把恆星放在 10 秒差距看到的星等，代表本身發光能力。搬到哪裡、從火星還是地球看都一樣【112-44】。', values: { e: 2, M: 0, rev: 1 } },
    { title: '近的不一定亮', text: '乙星搬近到 4 秒差距，但它本身很暗（絕對星等 8 等），看起來仍比 10 秒差距的甲星暗。視星等同時看距離和發光能力。', values: { e: 0.6, M: 8, rev: 1 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const d = Math.pow(10, v.e);
    const m = v.M + 5 * Math.log10(d / 10);
    return (
      <g>
        <rect x={20} y={20} width={500} height={110} rx={12} fill="#0e1430" />
        <T x={36} y={42} color="#ffffff" size={12}>
          夜空中看起來
        </T>
        <circle cx={170} cy={80} r={r1(starR(0))} fill="#fff6d0" opacity={0.95} />
        <T x={170} y={122} anchor="middle" color="#ffffff" size={12}>
          甲 0 等
        </T>
        <circle cx={370} cy={80} r={r1(starR(m))} fill="#fff6d0" opacity={m > 6.5 ? 0.35 : 0.95} />
        <T x={370} y={122} anchor="middle" color="#ffffff" size={12}>
          乙 {fx(m, 1)} 等{m > 6 ? '（肉眼看不到）' : ''}
        </T>
        {/* 距離尺（對數） */}
        <line x1={DIST.l} y1={DIST.y} x2={DIST.r} y2={DIST.y} stroke={C.axis} strokeWidth={1.5} />
        {[0, 1, 2, 3].map((e) => (
          <g key={e}>
            <line x1={distX(e)} y1={DIST.y - 5} x2={distX(e)} y2={DIST.y + 5} stroke={C.axis} />
            <T x={distX(e)} y={DIST.y + 20} anchor="middle" color={C.muted} size={11}>
              {['1', '10', '100', '1000'][e]} 秒差距
            </T>
          </g>
        ))}
        <circle cx={distX(1)} cy={DIST.y - 14} r={6} fill={C.blue} />
        <T x={distX(1)} y={DIST.y - 26} anchor="middle" color={C.blue} size={12} bold>
          甲
        </T>
        <Handle x={r1(distX(v.e))} y={DIST.y} label="乙" dy={-16} />
        {/* 星等數線 */}
        <T x={MAG.l} y={MAG.y - 36} color={C.navy} size={12} bold>
          星等數線：數值越小越亮
        </T>
        <line x1={MAG.l} y1={MAG.y} x2={MAG.r} y2={MAG.y} stroke={C.axis} strokeWidth={1.5} />
        {[-4, -2, 0, 2, 4, 6, 8, 10, 12, 14].map((k) => (
          <g key={k}>
            <line x1={r1(magX(k))} y1={MAG.y - 4} x2={r1(magX(k))} y2={MAG.y + 4} stroke={C.axis} />
            <T x={magX(k)} y={MAG.y + 18} anchor="middle" color={C.muted} size={11}>
              {k < 0 ? `−${-k}` : k}
            </T>
          </g>
        ))}
        <line x1={r1(magX(6))} y1={MAG.y - 14} x2={r1(magX(6))} y2={MAG.y + 4} stroke={C.red} strokeDasharray="3 2" />
        <T x={magX(6)} y={MAG.y - 18} anchor="middle" color={C.red} size={10}>
          肉眼極限約 6
        </T>
        <circle cx={r1(magX(0))} cy={MAG.y} r={6} fill={C.blue} />
        <circle cx={r1(magX(clamp(m, -4, 14)))} cy={MAG.y} r={6} fill={C.accent} />
        {v.rev ? (
          <path d={`M ${r1(magX(0))} ${MAG.y + 26} L ${r1(magX(clamp(m, -4, 14)))} ${MAG.y + 26}`} stroke={C.accent} strokeWidth={2} />
        ) : null}
      </g>
    );
  },
  readout: (v) => {
    const d = Math.pow(10, v.e);
    const m = v.M + 5 * Math.log10(d / 10);
    const diff = m - 0;
    const ratio = Math.pow(10, 0.4 * Math.abs(diff));
    return [
      { label: '乙星視星等', value: `m = ${fx(v.M, 1)} + 5 × log(⟦${fx(d, d < 10 ? 1 : 0)}|10⟧) = ${fx(m, 1)} 等`, strong: true },
      { label: '亮度比', value: Math.abs(diff) < 0.05 ? '一樣亮' : `${diff > 0 ? '甲比乙' : '乙比甲'}亮約 ${ratio >= 100 ? fx(ratio, 0) : fx(ratio, 1)} 倍（差 ${fx(Math.abs(diff), 1)} 等）`, strong: true },
      { label: '絕對星等', value: `甲 0 等、乙 ${fx(v.M, 1)} 等，搬遠搬近都不變` },
      { label: '答案', value: v.rev ? '暗 100 倍，視星等加 5' : '先猜再揭曉' },
    ];
  },
  onDrag: (px) => ({ e: Math.round(clamp(((px - DIST.l) / (DIST.r - DIST.l)) * 3, 0, 3) * 20) / 20 }),
  dragHint: '左右拖橘色的乙星改距離',
  mistakes: [
    '以為星等數值越大越亮。星等數值越小越亮，1 等星比 6 等星亮 100 倍。',
    '以為換個地方觀測，絕對星等也會變。絕對星等是規定放在 10 秒差距的星等，不隨觀測位置改變【112-44】。',
    '差 10 等說成亮 200 倍。差 5 等是 100 倍，差 10 等是 100 × 100 = 10000 倍。',
  ],
  faq: [
    { q: '每差 1 等亮度差幾倍？', a: '約 2.512 倍，因為 2.512 的 5 次方等於 100。' },
    { q: '亮度和光度差在哪？', a: '光度是恆星每秒放出的總能量，不隨位置改變；亮度是我們收到的光，和距離平方成反比。' },
  ],
};

/* ═════════ 基礎地科 3：地震波陰影區 ═════════ */

const EQ = { cx: 200, cy: 200, R: 150 };
const CORE = 0.545;
const INNER = 0.19;
const surf = (a: number, k = 1) => [EQ.cx + EQ.R * k * Math.sin(rad(a)), EQ.cy - EQ.R * k * Math.cos(rad(a))] as const;
/** 從震央（正上方）到角距 a 的示意射線 */
function ray(a: number) {
  const [x2, y2] = surf(a);
  const [x0, y0] = surf(0);
  const mid = a / 2;
  const depth = EQ.R * Math.cos(rad(mid)) * 0.75;
  const cx = EQ.cx + depth * Math.sin(rad(mid));
  const cy = EQ.cy - depth * Math.cos(rad(mid));
  return `M ${r1(x0)} ${r1(y0)} Q ${r1(cx)} ${r1(cy)} ${r1(x2)} ${r1(y2)}`;
}
function arcPath(a1: number, a2: number, k: number) {
  const [x1, y1] = surf(a1, k);
  const [x2, y2] = surf(a2, k);
  const sweep = a2 > a1 ? 1 : 0;
  return `M ${r1(x1)} ${r1(y1)} A ${EQ.R * k} ${EQ.R * k} 0 0 ${sweep} ${r1(x2)} ${r1(y2)}`;
}
const gets = (D: number, solid: boolean) => ({ p: solid || D <= 103 || D >= 143, s: solid || D <= 103 });

const shadowZone: ToolDef = {
  subject: '地科',
  slug: 'seismic-wave-shadow-zone-liquid-outer-core',
  title: '地震波陰影區：為什麼知道外核是液態',
  short: '拖地震儀繞地球一圈，看哪裡收得到 P 波、S 波。切換「假設外核是固態」，陰影區就消失了。',
  book: BASIC,
  chapter: '固體地球',
  track: '學測範圍',
  seoTitle: '地震波陰影區互動圖解｜S 波不能通過液態外核、P 波陰影區 103° 到 143°',
  seoDescription:
    '拖動地震測站繞地球一圈，看震央角距多少度收得到 P 波和 S 波。S 波不能通過液態外核，103° 以外收不到；P 波在 103° 到 143° 有陰影區。可切換「假設外核是固態」比較。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '震央在地球正上方。一個測站在震央角距 120° 的地方，會收到 P 波、S 波，還是兩種都收不到？',
  guess: { prompt: '角距 120° 的測站會收到什麼？', options: ['P 波和 S 波都收到', '只收到 P 波', '只收到 S 波', '兩種都收不到'], answer: 3, reveal: 'rev' },
  params: [
    { key: 's', label: '測站位置（震央角距）', min: -180, max: 180, step: 1, hidden: true },
    { key: 'solid', label: '假設外核是固態', min: 0, max: 1, step: 1, kind: 'toggle' },
    rev,
  ],
  steps: [
    { title: '先猜', text: '震央在地球最上面。測站放在角距 120°。先選答案。', values: { s: 120, solid: 0, rev: 0 } },
    { title: '103° 以內：都收得到', text: '角距 60° 的測站，P 波和 S 波都穿過固態地函傳到，先到 P 波、後到 S 波。', values: { s: 60, solid: 0, rev: 1 } },
    { title: '103° 到 143°：都收不到', text: 'S 波不能穿過液態外核，103° 以外全部收不到。P 波進外核速度變慢、方向偏折，這段也收不到，形成 P 波陰影區。', values: { s: 120, solid: 0, rev: 1 } },
    { title: '143° 以外：只有 P 波', text: 'P 波穿過外核後偏折到 143° 以外的地區，S 波仍然沒有。', values: { s: 160, solid: 0, rev: 1 } },
    { title: '如果外核是固態', text: '打開「假設外核是固態」，S 波到哪都收得到，也沒有陰影區。實際觀測有 S 波陰影區，所以推論外核是液態。', values: { s: 120, solid: 1, rev: 1 } },
  ],
  viewBox: [540, 380],
  render: (v) => {
    const solid = v.solid === 1;
    const D = Math.abs(v.s);
    const fan = [10, 30, 50, 70, 90, 103];
    const coreFan = [143, 155, 168, 180];
    const [sx, sy] = surf(v.s);
    const g = gets(D, solid);
    return (
      <g>
        <circle cx={EQ.cx} cy={EQ.cy} r={EQ.R} fill="#f3e2c7" stroke={C.axis} strokeWidth={1.5} />
        <circle cx={EQ.cx} cy={EQ.cy} r={EQ.R * CORE} fill={solid ? '#e2b07a' : '#f0a35c'} />
        <circle cx={EQ.cx} cy={EQ.cy} r={EQ.R * INNER} fill="#c9773a" />
        <T x={EQ.cx} y={EQ.cy + 4} anchor="middle" color="#ffffff" size={11} bold>
          內核
        </T>
        <T x={EQ.cx} y={EQ.cy + EQ.R * 0.4} anchor="middle" color={C.navy} size={11}>
          外核（{solid ? '假設固態' : '液態'}）
        </T>
        <T x={EQ.cx} y={EQ.cy - EQ.R * 0.72} anchor="middle" color={C.muted} size={11}>
          地函（固態）
        </T>
        {!solid && (
          <g>
            <path d={arcPath(103, 180, 1.06)} fill="none" stroke={C.red} strokeWidth={5} opacity={0.5} />
            <path d={arcPath(-103, -180, 1.06)} fill="none" stroke={C.red} strokeWidth={5} opacity={0.5} />
            <path d={arcPath(103, 143, 1.11)} fill="none" stroke={C.blue} strokeWidth={5} opacity={0.5} />
            <path d={arcPath(-103, -143, 1.11)} fill="none" stroke={C.blue} strokeWidth={5} opacity={0.5} />
          </g>
        )}
        {[1, -1].map((sg) => (
          <g key={sg}>
            {fan.map((a) => (
              <path key={a} d={ray(sg * a)} fill="none" stroke={C.red} strokeWidth={1.3} opacity={0.7} />
            ))}
            {(solid ? [120, 143, 160, 180] : coreFan).map((a) => (
              <path key={`c${a}`} d={ray(sg * a)} fill="none" stroke={C.blue} strokeWidth={1.3} opacity={0.7} strokeDasharray={solid ? undefined : '5 3'} />
            ))}
          </g>
        ))}
        <circle cx={EQ.cx} cy={EQ.cy - EQ.R} r={7} fill={C.red} />
        <T x={EQ.cx} y={EQ.cy - EQ.R - 12} anchor="middle" color={C.red} bold>
          震央
        </T>
        <Handle x={r1(sx)} y={r1(sy)} label="測站" dx={v.s < 0 ? -12 : 12} dy={-12} />
        <rect x={380} y={40} width={150} height={150} rx={10} fill="#ffffff" stroke={C.grid} />
        <T x={392} y={64} bold>
          測站角距 {D}°
        </T>
        <T x={392} y={92} color={g.p ? C.blue : C.muted} bold>
          P 波：{g.p ? '收到' : '收不到'}
        </T>
        <T x={392} y={118} color={g.s ? C.red : C.muted} bold>
          S 波：{g.s ? '收到' : '收不到'}
        </T>
        {!solid && (
          <g>
            <line x1={392} y1={146} x2={412} y2={146} stroke={C.red} strokeWidth={5} opacity={0.5} />
            <T x={418} y={150} size={11} color={C.muted}>
              S 波陰影區
            </T>
            <line x1={392} y1={170} x2={412} y2={170} stroke={C.blue} strokeWidth={5} opacity={0.5} />
            <T x={418} y={174} size={11} color={C.muted}>
              P 波陰影區
            </T>
          </g>
        )}
        <T x={380} y={230} size={11} color={C.muted}>
          紅線：S 波（只走地函）
        </T>
        <T x={380} y={250} size={11} color={C.muted}>
          藍虛線：穿過外核的 P 波
        </T>
        <T x={380} y={270} size={11} color={C.muted}>
          路徑為示意，不按比例
        </T>
      </g>
    );
  },
  readout: (v) => {
    const D = Math.abs(v.s);
    const g = gets(D, v.solid === 1);
    return [
      { label: '測站收到', value: g.p && g.s ? 'P 波和 S 波' : g.p ? '只有 P 波' : g.s ? '只有 S 波' : '兩種都收不到', strong: true },
      { label: '陰影區', value: v.solid ? '假設固態：沒有陰影區' : 'S 波：103° 以外；P 波：103° 到 143°' },
      { label: '角距 120° 的答案', value: v.rev ? '兩種都收不到' : '先猜再揭曉', strong: true },
    ];
  },
  onDrag: (px, py) => {
    const a = deg(Math.atan2(px - EQ.cx, EQ.cy - py));
    return { s: Math.round(a) };
  },
  dragHint: '拖橘色的測站繞地球走；切換開關比較外核是固態的情形',
  mistakes: [
    'S 波可以通過外核，所以全球都收得到 S 波。S 波是橫波，不能在液體中傳播，103° 以外收不到 S 波。',
    '以為 143° 以外也收不到 P 波。P 波能穿過外核，只是偏折，143° 以外又收得到。',
    '把陰影區當成地震很小的地方。陰影區是收不到直達波，和地震大小無關。',
  ],
  faq: [
    { q: 'P 波和 S 波差在哪？', a: 'P 波是縱波，固體、液體、氣體都能傳，速度較快先到；S 波是橫波，只能在固體中傳，速度較慢後到。' },
    { q: '內核是固態還是液態？', a: '內核是固態，主要成分是鐵和鎳，壓力很大所以即使溫度很高仍是固態。' },
  ],
};

/* ═════════ 基礎地科 4：雲底高度 ═════════ */

const CB: Frame = { l: 70, r: 290, t: 30, b: 330, x0: 0, x1: 1, y0: 0, y1: 4 };
const CT: Frame = { l: 330, r: 520, t: 30, b: 330, x0: -10, x1: 40, y0: 0, y1: 4 };

const cloudBase: ToolDef = {
  subject: '地科',
  slug: 'cloud-base-height-temperature-dew-point',
  title: '雲底高度：氣溫和露點差 8℃ 就是 1 公里',
  short: '拖空氣塊往上爬，看氣溫每公里降 10℃、露點降 2℃，兩條線交會的地方就是雲底。可按播放看雲長出來。',
  book: BASIC,
  chapter: '大氣與天氣',
  track: '學測範圍',
  seoTitle: '雲底高度互動圖解｜雲底高度 = (氣溫 − 露點) ÷ 8 公里，空氣上升降溫到露點成雲',
  seoDescription:
    '空氣上升時氣溫每公里約降 10℃、露點約降 2℃，差距每公里縮小 8℃，降到露點就開始凝結成雲。拖動空氣塊、調整地面氣溫與露點，看雲底高度怎麼變。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '午後地面氣溫 34℃、露點 18℃，空氣對流上升。積雲雲底大約在多高？',
  guess: { prompt: '雲底大約在多高？', options: ['1 公里', '2 公里', '3 公里', '4 公里'], answer: (v) => clamp(Math.round((v.T - v.Td) / 8) - 1, 0, 3), reveal: 'rev' },
  params: [
    { key: 'z', label: '空氣塊高度', min: 0, max: 4, step: 0.05, play: 6, fmt: (n) => `${fx(n, 2)} 公里` },
    { key: 'T', label: '地面氣溫', min: 15, max: 38, step: 1, fmt: (n) => `${n}℃` },
    { key: 'Td', label: '地面露點', min: 0, max: 30, step: 1, maxFn: (v) => v.T, fmt: (n) => `${n}℃` },
    rev,
  ],
  steps: [
    { title: '先猜', text: '地面氣溫 34℃、露點 18℃，相差 16℃。先選答案。', values: { z: 0, T: 34, Td: 18, rev: 0 } },
    { title: '往上爬', text: '還沒飽和的空氣每上升 1 公里，氣溫約降 10℃、露點約降 2℃，兩者差距每公里縮小 8℃。', values: { z: 1, T: 34, Td: 18, rev: 1 } },
    { title: '降到露點就成雲', text: '16 ÷ 8 = 2，爬到 2 公里時氣溫等於露點，水氣開始凝結，這就是雲底。', values: { z: 2.5, T: 34, Td: 18, rev: 1 } },
    { title: '空氣越潮濕，雲底越低', text: '氣溫 30℃、露點 22℃，只差 8℃，1 公里就成雲。氣溫和露點越接近，相對溼度越高，雲底越低。', values: { z: 1.5, T: 30, Td: 22, rev: 1 } },
  ],
  viewBox: [540, 370],
  render: (v) => {
    const base = (v.T - v.Td) / 8;
    const z = v.z;
    const tAt = (h: number) => (h <= base ? v.T - 10 * h : v.T - 10 * base - 5 * (h - base));
    const dAt = (h: number) => (h <= base ? v.Td - 2 * h : tAt(h));
    const pts = (f: (h: number) => number, to: number) => {
      const o: [number, number][] = [];
      for (let i = 0; i <= 80; i++) {
        const h = (i / 80) * to;
        o.push([X(CT, clamp(f(h), -10, 40)), Y(CT, h)]);
      }
      return polyline(o);
    };
    const showBase = v.rev === 1 || z >= base;
    const cy = Y(CB, Math.min(z, 4));
    return (
      <g>
        <rect x={CB.l} y={CB.t} width={CB.r - CB.l} height={CB.b - CB.t} fill="#eaf3fc" />
        {[0, 1, 2, 3, 4].map((k) => (
          <g key={k}>
            <line x1={CB.l - 5} y1={r1(Y(CB, k))} x2={CB.l} y2={r1(Y(CB, k))} stroke={C.axis} />
            <T x={CB.l - 8} y={Y(CB, k) + 4} anchor="end" color={C.muted} size={11}>
              {k} 公里
            </T>
          </g>
        ))}
        <rect x={CB.l} y={CB.b} width={CB.r - CB.l} height={12} fill="#9bbf73" />
        {showBase && base <= 4 && (
          <g>
            <line x1={CB.l} y1={r1(Y(CB, base))} x2={CB.r} y2={r1(Y(CB, base))} stroke={C.blue} strokeDasharray="6 4" />
            <T x={CB.r - 4} y={Y(CB, base) + 16} anchor="end" color={C.blue} size={12} bold>
              雲底 {fx(base, 2)} 公里
            </T>
            {z > base && (
              <g opacity={0.9}>
                {[0, 1, 2, 3].map((i) => (
                  <circle key={i} cx={r1(130 + i * 28)} cy={r1(Math.max(Y(CB, Math.min(z, 4)) + 6, Y(CB, base) - 14 - (i % 2) * 10))} r={22} fill="#ffffff" stroke="#c9d6e6" />
                ))}
              </g>
            )}
          </g>
        )}
        <circle cx={180} cy={r1(cy)} r={20} fill={z > base ? '#ffffff' : C.accentSoft} stroke={C.accent} strokeWidth={2} style={{ cursor: 'grab' }} />
        <T x={180} y={cy + 4} anchor="middle" size={11} bold>
          {fx(tAt(z), 1)}℃
        </T>
        <T x={212} y={cy - 8} size={11} color={C.muted}>
          露點 {fx(dAt(z), 1)}℃
        </T>
        {/* 溫度剖面 */}
        <line x1={CT.l} y1={CT.b} x2={CT.r} y2={CT.b} stroke={C.axis} />
        <line x1={CT.l} y1={CT.t} x2={CT.l} y2={CT.b} stroke={C.axis} />
        {[0, 10, 20, 30, 40].map((k) => (
          <g key={k}>
            <line x1={r1(X(CT, k))} y1={CT.t} x2={r1(X(CT, k))} y2={CT.b} stroke={C.grid} />
            <T x={X(CT, k)} y={CT.b + 16} anchor="middle" color={C.muted} size={11}>
              {k}
            </T>
          </g>
        ))}
        <T x={CT.r} y={CT.b + 32} anchor="end" color={C.muted} size={11}>
          溫度（℃）
        </T>
        <polyline points={pts(tAt, 4)} fill="none" stroke={C.red} strokeWidth={2.4} />
        <polyline points={pts(dAt, 4)} fill="none" stroke={C.green} strokeWidth={2.4} strokeDasharray={'6 3'} />
        <T x={X(CT, v.T) - 4} y={CT.b - 8} anchor="end" color={C.red} size={11} bold>
          氣溫
        </T>
        <T x={X(CT, v.Td) - 4} y={CT.b - 24} anchor="end" color={C.green} size={11} bold>
          露點
        </T>
        <line x1={CT.l} y1={r1(cy)} x2={CT.r} y2={r1(cy)} stroke={C.accent} strokeDasharray="3 3" />
      </g>
    );
  },
  readout: (v) => {
    const base = (v.T - v.Td) / 8;
    return [
      { label: '雲底高度', value: v.rev ? `⟦${v.T} − ${v.Td}|8⟧ = ${fx(base, 2)} 公里` : '先猜再揭曉', strong: true },
      { label: '每上升 1 公里', value: '氣溫降 10℃、露點降 2℃，差距縮小 8℃' },
      { label: '空氣塊', value: v.z >= base ? '已飽和，水氣凝結成雲' : `還差 ${fx((v.T - v.Td) - 8 * v.z, 1)}℃ 才飽和` },
    ];
  },
  onDrag: (_px, py) => ({ z: Math.round(clamp(invY(CB, py), 0, 4) * 20) / 20 }),
  dragHint: '上下拖空氣塊，或按播放讓它自己往上爬',
  mistakes: [
    '用氣溫 ÷ 10 算雲底。要用「氣溫減露點」再除以 8，因為露點也在下降。',
    '以為露點不會隨高度變。未飽和空氣上升時露點約每公里降 2℃。',
    '以為氣溫和露點差越大越潮濕。差越小，相對溼度越高、雲底越低。',
  ],
  faq: [
    { q: '為什麼是除以 8？', a: '氣溫每公里降約 10℃，露點每公里降約 2℃，兩者差距每公里縮小 8℃。差距歸零的高度就是雲底，所以雲底高度（公里）= 氣溫與露點的差 ÷ 8。' },
    { q: '成雲以後空氣還會繼續降溫嗎？', a: '會，但水氣凝結放出熱量，降溫變慢，約每公里 5℃ 左右。學測範圍只要會算雲底。' },
  ],
};

/* ═════════ 基礎地科 5：潮汐與每天延後 50 分鐘 ═════════ */

const TD = { cx: 150, cy: 160, R: 70 };
const TC: Frame = { l: 290, r: 520, t: 60, b: 220, x0: 0, x1: 50, y0: -1.3, y1: 1.3 };
const moonAng = (h: number) => 90 + 0.549 * h;
const twAng = (h: number) => 90 + 15.041 * (h - 6) + 0.549 * 6;
const tide = (h: number) => Math.cos(2 * rad(twAng(h) - moonAng(h)));
const highTides = () => {
  const out: number[] = [];
  for (let h = 0; h <= 50; h += 0.01) {
    if (tide(h) > tide(h - 0.01) && tide(h) >= tide(h + 0.01)) out.push(h);
  }
  return out;
};
const HIGHS = highTides();

const tides: ToolDef = {
  subject: '地科',
  slug: 'tides-semidiurnal-50-minutes-later',
  title: '潮汐：一天兩次滿潮、每天延後 50 分鐘',
  short: '按播放讓地球自轉，看臺灣經過兩個海水隆起時滿潮。月亮也在往前走，所以明天的滿潮晚約 50 分鐘。',
  book: BASIC,
  chapter: '海洋',
  track: '學測範圍',
  seoTitle: '潮汐互動圖解｜半日潮一天兩次滿潮、週期 12 小時 25 分、每天延後約 50 分鐘',
  seoDescription:
    '月球引力讓海水在面向月球和背向月球兩邊隆起，地球自轉一圈經過兩次，形成半日潮。月球同時在公轉，滿潮每天延後約 50 分鐘。拖動或播放時間，看潮位曲線和滿潮時刻。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '臺灣某港今天 6:00 滿潮。明天大約幾點滿潮？一天會有幾次滿潮？',
  guess: { prompt: '今天 6:00 滿潮，明天早上大約幾點滿潮？', options: ['6:00', '6:50', '7:40', '5:10'], answer: 1, reveal: 'rev' },
  params: [{ key: 'h', label: '時間（從第一天 0:00 起）', min: 0, max: 50, step: 0.01, play: 14, fmt: (n) => `第 ${Math.floor(n / 24) + 1} 天 ${hm(n)}` }, rev],
  steps: [
    { title: '先猜', text: '從北極上空看，地球逆時針自轉，月亮在上方。今天 6:00 臺灣正對月亮，滿潮。先選答案。', values: { h: 6, rev: 0 } },
    { title: '兩個隆起', text: '面向月亮和背向月亮的兩邊海水都隆起。地球轉半圈多一點，臺灣到了背向月亮那邊，18:25 左右第二次滿潮。', values: { h: 18.42, rev: 1 } },
    { title: '月亮也在走', text: '地球轉一圈的這段時間，月亮沿公轉方向走了約 13°。地球要多轉約 50 分鐘才追上，所以明天滿潮在 6:50 左右。', values: { h: 30.84, rev: 1 } },
    { title: '乾潮在中間', text: '兩次滿潮中間約 6 小時是乾潮（低潮），臺灣這時對著隆起之間的低處。', values: { h: 12.2, rev: 1 } },
  ],
  viewBox: [540, 330],
  render: (v) => {
    const ma = moonAng(v.h);
    const ta = twAng(v.h);
    const [tx, ty] = [TD.cx + TD.R * Math.cos(rad(ta)), TD.cy - TD.R * Math.sin(rad(ta))];
    const [mx, my] = [TD.cx + 120 * Math.cos(rad(ma)), TD.cy - 120 * Math.sin(rad(ma))];
    const curve: [number, number][] = [];
    for (let i = 0; i <= 250; i++) {
      const h = (i / 250) * 50;
      curve.push([X(TC, h), Y(TC, tide(h))]);
    }
    return (
      <g>
        <ellipse cx={TD.cx} cy={TD.cy} rx={TD.R + 22} ry={TD.R + 2} transform={`rotate(${r1(-ma)} ${TD.cx} ${TD.cy})`} fill="#a9cdf0" opacity={0.7} />
        <circle cx={TD.cx} cy={TD.cy} r={TD.R} fill="#e9dcc0" stroke={C.axis} />
        <circle cx={TD.cx} cy={TD.cy} r={4} fill={C.navy} />
        <T x={TD.cx} y={TD.cy + 18} anchor="middle" size={11} color={C.muted}>
          北極
        </T>
        <circle cx={r1(mx)} cy={r1(my)} r={12} fill="#d8d8e0" stroke={C.axis} />
        <T x={mx + 16} y={my + 4} size={12} bold>
          月
        </T>
        <line x1={TD.cx} y1={TD.cy} x2={r1(tx)} y2={r1(ty)} stroke={C.muted} strokeDasharray="3 3" />
        <Handle x={r1(tx)} y={r1(ty)} label="臺灣" dx={10} dy={-8} />
        <T x={20} y={300} size={11} color={C.muted}>
          從北極上空看，地球逆時針自轉
        </T>
        {/* 潮位曲線 */}
        <line x1={TC.l} y1={r1(Y(TC, 0))} x2={TC.r} y2={r1(Y(TC, 0))} stroke={C.grid} />
        {[0, 12, 24, 36, 48].map((k) => (
          <g key={k}>
            <line x1={r1(X(TC, k))} y1={TC.t} x2={r1(X(TC, k))} y2={TC.b} stroke={C.grid} />
            <T x={X(TC, k)} y={TC.b + 16} anchor="middle" size={11} color={C.muted}>
              {k % 24 === 0 ? `第${k / 24 + 1}天` : '12:00'}
            </T>
          </g>
        ))}
        <T x={TC.l} y={TC.t - 12} size={12} bold>
          臺灣的潮位
        </T>
        <polyline points={polyline(curve)} fill="none" stroke={C.blue} strokeWidth={2.2} />
        {HIGHS.map((h) => (
          <g key={h}>
            <circle cx={r1(X(TC, h))} cy={r1(Y(TC, 1))} r={3.5} fill={C.blue} />
            {(v.rev === 1 || h <= v.h) && (
              <T x={X(TC, h)} y={Y(TC, 1) - 8} anchor="middle" size={10} color={C.blue}>
                {hm(h)}
              </T>
            )}
          </g>
        ))}
        <line x1={r1(X(TC, v.h))} y1={TC.t} x2={r1(X(TC, v.h))} y2={TC.b} stroke={C.accent} strokeWidth={1.5} />
        <circle cx={r1(X(TC, v.h))} cy={r1(Y(TC, tide(v.h)))} r={6} fill={C.accent} />
        <T x={TC.l} y={TC.b + 40} size={11} color={C.muted}>
          示意圖：只畫月球造成的潮汐
        </T>
      </g>
    );
  },
  readout: (v) => {
    const t = tide(v.h);
    const next = HIGHS.find((h) => h > v.h + 0.05);
    return [
      { label: '現在', value: `第 ${Math.floor(v.h / 24) + 1} 天 ${hm(v.h)}，${t > 0.8 ? '滿潮' : t < -0.8 ? '乾潮' : t > 0 ? '偏高' : '偏低'}`, strong: true },
      { label: '下一次滿潮', value: next !== undefined ? `第 ${Math.floor(next / 24) + 1} 天 ${hm(next)}` : '圖外' },
      { label: '規則', value: v.rev ? '半日潮週期約 12 小時 25 分，每天延後約 50 分鐘' : '先猜再揭曉', strong: true },
    ];
  },
  onDrag: (px, py) => {
    if (px > 270) return { h: Math.round(clamp(invX(TC, px), 0, 50) * 12) / 12 };
    let a = deg(Math.atan2(TD.cy - py, px - TD.cx));
    a = (((a - 90) % 360) + 360) % 360;
    const h = ((a - 0.549 * 6) / 15.041 + 6 + 24) % 24;
    return { h: Math.round(h * 12) / 12 };
  },
  dragHint: '按播放看地球自轉，或在右邊曲線上左右拖時間',
  mistakes: [
    '以為一天只有一次滿潮。面向月亮和背向月亮兩邊都隆起，臺灣多為半日潮，一天兩次滿潮、兩次乾潮【112-5】。',
    '以為每天同一時間滿潮。月亮也在公轉，滿潮每天延後約 50 分鐘【115-51】。',
    '算潮差時忽略負號。潮差＝高潮位減低潮位，低潮位是負值時要相加【115-50】。',
  ],
  faq: [
    { q: '為什麼背向月亮那邊也會隆起？', a: '月球對地球各處的引力大小不同，靠近月球那邊被拉得多，背向那邊被拉得少，相對於地球中心都往外跑，所以兩邊都隆起。' },
    { q: '大潮和小潮是什麼？', a: '新月、滿月時太陽和月亮的作用疊加，潮差最大是大潮；上弦、下弦時互相抵消一部分，潮差最小是小潮。' },
  ],
};

/* ═════════ 選修地科 1：克卜勒第二定律 ═════════ */

const KP = { cx: 230, cy: 175, a: 170 };
const keplerE = (M: number, e: number) => {
  let E = M;
  for (let i = 0; i < 30; i++) E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  return E;
};
/** 時間比例 t（0 到 1）→ 行星位置，太陽在右焦點 */
const kpos = (t: number, e: number) => {
  const E = keplerE(2 * Math.PI * t, e);
  const b = KP.a * Math.sqrt(1 - e * e);
  return [KP.cx + KP.a * Math.cos(E), KP.cy - b * Math.sin(E)] as const;
};
const sunX = (e: number) => KP.cx + KP.a * e;
function sector(t1: number, t2: number, e: number) {
  const pts: [number, number][] = [[sunX(e), KP.cy]];
  for (let i = 0; i <= 30; i++) {
    const [x, y] = kpos(t1 + ((t2 - t1) * i) / 30, e);
    pts.push([x, y]);
  }
  return polyline(pts);
}

const kepler: ToolDef = {
  subject: '地科',
  slug: 'kepler-second-law-equal-areas',
  title: '克卜勒第二定律：相同時間掃過相同面積',
  short: '按播放看行星繞太陽，近日點跑得快、遠日點跑得慢。拉偏心率，比較兩塊扇形面積，先猜再揭曉。',
  book: ELECT,
  chapter: '宇宙與天文',
  track: '加深加廣選修',
  seoTitle: '克卜勒第二定律互動圖解｜等面積定律，近日點快、遠日點慢',
  seoDescription:
    '行星和太陽的連線在相同時間內掃過相同面積，所以近日點附近跑得快、遠日點附近跑得慢。拉動偏心率與時間，看等時間扇形與速度比。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '行星在近日點附近走 1 個月，和在遠日點附近走 1 個月，連線掃過的扇形面積誰大？',
  guess: { prompt: '近日點和遠日點附近，同樣 1 個月掃過的扇形面積？', options: ['近日點那塊大', '遠日點那塊大', '一樣大'], answer: 2, reveal: 'rev' },
  params: [
    { key: 't', label: '時間（一年＝1）', min: 0, max: 1, step: 0.005, play: 10, fmt: (n) => `第 ${fx(n * 12, 1)} 個月` },
    { key: 'e', label: '偏心率', min: 0, max: 0.7, step: 0.05 },
    rev,
  ],
  steps: [
    { title: '先猜', text: '藍色扇形是近日點附近 1 個月掃過的區域，綠色是遠日點附近 1 個月掃過的區域。先選答案。', values: { t: 0, e: 0.5, rev: 0 } },
    { title: '一樣大', text: '近日點的扇形又短又寬，遠日點的又長又窄，面積相等。這就是等面積定律。', values: { t: 0.04, e: 0.5, rev: 1 } },
    { title: '近日點快', text: '要在相同時間掃過相同面積，離太陽近的時候就得走得快。偏心率 0.5 時，近日點速度是遠日點的 3 倍。', values: { t: 0.96, e: 0.5, rev: 1 } },
    { title: '地球的軌道', text: '地球軌道偏心率約 0.017，幾乎是圓，速度變化很小。地球 1 月初在近日點，所以北半球冬季（秋分到春分）比夏季短幾天。', values: { t: 0.3, e: 0, rev: 1 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const e = v.e;
    const b = KP.a * Math.sqrt(1 - e * e);
    const [px, py] = kpos(v.t, e);
    const dt = 1 / 12;
    return (
      <g>
        <ellipse cx={KP.cx} cy={KP.cy} rx={KP.a} ry={r1(b)} fill="none" stroke={C.axis} strokeWidth={1.5} />
        <polygon points={sector(-dt / 2, dt / 2, e)} fill={C.blue} opacity={0.3} />
        <polygon points={sector(0.5 - dt / 2, 0.5 + dt / 2, e)} fill={C.green} opacity={0.3} />
        <polygon points={sector(v.t - dt, v.t, e)} fill={C.accent} opacity={0.25} />
        <circle cx={r1(sunX(e))} cy={KP.cy} r={14} fill="#f6b83b" />
        <T x={sunX(e)} y={KP.cy + 32} anchor="middle" bold>
          太陽
        </T>
        <T x={KP.cx + KP.a + 6} y={KP.cy - 8} size={11} color={C.blue}>
          近日點
        </T>
        <T x={KP.cx - KP.a - 6} y={KP.cy - 8} anchor="end" size={11} color={C.green}>
          遠日點
        </T>
        <line x1={r1(sunX(e))} y1={KP.cy} x2={r1(px)} y2={r1(py)} stroke={C.accent} strokeWidth={1.5} />
        <Handle x={r1(px)} y={r1(py)} label="行星" />
        <T x={20} y={345} size={11} color={C.muted}>
          藍、綠、橘三塊都是 1 個月掃過的面積
        </T>
      </g>
    );
  },
  readout: (v) => {
    const e = v.e;
    const [px, py] = kpos(v.t, e);
    const r = Math.hypot(px - sunX(e), py - KP.cy) / KP.a;
    return [
      { label: '近日點速度 ÷ 遠日點速度', value: `⟦1 + ${fx(e, 2)}|1 − ${fx(e, 2)}⟧ = ${fx((1 + e) / (1 - e), 2)}`, strong: true },
      { label: '現在距離（半長軸＝1）', value: `${fx(r, 2)}，速度是平均的 ${fx(Math.sqrt(2 / r - 1), 2)} 倍` },
      { label: '扇形面積', value: v.rev ? '一樣大：相同時間掃過相同面積' : '先猜再揭曉', strong: true },
    ];
  },
  onDrag: (px, py, v) => {
    const e = v.e;
    const b = KP.a * Math.sqrt(1 - e * e);
    let E = Math.atan2(-(py - KP.cy) / b, (px - KP.cx) / KP.a);
    if (E < 0) E += 2 * Math.PI;
    const M = E - e * Math.sin(E);
    return { t: Math.round((M / (2 * Math.PI)) * 200) / 200 };
  },
  dragHint: '拖行星沿軌道走，或按播放看它忽快忽慢',
  mistakes: [
    '以為行星在軌道上等速前進。離太陽越近越快，近日點最快、遠日點最慢。',
    '以為地球近日點是夏天。地球 1 月初在近日點，四季是地軸傾斜造成的，和距離關係很小。',
    '把太陽畫在橢圓中心。太陽在橢圓的一個焦點上。',
  ],
  faq: [
    { q: '克卜勒三大定律是哪三條？', a: '第一：行星軌道是橢圓，太陽在一個焦點上。第二：行星和太陽連線在相同時間掃過相同面積。第三：公轉週期的平方和半長軸的立方成正比。' },
    { q: '等面積定律背後的原因？', a: '太陽的引力指向太陽，不會讓行星繞太陽的角動量改變。角動量守恆，離太陽近時就轉得快。' },
  ],
};

/* ═════════ 選修地科 2：周年視差 ═════════ */

const PX = { cx: 200, cy: 280, R: 70 };
const starY = (d: number) => PX.cy - 60 - d * 17;
const STRIP = { l: 40, r: 500, y: 30 };

const parallax: ToolDef = {
  subject: '地科',
  slug: 'stellar-parallax-distance-parsec',
  title: '周年視差：地球繞太陽，近的星會晃',
  short: '拖地球繞太陽走半圈，看近處的恆星在遠方星空前來回移動。距離越遠晃得越少，視差角 p 和距離成反比。',
  book: ELECT,
  chapter: '宇宙與天文',
  track: '加深加廣選修',
  seoTitle: '周年視差互動圖解｜距離（秒差距）= 1 ÷ 視差角（角秒）',
  seoDescription:
    '地球繞太陽公轉，近處恆星相對遙遠背景星的位置會來回移動，移動角度的一半是周年視差。拖動地球與恆星距離，看視差角 p 與距離 d = 1/p 的關係。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '一顆恆星的周年視差是 0.5 角秒，它距離多遠？距離變 2 倍，視差角變成多少？',
  guess: { prompt: '恆星距離變成 2 倍，周年視差變成？', options: ['2 倍', '一半', '四分之一', '不變'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'a', label: '地球位置', min: 0, max: 360, step: 5, play: 10, fmt: (n) => `${n}°` },
    { key: 'd', label: '恆星距離', min: 1, max: 10, step: 0.5, fmt: (n) => `${fx(n, 1)} 秒差距` },
    rev,
  ],
  steps: [
    { title: '先猜', text: '地球從右邊（0°）繞到左邊（180°），近處的星看起來在背景星空前移動了一段。先選答案。', values: { a: 0, d: 2, rev: 0 } },
    { title: '半年後', text: '地球繞到另一邊，視線方向改變，恆星在背景上跑到另一側。來回移動角度的一半就是周年視差 p。', values: { a: 180, d: 2, rev: 1 } },
    { title: '遠兩倍，晃一半', text: '距離 4 秒差距時，視差角從 0.5 角秒變成 0.25 角秒。d = ⟦1|p⟧，視差角和距離成反比。', values: { a: 180, d: 4, rev: 1 } },
    { title: '秒差距的定義', text: '周年視差剛好 1 角秒的距離叫 1 秒差距，約 3.26 光年。最近的恆星比鄰星視差約 0.77 角秒，所以肉眼完全看不出來。', values: { a: 0, d: 1, rev: 1 } },
  ],
  viewBox: [540, 380],
  render: (v) => {
    const ex = PX.cx + PX.R * Math.cos(rad(v.a));
    const ey = PX.cy - PX.R * 0.35 * Math.sin(rad(v.a));
    const sy = starY(v.d);
    // 視線延伸到背景帶
    const k = (sy - STRIP.y) / (ey - sy);
    const bx = PX.cx + (PX.cx - ex) * k * 0.25;
    const bxL = PX.cx + PX.R * k * 0.25;
    const bxR = PX.cx - PX.R * k * 0.25;
    return (
      <g>
        <rect x={STRIP.l} y={STRIP.y - 20} width={STRIP.r - STRIP.l} height={40} rx={8} fill="#0e1430" />
        {[60, 95, 140, 175, 230, 265, 300, 340, 380, 420, 460].map((x, i) => (
          <circle key={x} cx={x} cy={STRIP.y + ((i * 7) % 24) - 12} r={1.6} fill="#ffffff" opacity={0.8} />
        ))}
        <T x={STRIP.r} y={STRIP.y + 36} anchor="end" size={11} color={C.muted}>
          遙遠的背景星空
        </T>
        <line x1={r1(bxL)} y1={STRIP.y + 14} x2={r1(bxR)} y2={STRIP.y + 14} stroke={C.accent} strokeWidth={2} opacity={0.6} />
        <circle cx={r1(clamp(bx, STRIP.l + 6, STRIP.r - 6))} cy={STRIP.y} r={5} fill="#ffd36b" />
        <ellipse cx={PX.cx} cy={PX.cy} rx={PX.R} ry={PX.R * 0.35} fill="none" stroke={C.axis} strokeDasharray="4 4" />
        <circle cx={PX.cx} cy={PX.cy} r={11} fill="#f6b83b" />
        <T x={PX.cx} y={PX.cy + 30} anchor="middle" size={12}>
          太陽
        </T>
        <line x1={r1(ex)} y1={r1(ey)} x2={r1(bx)} y2={STRIP.y} stroke={C.accent} strokeDasharray="5 4" />
        <line x1={PX.cx - PX.R} y1={PX.cy} x2={PX.cx} y2={r1(sy)} stroke={C.muted} strokeWidth={0.8} />
        <line x1={PX.cx + PX.R} y1={PX.cy} x2={PX.cx} y2={r1(sy)} stroke={C.muted} strokeWidth={0.8} />
        <circle cx={PX.cx} cy={r1(sy)} r={7} fill="#ffd36b" stroke={C.accent} />
        <T x={PX.cx + 12} y={sy + 4} size={12} bold>
          近處恆星（{fx(v.d, 1)} 秒差距）
        </T>
        <Handle x={r1(ex)} y={r1(ey)} label="地球" dy={22} />
        <T x={20} y={370} size={11} color={C.muted}>
          示意圖：角度放大很多倍，不按比例
        </T>
      </g>
    );
  },
  readout: (v) => {
    const p = 1 / v.d;
    return [
      { label: '周年視差 p', value: `⟦1|${fx(v.d, 1)}⟧ = ${fx(p, 3)} 角秒`, strong: true },
      { label: '距離', value: `${fx(v.d, 1)} 秒差距 ≈ ${fx(v.d * 3.26, 1)} 光年` },
      { label: '距離變 2 倍', value: v.rev ? `視差變一半：${fx(p / 2, 3)} 角秒` : '先猜再揭曉', strong: true },
    ];
  },
  onDrag: (px, py) => {
    let a = deg(Math.atan2((PX.cy - py) / 0.35, px - PX.cx));
    if (a < 0) a += 360;
    return { a: Math.round(a / 5) * 5 };
  },
  dragHint: '拖地球繞太陽，看上方背景星空前的恆星位置',
  mistakes: [
    '把視差角當成來回移動的全部角度。周年視差是半年間位置變化角度的一半，對應的基線是 1 天文單位。',
    '以為視差角越大越遠。視差角越大代表越近，d = ⟦1|p⟧。',
    '以為所有恆星都能用視差測距。太遠的恆星視差太小量不到，要改用其他方法（例如造父變星）。',
  ],
  faq: [
    { q: '秒差距和光年怎麼換？', a: '1 秒差距約 3.26 光年，約 20.6 萬天文單位。' },
    { q: '為什麼叫「周年」視差？', a: '因為是地球一年繞太陽一圈造成的視差，半年時位置變化最大。' },
  ],
};

/* ═════════ 選修地科 3：三站定震央 ═════════ */

const EP: Frame = { l: 40, r: 360, t: 20, b: 340, x0: 0, x1: 400, y0: 0, y1: 400 };
const STATIONS: { n: string; x: number; y: number; k: string; col: string }[] = [
  { n: '甲', x: 70, y: 320, k: 'ca', col: C.blue },
  { n: '乙', x: 330, y: 300, k: 'cb', col: C.green },
  { n: '丙', x: 200, y: 60, k: 'cc', col: C.red },
];
const spTime = (d: number) => Math.round((d / 8) * 10) / 10;

const epicenter: ToolDef = {
  subject: '地科',
  slug: 'earthquake-epicenter-three-stations',
  title: '三個測站定震央：S − P 時差畫三個圓',
  short: '點測站畫出距離圓，三個圓交在一點就是震央。拖動震央出新題目，讓學生先點再看答案。',
  book: ELECT,
  chapter: '固體地球',
  track: '加深加廣選修',
  seoTitle: '地震定位互動圖解｜S 波與 P 波到達時間差求距離，三站畫圓定震央',
  seoDescription:
    'P 波比 S 波快，測站收到兩者的時間差越長代表離震源越遠，距離約為時差乘 8 公里。點選三個測站畫出距離圓，三圓交點就是震央。可拖動震央自己出題。老師可投影或嵌入上課使用。',
  question: '甲、乙、丙三站的 S − P 時差如圖。只用一個測站能找出震央嗎？要幾個測站才夠？',
  params: [
    { key: 'ex', label: '震央 x', min: 0, max: 400, step: 5, hidden: true },
    { key: 'ey', label: '震央 y', min: 0, max: 400, step: 5, hidden: true },
    { key: 'ca', label: '甲站的圓', min: 0, max: 1, step: 1, kind: 'toggle' },
    { key: 'cb', label: '乙站的圓', min: 0, max: 1, step: 1, kind: 'toggle' },
    { key: 'cc', label: '丙站的圓', min: 0, max: 1, step: 1, kind: 'toggle' },
    { key: 'show', label: '顯示震央', min: 0, max: 1, step: 1, kind: 'toggle' },
  ],
  steps: [
    { title: '看時差', text: '三個測站都收到這次地震，記下 S 波和 P 波到達的時間差。先不要看震央。', values: { ex: 180, ey: 230, ca: 0, cb: 0, cc: 0, show: 0 } },
    { title: '一個測站：一個圓', text: '甲站的時差換成距離（約時差 × 8 公里），震央在以甲為圓心的圓上某處，還不能確定在哪。', values: { ex: 180, ey: 230, ca: 1, cb: 0, cc: 0, show: 0 } },
    { title: '兩個測站：兩個交點', text: '加上乙站的圓，兩圓有兩個交點，還是不能確定。', values: { ex: 180, ey: 230, ca: 1, cb: 1, cc: 0, show: 0 } },
    { title: '三個測站：一個點', text: '加上丙站，三圓交在同一點，就是震央。至少要三個測站。', values: { ex: 180, ey: 230, ca: 1, cb: 1, cc: 1, show: 1 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const px = (x: number) => X(EP, x);
    const py = (y: number) => Y(EP, y);
    const scale = (EP.r - EP.l) / (EP.x1 - EP.x0);
    return (
      <g>
        <defs>
          <clipPath id="ep-clip">
            <rect x={EP.l} y={EP.t} width={EP.r - EP.l} height={EP.b - EP.t} />
          </clipPath>
        </defs>
        <rect x={EP.l} y={EP.t} width={EP.r - EP.l} height={EP.b - EP.t} fill="#f4efe4" stroke={C.grid} />
        {[100, 200, 300].map((k) => (
          <g key={k}>
            <line x1={r1(px(k))} y1={EP.t} x2={r1(px(k))} y2={EP.b} stroke={C.grid} />
            <line x1={EP.l} y1={r1(py(k))} x2={EP.r} y2={r1(py(k))} stroke={C.grid} />
          </g>
        ))}
        <line x1={EP.l + 10} y1={EP.b - 12} x2={r1(EP.l + 10 + 100 * scale)} y2={EP.b - 12} stroke={C.navy} strokeWidth={2} />
        <T x={EP.l + 10} y={EP.b - 18} size={10}>
          100 公里
        </T>
        {STATIONS.map((s) => {
          const d = Math.hypot(s.x - v.ex, s.y - v.ey);
          const dd = spTime(d) * 8;
          return (
            <g key={s.n}>
              {v[s.k] === 1 && <circle cx={r1(px(s.x))} cy={r1(py(s.y))} r={r1(dd * scale)} fill="none" stroke={s.col} strokeWidth={2} clipPath="url(#ep-clip)" />}
              <rect x={r1(px(s.x) - 9)} y={r1(py(s.y) - 9)} width={18} height={18} fill={s.col} style={{ cursor: 'pointer' }} />
              <T x={px(s.x)} y={py(s.y) + 5} anchor="middle" color="#ffffff" size={11} bold>
                {s.n}
              </T>
            </g>
          );
        })}
        {v.show === 1 && <Handle x={r1(px(v.ex))} y={r1(py(v.ey))} label="震央" />}
        <rect x={380} y={30} width={150} height={150} rx={10} fill="#ffffff" stroke={C.grid} />
        <T x={392} y={54} bold>
          S − P 時差
        </T>
        {STATIONS.map((s, i) => (
          <T key={s.n} x={392} y={84 + i * 28} color={s.col} bold>
            {s.n}站：{fx(spTime(Math.hypot(s.x - v.ex, s.y - v.ey)), 1)} 秒
          </T>
        ))}
        <T x={380} y={210} size={11} color={C.muted}>
          點方塊測站畫圓
        </T>
        <T x={380} y={230} size={11} color={C.muted}>
          打開「顯示震央」後可拖動
        </T>
        <T x={380} y={250} size={11} color={C.muted}>
          震央出新題目
        </T>
      </g>
    );
  },
  readout: (v) => {
    const on = STATIONS.filter((s) => v[s.k] === 1).length;
    return [
      { label: '距離換算', value: '震源距離 ≈ (S − P 時差) × 8 公里', strong: true },
      ...STATIONS.map((s) => {
        const t = spTime(Math.hypot(s.x - v.ex, s.y - v.ey));
        return { label: `${s.n}站`, value: `${fx(t, 1)} 秒 × 8 ≈ ${fx(t * 8, 0)} 公里` };
      }),
      { label: '畫了幾個圓', value: on === 0 ? '還沒畫' : on === 1 ? '1 個：震央在圓上某處' : on === 2 ? '2 個：剩兩個可能的點' : '3 個：交在一點，就是震央', strong: true },
    ];
  },
  onDrag: (px, py, v, start): Values | null => {
    if (start) {
      for (const s of STATIONS) {
        if (Math.hypot(px - X(EP, s.x), py - Y(EP, s.y)) < 16) return { [s.k]: v[s.k] ? 0 : 1, _g: 0 };
      }
      if (v.show === 1 && Math.hypot(px - X(EP, v.ex), py - Y(EP, v.ey)) < 20) return { _g: 1 };
      return null;
    }
    if (v._g !== 1) return null;
    return { ex: Math.round(clamp(invX(EP, px), 20, 380) / 5) * 5, ey: Math.round(clamp(invY(EP, py), 20, 380) / 5) * 5 };
  },
  dragHint: '點測站方塊畫距離圓；顯示震央後可拖動震央出新題',
  mistakes: [
    '以為 S − P 時差越短離震源越遠。時差越短代表越近，兩種波還來不及拉開。',
    '以為兩個測站就能定出震央。兩個圓通常有兩個交點，至少要三個測站。',
    '把震源和震央混為一談。震源在地下，震央是震源正上方的地表位置。',
  ],
  faq: [
    { q: '為什麼乘 8？', a: '地殼中 P 波約每秒 6 公里、S 波約每秒 3.5 公里，到達時間差每秒約對應 8 公里的距離。實際數值依地殼構造不同，題目會給。' },
    { q: '三個圓沒交在同一點怎麼辦？', a: '震源有深度，加上量測誤差，三個圓常圍出一個小三角形，震央就在三角形裡。' },
  ],
};

/* ═════════ 選修地科 4：焚風 ═════════ */

const FO: Frame = { l: 40, r: 520, t: 30, b: 230, x0: 0, x1: 100, y0: 0, y1: 4 };
const FG: Frame = { l: 40, r: 520, t: 260, b: 360, x0: 0, x1: 100, y0: 0, y1: 40 };
const terrain = (x: number, H: number) => (x <= 20 || x >= 80 ? 0 : H * Math.pow(Math.sin(((x - 20) / 60) * Math.PI), 2));
function foehn(T0: number, Td0: number, H: number) {
  const lcl = (T0 - Td0) / 8;
  const top = lcl < H ? T0 - 10 * lcl - 5 * (H - lcl) : T0 - 10 * H;
  return { lcl, top, end: top + 10 * H };
}
const tempAt = (x: number, v: Values) => {
  const f = foehn(v.T, v.Td, v.H);
  const z = terrain(x, v.H);
  if (x <= 50) return z <= f.lcl ? v.T - 10 * z : v.T - 10 * f.lcl - 5 * (z - f.lcl);
  return f.top + 10 * (v.H - z);
};

const foehnWind: ToolDef = {
  subject: '地科',
  slug: 'foehn-wind-mountain-dry-moist-adiabatic',
  title: '焚風：翻過山變得又乾又熱',
  short: '按播放讓空氣翻過中央山脈，迎風面成雲下雨、背風面乾燥增溫。拉山高和露點，看背風面熱了幾度。',
  book: ELECT,
  chapter: '大氣與天氣',
  track: '加深加廣選修',
  seoTitle: '焚風互動圖解｜乾絕熱每公里 10℃、濕絕熱每公里約 5℃，背風面為什麼變熱',
  seoDescription:
    '空氣沿迎風坡上升，未飽和時每公里降溫 10℃，到雲底後凝結放熱只降約 5℃；翻過山頂後沿背風坡下沉，以每公里 10℃ 增溫，抵達山腳時比原來更熱更乾。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '30℃、露點 22℃ 的空氣從西邊翻過 3 公里高的山。到了東邊山腳，氣溫是多少？',
  guess: { prompt: '翻過山後，背風面山腳的氣溫和迎風面比？', options: ['比較高', '一樣', '比較低'], answer: 0, reveal: 'rev' },
  params: [
    { key: 'x', label: '空氣塊位置', min: 0, max: 100, step: 1, play: 10, fmt: (n) => `${n} 公里` },
    { key: 'H', label: '山高', min: 1, max: 3.5, step: 0.5, fmt: (n) => `${fx(n, 1)} 公里` },
    { key: 'T', label: '迎風面氣溫', min: 20, max: 34, step: 1, fmt: (n) => `${n}℃` },
    { key: 'Td', label: '迎風面露點', min: 6, max: 30, step: 1, maxFn: (v) => v.T, fmt: (n) => `${n}℃` },
    rev,
  ],
  steps: [
    { title: '先猜', text: '西南氣流帶著 30℃、露點 22℃ 的空氣吹向 3 公里高的山。先選答案。', values: { x: 0, H: 3, T: 30, Td: 22, rev: 0 } },
    { title: '迎風面成雲', text: '上升 1 公里降到露點（(30 − 22) ÷ 8 = 1），開始成雲下雨。之後凝結放熱，每公里只降約 5℃。', values: { x: 35, H: 3, T: 30, Td: 22, rev: 1 } },
    { title: '山頂', text: '山頂氣溫 = 30 − 10 × 1 − 5 × 2 = 10℃。水氣已經在迎風面下掉很多。', values: { x: 50, H: 3, T: 30, Td: 22, rev: 1 } },
    { title: '背風面下沉增溫', text: '下沉時沒有水可以蒸發吸熱，每公里升溫 10℃：10 + 30 = 40℃。比出發時熱了 10℃，這就是焚風。', values: { x: 100, H: 3, T: 30, Td: 22, rev: 1 } },
    { title: '空氣很乾：沒有焚風', text: '如果空氣很乾、一路都沒成雲，上升下降都是每公里 10℃，翻過山後溫度不變。焚風的關鍵是迎風面有凝結放熱。', values: { x: 100, H: 2, T: 30, Td: 6, rev: 1 } },
  ],
  viewBox: [540, 380],
  render: (v) => {
    const f = foehn(v.T, v.Td, v.H);
    const ground: [number, number][] = [];
    for (let i = 0; i <= 100; i++) ground.push([X(FO, i), Y(FO, terrain(i, v.H))]);
    const area = `${polyline(ground)} ${FO.r},${FO.b} ${FO.l},${FO.b}`;
    const tcurve: [number, number][] = [];
    for (let i = 0; i <= 100; i++) tcurve.push([X(FG, i), Y(FG, clamp(tempAt(i, v), 0, 40))]);
    const z = terrain(v.x, v.H);
    const cloudLeft: number[] = [];
    if (f.lcl < v.H) for (let x = 20; x <= 50; x += 5) if (terrain(x, v.H) >= f.lcl) cloudLeft.push(x);
    const px = X(FO, v.x);
    const py = Y(FO, z) - 14;
    const t = tempAt(v.x, v);
    return (
      <g>
        <rect x={FO.l} y={FO.t} width={FO.r - FO.l} height={FO.b - FO.t} fill="#eef5fc" />
        {f.lcl < v.H && <line x1={FO.l} y1={r1(Y(FO, f.lcl))} x2={X(FO, 50)} y2={r1(Y(FO, f.lcl))} stroke={C.blue} strokeDasharray="5 4" />}
        {cloudLeft.map((x) => (
          <circle key={x} cx={r1(X(FO, x))} cy={r1(Y(FO, terrain(x, v.H)) - 22)} r={18} fill="#ffffff" stroke="#c9d6e6" />
        ))}
        {cloudLeft.slice(0, 3).map((x) => (
          <line key={`r${x}`} x1={r1(X(FO, x) - 4)} y1={r1(Y(FO, terrain(x, v.H)) - 4)} x2={r1(X(FO, x) - 8)} y2={r1(Y(FO, terrain(x, v.H)) + 8)} stroke={C.blue} strokeWidth={1.5} />
        ))}
        <polygon points={area} fill="#9bbf73" />
        <T x={X(FO, 10)} y={FO.t + 20} color={C.blue} bold>
          迎風面
        </T>
        <T x={X(FO, 90)} y={FO.t + 20} anchor="middle" color={C.red} bold>
          背風面
        </T>
        <path d={`M ${X(FO, 2)} ${FO.b - 30} l 30 0 l -8 -5 m 8 5 l -8 5`} stroke={C.navy} fill="none" strokeWidth={1.5} />
        <circle cx={r1(px)} cy={r1(py)} r={14} fill={t > v.T ? '#f9c9a5' : '#ffffff'} stroke={C.accent} strokeWidth={2} style={{ cursor: 'grab' }} />
        <T x={px} y={py - 20} anchor="middle" size={12} bold>
          {fx(t, 1)}℃
        </T>
        {/* 溫度曲線 */}
        <line x1={FG.l} y1={FG.b} x2={FG.r} y2={FG.b} stroke={C.axis} />
        {[10, 20, 30, 40].map((k) => (
          <g key={k}>
            <line x1={FG.l} y1={r1(Y(FG, k))} x2={FG.r} y2={r1(Y(FG, k))} stroke={C.grid} />
            <T x={FG.l - 4} y={Y(FG, k) + 4} anchor="end" size={10} color={C.muted}>
              {k}℃
            </T>
          </g>
        ))}
        <polyline points={polyline(tcurve)} fill="none" stroke={C.red} strokeWidth={2.2} />
        <circle cx={r1(px)} cy={r1(Y(FG, clamp(t, 0, 40)))} r={5} fill={C.accent} />
      </g>
    );
  },
  readout: (v) => {
    const f = foehn(v.T, v.Td, v.H);
    const cloudy = f.lcl < v.H;
    return [
      { label: '雲底', value: cloudy ? `⟦${v.T} − ${v.Td}|8⟧ = ${fx(f.lcl, 2)} 公里，迎風面成雲下雨` : `${fx(f.lcl, 2)} 公里，比山還高，不成雲` },
      { label: '山頂氣溫', value: cloudy ? `${v.T} − 10 × ${fx(f.lcl, 2)} − 5 × ${fx(v.H - f.lcl, 2)} = ${fx(f.top, 1)}℃` : `${v.T} − 10 × ${fx(v.H, 1)} = ${fx(f.top, 1)}℃` },
      { label: '背風面山腳', value: v.rev ? `${fx(f.top, 1)} + 10 × ${fx(v.H, 1)} = ${fx(f.end, 1)}℃（${f.end - v.T > 0.05 ? `熱了 ${fx(f.end - v.T, 1)}℃` : '沒變'}）` : '先猜再揭曉', strong: true },
    ];
  },
  onDrag: (px) => ({ x: Math.round(clamp(invX(FO, px), 0, 100)) }),
  dragHint: '左右拖空氣塊翻山，或按播放',
  mistakes: [
    '以為下沉時也用每公里 5℃ 增溫。背風面的空氣沒有水滴可蒸發，用乾絕熱每公里 10℃。',
    '以為焚風是山上比較熱。焚風熱是因為迎風面凝結放出的熱留在空氣裡，下沉時壓縮增溫。',
    '以為只要翻山就有焚風。空氣太乾、迎風面沒成雲，上下都是每公里 10℃，溫度不變。',
  ],
  faq: [
    { q: '臺灣哪裡常有焚風？', a: '西南氣流或颱風環流翻過中央山脈時，臺東常出現焚風；東北季風或颱風位在東邊時，西部背風面也可能發生。' },
    { q: '濕絕熱一定是每公里 5℃ 嗎？', a: '不一定，溫度越高、水氣越多，凝結放熱越多，降溫越慢，約每公里 4 到 7℃。題目常用 5℃ 或 6℃ 方便計算，以題目為準。' },
  ],
};

/* ═════════ 選修地科 5：地轉風 ═════════ */

const GW: Frame = { l: 40, r: 520, t: 40, b: 320, x0: -26, x1: 26, y0: -0.5, y1: 6.5 };
function windPath(hemi: number, fric: number, until: number) {
  const f = hemi === 1 ? 1 : -1;
  const r = fric ? 0.4 : 0.08;
  let x = 0;
  let y = 0;
  let u = 0;
  let w = 0;
  const dt = 0.02;
  const n = Math.round(until / dt);
  const pts: [number, number][] = [[x, y]];
  for (let i = 0; i < n; i++) {
    const au = f * w - r * u;
    const aw = 0.5 - f * u - r * w;
    u += au * dt;
    w += aw * dt;
    x += u * dt;
    y += w * dt;
    if (i % 10 === 9) pts.push([x, y]);
  }
  return { pts, x, y, u, w };
}

const geostrophic: ToolDef = {
  subject: '地科',
  slug: 'geostrophic-wind-pressure-gradient-coriolis',
  title: '地轉風：風為什麼平行等壓線吹',
  short: '按播放放開一團靜止空氣，氣壓梯度力推它往低壓走，科氏力一路把它往右偏，最後平行等壓線。切換南半球和地面摩擦比較。',
  book: ELECT,
  chapter: '大氣與天氣',
  track: '加深加廣選修',
  seoTitle: '地轉風互動圖解｜氣壓梯度力與科氏力平衡，北半球低壓在左、地面風斜穿等壓線',
  seoDescription:
    '空氣從靜止開始受氣壓梯度力往低壓加速，科氏力在北半球讓它向右偏，兩力平衡後風平行等壓線吹，低壓在左手邊。加上地面摩擦，風會斜穿等壓線吹向低壓。可切換南半球。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '北半球高空，北邊是低壓、南邊是高壓。空氣最後會往哪個方向吹？',
  guess: { prompt: '北半球高空，北邊低壓、南邊高壓，風最後往哪吹？', options: ['往北，直接吹向低壓', '往東，平行等壓線', '往西，平行等壓線', '往南，吹向高壓'], answer: (v) => (v.hemi === 1 ? 1 : 2), reveal: 'rev' },
  params: [
    { key: 't', label: '時間', min: 0, max: 30, step: 0.5, play: 8, fmt: (n) => fx(n, 1) },
    { key: 'hemi', label: '北半球', min: 0, max: 1, step: 1, kind: 'toggle' },
    { key: 'fric', label: '地面摩擦', min: 0, max: 1, step: 1, kind: 'toggle' },
    rev,
  ],
  steps: [
    { title: '先猜', text: '上方是低壓（1002 百帕）、下方是高壓（1014 百帕），氣壓梯度力指向北。空氣從靜止被放開。先選答案。', values: { t: 0, hemi: 1, fric: 0, rev: 0 } },
    { title: '一開始往低壓衝', text: '剛開始速度很小，科氏力也小，空氣幾乎直直往低壓加速。', values: { t: 2, hemi: 1, fric: 0, rev: 1 } },
    { title: '越快偏越多', text: '速度越快科氏力越大，北半球一直把它往右推，路徑越來越彎。', values: { t: 6, hemi: 1, fric: 0, rev: 1 } },
    { title: '平衡：地轉風', text: '最後科氏力和氣壓梯度力大小相等、方向相反，風平行等壓線往東吹，低壓在左手邊。', values: { t: 30, hemi: 1, fric: 0, rev: 1 } },
    { title: '加上地面摩擦', text: '靠近地面有摩擦，風速變小、科氏力變小，氣壓梯度力贏一點，風斜穿等壓線吹向低壓。', values: { t: 30, hemi: 1, fric: 1, rev: 1 } },
    { title: '南半球', text: '南半球科氏力往左偏，最後往西吹，低壓在右手邊。', values: { t: 30, hemi: 0, fric: 0, rev: 1 } },
  ],
  viewBox: [540, 360],
  render: (v) => {
    const p = windPath(v.hemi, v.fric, v.t);
    const P = (x: number, y: number) => [X(GW, x), Y(GW, y)] as [number, number];
    const path = p.pts.map(([x, y]) => P(x, y));
    const [hx, hy] = P(p.x, p.y);
    const sp = Math.hypot(p.u, p.w) || 1;
    const ux = p.u / sp;
    const uy = p.w / sp;
    const f = v.hemi === 1 ? 1 : -1;
    const arrow = (dx: number, dy: number, col: string, len: number, key: string) => {
      const x2 = hx + dx * len;
      const y2 = hy - dy * len;
      return <line key={key} x1={r1(hx)} y1={r1(hy)} x2={r1(x2)} y2={r1(y2)} stroke={col} strokeWidth={3} markerEnd={`url(#gw-${key})`} />;
    };
    const cor = Math.min(sp * 100, 70);
    return (
      <g>
        <defs>
          {[
            ['pg', C.blue],
            ['co', C.red],
            ['ve', C.accent],
          ].map(([k, c]) => (
            <marker key={k} id={`gw-${k}`} markerWidth={8} markerHeight={8} refX={6} refY={4} orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill={c} />
            </marker>
          ))}
        </defs>
        {[0, 1, 2, 3, 4, 5, 6].map((k) => (
          <g key={k}>
            <line x1={GW.l} y1={r1(Y(GW, k))} x2={GW.r} y2={r1(Y(GW, k))} stroke={C.grid} strokeWidth={1.5} />
            <T x={GW.r - 4} y={Y(GW, k) - 4} anchor="end" size={10} color={C.muted}>
              {1014 - k * 2} 百帕
            </T>
          </g>
        ))}
        <T x={GW.l + 4} y={GW.t - 12} color={C.blue} bold>
          低壓 L
        </T>
        <T x={GW.l + 4} y={GW.b + 24} color={C.red} bold>
          高壓 H
        </T>
        <polyline points={polyline(path)} fill="none" stroke={C.accent} strokeWidth={2} />
        {arrow(0, 1, C.blue, 50, 'pg')}
        {v.t > 0 && arrow(f * uy, -f * ux, C.red, cor, 'co')}
        {v.t > 0 && arrow(ux, uy, C.accent, 40, 've')}
        <circle cx={r1(hx)} cy={r1(hy)} r={7} fill={C.navy} />
        <rect x={GW.l + 4} y={GW.b - 72} width={150} height={66} rx={8} fill="#ffffff" opacity={0.9} />
        <T x={GW.l + 12} y={GW.b - 54} size={11} color={C.blue} bold>
          藍：氣壓梯度力
        </T>
        <T x={GW.l + 12} y={GW.b - 36} size={11} color={C.red} bold>
          紅：科氏力
        </T>
        <T x={GW.l + 12} y={GW.b - 18} size={11} color={C.accent} bold>
          橘：風的方向
        </T>
      </g>
    );
  },
  readout: (v) => {
    const p = windPath(v.hemi, v.fric, v.t);
    const ang = deg(Math.atan2(p.w, p.u));
    const dir = v.t === 0 ? '靜止' : Math.abs(ang) < 8 ? '往東' : Math.abs(Math.abs(ang) - 180) < 8 ? '往西' : ang > 0 ? (Math.abs(ang) < 90 ? '往東北' : '往西北') : Math.abs(ang) < 90 ? '往東南' : '往西南';
    return [
      { label: '現在的風', value: dir, strong: true },
      { label: '和等壓線夾角', value: v.t === 0 ? '—' : `${fx(Math.min(Math.abs(ang), Math.abs(180 - Math.abs(ang))), 0)}°` },
      { label: '最後', value: v.rev ? (v.fric ? '斜穿等壓線吹向低壓' : v.hemi ? '往東平行等壓線，低壓在左' : '往西平行等壓線，低壓在右') : '先猜再揭曉', strong: true },
    ];
  },
  mistakes: [
    '以為風一定從高壓直直吹向低壓。高空因為科氏力，最後是平行等壓線吹的地轉風。',
    '北半球科氏力往左偏。北半球往右偏、南半球往左偏，赤道上為零。',
    '以為地面風也平行等壓線。地面有摩擦，風會斜穿等壓線吹向低壓。',
  ],
  faq: [
    { q: '科氏力會讓風變快嗎？', a: '不會。科氏力永遠和運動方向垂直，只改變方向，不改變速率。' },
    { q: '北半球低壓為什麼逆時針轉？', a: '風往低壓吹時被往右偏，繞著低壓形成逆時針的環流；地面再加上摩擦，風逆時針旋入低壓中心。' },
  ],
};

export const EARTH_TOOLS: ToolDef[] = [moonPhase, magnitude, shadowZone, cloudBase, tides, kepler, parallax, epicenter, foehnWind, geostrophic];

export { T, r1, rad, deg, hm, rev };
