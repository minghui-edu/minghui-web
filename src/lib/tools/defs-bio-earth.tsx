import type { ToolDef, Values } from './types';
import { C } from './types';

/* 生物、地科的互動圖解。 */

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const ratioOf = (ns: number[]) => {
  const g = ns.filter((n) => n > 0).reduce((a, b) => gcd(a, b), 0) || 1;
  return ns.map((n) => n / g);
};

/* ═════════ 生物：孟德爾遺傳棋盤方格（遺傳 分離律、獨立分配律、不完全顯性） ═════════ */

const GENO = ['AA', 'Aa', 'aa'];
const gametesA = (g: number) => (g === 0 ? ['A', 'A'] : g === 1 ? ['A', 'a'] : ['a', 'a']);
/** 把等位基因排成大寫在前，例如 aA → Aa */
const sortAl = (x: string, y: string) => (x <= y ? x + y : y + x);

type Cell = { a: string; b: string };
function cross(v: Values) {
  const fa = gametesA(v.p1);
  const mo = gametesA(v.p2);
  const two = v.two === 1;
  // 第二對基因固定是 Bb × Bb
  const fg = two ? fa.flatMap((x) => ['B', 'b'].map((y) => x + y)) : fa;
  const mg = two ? mo.flatMap((x) => ['B', 'b'].map((y) => x + y)) : mo;
  const cells: Cell[][] = mg.map((m) => fg.map((f) => ({ a: sortAl(f[0], m[0]), b: two ? sortAl(f[1], m[1]) : '' })));
  return { fg, mg, cells, two };
}

/** 花色：A 紅、a 白；不完全顯性時 Aa 是粉紅 */
function flower(a: string, inc: boolean) {
  if (a === 'AA') return { name: '紅花', color: '#d2453b' };
  if (a === 'Aa') return inc ? { name: '粉紅花', color: '#f19ab0' } : { name: '紅花', color: '#d2453b' };
  return { name: '白花', color: '#ffffff' };
}
const seed = (b: string) => (b.includes('B') ? '圓粒' : '皺粒');

function tally(v: Values) {
  const { cells, two } = cross(v);
  const inc = v.inc === 1;
  const flat = cells.flat();
  const total = flat.length;
  const phen = new Map<string, number>();
  const geno = new Map<string, number>();
  for (const c of flat) {
    const p = two ? `${flower(c.a, inc).name}${seed(c.b)}` : flower(c.a, inc).name;
    phen.set(p, (phen.get(p) ?? 0) + 1);
    const g = c.a + c.b;
    geno.set(g, (geno.get(g) ?? 0) + 1);
  }
  const order = (k: string) => {
    const base = ['紅花', '粉紅花', '白花'].findIndex((n) => k.startsWith(n));
    return base * 2 + (k.endsWith('皺粒') ? 1 : 0);
  };
  const phenList = [...phen.entries()].sort((x, y) => order(x[0]) - order(y[0]));
  const gOrder = (g: string) => g.split('').map((ch) => (ch === ch.toUpperCase() ? '0' : '1')).join('');
  const genoList = [...geno.entries()].sort((x, y) => (gOrder(x[0]) < gOrder(y[0]) ? -1 : 1));
  return { total, phenList, genoList };
}

function FlowerMark({ x, y, r, color, wrinkled }: { x: number; y: number; r: number; color: string; wrinkled?: boolean }) {
  if (!wrinkled) return <circle cx={x} cy={y} r={r} fill={color} stroke={C.navy} strokeWidth={1.2} />;
  const pts = Array.from({ length: 16 }, (_, i) => {
    const t = (i / 16) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.72;
    return `${(x + rr * Math.cos(t)).toFixed(1)},${(y + rr * Math.sin(t)).toFixed(1)}`;
  }).join(' ');
  return <polygon points={pts} fill={color} stroke={C.navy} strokeWidth={1.2} />;
}

const punnett: ToolDef = {
  subject: '生物',
  slug: 'punnett-square',
  title: '孟德爾遺傳棋盤方格',
  short: '選爸媽的基因型，棋盤方格馬上排出子代：3：1、1：1、1：2：1、9：3：3：1 一次看懂。',
  book: '基礎生物',
  chapter: '遺傳',
  track: '學測範圍',
  seoTitle: '孟德爾遺傳互動圖解｜棋盤方格看懂 3：1、試交 1：1、不完全顯性 1：2：1、9：3：3：1',
  seoDescription:
    '選親代基因型，棋盤方格即時排出子代的基因型與表現型比例：分離律的 3：1、試交的 1：1、不完全顯性的 1：2：1，加入第二對基因看獨立分配律的 9：3：3：1。老師可投影或嵌入上課使用。',
  question: '紅花（A）對白花（a）為顯性。兩株 Aa 的紅花雜交，子代出現白花的機率是多少？紅花和白花的比例是多少？',
  params: [
    { key: 'p1', label: '父本的花色基因型', min: 0, max: 2, step: 1, smooth: false, fmt: (n) => GENO[n], ticks: [0, 1, 2], tickLabel: (n) => GENO[n] },
    { key: 'p2', label: '母本的花色基因型', min: 0, max: 2, step: 1, smooth: false, fmt: (n) => GENO[n], ticks: [0, 1, 2], tickLabel: (n) => GENO[n] },
    { key: 'inc', label: '不完全顯性（Aa 開粉紅花）', min: 0, max: 1, step: 1, kind: 'toggle' },
    { key: 'two', label: '加入第二對基因：種子圓粒 B 對皺粒 b（雙親都是 Bb）', min: 0, max: 1, step: 1, kind: 'toggle' },
  ],
  steps: [
    { title: 'Aa × Aa：分離律', text: '每個親代產生 A、a 兩種配子，機會各半。棋盤 4 格裡 AA 1 格、Aa 2 格、aa 1 格，紅花：白花 = 3：1，白花的機率是 ⟦1|4⟧。', values: { p1: 1, p2: 1, inc: 0, two: 0 } },
    { title: 'Aa × aa：試交', text: '和隱性的 aa 交配，子代紅花：白花 = 1：1。只要子代出現白花，就知道那株紅花是 Aa，不是 AA。', values: { p1: 1, p2: 2, inc: 0, two: 0 } },
    { title: 'AA × aa：子代全是紅花', text: '父本只給 A，母本只給 a，子代全部是 Aa，表現紅花。白花的性狀沒有消失，只是被遮住，子代再自交就會出現。', values: { p1: 0, p2: 2, inc: 0, two: 0 } },
    { title: '不完全顯性：1：2：1', text: '同樣是 Aa × Aa，基因型一樣是 1：2：1。差別在 Aa 開粉紅花，所以表現型也變成紅：粉紅：白 = 1：2：1。', values: { p1: 1, p2: 1, inc: 1, two: 0 } },
    { title: '兩對基因：9：3：3：1', text: 'AaBb × AaBb，每個親代產生 4 種配子，棋盤 16 格。花色 3：1、種子 3：1 各自分配，相乘得到 9：3：3：1，白花皺粒的機率是 ⟦1|4⟧ × ⟦1|4⟧ = ⟦1|16⟧。', values: { p1: 1, p2: 1, inc: 0, two: 1 } },
  ],
  viewBox: [460, 420],
  render: (v) => {
    const { fg, mg, cells, two } = cross(v);
    const inc = v.inc === 1;
    const t = tally(v);
    const n = fg.length;
    const size = two ? 64 : 104;
    const gx = 230 - ((n + 1) * size) / 2 + size;
    const gy = 30 + size * 0.55;
    const head = size * 0.55;
    const barY = gy + n * size + 28;
    let acc = 0;
    return (
      <g>
        <text x={gx - head / 2} y={gy - head / 2 + 4} fontSize={11} fill={C.muted} textAnchor="middle">♀＼♂</text>
        {fg.map((g, j) => (
          <g key={`f${j}`}>
            <rect x={gx + j * size} y={gy - head} width={size} height={head} fill={C.blueSoft} stroke={C.grid} />
            <text x={gx + j * size + size / 2} y={gy - head / 2 + 5} fontSize={two ? 14 : 18} fill={C.blue} fontWeight={700} textAnchor="middle">{g}</text>
          </g>
        ))}
        {mg.map((g, i) => (
          <g key={`m${i}`}>
            <rect x={gx - head} y={gy + i * size} width={head} height={size} fill={C.accentSoft} stroke={C.grid} />
            <text x={gx - head / 2} y={gy + i * size + size / 2 + 5} fontSize={two ? 14 : 18} fill={C.accent} fontWeight={700} textAnchor="middle">{g}</text>
          </g>
        ))}
        {cells.map((row, i) =>
          row.map((c, j) => {
            const x = gx + j * size;
            const y = gy + i * size;
            const f = flower(c.a, inc);
            return (
              <g key={`${i}-${j}`}>
                <rect x={x} y={y} width={size} height={size} fill="#fff" stroke={C.grid} strokeWidth={1.5} />
                <FlowerMark x={x + size / 2} y={y + size * 0.4} r={size * (two ? 0.17 : 0.18)} color={f.color} wrinkled={two && !c.b.includes('B')} />
                <text x={x + size / 2} y={y + size * 0.85} fontSize={two ? 12 : 16} fill={C.navy} fontWeight={700} textAnchor="middle">{c.a + c.b}</text>
              </g>
            );
          }),
        )}
        {/* 表現型比例長條 */}
        <text x={30} y={barY} fontSize={12} fill={C.axis}>子代表現型（共 {t.total} 格）</text>
        {t.phenList.map(([name, cnt]) => {
          const w = (cnt / t.total) * 400;
          const x = 30 + acc;
          acc += w;
          const fl = name.startsWith('紅花') ? flower('AA', inc) : name.startsWith('粉紅') ? flower('Aa', true) : flower('aa', inc);
          const dark = fl.color === '#d2453b';
          return (
            <g key={name}>
              <rect x={x} y={barY + 8} width={w} height={26} fill={fl.color} stroke={C.navy} strokeWidth={1} />
              {name.endsWith('皺粒') && <rect x={x} y={barY + 8} width={w} height={26} fill="url(#wrinkle)" />}
              {w > 16 && (
                <text x={x + w / 2} y={barY + 26} fontSize={11} fill={dark ? '#fff' : C.navy} fontWeight={700} textAnchor="middle">
                  {cnt}
                </text>
              )}
            </g>
          );
        })}
        <defs>
          <pattern id="wrinkle" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke={C.navy} strokeWidth={1.2} opacity={0.35} />
          </pattern>
        </defs>
        {/* 圖例 */}
        {t.phenList.map(([name, cnt], i) => {
          const fl = name.startsWith('紅花') ? flower('AA', inc) : name.startsWith('粉紅') ? flower('Aa', true) : flower('aa', inc);
          const per = 400 / Math.max(t.phenList.length, 2);
          const x = 30 + i * per;
          return (
            <g key={`lg${name}`}>
              <FlowerMark x={x + 8} y={barY + 52} r={7} color={fl.color} wrinkled={name.endsWith('皺粒')} />
              <text x={x + 20} y={barY + 56} fontSize={12} fill={C.navy}>{name} {cnt}</text>
            </g>
          );
        })}
      </g>
    );
  },
  readout: (v) => {
    const t = tally(v);
    const pr = ratioOf(t.phenList.map((x) => x[1]));
    const gr = ratioOf(t.genoList.map((x) => x[1]));
    const last = t.phenList[t.phenList.length - 1];
    const g = gcd(last[1], t.total);
    return [
      { label: '表現型比例', value: t.phenList.length === 1 ? `全部是${t.phenList[0][0]}` : `${t.phenList.map((x) => x[0]).join('：')} = ${pr.join('：')}`, strong: true },
      { label: '基因型比例', value: t.genoList.length === 1 ? `全部是 ${t.genoList[0][0]}` : t.genoList.length > 4 ? `共 ${t.genoList.length} 種基因型` : `${t.genoList.map((x) => x[0]).join('：')} = ${gr.join('：')}` },
      { label: `${last[0]}的機率`, value: last[1] === t.total ? '1（全部都是）' : `⟦${last[1] / g}|${t.total / g}⟧` },
    ];
  },
  mistakes: [
    '把 3：1 當成生 4 個子代就一定有 1 個白花。比例是機率，實際生 4 個也可能全是紅花；子代數量越多，才越接近 3：1。',
    '不完全顯性和完全顯性的 Aa × Aa，基因型比例都是 1：2：1，差在表現型。完全顯性是 3：1，不完全顯性才是 1：2：1。',
    '以為 9：3：3：1 永遠成立。這要兩對基因位在不同對染色體上、獨立分配，親代也都要是 AaBb。',
  ],
  faq: [
    { q: '什麼是試交？', a: '讓顯性表現的個體和隱性的 aa 交配。子代全是顯性表現，親代多半是 AA；子代出現隱性表現，親代就是 Aa，比例約 1：1。' },
    { q: '9：3：3：1 是怎麼來的？', a: '兩對基因各自分配，花色是 3：1，種子形狀也是 3：1，兩者相乘得到 9：3：3：1。例如白花皺粒的機率是 ⟦1|4⟧ × ⟦1|4⟧ = ⟦1|16⟧。' },
  ],
};

/* ═════════ 地科：太陽位置隨季節改變（宇宙與天文 晝夜與四季） ═════════ */

const TILT = 23.5;
const RAD = Math.PI / 180;
/** 用課本的 23.5° 近似：春分約第 79 天 */
const decl = (d: number) => TILT * Math.sin((2 * Math.PI * (d - 79)) / 365);
const dateText = (d: number) => {
  const dt = new Date(Date.UTC(2027, 0, 1) + Math.round(d) * 86400000);
  return `${dt.getUTCMonth() + 1} 月 ${dt.getUTCDate()} 日`;
};
const SOLAR_TERMS: Record<number, string> = { 79: '春分', 171: '夏至', 265: '秋分', 355: '冬至' };

/** 地平座標：仰角與方位角（由北往東量），H 是時角 */
function sunAt(lat: number, dec: number, H: number) {
  const phi = lat * RAD;
  const d = dec * RAD;
  const h = H * RAD;
  const sinAlt = Math.sin(phi) * Math.sin(d) + Math.cos(phi) * Math.cos(d) * Math.cos(h);
  const alt = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
  // 東、北、上 三個分量
  const E = -Math.cos(d) * Math.sin(h);
  const N = Math.cos(phi) * Math.sin(d) - Math.sin(phi) * Math.cos(d) * Math.cos(h);
  const U = Math.sin(alt);
  return { alt: alt / RAD, E, N, U };
}

function dayInfo(lat: number, dec: number) {
  const x = -Math.tan(lat * RAD) * Math.tan(dec * RAD);
  const H0 = x <= -1 ? 180 : x >= 1 ? 0 : Math.acos(x) / RAD;
  const hours = (2 * H0) / 15;
  const noon = 90 - Math.abs(lat - dec);
  return { H0, hours, noon };
}

const SKY = { cx: 230, cy: 272, R: 185, el: 16 * RAD, az: 20 * RAD };
/** 從東邊稍高處往西看：南在左、北在右、東在前。正午太陽所在的南北面幾乎正對螢幕，仰角看起來就是真的角度 */
function proj(E: number, N: number, U: number) {
  const hx = N * Math.cos(SKY.az) + E * Math.sin(SKY.az);
  const dp = -E * Math.cos(SKY.az) + N * Math.sin(SKY.az);
  return [SKY.cx + SKY.R * hx, SKY.cy - SKY.R * (U * Math.cos(SKY.el) + dp * Math.sin(SKY.el))] as const;
}

const hm = (h: number) => {
  const tot = Math.round(h * 60);
  return `${Math.floor(tot / 60)} 小時 ${tot % 60} 分`;
};
const latText = (n: number) => (Math.abs(n) < 0.05 ? '0°（赤道）' : `${Math.abs(n).toFixed(1).replace(/\.0$/, '')}°${n > 0 ? 'N' : 'S'}`);

const sunPath: ToolDef = {
  subject: '地科',
  slug: 'sun-path-seasons',
  title: '太陽位置隨季節改變',
  short: '拉日期和緯度，看太陽在天空走的路徑、正午仰角和晝長，夏至冬至、永晝永夜一次看懂。',
  book: '基礎地球科學',
  chapter: '宇宙與天文',
  track: '學測範圍',
  seoTitle: '太陽周日運動互動圖解｜正午太陽仰角、晝長與四季怎麼變',
  seoDescription:
    '拉日期和緯度，即時畫出當天太陽在天空的路徑，算出正午太陽仰角、晝長與日出方位：臺北夏至冬至、赤道春分、北極圈永晝永夜一次看懂。老師可投影或嵌入上課使用。',
  question: '臺北位於北緯 25°。夏至和冬至的正午，太陽仰角各是多少？哪一天白天比較長？',
  params: [
    { key: 'd', label: '日期', min: 0, max: 364, step: 1, fmt: (n) => `${dateText(n)}${SOLAR_TERMS[Math.round(n)] ? `（${SOLAR_TERMS[Math.round(n)]}）` : ''}`, ticks: [79, 171, 265, 355], tickLabel: (n) => SOLAR_TERMS[n] },
    { key: 'lat', label: '觀察地緯度', min: -90, max: 90, step: 0.5, fmt: latText, tickStep: 30, labelStep: 30 },
  ],
  steps: [
    { title: '臺北的夏至', text: '太陽直射北回歸線 23.5°N。臺北在 25°N，正午仰角 = 90° − (25° − 23.5°) = 88.5°，太陽幾乎在頭頂、稍微偏南。日出偏東北、日落偏西北，白天最長。', values: { d: 171, lat: 25 } },
    { title: '臺北的冬至', text: '太陽直射南回歸線 23.5°S。正午仰角 = 90° − (25° + 23.5°) = 41.5°，太陽低低地掛在南方。日出偏東南，白天最短。', values: { d: 355, lat: 25 } },
    { title: '春分的赤道', text: '春分太陽直射赤道，赤道正午太陽在正頭頂，仰角 90°。春分、秋分時全世界晝夜幾乎等長，太陽從正東升起、正西落下。', values: { d: 79, lat: 0 } },
    { title: '夏至的北極圈內：永晝', text: '北緯 70° 的夏至，太陽整天都在地平線上，晝長 24 小時。北極圈是 66.5°N，緯度比它高的地方夏至都會永晝。', values: { d: 171, lat: 70 } },
    { title: '冬至的北極圈內：永夜', text: '同一個地方到了冬至，正午仰角算出來是負的，太陽一整天都在地平線下，就是永夜。', values: { d: 355, lat: 70 } },
  ],
  viewBox: [460, 450],
  render: (v) => {
    const dec = decl(v.d);
    const info = dayInfo(v.lat, dec);
    const pts = (ps: readonly (readonly [number, number])[]) => ps.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    const ring = Array.from({ length: 73 }, (_, i) => {
      const t = (i / 72) * 2 * Math.PI;
      return proj(Math.sin(t), Math.cos(t), 0);
    });
    /** 某一天在地平線上的那段路徑 */
    const upPath = (dd: number) => {
      const out: (readonly [number, number])[] = [];
      for (let H = -180; H <= 180; H += 1) {
        const s = sunAt(v.lat, dd, H);
        if (s.alt >= 0) out.push(proj(s.E, s.N, s.U));
      }
      return out;
    };
    const refs = [
      { dec: TILT, name: '夏至' },
      { dec: 0, name: '春分、秋分' },
      { dec: -TILT, name: '冬至' },
    ];
    const cur = upPath(dec);
    const noon = sunAt(v.lat, dec, 0);
    const np = proj(noon.E, noon.N, noon.U);
    const o = proj(0, 0, 0);
    const zen = proj(0, 0, 1);
    // 每小時一個點（太陽時）
    const hourDots: (readonly [number, number])[] = [];
    for (let h = -12; h <= 12; h++) {
      const s = sunAt(v.lat, dec, h * 15);
      if (s.alt > 0.3) hourDots.push(proj(s.E, s.N, s.U));
    }
    // 日出、日落在地平線上的位置
    const H0 = info.H0;
    const rise = H0 > 0 && H0 < 180 ? sunAt(v.lat, dec, -H0) : null;
    const set = H0 > 0 && H0 < 180 ? sunAt(v.lat, dec, H0) : null;
    const lbl = (E: number, N: number, t: string) => {
      const [x, y] = proj(E * 1.1, N * 1.1, 0);
      return <text x={x} y={y + 6} fontSize={16} fill={C.navy} fontWeight={700} textAnchor="middle">{t}</text>;
    };
    const dayW = (info.hours / 24) * 400;
    const clock = (h: number) => {
      const m = Math.round(h * 60);
      return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
    };
    return (
      <g>
        {/* 天空半球與地面 */}
        <path d={`M ${SKY.cx - SKY.R} ${SKY.cy} A ${SKY.R} ${SKY.R} 0 0 1 ${SKY.cx + SKY.R} ${SKY.cy}`} fill="#eef4fd" stroke="#c9d8ef" strokeWidth={1.5} />
        <polygon points={pts(ring)} fill="#e7efdc" stroke={C.axis} strokeWidth={1.5} />
        <line x1={proj(-1, 0, 0)[0]} y1={proj(-1, 0, 0)[1]} x2={proj(1, 0, 0)[0]} y2={proj(1, 0, 0)[1]} stroke={C.muted} strokeWidth={1} strokeDasharray="3 4" />
        <line x1={proj(0, -1, 0)[0]} y1={proj(0, -1, 0)[1]} x2={proj(0, 1, 0)[0]} y2={proj(0, 1, 0)[1]} stroke={C.muted} strokeWidth={1} strokeDasharray="3 4" />
        {lbl(1, 0, '東')}
        {lbl(-1, 0, '西')}
        {lbl(0, 1, '北')}
        {lbl(0, -1, '南')}
        <line x1={o[0]} y1={o[1]} x2={zen[0]} y2={zen[1]} stroke="#c9d8ef" strokeWidth={1} strokeDasharray="2 4" />
        <text x={zen[0]} y={zen[1] - 8} fontSize={11} fill={C.muted} textAnchor="middle">天頂</text>

        {/* 三條參考路徑：夏至、春秋分、冬至 */}
        {refs.map((r) => {
          const ps = upPath(r.dec);
          if (ps.length < 2) return null;
          const top = sunAt(v.lat, r.dec, 0);
          const tp = proj(top.E, top.N, top.U);
          return (
            <g key={r.name}>
              <polyline points={pts(ps)} fill="none" stroke="#9aa6bf" strokeWidth={1.3} strokeDasharray="5 4" />
              {top.alt > 0 && <text x={tp[0] + (top.N < 0 ? -10 : 10)} y={tp[1] - 6} fontSize={11} fill="#7d89a3" textAnchor={top.N < 0 ? 'end' : 'start'}>{r.name}</text>}
            </g>
          );
        })}

        {/* 今天的路徑 */}
        {cur.length > 1 && <polyline points={pts(cur)} fill="none" stroke={C.accent} strokeWidth={4} strokeLinecap="round" />}
        {hourDots.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={2.6} fill="#fff" stroke={C.accent} strokeWidth={1.5} />)}
        {rise && (() => {
          const p = proj(rise.E, rise.N, 0);
          return (
            <g>
              <circle cx={p[0]} cy={p[1]} r={5} fill={C.accent} />
              <text x={p[0]} y={p[1] + 20} fontSize={12} fill={C.accent} fontWeight={700} textAnchor="middle">日出</text>
            </g>
          );
        })()}
        {set && (() => {
          const p = proj(set.E, set.N, 0);
          return (
            <g>
              <circle cx={p[0]} cy={p[1]} r={5} fill={C.accent} />
              <text x={p[0]} y={p[1] + 20} fontSize={12} fill={C.accent} fontWeight={700} textAnchor="middle">日落</text>
            </g>
          );
        })()}

        {/* 觀察者與正午太陽 */}
        {noon.alt >= 0 && (() => {
          // 仰角弧：在南北面上，從地平線量到正午太陽
          const side = noon.N >= 0 ? 1 : -1;
          const r = 0.24;
          const arcPts = Array.from({ length: 25 }, (_, i) => {
            const t = ((i / 24) * noon.alt) * RAD;
            return proj(0, side * r * Math.cos(t), r * Math.sin(t));
          });
          const mid = proj(0, side * (r + 0.1) * Math.cos((noon.alt / 2) * RAD), (r + 0.1) * Math.sin((noon.alt / 2) * RAD));
          const hz = proj(0, side * 1, 0);
          return (
            <g>
              <line x1={o[0]} y1={o[1]} x2={hz[0]} y2={hz[1]} stroke={C.navy} strokeWidth={1.5} />
              <line x1={o[0]} y1={o[1]} x2={np[0]} y2={np[1]} stroke={C.accent} strokeWidth={2} />
              <polyline points={pts(arcPts)} fill="none" stroke={C.accent} strokeWidth={2} />
              <text x={mid[0]} y={mid[1] + 4} fontSize={13} fill={C.accent} fontWeight={700} textAnchor="middle">{noon.alt.toFixed(1)}°</text>
            </g>
          );
        })()}
        <circle cx={o[0]} cy={o[1]} r={5} fill={C.navy} />
        <text x={o[0] + 9} y={o[1] + 16} fontSize={11} fill={C.navy}>觀察者</text>
        {noon.alt >= 0 ? (
          <g>
            <circle cx={np[0]} cy={np[1]} r={14} fill="#ffd34d" stroke={C.accent} strokeWidth={2.5} />
            <text x={np[0]} y={np[1] - 22} fontSize={13} fill={C.navy} fontWeight={700} textAnchor="middle">正午太陽</text>
          </g>
        ) : (
          <text x={SKY.cx} y={70} fontSize={15} fill={C.blue} fontWeight={700} textAnchor="middle">太陽整天都在地平線下（永夜）</text>
        )}

        {/* 晝長長條 */}
        <text x={30} y={392} fontSize={12} fill={C.axis}>
          一天 24 小時裡的白天{info.hours > 0.01 && info.hours < 23.99 ? `（日出 ${clock(12 - info.hours / 2)}、日落 ${clock(12 + info.hours / 2)}，太陽時）` : ''}
        </text>
        <rect x={30} y={400} width={400} height={20} rx={4} fill={C.navy} />
        <rect x={30 + (400 - dayW) / 2} y={400} width={dayW} height={20} rx={4} fill="#ffd34d" />
        {[0, 6, 12, 18, 24].map((h) => (
          <text key={h} x={30 + (h / 24) * 400} y={438} fontSize={10} fill={C.muted} textAnchor="middle">{h} 時</text>
        ))}
      </g>
    );
  },
  readout: (v) => {
    const dec = decl(v.d);
    const info = dayInfo(v.lat, dec);
    const day = info.hours >= 23.99 ? '24 小時（永晝）' : info.hours <= 0.01 ? '0 小時（永夜）' : `約 ${hm(info.hours)}`;
    let rise = '—';
    if (info.hours > 0.01 && info.hours < 23.99) {
      const c = Math.sin(dec * RAD) / Math.cos(v.lat * RAD);
      const A = Math.acos(Math.max(-1, Math.min(1, c))) / RAD; // 由北往東
      const off = 90 - A;
      rise = Math.abs(off) < 0.5 ? '正東' : `東偏${off > 0 ? '北' : '南'} ${Math.abs(off).toFixed(0)}°`;
    }
    return [
      { label: '正午太陽仰角', value: info.noon < 0 ? '太陽沒有升起' : `${info.noon.toFixed(1)}°`, strong: true },
      { label: '晝長', value: day, strong: true },
      { label: '太陽直射緯度', value: latText(Math.round(dec * 10) / 10) },
      { label: '日出方位', value: rise },
    ];
  },
  mistakes: [
    '以為夏至時臺北的太陽在正頭頂。夏至太陽直射北回歸線 23.5°N，臺北在 25°N，正午仰角約 88.5°，太陽還是稍微偏南。',
    '以為太陽每天都從正東升起。只有春分、秋分從正東升起、正西落下；北半球的夏季偏東北升起，冬季偏東南升起。',
    '忘了南半球季節相反。12 月南半球的白天比較長，正午太陽在北方。',
  ],
  faq: [
    { q: '正午太陽仰角怎麼算？', a: '正午太陽仰角 = 90° − |當地緯度 − 太陽直射緯度|，北緯記正、南緯記負。臺北冬至：90° − |25° − (−23.5°)| = 41.5°。' },
    { q: '為什麼會有四季？', a: '地軸相對公轉軌道面傾斜 23.5°，地球繞太陽公轉時，太陽直射的緯度在南北回歸線之間來回移動。太陽直射附近的地方，正午仰角大、白天長，得到的能量多，就是夏季。' },
  ],
};

export const BIO_EARTH_TOOLS: ToolDef[] = [punnett, sunPath];
