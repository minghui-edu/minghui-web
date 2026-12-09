import type { ToolDef, Values } from './types';
import { C } from './types';
import { fx, clamp, X, Y, invX, polyline, type Frame } from './defs-math-chapters';
import { T, r1, rev, rng, Arrow, Box } from './defs-bio-a';

/* 生物互動圖解：選修生物Ⅲ（動物生理）5 支、選修生物Ⅳ（生態演化及生物多樣性）5 支。 */

const E3 = '選修生物Ⅲ';
const E4 = '選修生物Ⅳ';
const TRACK = '分科測驗';
const lerp = (a: number, b: number, f: number) => a + (b - a) * clamp(f, 0, 1);

/* ═════════ 選修生物Ⅲ 1：動作電位 ═════════ */

const REST = -70;
const THR = -55;
function memV(t: number, stim: number) {
  if (t < 1) return REST;
  const peak = REST + stim;
  if (peak < THR) return REST + stim * Math.exp(-(t - 1) / 0.6);
  if (t < 1.3) return lerp(REST, THR, (t - 1) / 0.3);
  if (t < 1.9) return lerp(THR, 35, (t - 1.3) / 0.6);
  if (t < 3.1) return lerp(35, -80, (t - 1.9) / 1.2);
  if (t < 5) return lerp(-80, REST, (t - 3.1) / 1.9);
  return REST;
}
const apPhase = (t: number, stim: number) => {
  if (REST + stim < THR) return t < 1 ? '靜止電位' : '刺激未達閾值，局部去極化後恢復';
  if (t < 1) return '靜止電位';
  if (t < 1.9) return '去極化：鈉離子通道打開，Na⁺ 流入';
  if (t < 3.1) return '再極化：鈉通道關閉，鉀離子通道打開，K⁺ 流出';
  if (t < 5) return '過極化後恢復靜止';
  return '靜止電位';
};
const AP: Frame = { l: 60, r: 330, t: 30, b: 260, x0: 0, x1: 6, y0: -90, y1: 50 };

const actionPotential: ToolDef = {
  subject: '生物',
  slug: 'action-potential-threshold-all-or-none-sodium-potassium',
  title: '動作電位：全有全無',
  short: '調整刺激強度，按播放看膜電位隨時間的變化。沒到閾值就沒有動作電位，超過閾值高度都一樣。右邊同步顯示鈉、鉀離子往哪走。',
  book: E3,
  chapter: '神經與肌肉',
  track: TRACK,
  seoTitle: '動作電位互動圖解｜靜止電位、閾值、去極化、再極化、全有全無定律、鈉鉀離子通道',
  seoDescription:
    '調整刺激強度並播放神經細胞膜電位：未達閾值只有局部去極化；超過閾值鈉離子通道打開產生動作電位，高度與刺激強度無關（全有全無），接著鉀離子流出再極化。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '對同一條神經纖維，刺激強度從剛好超過閾值加大到兩倍，單一動作電位的高度會變成兩倍嗎？',
  guess: { prompt: '刺激強度加倍（都超過閾值），動作電位的高度會？', options: ['也加倍', '增加一點', '一樣高', '變低'], answer: 2, reveal: 'rev' },
  params: [
    { key: 'st', label: '刺激強度（使膜電位上升多少 mV）', min: 0, max: 40, step: 1, fmt: (n) => `${Math.round(n)} mV` },
    { key: 't', label: '時間', min: 0, max: 6, step: 0.05, play: 6, fmt: (n) => `${fx(n, 2)} 毫秒` },
    rev,
  ],
  steps: [
    { title: '靜止電位', text: '靜止時膜內比膜外負，約 −70 mV。鈉鉀幫浦把 Na⁺ 打出去、K⁺ 打進來，維持兩側的濃度差。', values: { st: 20, t: 0.5, rev: 0 } },
    { title: '未達閾值', text: '刺激只讓膜電位上升 10 mV，到 −60 mV，沒到閾值 −55 mV。只有局部變化，很快恢復，不會傳出去。', values: { st: 10, t: 6, rev: 0 } },
    { title: '超過閾值：動作電位', text: '到達閾值後大量鈉通道打開，Na⁺ 湧入，膜內迅速變正，約 +35 mV；接著鈉通道關閉、鉀通道打開，K⁺ 流出，膜電位回落。', values: { st: 20, t: 6, rev: 0 } },
    { title: '先猜：刺激加倍', text: '把刺激強度從 20 加到 40，先選答案。', values: { st: 40, t: 0, rev: 0 } },
    { title: '全有全無', text: '只要超過閾值，動作電位的高度都一樣。神經用動作電位的頻率傳遞刺激強弱，不是用高度。', values: { st: 40, t: 6, rev: 1 } },
  ],
  viewBox: [520, 300],
  render: (v) => {
    const pts = Array.from({ length: 121 }, (_, i) => [X(AP, i / 20), Y(AP, memV(i / 20, v.st))] as [number, number]);
    const hidden = v.rev === 0 && v.st > 30;
    const ref = Array.from({ length: 121 }, (_, i) => [X(AP, i / 20), Y(AP, memV(i / 20, 20))] as [number, number]);
    const cut = pts.filter((p) => p[0] <= X(AP, v.t) + 0.1);
    const V = memV(v.t, v.st);
    const ph = apPhase(v.t, v.st);
    const naIn = ph.startsWith('去極化');
    const kOut = ph.startsWith('再極化');
    return (
      <g>
        <Box F={AP} xs={[0, 1, 2, 3, 4, 5, 6]} ys={[-80, -55, -40, 0, 40]} xName="時間（毫秒）" yName="膜電位（mV）" yFmt={(n) => fx(n, 0)} />
        <line x1={AP.l} x2={AP.r} y1={r1(Y(AP, THR))} y2={r1(Y(AP, THR))} stroke={C.red} strokeDasharray="5 4" />
        <T x={AP.r} y={Y(AP, THR) - 5} size={10} anchor="end" color={C.red}>閾值 −55 mV</T>
        {hidden ? (
          <polyline points={polyline(ref)} fill="none" stroke={C.muted} strokeWidth={1.5} strokeDasharray="4 3" />
        ) : (
          <polyline points={polyline(cut)} fill="none" stroke={C.blue} strokeWidth={3} />
        )}
        {!hidden && <circle cx={r1(X(AP, v.t))} cy={r1(Y(AP, V))} r={6} fill={C.accent} stroke="#fff" strokeWidth={2} />}
        {hidden && <T x={X(AP, 3)} y={Y(AP, 20)} size={16} bold anchor="middle">？</T>}
        {/* 細胞膜 */}
        <T x={370} y={40} size={11} color={C.axis}>膜外</T>
        <rect x={360} y={120} width={150} height={30} fill="#f6e1c4" />
        <rect x={395} y={112} width={20} height={46} rx={4} fill={naIn ? '#e89027' : '#c9b79a'} />
        <rect x={455} y={112} width={20} height={46} rx={4} fill={kOut ? '#2f6fd6' : '#c9b79a'} />
        <T x={405} y={176} size={10} anchor="middle">鈉通道</T>
        <T x={465} y={176} size={10} anchor="middle">鉀通道</T>
        <T x={370} y={250} size={11} color={C.axis}>膜內</T>
        {naIn && !hidden && <Arrow x1={405} y1={70} x2={405} y2={215} col={C.accent} w={3} />}
        {naIn && !hidden && <T x={382} y={70} size={12} bold color={C.accent}>Na⁺</T>}
        {kOut && !hidden && <Arrow x1={465} y1={215} x2={465} y2={70} col={C.blue} w={3} />}
        {kOut && !hidden && <T x={480} y={220} size={12} bold color={C.blue}>K⁺</T>}
        <T x={435} y={280} size={12} anchor="middle" bold>{hidden ? '—' : `${fx(V, 0)} mV`}</T>
      </g>
    );
  },
  readout: (v) => {
    const fire = REST + v.st >= THR;
    const hidden = v.rev === 0 && v.st > 30;
    return [
      { label: '是否產生動作電位', value: fire ? `是（刺激使膜電位到 ${REST + v.st} mV，超過閾值）` : `否（只到 ${REST + v.st} mV）`, strong: true },
      { label: '最高電位', value: hidden ? '先猜再揭曉' : fire ? '+35 mV（不論刺激多強都一樣）' : `${REST + v.st} mV` },
      { label: '此刻', value: hidden ? '—' : apPhase(v.t, v.st) },
    ];
  },
  onDrag: (px, py): Values | null => (px > AP.r + 10 || py > AP.b + 10 ? null : { t: Math.round(clamp(invX(AP, px), 0, 6) * 20) / 20 }),
  dragHint: '在圖上左右拖改時間，或按播放',
  mistakes: [
    '以為刺激越強動作電位越高。超過閾值後高度一樣，刺激強弱改變的是動作電位的頻率和被興奮的神經纖維數目。',
    '以為去極化是 K⁺ 流入。去極化是 Na⁺ 流入，再極化才是 K⁺ 流出。',
    '以為動作電位後要靠鈉鉀幫浦才能馬上再極化。再極化靠鉀通道，鈉鉀幫浦是長時間維持濃度差。',
  ],
  faq: [
    { q: '為什麼動作電位只往一個方向傳？', a: '剛產生動作電位的地方處於不反應期，鈉通道暫時無法再打開，所以興奮只能往前傳，不會倒流。' },
    { q: '有髓鞘的神經為什麼傳得比較快？', a: '髓鞘絕緣，動作電位只在蘭氏結產生，從一個結跳到下一個結，叫跳躍傳導。' },
  ],
};

/* ═════════ 選修生物Ⅲ 2：心動週期 ═════════ */

const atr = (t: number) => (t < 0.1 ? 4 + 6 * Math.sin((Math.PI * t) / 0.1) : t < 0.45 ? lerp(4, 9, (t - 0.1) / 0.35) : lerp(9, 4, (t - 0.45) / 0.35));
function ven(t: number) {
  if (t < 0.1) return atr(t) - 1;
  if (t < 0.15) return lerp(3, 80, (t - 0.1) / 0.05);
  if (t < 0.3) return lerp(80, 120, Math.sin((((t - 0.15) / 0.15) * Math.PI) / 2));
  if (t < 0.4) return lerp(120, 88, (t - 0.3) / 0.1);
  if (t < 0.45) return lerp(88, 7, (t - 0.4) / 0.05);
  return atr(t) - 1.5;
}
function aorta(t: number) {
  if (t >= 0.15 && t < 0.4) return Math.max(ven(t) + 2, 82);
  if (t >= 0.4 && t < 0.42) return lerp(90, 85, (t - 0.4) / 0.02);
  if (t >= 0.42 && t < 0.44) return lerp(85, 91, (t - 0.42) / 0.02);
  const tau = t < 0.15 ? t + 0.8 : t;
  return lerp(91, 82, (tau - 0.44) / 0.51);
}
const avOpen = (t: number) => t < 0.1 || t >= 0.45;
const slOpen = (t: number) => t >= 0.15 && t < 0.4;
const cardPhase = (t: number) =>
  t < 0.1 ? '心房收縮' : t < 0.15 ? '心室等容收縮（兩種瓣膜都關）' : t < 0.4 ? '心室射血' : t < 0.45 ? '心室等容舒張（兩種瓣膜都關）' : '心室充血（心房、心室都舒張）';
const HC: Frame = { l: 50, r: 320, t: 30, b: 250, x0: 0, x1: 0.8, y0: 0, y1: 130 };

const cardiac: ToolDef = {
  subject: '生物',
  slug: 'cardiac-cycle-pressure-valves-heart-sounds',
  title: '心動週期：壓力、瓣膜與心音',
  short: '按播放跑一次心跳，左邊同步畫左心房、左心室、主動脈的壓力，右邊看房室瓣和半月瓣誰開誰關。兩個心音各發生在什麼時候一目了然。',
  book: E3,
  chapter: '循環',
  track: TRACK,
  seoTitle: '心動週期互動圖解｜左心室與主動脈壓力曲線、房室瓣與半月瓣開關、第一與第二心音',
  seoDescription:
    '播放一次 0.8 秒的心動週期：心房收縮、心室等容收縮、射血、等容舒張、充血。同步畫出左心房、左心室與主動脈壓力，瓣膜依壓力差開關；房室瓣關閉產生第一心音，半月瓣關閉產生第二心音。老師可投影或嵌入上課使用。',
  question: '心室開始收縮、壓力上升但還沒超過主動脈壓力時，房室瓣和半月瓣各是開還是關？這時心室的血量會改變嗎？',
  params: [{ key: 't', label: '時間', min: 0, max: 0.8, step: 0.005, play: 6, fmt: (n) => `${fx(n, 2)} 秒` }],
  steps: [
    { title: '心房收縮', text: '房室瓣開著，心房收縮把最後一點血擠進心室。半月瓣關著。', values: { t: 0.05 } },
    { title: '等容收縮', text: '心室開始收縮，壓力一超過心房，房室瓣關閉，產生第一心音。壓力還沒超過主動脈，半月瓣也關著，心室血量不變。', values: { t: 0.12 } },
    { title: '射血', text: '心室壓力超過主動脈，半月瓣打開，血液射入主動脈，主動脈壓力跟著升到約 120 mmHg。', values: { t: 0.28 } },
    { title: '第二心音', text: '心室開始舒張，壓力低於主動脈，半月瓣關閉，產生第二心音。主動脈壓力曲線出現一個小凹口。', values: { t: 0.41 } },
    { title: '充血', text: '心室壓力降到低於心房，房室瓣打開，血液從心房流入心室。心室舒張期比收縮期長。', values: { t: 0.6 } },
  ],
  viewBox: [520, 300],
  render: (v) => {
    const t = v.t;
    const line = (f: (t: number) => number) => polyline(Array.from({ length: 161 }, (_, i) => [X(HC, i / 200), Y(HC, f(i / 200))] as [number, number]));
    const av = avOpen(t);
    const sl = slOpen(t);
    const sq = ven(t) > 20 ? 0.75 : 1;
    return (
      <g>
        <Box F={HC} xs={[0, 0.2, 0.4, 0.6, 0.8]} ys={[0, 40, 80, 120]} xName="時間（秒）" yName="壓力（mmHg）" xFmt={(n) => fx(n, 1)} />
        <rect x={r1(X(HC, 0.15))} y={HC.t} width={r1(X(HC, 0.4) - X(HC, 0.15))} height={HC.b - HC.t} fill={C.red} opacity={0.06} />
        <polyline points={line(aorta)} fill="none" stroke={C.red} strokeWidth={2.2} />
        <polyline points={line(ven)} fill="none" stroke={C.blue} strokeWidth={2.5} />
        <polyline points={line(atr)} fill="none" stroke={C.green} strokeWidth={2} />
        <T x={X(HC, 0.55)} y={Y(HC, 92)} size={11} color={C.red}>主動脈</T>
        <T x={X(HC, 0.44)} y={Y(HC, 60)} size={11} color={C.blue}>左心室</T>
        <T x={X(HC, 0.55)} y={Y(HC, 14)} size={11} color={C.green}>左心房</T>
        {[
          [0.1, '第一心音'],
          [0.4, '第二心音'],
        ].map(([x, n]) => (
          <g key={n as string}>
            <line x1={r1(X(HC, x as number))} x2={r1(X(HC, x as number))} y1={HC.t} y2={HC.b} stroke={C.muted} strokeDasharray="2 3" />
            <T x={X(HC, x as number) + 4} y={HC.t + 10} size={10} color={C.muted}>{n as string}</T>
          </g>
        ))}
        <line x1={r1(X(HC, t))} x2={r1(X(HC, t))} y1={HC.t} y2={HC.b} stroke={C.accent} strokeWidth={2} />
        {/* 心臟示意 */}
        <g transform="translate(340 20)">
          <rect x={92} y={24} width={32} height={116} rx={8} fill="#f0b5b0" stroke={C.red} />
          <T x={108} y={16} size={10} anchor="middle" color={C.red}>主動脈</T>
          <rect x={14} y={r1(t < 0.1 ? 90 : 80)} width={60} height={r1(t < 0.1 ? 44 : 54)} rx={14} fill="#f6c7a8" stroke="#c0392b" />
          <T x={44} y={110} size={11} anchor="middle">左心房</T>
          <path d={`M ${r1(30 + (1 - sq) * 20)} 140 L ${r1(130 - (1 - sq) * 20)} 140 L ${r1(118 - (1 - sq) * 20)} ${r1(140 + 110 * sq)} L ${r1(42 + (1 - sq) * 20)} ${r1(140 + 110 * sq)} Z`} fill="#e86a5c" stroke="#a02a20" strokeWidth={2} />
          <T x={80} y={210} size={11} anchor="middle" color="#fff" bold>左心室</T>
          {/* 房室瓣 */}
          <line x1={36} y1={136} x2={av ? 42 : 54} y2={av ? 160 : 141} stroke={C.navy} strokeWidth={4} />
          <line x1={72} y1={136} x2={av ? 66 : 54} y2={av ? 160 : 141} stroke={C.navy} strokeWidth={4} />
          <T x={0} y={176} size={10} color={av ? C.green : C.red}>{av ? '房室瓣開' : '房室瓣關'}</T>
          {/* 半月瓣 */}
          <line x1={94} y1={138} x2={sl ? 99 : 108} y2={sl ? 114 : 128} stroke={C.navy} strokeWidth={4} />
          <line x1={122} y1={138} x2={sl ? 117 : 108} y2={sl ? 114 : 128} stroke={C.navy} strokeWidth={4} />
          <T x={128} y={100} size={10} color={sl ? C.green : C.red}>{sl ? '半月瓣開' : '半月瓣關'}</T>
          {sl && <Arrow x1={108} y1={200} x2={108} y2={36} col={C.red} w={3} />}
          {av && t >= 0.45 && <Arrow x1={50} y1={100} x2={54} y2={195} col={C.blue} w={2.5} />}
        </g>
      </g>
    );
  },
  readout: (v) => [
    { label: '時期', value: cardPhase(v.t), strong: true },
    { label: '房室瓣／半月瓣', value: `${avOpen(v.t) ? '開' : '關'}／${slOpen(v.t) ? '開' : '關'}` },
    { label: '壓力（mmHg）', value: `心房 ${fx(atr(v.t), 0)}、心室 ${fx(ven(v.t), 0)}、主動脈 ${fx(aorta(v.t), 0)}` },
  ],
  onDrag: (px, py): Values | null => (px > HC.r + 10 || py > HC.b + 10 ? null : { t: Math.round(clamp(invX(HC, px), 0, 0.8) * 200) / 200 }),
  dragHint: '在左圖左右拖改時間，或按播放',
  mistakes: [
    '以為第一心音是心房收縮的聲音。第一心音來自房室瓣關閉，第二心音來自半月瓣關閉。',
    '以為瓣膜是肌肉主動開關。瓣膜由兩側壓力差推動，壓力高的一側把瓣膜推開或推上。',
    '以為主動脈壓力在舒張期會降到零。主動脈壁有彈性，射血時撐開、舒張時回彈，舒張壓仍約 80 mmHg。',
  ],
  faq: [
    { q: '血壓 120／80 是什麼意思？', a: '120 mmHg 是心室射血時動脈的最高壓力（收縮壓），80 mmHg 是舒張期動脈的最低壓力（舒張壓）。' },
    { q: '心跳變快時哪一段縮短最多？', a: '主要縮短的是舒張期，收縮期變化較小，所以心跳太快時心室來不及充血。' },
  ],
};

/* ═════════ 選修生物Ⅲ 3：氧合血紅素解離曲線 ═════════ */

const P50 = (v: Values) => (v.fetal ? 19 : v.act ? 34 : 27);
const sat = (P: number, p50: number) => Math.pow(P, 2.7) / (Math.pow(P, 2.7) + Math.pow(p50, 2.7));
const OD: Frame = { l: 60, r: 380, t: 30, b: 260, x0: 0, x1: 100, y0: 0, y1: 1 };

const oxygenCurve: ToolDef = {
  subject: '生物',
  slug: 'oxygen-hemoglobin-dissociation-curve-bohr-effect',
  title: '氧合血紅素解離曲線：組織越忙放越多氧',
  short: '拖動氧分壓看血紅素的飽和度，比較肺泡和組織的差距就是釋出的氧。運動時二氧化碳多、pH 低，曲線右移；胎兒血紅素左移。先猜再揭曉。',
  book: E3,
  chapter: '循環',
  track: TRACK,
  seoTitle: '氧合血紅素解離曲線互動圖解｜氧分壓與飽和度、波耳效應右移、胎兒血紅素左移',
  seoDescription:
    '拖動氧分壓，即時看血紅素與氧結合的飽和度；比較肺泡（約 100 mmHg）與組織（約 40 mmHg）的飽和度差就是釋放給組織的氧。二氧化碳增加、pH 下降、溫度上升使曲線右移，胎兒血紅素曲線左移。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '劇烈運動時，肌肉附近二氧化碳濃度上升、pH 下降。氧合血紅素解離曲線往哪邊移動？對肌肉有什麼好處？',
  guess: { prompt: '劇烈運動時，肌肉附近的解離曲線會？', options: ['往左移，血紅素抓氧更緊', '往右移，釋出更多氧', '不會移動', '整條變平'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'P', label: '氧分壓', min: 0, max: 100, step: 1, fmt: (n) => `${Math.round(n)} mmHg` },
    { key: 'act', label: '組織活動旺盛（CO₂ 多、pH 低、溫度高）', min: 0, max: 1, step: 1, kind: 'toggle' },
    { key: 'fetal', label: '胎兒血紅素', min: 0, max: 1, step: 1, kind: 'toggle' },
    rev,
  ],
  steps: [
    { title: 'S 形曲線', text: '氧分壓越高，血紅素結合的氧越多。在肺泡約 100 mmHg 時飽和度接近 98%。', values: { P: 100, act: 0, fetal: 0, rev: 0 } },
    { title: '到了組織', text: '組織的氧分壓約 40 mmHg，飽和度降到約 75%，中間的差距就是釋放給組織的氧。', values: { P: 40, act: 0, fetal: 0, rev: 0 } },
    { title: '先猜：劇烈運動', text: '打開組織活動旺盛之前先選答案。', values: { P: 40, act: 0, fetal: 0, rev: 0 } },
    { title: '波耳效應：右移', text: '二氧化碳增加、pH 下降、溫度上升，血紅素和氧的親和力降低，曲線右移。同樣在 40 mmHg，飽和度更低，放出更多氧給肌肉。', values: { P: 40, act: 1, fetal: 0, rev: 1 } },
    { title: '胎兒血紅素：左移', text: '胎兒血紅素和氧的親和力較高，曲線左移，能在胎盤從母體的血紅素搶到氧。', values: { P: 40, act: 0, fetal: 1, rev: 1 } },
  ],
  viewBox: [520, 300],
  render: (v) => {
    const p50 = P50(v);
    const showShift = v.rev === 1 || v.act === 0;
    const curve = (p: number) => polyline(Array.from({ length: 101 }, (_, i) => [X(OD, i), Y(OD, sat(i, p))] as [number, number]));
    const s = sat(v.P, showShift ? p50 : 27);
    const lung = sat(100, showShift ? p50 : 27);
    const tis = sat(40, showShift ? p50 : 27);
    return (
      <g>
        <Box F={OD} xs={[0, 20, 40, 60, 80, 100]} ys={[0, 0.25, 0.5, 0.75, 1]} xName="氧分壓（mmHg）" yName="血紅素飽和度" yFmt={(n) => `${n * 100}%`} />
        <rect x={r1(X(OD, 35))} y={OD.t} width={r1(X(OD, 45) - X(OD, 35))} height={OD.b - OD.t} fill={C.red} opacity={0.07} />
        <T x={X(OD, 40)} y={OD.b - 8} size={10} anchor="middle" color={C.red}>組織</T>
        <rect x={r1(X(OD, 95))} y={OD.t} width={r1(X(OD, 100) - X(OD, 95))} height={OD.b - OD.t} fill={C.blue} opacity={0.08} />
        <T x={X(OD, 97)} y={OD.b - 8} size={10} anchor="middle" color={C.blue}>肺泡</T>
        <polyline points={curve(27)} fill="none" stroke={C.navy} strokeWidth={p50 === 27 ? 3 : 1.4} opacity={p50 === 27 ? 1 : 0.4} />
        {p50 !== 27 && showShift && <polyline points={curve(p50)} fill="none" stroke={v.fetal ? C.green : C.red} strokeWidth={3} />}
        {/* 釋出量 */}
        <line x1={r1(X(OD, 40))} x2={r1(X(OD, 40))} y1={r1(Y(OD, tis))} y2={r1(Y(OD, lung))} stroke={C.accent} strokeWidth={5} opacity={0.6} />
        <line x1={r1(X(OD, 40))} x2={r1(X(OD, 100))} y1={r1(Y(OD, lung))} y2={r1(Y(OD, lung))} stroke={C.accent} strokeDasharray="3 3" />
        <circle cx={r1(X(OD, v.P))} cy={r1(Y(OD, s))} r={7} fill={C.accent} stroke="#fff" strokeWidth={2} />
        <g transform="translate(400 60)">
          <T x={0} y={0} size={12} bold>給組織的氧</T>
          <T x={0} y={22} size={11} color={C.axis}>肺泡飽和度</T>
          <T x={110} y={22} size={11} anchor="end">{`${fx(lung * 100, 0)}%`}</T>
          <T x={0} y={42} size={11} color={C.axis}>組織飽和度</T>
          <T x={110} y={42} size={11} anchor="end">{`${fx(tis * 100, 0)}%`}</T>
          <line x1={0} x2={110} y1={52} y2={52} stroke={C.grid} />
          <T x={0} y={72} size={12} color={C.accent} bold>釋出</T>
          <T x={110} y={72} size={13} anchor="end" color={C.accent} bold>{`${fx((lung - tis) * 100, 0)}%`}</T>
        </g>
      </g>
    );
  },
  readout: (v) => {
    const p50 = P50(v);
    const hide = v.rev === 0 && v.act === 1;
    return [
      { label: `${Math.round(v.P)} mmHg 的飽和度`, value: hide ? '先猜再揭曉' : `${fx(sat(v.P, p50) * 100, 1)}%`, strong: true },
      { label: '曲線位置', value: hide ? '—' : v.fetal ? '左移，親和力較高' : v.act ? '右移，親和力較低（波耳效應）' : '一般成人' },
      { label: '飽和度 50% 時的氧分壓', value: hide ? '—' : `約 ${p50} mmHg` },
    ];
  },
  onDrag: (px, py): Values | null => (px > OD.r + 10 || py > OD.b + 10 ? null : { P: Math.round(clamp(invX(OD, px), 0, 100)) }),
  dragHint: '在圖上左右拖改氧分壓',
  mistakes: [
    '以為曲線右移代表血紅素結合更多氧。右移是同樣氧分壓下飽和度較低，也就是比較容易放出氧。',
    '以為肺泡和組織都在曲線平坦段。肺泡在平坦段，氧分壓稍降影響不大；組織在陡峭段，氧分壓一點點變化就能放出大量氧。',
    '以為二氧化碳和氧競爭同一個位置。二氧化碳主要以碳酸氫根運送，它影響的是 pH 和血紅素的構形。',
  ],
  faq: [
    { q: '為什麼曲線是 S 形？', a: '血紅素有四個結合位，結合一個氧後構形改變，下一個氧更容易結合，這種協同作用讓曲線中段特別陡。' },
    { q: '一氧化碳中毒為什麼危險？', a: '一氧化碳和血紅素的親和力是氧的兩百多倍，佔住結合位，血液運氧能力大降，而且不容易放掉。' },
  ],
};

/* ═════════ 選修生物Ⅲ 4：血糖恆定 ═════════ */

const pulse = (t: number, tau: number) => (t <= 0 ? 0 : (t / tau) * Math.exp(1 - t / tau));
const glucose = (t: number, dm: boolean) => (dm ? 150 + 160 * pulse(t - 0.5, 1.4) : 90 + 55 * pulse(t - 0.5, 0.55) - 12 * clamp((t - 3) / 2.5, 0, 1));
const insulin = (t: number, dm: boolean) => (dm ? 3 : clamp((glucose(t - 0.1, false) - 85) * 0.9, 2, 60));
const glucagon = (t: number, dm: boolean) => clamp((88 - glucose(t, dm)) * 2.2, 2, 30) + (dm ? 8 : 0);
const BG: Frame = { l: 60, r: 340, t: 50, b: 250, x0: 0, x1: 6, y0: 0, y1: 320 };

const bloodSugar: ToolDef = {
  subject: '生物',
  slug: 'blood-glucose-insulin-glucagon-negative-feedback',
  title: '血糖恆定：胰島素和升糖素拔河',
  short: '吃完一餐按播放，看血糖、胰島素、升糖素六小時的變化。切換第一型糖尿病，看少了胰島素血糖為什麼降不下來。',
  book: E3,
  chapter: '內分泌與恆定',
  track: TRACK,
  seoTitle: '血糖恆定互動圖解｜胰島素、升糖素、負回饋、肝糖合成與分解、第一型糖尿病',
  seoDescription:
    '播放進食後六小時的血糖變化：血糖上升刺激胰島 β 細胞分泌胰島素，促進細胞吸收葡萄糖與肝臟合成肝糖；空腹血糖下降時 α 細胞分泌升糖素，促進肝糖分解。切換第一型糖尿病比較缺乏胰島素時的變化。老師可投影或嵌入上課使用。',
  question: '吃完飯一小時後血糖升高，身體分泌哪一種激素讓血糖下降？它作用在哪些器官？第一型糖尿病患者缺少的是什麼？',
  params: [
    { key: 't', label: '進食後經過時間（0.5 小時開始吃）', min: 0, max: 6, step: 0.05, play: 8, fmt: (n) => `${fx(n, 1)} 小時` },
    { key: 'dm', label: '第一型糖尿病（β 細胞被破壞）', min: 0, max: 1, step: 1, kind: 'toggle' },
  ],
  steps: [
    { title: '飯前', text: '空腹血糖約 90 mg/dL，胰島素和升糖素都維持在低量。', values: { t: 0.3, dm: 0 } },
    { title: '飯後血糖上升', text: '吃下的澱粉分解成葡萄糖吸收進血液，血糖升高。胰臟胰島的 β 細胞偵測到，分泌胰島素。', values: { t: 1, dm: 0 } },
    { title: '胰島素降血糖', text: '胰島素促進肌肉、脂肪細胞吸收葡萄糖，肝臟和肌肉把葡萄糖合成肝糖儲存，血糖回到正常，這是負回饋。', values: { t: 2.5, dm: 0 } },
    { title: '空腹：升糖素', text: '隔了幾個小時血糖偏低，α 細胞分泌升糖素，促進肝糖分解成葡萄糖釋入血液，血糖回升。', values: { t: 6, dm: 0 } },
    { title: '第一型糖尿病', text: 'β 細胞被自身免疫破壞，幾乎沒有胰島素。飯後血糖飆高又降不下來，超過腎臟再吸收的能力時，尿中出現葡萄糖。', values: { t: 2.5, dm: 1 } },
  ],
  viewBox: [520, 300],
  render: (v) => {
    const dm = v.dm === 1;
    const tt = v.t;
    const ln = (f: (t: number, d: boolean) => number, k: number) => polyline(Array.from({ length: Math.max(2, Math.round(tt * 20) + 1) }, (_, i) => [X(BG, i / 20), Y(BG, f(i / 20, dm) * k)] as [number, number]));
    const g = glucose(tt, dm);
    const ins = insulin(tt, dm);
    const gcg = glucagon(tt, dm);
    return (
      <g>
        <Box F={BG} xs={[0, 1, 2, 3, 4, 5, 6]} ys={[0, 90, 180, 270]} xName="時間（小時）" yName="血糖（mg/dL）" />
        <rect x={BG.l} y={r1(Y(BG, 110))} width={BG.r - BG.l} height={r1(Y(BG, 70) - Y(BG, 110))} fill={C.green} opacity={0.08} />
        <line x1={BG.l} x2={BG.r} y1={r1(Y(BG, 180))} y2={r1(Y(BG, 180))} stroke={C.red} strokeDasharray="4 4" />
        <T x={BG.r} y={Y(BG, 180) - 5} size={10} anchor="end" color={C.red}>約 180 以上尿中出現葡萄糖</T>
        <polyline points={ln(glucose, 1)} fill="none" stroke={C.blue} strokeWidth={3} />
        <polyline points={ln(insulin, 4)} fill="none" stroke={C.accent} strokeWidth={2} />
        <polyline points={ln(glucagon, 4)} fill="none" stroke={C.green} strokeWidth={2} />
        <circle cx={r1(X(BG, tt))} cy={r1(Y(BG, g))} r={6} fill={C.blue} stroke="#fff" strokeWidth={2} />
        <T x={BG.l + 6} y={14} size={10} color={C.blue}>— 血糖</T>
        <T x={BG.l + 60} y={14} size={10} color={C.accent}>— 胰島素（相對）</T>
        <T x={BG.l + 160} y={14} size={10} color={C.green}>— 升糖素（相對）</T>
        {/* 器官 */}
        <g transform="translate(370 40)">
          <path d="M 0 30 Q 40 0 110 20 Q 120 50 60 60 Q 10 60 0 30 Z" fill="#e7b48a" stroke="#a0522d" />
          <T x={55} y={40} size={11} anchor="middle">胰臟（胰島）</T>
          <circle cx={30} cy={80} r={r1(6 + ins / 6)} fill={C.accent} opacity={dm ? 0.2 : 0.85} />
          <T x={30} y={115} size={10} anchor="middle" color={C.accent}>{dm ? 'β 細胞受損' : 'β：胰島素'}</T>
          <circle cx={90} cy={80} r={r1(6 + gcg / 4)} fill={C.green} opacity={0.85} />
          <T x={90} y={115} size={10} anchor="middle" color={C.green}>α：升糖素</T>
          <path d="M 0 160 Q 60 130 120 160 Q 110 200 40 200 Q 0 195 0 160 Z" fill="#9b4a3a" />
          <T x={60} y={178} size={11} anchor="middle" color="#fff">肝臟</T>
          <T x={60} y={225} size={11} anchor="middle" bold color={ins * 4 > gcg * 4 + 10 && !dm ? C.accent : gcg > 10 ? C.green : C.axis}>
            {dm ? '肝糖不易合成' : ins > gcg + 3 ? '葡萄糖 → 肝糖' : gcg > ins + 3 ? '肝糖 → 葡萄糖' : '大致平衡'}
          </T>
        </g>
      </g>
    );
  },
  readout: (v) => {
    const dm = v.dm === 1;
    const g = glucose(v.t, dm);
    return [
      { label: '血糖', value: `${fx(g, 0)} mg/dL${g > 180 ? '（尿中可能出現葡萄糖）' : ''}`, strong: true },
      { label: '主要作用的激素', value: dm ? '幾乎沒有胰島素，升糖素反而偏高' : insulin(v.t, false) > glucagon(v.t, false) + 3 ? '胰島素：降血糖' : glucagon(v.t, false) > insulin(v.t, false) + 3 ? '升糖素：升血糖' : '兩者都低，大致平衡' },
    ];
  },
  mistakes: [
    '以為胰島素把葡萄糖分解掉。胰島素是促進細胞吸收葡萄糖、合成肝糖和脂肪，不是直接分解它。',
    '把升糖素和肝糖搞混。升糖素是激素，肝糖是儲存在肝臟和肌肉的多醣。',
    '以為第二型糖尿病也是缺胰島素。第二型多半是細胞對胰島素反應變差（阻抗），早期胰島素可能還偏高。',
  ],
  faq: [
    { q: '還有哪些激素能升血糖？', a: '腎上腺素、糖皮質素（皮質醇）、生長激素也會使血糖上升。降血糖的激素只有胰島素一種。' },
    { q: '肌肉裡的肝糖能直接補血糖嗎？', a: '不能。肌肉缺少把葡萄糖從細胞釋放出來的酵素，肌肝糖只給肌肉自己用，補血糖靠的是肝糖。' },
  ],
};

/* ═════════ 選修生物Ⅲ 5：初次與二次免疫反應 ═════════ */

const resp = (d: number, lag: number, peak: number, rise: number, fall: number) => {
  if (d <= lag) return 0.01;
  const x = d - lag;
  const up = Math.min(1, x / rise);
  const down = x > rise ? Math.exp(-(x - rise) / fall) : 1;
  return Math.max(0.01, peak * up * up * down);
};
const antiA = (d: number, same: boolean) => resp(d, 5, 1, 8, 12) + (same && d > 30 ? resp(d - 30, 2, 100, 5, 40) : 0);
const antiB = (d: number, same: boolean) => (!same && d > 30 ? resp(d - 30, 5, 1, 8, 12) : 0.01);
const IM: Frame = { l: 60, r: 400, t: 30, b: 250, x0: 0, x1: 60, y0: -2, y1: 2.3 };
const lg = (y: number) => Math.log10(Math.max(0.01, y));

const immunity: ToolDef = {
  subject: '生物',
  slug: 'primary-secondary-immune-response-antibody-memory-cell',
  title: '初次與二次免疫反應：記憶細胞的威力',
  short: '第 0 天打第一針，第 30 天打第二針。按播放看抗體濃度，同一種抗原第二次又快又多；換成另一種抗原就從頭來過。先猜再揭曉。',
  book: E3,
  chapter: '免疫',
  track: TRACK,
  seoTitle: '初次與二次免疫反應互動圖解｜抗體濃度、潛伏期、記憶細胞、疫苗為什麼要打第二劑',
  seoDescription:
    '播放兩次注射抗原後的抗體濃度（對數刻度）：初次反應潛伏期較長、抗體量少；同一抗原再次進入時，記憶細胞迅速增殖分化，二次反應又快又多又持久。換成不同抗原則只有初次反應。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '第 0 天注射抗原甲，第 30 天再注射抗原甲。第二次產生的抗體，和第一次相比有什麼不同？如果第 30 天注射的是抗原乙呢？',
  guess: { prompt: '第 30 天再打同一種抗原，抗體會？', options: ['和第一次一樣慢、一樣少', '更快出現、量多很多', '不再產生抗體', '比第一次更慢'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'd', label: '天數', min: 0, max: 60, step: 0.5, play: 8, fmt: (n) => `第 ${Math.round(n)} 天` },
    { key: 'same', label: '第二針打同一種抗原（關掉 = 換另一種）', min: 0, max: 1, step: 1, kind: 'toggle' },
    rev,
  ],
  steps: [
    { title: '初次反應', text: '第 0 天抗原甲進入，要先經過辨識、活化、B 細胞增殖分化，約一週後抗體才明顯上升，量也不多。', values: { d: 25, same: 1, rev: 0 } },
    { title: '先猜：第二針', text: '第 30 天再打一次抗原甲，先選答案再按播放。', values: { d: 30, same: 1, rev: 0 } },
    { title: '二次反應', text: '初次反應留下了記憶細胞，再遇到同一抗原時迅速增殖分化成漿細胞，潛伏期短、抗體量多上百倍、維持更久。圖的縱軸是對數刻度。', values: { d: 60, same: 1, rev: 1 } },
    { title: '換一種抗原', text: '第 30 天打的是抗原乙，沒有對應的記憶細胞，只會出現另一個初次反應。記憶是有專一性的。', values: { d: 60, same: 0, rev: 1 } },
  ],
  viewBox: [520, 300],
  render: (v) => {
    const same = v.same === 1;
    const hide = v.rev === 0 && v.d > 30;
    const N = Math.round((hide ? 30 : v.d) * 2);
    const ptsA = Array.from({ length: N + 1 }, (_, i) => [X(IM, i / 2), Y(IM, lg(antiA(i / 2, same)))] as [number, number]);
    const ptsB = Array.from({ length: N + 1 }, (_, i) => [X(IM, i / 2), Y(IM, lg(antiB(i / 2, same)))] as [number, number]);
    return (
      <g>
        <Box F={IM} xs={[0, 10, 20, 30, 40, 50, 60]} ys={[-2, -1, 0, 1, 2]} xName="天數" yName="抗體濃度（相對，對數刻度）" yFmt={(n) => (n === 0 ? '1' : n > 0 ? `${Math.pow(10, n)}` : `${fx(Math.pow(10, n), 2)}`)} />
        {[0, 30].map((d, i) => (
          <g key={d}>
            <Arrow x1={X(IM, d)} y1={IM.b + 40} x2={X(IM, d)} y2={IM.b + 18} col={C.red} w={2} />
            <T x={X(IM, d) + 6} y={IM.b + 42} size={10} color={C.red}>{i === 0 ? '抗原甲' : same ? '抗原甲' : '抗原乙'}</T>
          </g>
        ))}
        {N > 0 && <polyline points={polyline(ptsA)} fill="none" stroke={C.blue} strokeWidth={3} />}
        {N > 60 && !same && <polyline points={polyline(ptsB.slice(60))} fill="none" stroke={C.accent} strokeWidth={3} />}
        {hide && <T x={X(IM, 45)} y={Y(IM, 0.5)} size={18} bold anchor="middle">？</T>}
        <T x={IM.r + 8} y={IM.t + 20} size={11} color={C.blue}>對抗原甲的抗體</T>
        {!same && <T x={IM.r + 8} y={IM.t + 38} size={11} color={C.accent}>對抗原乙的抗體</T>}
        {/* 記憶細胞 */}
        <g transform="translate(420 150)">
          <T x={0} y={0} size={11} bold>記憶細胞（甲）</T>
          {Array.from({ length: v.d > 10 ? 6 : 0 }, (_, i) => (
            <circle key={i} cx={10 + (i % 3) * 22} cy={20 + Math.floor(i / 3) * 22} r={8} fill="#8e3b8a" opacity={0.75} />
          ))}
          {v.d <= 10 && <T x={0} y={24} size={10} color={C.muted}>尚未形成</T>}
        </g>
      </g>
    );
  },
  readout: (v) => {
    const same = v.same === 1;
    const hide = v.rev === 0 && v.d > 30;
    const a = antiA(v.d, same);
    const b = antiB(v.d, same);
    return [
      { label: '對抗原甲的抗體', value: hide ? '先猜再揭曉' : `${fx(a, 2)}（初次高峰為 1）`, strong: true },
      { label: '對抗原乙的抗體', value: same ? '沒有注射抗原乙' : hide ? '—' : fx(b, 2) },
      { label: '二次反應特色', value: v.rev ? '潛伏期短、量多、持久，來自記憶細胞' : '先猜再揭曉' },
    ];
  },
  onDrag: (px, py): Values | null => (px > IM.r + 10 || py > IM.b + 10 ? null : { d: Math.round(clamp(invX(IM, px), 0, 60) * 2) / 2 }),
  dragHint: '在圖上左右拖改天數，或按播放',
  mistakes: [
    '以為抗體本身會一直留著提供保護。抗體會逐漸被分解，長期保護靠的是記憶細胞。',
    '以為記憶細胞對所有病原都有效。記憶細胞具有專一性，只對當初那種抗原反應快。',
    '以為二次反應只是抗體多一點。差別在於潛伏期更短、峰值高上百倍、維持時間也更長。',
  ],
  faq: [
    { q: '疫苗為什麼常要打兩劑以上？', a: '第一劑引起初次反應並形成記憶細胞，之後的追加劑引起二次反應，讓抗體量和記憶細胞數更高、保護更久。' },
    { q: '打抗血清和打疫苗差在哪？', a: '抗血清直接給抗體，立即有效但不會形成記憶細胞，屬於被動免疫；疫苗讓身體自己產生抗體與記憶細胞，屬於主動免疫。' },
  ],
};

/* ═════════ 選修生物Ⅳ 1：哈溫平衡 ═════════ */

const HW: Frame = { l: 60, r: 330, t: 30, b: 250, x0: 0, x1: 1, y0: 0, y1: 1 };

const hardyWeinberg: ToolDef = {
  subject: '生物',
  slug: 'hardy-weinberg-equilibrium-allele-genotype-frequency',
  title: '哈溫平衡：從隱性患者比例推算帶因者',
  short: '拖動隱性等位基因頻率 q，三條曲線同步畫出 AA、Aa、aa 的比例。把 q 拉到 0.01，看看罕見隱性疾病的帶因者其實有多常見。先猜再揭曉。',
  book: E4,
  chapter: '演化',
  track: TRACK,
  seoTitle: '哈溫平衡互動圖解｜p² + 2pq + q² = 1、等位基因頻率、基因型頻率、隱性疾病帶因者比例',
  seoDescription:
    '拖動隱性等位基因頻率 q，即時看到哈溫平衡下 AA（p²）、Aa（2pq）、aa（q²）三種基因型頻率曲線。從隱性疾病發生率推算 q 與帶因者比例，理解罕見疾病的帶因者遠比患者多。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '某體染色體隱性遺傳疾病在族群中的發生率是萬分之一，族群符合哈溫平衡。帶因者（Aa）大約占多少？',
  guess: { prompt: '患者占萬分之一，帶因者大約占？', options: ['萬分之二', '千分之一', '約五十分之一', '約二分之一'], answer: 2, reveal: 'rev' },
  params: [
    { key: 'q', label: '隱性等位基因 a 的頻率 q', min: 0, max: 1, step: 0.01, fmt: (n) => fx(n, 2) },
    rev,
  ],
  steps: [
    { title: 'p + q = 1', text: 'A 的頻率是 p、a 的頻率是 q。精卵隨機結合，AA 是 p²、Aa 是 2pq、aa 是 q²，加起來等於 1。', values: { q: 0.3, rev: 1 } },
    { title: 'q = 0.5 時', text: 'AA：Aa：aa = 0.25：0.5：0.25，異型合子 Aa 在 q = 0.5 時最多，占一半。', values: { q: 0.5, rev: 1 } },
    { title: '先猜：萬分之一', text: '患者 aa 占萬分之一，也就是 q² = 0.0001。先選帶因者的比例。', values: { q: 0.01, rev: 0 } },
    { title: '帶因者約 1／50', text: 'q = 0.01、p = 0.99，帶因者 2pq ≈ 0.0198，約五十分之一，是患者的將近兩百倍。隱性的有害基因大多藏在帶因者身上。', values: { q: 0.01, rev: 1 } },
  ],
  viewBox: [520, 300],
  render: (v) => {
    const q = v.q;
    const p = 1 - q;
    const f = [p * p, 2 * p * q, q * q];
    const cols = [C.blue, C.accent, C.red];
    const names = ['AA（p²）', 'Aa（2pq）', 'aa（q²）'];
    const fns = [(x: number) => (1 - x) * (1 - x), (x: number) => 2 * x * (1 - x), (x: number) => x * x];
    return (
      <g>
        <Box F={HW} xs={[0, 0.25, 0.5, 0.75, 1]} ys={[0, 0.5, 1]} xName="q（a 的頻率）" yName="基因型頻率" />
        {fns.map((fn, k) => (
          <polyline key={k} points={polyline(Array.from({ length: 101 }, (_, i) => [X(HW, i / 100), Y(HW, fn(i / 100))] as [number, number]))} fill="none" stroke={cols[k]} strokeWidth={2.5} />
        ))}
        <line x1={r1(X(HW, q))} x2={r1(X(HW, q))} y1={HW.t} y2={HW.b} stroke={C.navy} strokeDasharray="4 3" />
        {f.map((y, k) => (
          <circle key={k} cx={r1(X(HW, q))} cy={r1(Y(HW, y))} r={6} fill={cols[k]} stroke="#fff" strokeWidth={2} />
        ))}
        <circle cx={r1(X(HW, q))} cy={HW.b} r={9} fill={C.accent} stroke="#fff" strokeWidth={2} />
        {/* 長條 */}
        <g transform="translate(370 40)">
          {f.map((y, k) => (
            <g key={k}>
              <T x={0} y={k * 70} size={12} color={cols[k]} bold>{names[k]}</T>
              <rect x={0} y={k * 70 + 8} width={130} height={20} rx={4} fill={C.grid} />
              <rect x={0} y={k * 70 + 8} width={r1(y * 130)} height={20} rx={4} fill={cols[k]} />
              <T x={0} y={k * 70 + 46} size={12}>{k === 1 && v.rev === 0 ? '？' : y < 0.01 && y > 0 ? `${fx(y, 4)}（約 1／${Math.round(1 / y)}）` : fx(y, 4)}</T>
            </g>
          ))}
        </g>
      </g>
    );
  },
  readout: (v) => {
    const q = v.q;
    const p = 1 - q;
    return [
      { label: 'p、q', value: `p = ${fx(p, 2)}、q = ${fx(q, 2)}` },
      { label: '帶因者 Aa（2pq）', value: v.rev ? `${fx(2 * p * q, 4)}${q > 0 && q < 0.1 ? `，約 1／${Math.round(1 / (2 * p * q))}` : ''}` : '先猜再揭曉', strong: true },
      { label: '帶因者是患者的', value: q > 0 && v.rev ? `${fx((2 * p * q) / (q * q), 1)} 倍` : '—' },
    ];
  },
  onDrag: (px, py): Values | null => (px > HW.r + 10 || py > HW.b + 20 ? null : { q: Math.round(clamp(invX(HW, px), 0, 1) * 100) / 100 }),
  dragHint: '在圖上左右拖改 q',
  mistakes: [
    '把 q² 當成 q。患者比例是 q²，要開根號才是等位基因頻率，萬分之一的 q 是 0.01，不是 0.0001。',
    '以為顯性性狀在族群裡一定比較多。顯隱性只決定 Aa 表現哪一型，等位基因頻率可以很低，例如多指症。',
    '以為哈溫平衡在任何族群都成立。它需要族群夠大、隨機交配、沒有突變、沒有遷移、沒有天擇。',
  ],
  faq: [
    { q: '哈溫平衡有什麼用？', a: '它是「族群沒有演化」的基準。實際測得的頻率若偏離它，就表示有天擇、遷移、非隨機交配或遺傳漂變在作用。' },
    { q: '性聯隱性的情況要怎麼算？', a: '男性只有一個 X，男性患者比例直接等於 q；女性要兩個隱性才患病，比例是 q²，所以紅綠色盲男性遠多於女性。' },
  ],
};

/* ═════════ 選修生物Ⅳ 2：遺傳漂變 ═════════ */

const SIZES = [10, 50, 500];
const driftCache = new Map<string, number[][]>();
function driftRuns(Ni: number, seed: number) {
  const key = `${Ni}-${seed}`;
  const hit = driftCache.get(key);
  if (hit) return hit;
  const N = SIZES[Ni];
  const R = rng(seed * 7919 + Ni * 104729 + 1);
  const runs = Array.from({ length: 5 }, () => {
    let p = 0.5;
    const out = [p];
    for (let g = 1; g <= 100; g++) {
      if (p > 0 && p < 1) {
        let c = 0;
        for (let k = 0; k < 2 * N; k++) if (R() < p) c++;
        p = c / (2 * N);
      }
      out.push(p);
    }
    return out;
  });
  driftCache.set(key, runs);
  return runs;
}
const DR: Frame = { l: 60, r: 500, t: 30, b: 250, x0: 0, x1: 100, y0: 0, y1: 1 };
const RUNCOL = [C.blue, C.red, C.green, C.accent, '#8e3b8a'];

const drift: ToolDef = {
  subject: '生物',
  slug: 'genetic-drift-population-size-fixation',
  title: '遺傳漂變：小族群靠運氣',
  short: '五個族群從同樣的 A 頻率 0.5 出發，按播放跑 100 代。族群越小頻率亂跳越厲害，很快就固定或消失；換一組亂數再跑一次看看。',
  book: E4,
  chapter: '演化',
  track: TRACK,
  seoTitle: '遺傳漂變互動圖解｜族群大小、等位基因頻率隨機變動、固定與消失、瓶頸效應',
  seoDescription:
    '模擬五個族群在沒有天擇的情況下，等位基因頻率每代隨機抽樣變動。族群只有 10 個個體時，幾十代內就會固定或消失；500 個個體時頻率變化很小。換一組亂數重跑，理解遺傳漂變的隨機性與瓶頸效應、創始者效應。老師可投影或嵌入上課使用。',
  question: '兩個族群都沒有天擇、突變和遷移，一個有 10 個個體，一個有 500 個。經過 50 代，哪一個族群的等位基因頻率比較可能大幅改變？',
  params: [
    { key: 'g', label: '世代', min: 0, max: 100, step: 1, play: 8, fmt: (n) => `${Math.round(n)} 代` },
    { key: 'N', label: '族群大小', min: 0, max: 2, step: 1, smooth: false, ticks: [0, 1, 2], tickLabel: (n) => `${SIZES[n]} 個`, fmt: (n) => `${SIZES[Math.round(n)]} 個個體` },
    { key: 'seed', label: '換一組亂數', min: 1, max: 20, step: 1, smooth: false, fmt: (n) => `第 ${Math.round(n)} 組` },
  ],
  steps: [
    { title: '小族群', text: '每個族群只有 10 個個體，下一代的等位基因是從這一代隨機抽出來的。按播放，頻率上上下下，很快就有族群固定在 1 或消失到 0。', values: { g: 100, N: 0, seed: 1 } },
    { title: '大族群', text: '換成 500 個個體，每一代的隨機誤差小很多，曲線變化平緩，100 代後五個族群都還沒固定或消失。', values: { g: 100, N: 2, seed: 1 } },
    { title: '換一組亂數', text: '同樣 10 個個體，換一組亂數，哪個族群固定、哪個消失完全不同。漂變沒有方向，也和性狀好壞無關。', values: { g: 100, N: 0, seed: 7 } },
  ],
  viewBox: [520, 300],
  render: (v) => {
    const runs = driftRuns(Math.round(v.N), Math.round(v.seed));
    const g = Math.round(v.g);
    return (
      <g>
        <Box F={DR} xs={[0, 20, 40, 60, 80, 100]} ys={[0, 0.5, 1]} xName="世代" yName="A 的頻率" />
        {runs.map((r, k) => (
          <g key={k}>
            <polyline points={polyline(r.slice(0, g + 1).map((y, x) => [X(DR, x), Y(DR, y)] as [number, number]))} fill="none" stroke={RUNCOL[k]} strokeWidth={2} />
            <circle cx={r1(X(DR, g))} cy={r1(Y(DR, r[g]))} r={4} fill={RUNCOL[k]} />
          </g>
        ))}
      </g>
    );
  },
  readout: (v) => {
    const runs = driftRuns(Math.round(v.N), Math.round(v.seed));
    const g = Math.round(v.g);
    const fixed = runs.filter((r) => r[g] === 1).length;
    const lost = runs.filter((r) => r[g] === 0).length;
    return [
      { label: `第 ${g} 代`, value: `5 個族群中 ${fixed} 個固定、${lost} 個消失`, strong: true },
      { label: '目前頻率', value: runs.map((r) => fx(r[g], 2)).join('、') },
    ];
  },
  onDrag: (px, py): Values | null => (py > DR.b + 10 ? null : { g: Math.round(clamp(invX(DR, px), 0, 100)) }),
  dragHint: '在圖上左右拖改世代，或按播放',
  mistakes: [
    '以為遺傳漂變會讓有利的等位基因變多。漂變純粹是隨機抽樣誤差，有利、有害、中性都可能被固定或消失。',
    '以為大族群就完全沒有漂變。大族群仍有漂變，只是每代的變動很小。',
    '把遺傳漂變和基因交流（遷移）搞混。遷移是個體在族群間移動帶來新的等位基因，漂變發生在族群內部。',
  ],
  faq: [
    { q: '瓶頸效應是什麼？', a: '族群因天災等原因數量驟減，存活個體的等位基因頻率可能和原本很不一樣，之後族群就算恢復，遺傳多樣性也降低了。' },
    { q: '創始者效應是什麼？', a: '少數個體遷到新地方建立族群，新族群的等位基因頻率只反映那幾個創始者，某些罕見疾病因此在島嶼族群特別常見。' },
  ],
};

/* ═════════ 選修生物Ⅳ 3：族群成長（指數與邏輯斯諦） ═════════ */

const N0 = 10;
const logi = (t: number, r: number, K: number) => K / (1 + ((K - N0) / N0) * Math.exp(-r * t));
const expo = (t: number, r: number) => N0 * Math.exp(r * t);
const PG: Frame = { l: 60, r: 330, t: 30, b: 250, x0: 0, x1: 40, y0: 0, y1: 1200 };

const growth: ToolDef = {
  subject: '生物',
  slug: 'population-growth-exponential-logistic-carrying-capacity',
  title: '族群成長：J 形和 S 形曲線',
  short: '調整內在成長率 r 和負荷量 K，按播放看族群怎麼長。資源無限是 J 形，有限是 S 形，族群在 K 的一半時增加得最快。',
  book: E4,
  chapter: '生態',
  track: TRACK,
  seoTitle: '族群成長互動圖解｜指數成長 J 形曲線、邏輯斯諦成長 S 形曲線、負荷量 K、K／2 成長最快',
  seoDescription:
    '調整內在成長率與環境負荷量，播放族群數量隨時間的變化：資源無限時指數成長呈 J 形；資源有限時邏輯斯諦成長呈 S 形，趨近負荷量 K，族群在 K／2 時成長速率最大。老師可投影或嵌入上課使用。',
  question: '某魚類族群的負荷量是 1000 尾。為了長期每年捕撈最多，應該讓族群維持在大約多少尾？',
  params: [
    { key: 't', label: '時間', min: 0, max: 40, step: 0.2, play: 8, fmt: (n) => fx(n, 1) },
    { key: 'r', label: '內在成長率 r', min: 0.1, max: 0.8, step: 0.05, fmt: (n) => fx(n, 2) },
    { key: 'K', label: '負荷量 K', min: 200, max: 1000, step: 50, fmt: (n) => `${Math.round(n)}` },
    { key: 'ex', label: '資源無限（指數成長）', min: 0, max: 1, step: 1, kind: 'toggle' },
  ],
  steps: [
    { title: 'S 形曲線', text: '一開始個體少、資源多，族群增加得越來越快；接近負荷量 K 時，食物、空間不足，出生率下降、死亡率上升，曲線變平。', values: { t: 40, r: 0.3, K: 800, ex: 0 } },
    { title: 'K／2 成長最快', text: '族群在 K 的一半時，每單位時間增加的個體數最多。漁業常把族群維持在這附近，捕撈量能長期最大。', values: { t: 14.6, r: 0.3, K: 800, ex: 0 } },
    { title: 'J 形曲線', text: '假設資源無限、沒有天敵，族群呈指數成長，一路往上衝。現實中只在剛進入新環境的短期內可能出現。', values: { t: 18, r: 0.3, K: 800, ex: 1 } },
    { title: 'r 大，衝得快', text: '內在成長率大，族群更快到達 K，但 K 由環境決定，r 再大也不會超過它。', values: { t: 40, r: 0.7, K: 800, ex: 0 } },
  ],
  viewBox: [520, 300],
  render: (v) => {
    const f = (t: number) => (v.ex ? expo(t, v.r) : logi(t, v.r, v.K));
    const pts = Array.from({ length: 201 }, (_, i) => [i / 5, f(i / 5)] as [number, number]).filter(([t, n]) => t <= v.t + 1e-6 && n <= 1250);
    const N = f(v.t);
    const dN = v.ex ? v.r * N : v.r * N * (1 - N / v.K);
    const dg = (n: number) => v.r * n * (1 - n / v.K);
    const max = (v.r * v.K) / 4;
    return (
      <g>
        <Box F={PG} xs={[0, 10, 20, 30, 40]} ys={[0, 400, 800, 1200]} xName="時間" yName="族群數量 N" />
        {!v.ex && <line x1={PG.l} x2={PG.r} y1={r1(Y(PG, v.K))} y2={r1(Y(PG, v.K))} stroke={C.red} strokeDasharray="5 4" />}
        {!v.ex && <T x={PG.r} y={Y(PG, v.K) - 5} size={10} anchor="end" color={C.red}>負荷量 K</T>}
        {!v.ex && <line x1={PG.l} x2={PG.r} y1={r1(Y(PG, v.K / 2))} y2={r1(Y(PG, v.K / 2))} stroke={C.muted} strokeDasharray="2 4" />}
        {!v.ex && <T x={PG.r} y={Y(PG, v.K / 2) - 5} size={10} anchor="end" color={C.muted}>K／2</T>}
        <polyline points={polyline(pts.map(([t, n]) => [X(PG, t), Y(PG, n)]))} fill="none" stroke={v.ex ? C.red : C.blue} strokeWidth={3} />
        {N <= 1250 && <circle cx={r1(X(PG, v.t))} cy={r1(Y(PG, N))} r={6} fill={C.accent} stroke="#fff" strokeWidth={2} />}
        {/* 右邊：成長速率對 N */}
        <g>
          <T x={370} y={40} size={12} bold>成長速率對族群數量</T>
          <line x1={370} x2={505} y1={240} y2={240} stroke={C.axis} />
          <line x1={370} x2={370} y1={60} y2={240} stroke={C.axis} />
          {!v.ex && (
            <polyline points={polyline(Array.from({ length: 51 }, (_, i) => [370 + (i / 50) * 130, 240 - (dg((i / 50) * v.K) / Math.max(max, 1)) * 160] as [number, number]))} fill="none" stroke={C.blue} strokeWidth={2} />
          )}
          {v.ex && <line x1={370} y1={240} x2={500} y2={70} stroke={C.red} strokeWidth={2} />}
          {!v.ex && <circle cx={r1(370 + (N / v.K) * 130)} cy={r1(240 - (dN / Math.max(max, 1)) * 160)} r={5} fill={C.accent} />}
          <T x={437} y={258} size={10} anchor="middle" color={C.axis}>{v.ex ? 'N' : 'N（0 到 K）'}</T>
        </g>
      </g>
    );
  },
  readout: (v) => {
    const N = v.ex ? expo(v.t, v.r) : logi(v.t, v.r, v.K);
    const dN = v.ex ? v.r * N : v.r * N * (1 - N / v.K);
    return [
      { label: '族群數量', value: N > 99999 ? '超過十萬' : fx(N, 0), strong: true },
      { label: '每單位時間增加', value: N > 99999 ? '—' : fx(dN, 1) },
      { label: '成長最快的時候', value: v.ex ? '指數成長沒有最高點，越多長越快' : `N = K／2 = ${Math.round(v.K / 2)} 時，速率 ${fx((v.r * v.K) / 4, 1)}` },
    ];
  },
  onDrag: (px, py): Values | null => (px > PG.r + 10 || py > PG.b + 10 ? null : { t: Math.round(clamp(invX(PG, px), 0, 40) * 5) / 5 }),
  dragHint: '在左圖左右拖改時間，或按播放',
  mistakes: [
    '以為族群數量越多增加得越快。邏輯斯諦成長中，接近 K 時增加速度趨近零，K／2 時最快。',
    '以為負荷量固定不變。食物、棲地、天敵改變時，K 也會跟著改變。',
    '把 r 和 K 搞混。r 是理想狀況下每個個體的增加速率，由物種決定；K 是環境最多能養活的個體數，由環境決定。',
  ],
  faq: [
    { q: '現實中族群會停在 K 嗎？', a: '多半在 K 附近上下波動，因為出生、死亡的反應有時間延遲，環境本身也在變。' },
    { q: '外來種為什麼常爆發？', a: '新環境裡缺少天敵和競爭者，短期內接近指數成長，直到資源受限或天敵出現才趨緩。' },
  ],
};

/* ═════════ 選修生物Ⅳ 4：捕食者與獵物的族群週期 ═════════ */

const lvCache = new Map<string, [number, number][]>();
function lvRun(a: number, c: number) {
  const key = `${a}-${c}`;
  const hit = lvCache.get(key);
  if (hit) return hit;
  const b = 0.02;
  const d = 0.01;
  let H = (0.6 * c) / d;
  let P = (0.6 * a) / b;
  const out: [number, number][] = [[H, P]];
  const dt = 0.01;
  const f = (h: number, p: number) => [a * h - b * h * p, d * h * p - c * p];
  for (let i = 1; i <= 6000; i++) {
    const [k1h, k1p] = f(H, P);
    const [k2h, k2p] = f(H + (k1h * dt) / 2, P + (k1p * dt) / 2);
    const [k3h, k3p] = f(H + (k2h * dt) / 2, P + (k2p * dt) / 2);
    const [k4h, k4p] = f(H + k3h * dt, P + k3p * dt);
    H += ((k1h + 2 * k2h + 2 * k3h + k4h) * dt) / 6;
    P += ((k1p + 2 * k2p + 2 * k3p + k4p) * dt) / 6;
    if (i % 10 === 0) out.push([H, P]);
  }
  lvCache.set(key, out);
  return out;
}
const LV: Frame = { l: 50, r: 330, t: 30, b: 250, x0: 0, x1: 60, y0: 0, y1: 150 };
const PP: Frame = { l: 380, r: 505, t: 60, b: 230, x0: 0, x1: 150, y0: 0, y1: 50 };

const predatorPrey: ToolDef = {
  subject: '生物',
  slug: 'predator-prey-population-cycle-lotka-volterra',
  title: '捕食者與獵物：一前一後的族群週期',
  short: '按播放看兔子和狐狸的數量此起彼落，狐狸的高峰總是落後兔子。右邊同步畫兩者的關係，繞成一個圈。調整出生率和死亡率看週期怎麼變。',
  book: E4,
  chapter: '生態',
  track: TRACK,
  seoTitle: '捕食者與獵物族群週期互動圖解｜雪兔與山貓、族群波動、捕食者高峰落後獵物',
  seoDescription:
    '播放捕食者與獵物的族群數量變化：獵物增加使捕食者跟著增加，捕食者多了獵物減少，捕食者再因食物不足減少，形成週期，捕食者的高峰落後獵物。右側同步畫出兩者數量的相圖。老師可投影或嵌入上課使用。',
  question: '在捕食者與獵物的族群週期中，捕食者數量的高峰為什麼總是比獵物晚出現？',
  params: [
    { key: 't', label: '時間', min: 0, max: 60, step: 0.1, play: 10, fmt: (n) => fx(n, 1) },
    { key: 'a', label: '獵物出生率', min: 0.3, max: 0.8, step: 0.05, fmt: (n) => fx(n, 2) },
    { key: 'c', label: '捕食者死亡率', min: 0.3, max: 0.8, step: 0.05, fmt: (n) => fx(n, 2) },
  ],
  steps: [
    { title: '獵物先增加', text: '一開始捕食者少，獵物大量繁殖。按播放看藍線（獵物）先往上衝。', values: { t: 6, a: 0.5, c: 0.5 } },
    { title: '捕食者跟上', text: '食物變多，捕食者存活和繁殖增加。捕食者多了，獵物被吃得比生得快，開始下降。', values: { t: 12, a: 0.5, c: 0.5 } },
    { title: '一前一後', text: '獵物少了，捕食者餓死增加也跟著下降；捕食者少了，獵物又回升。捕食者的高峰總是落後獵物一段時間。', values: { t: 40, a: 0.5, c: 0.5 } },
    { title: '相圖繞圈', text: '右圖橫軸是獵物、縱軸是捕食者，兩者數量的變化沿著一個圈逆時針循環。', values: { t: 60, a: 0.5, c: 0.5 } },
  ],
  viewBox: [520, 300],
  render: (v) => {
    const run = lvRun(v.a, v.c);
    const k = clamp(Math.round(v.t * 10), 0, run.length - 1);
    const seg = run.slice(0, k + 1);
    const [H, P] = run[k];
    const mxH = Math.max(...run.map((x) => x[0]));
    const mxP = Math.max(...run.map((x) => x[1]));
    const top = Math.ceil(Math.max(mxH, mxP) / 50) * 50;
    const F: Frame = { ...LV, y1: top };
    const G: Frame = { ...PP, x1: Math.ceil(mxH / 50) * 50, y1: Math.ceil(mxP / 10) * 10 };
    return (
      <g>
        <Box F={F} xs={[0, 20, 40, 60]} ys={[0, top / 2, top]} xName="時間" yName="族群數量" />
        <polyline points={polyline(seg.map(([h], i) => [X(F, i / 10), Y(F, h)]))} fill="none" stroke={C.blue} strokeWidth={2.5} />
        <polyline points={polyline(seg.map(([, p], i) => [X(F, i / 10), Y(F, p)]))} fill="none" stroke={C.red} strokeWidth={2.5} />
        <T x={F.l + 90} y={F.t - 8} size={11} color={C.blue}>— 獵物（兔）</T>
        <T x={F.l + 170} y={F.t - 8} size={11} color={C.red}>— 捕食者（狐）</T>
        <circle cx={r1(X(F, v.t))} cy={r1(Y(F, H))} r={5} fill={C.blue} />
        <circle cx={r1(X(F, v.t))} cy={r1(Y(F, P))} r={5} fill={C.red} />
        <T x={G.l} y={40} size={12} bold>相圖</T>
        <line x1={G.l} x2={G.r} y1={G.b} y2={G.b} stroke={C.axis} />
        <line x1={G.l} x2={G.l} y1={G.t} y2={G.b} stroke={C.axis} />
        <polyline points={polyline(seg.map(([h, p]) => [X(G, h), Y(G, p)]))} fill="none" stroke={C.navy} strokeWidth={1.5} />
        <circle cx={r1(X(G, H))} cy={r1(Y(G, P))} r={5} fill={C.accent} />
        <T x={G.r} y={G.b + 16} size={10} anchor="end" color={C.blue}>獵物 →</T>
        <T x={G.l + 4} y={G.t + 4} size={10} color={C.red}>↑ 捕食者</T>
      </g>
    );
  },
  readout: (v) => {
    const run = lvRun(v.a, v.c);
    const k = clamp(Math.round(v.t * 10), 0, run.length - 1);
    const [H, P] = run[k];
    const [H0, P0] = run[Math.max(0, k - 1)];
    const trend = (a: number, b: number) => (b > a + 0.01 ? '增加中' : b < a - 0.01 ? '減少中' : '持平');
    return [
      { label: '獵物', value: `${fx(H, 0)}，${trend(H0, H)}`, strong: true },
      { label: '捕食者', value: `${fx(P, 0)}，${trend(P0, P)}`, strong: true },
      { label: '平衡點', value: `獵物 ${fx(v.c / 0.01, 0)}、捕食者 ${fx(v.a / 0.02, 0)}` },
    ];
  },
  onDrag: (px, py): Values | null => (px > LV.r + 10 || py > LV.b + 10 ? null : { t: Math.round(clamp(invX(LV, px), 0, 60) * 10) / 10 }),
  dragHint: '在左圖左右拖改時間，或按播放',
  mistakes: [
    '以為捕食者會把獵物吃光。獵物少到一定程度，捕食者先因食物不足而減少，獵物就有機會回升。',
    '以為兩條曲線同時到達高峰。捕食者要等食物充足一段時間才繁殖增加，所以高峰落後。',
    '以為真實族群都是這麼漂亮的週期。現實還有天氣、疾病、其他食物來源，週期常不規則。',
  ],
  faq: [
    { q: '有真實的例子嗎？', a: '加拿大雪兔和山貓的毛皮收購紀錄，顯示兩者數量約十年一個週期，山貓的高峰略晚於雪兔。' },
    { q: '捕食者對獵物族群一定是壞事嗎？', a: '捕食者常吃掉老弱病殘的個體，也避免獵物過多把植物吃光，有助於維持整個群集的穩定。' },
  ],
};

/* ═════════ 選修生物Ⅳ 5：捉放法估計族群大小 ═════════ */

const TRUE_N = 400;
const fieldCache = new Map<number, [number, number][]>();
function field(seed: number) {
  const hit = fieldCache.get(seed);
  if (hit) return hit;
  const R = rng(seed * 31 + 5);
  const pts = Array.from({ length: TRUE_N }, () => [r1(20 + R() * 300), r1(30 + R() * 250)] as [number, number]);
  fieldCache.set(seed, pts);
  return pts;
}
function capture(v: Values) {
  const seed = Math.round(v.seed);
  const R = rng(seed * 977 + 3);
  const M = Math.round(v.M);
  const n = Math.round(v.n);
  const marked = new Set<number>();
  while (marked.size < M) marked.add(Math.floor(R() * TRUE_N));
  const w = (i: number) => (v.bias && marked.has(i) ? 3 : 1);
  const second = new Set<number>();
  while (second.size < n) {
    const i = Math.floor(R() * TRUE_N);
    if (R() < w(i) / 3) second.add(i);
  }
  const m = [...second].filter((i) => marked.has(i)).length;
  return { marked, second, m, M, n };
}

const markRecapture: ToolDef = {
  subject: '生物',
  slug: 'mark-recapture-population-size-estimate',
  title: '捉放法：抓兩次估計族群有多大',
  short: '先抓一批做記號放回，再抓第二批數數有記號的有幾隻，估算整個族群。草地上其實有 400 隻，看估計準不準。打開「記號個體容易再被抓」看估計怎麼偏。',
  book: E4,
  chapter: '生態',
  track: TRACK,
  seoTitle: '捉放法互動圖解｜標記再捕捉估計族群大小 N = Mn／m、取樣誤差與前提假設',
  seoDescription:
    '模擬捉放法：第一次捕捉 M 隻做記號放回，第二次捕捉 n 隻，其中有記號的 m 隻，估計族群大小 N = Mn／m。調整捕捉數量與亂數，比較估計值和真實的 400 隻；違反前提（記號個體較易再被捕捉）時估計值偏低。先猜再揭曉，老師可投影或嵌入上課使用。',
  question: '第一次捉到 50 隻做記號後放回，第二次捉到 60 隻，其中 8 隻有記號。估計這個族群有多少隻？',
  guess: { prompt: '若有記號的個體比較容易再被抓到，估計值會？', options: ['偏高', '偏低', '不受影響', '無法計算'], answer: 1, reveal: 'rev' },
  params: [
    { key: 'M', label: '第一次捕捉並做記號 M', min: 20, max: 120, step: 5, fmt: (n) => `${Math.round(n)} 隻` },
    { key: 'n', label: '第二次捕捉 n', min: 20, max: 120, step: 5, fmt: (n) => `${Math.round(n)} 隻` },
    { key: 'seed', label: '換一次調查（亂數）', min: 1, max: 20, step: 1, smooth: false, fmt: (n) => `第 ${Math.round(n)} 次` },
    { key: 'bias', label: '記號個體容易再被抓（例如記得陷阱有食物）', min: 0, max: 1, step: 1, kind: 'toggle' },
    rev,
  ],
  steps: [
    { title: '比例相等', text: '第二次捕捉中有記號的比例，應該接近整個族群中有記號的比例：m／n ≈ M／N，所以 N ≈ Mn／m。', values: { M: 50, n: 60, seed: 3, bias: 0, rev: 1 } },
    { title: '抓多一點比較準', text: '捕捉數量太少時，m 只有幾隻，差一隻估計值就跳很多。把 M、n 都加大，換幾組亂數看看，估計值會更集中在 400 附近。', values: { M: 120, n: 120, seed: 3, bias: 0, rev: 1 } },
    { title: '先猜：違反前提', text: '如果做過記號的個體比較容易再被抓到，先選答案再打開開關。', values: { M: 80, n: 80, seed: 5, bias: 0, rev: 0 } },
    { title: '估計偏低', text: '有記號的被抓得特別多，m 變大，Mn／m 就變小，估計值偏低。反過來，記號讓個體容易被天敵吃掉，m 變小，估計值偏高。', values: { M: 80, n: 80, seed: 5, bias: 1, rev: 1 } },
  ],
  viewBox: [520, 300],
  render: (v) => {
    const pts = field(1);
    const { marked, second, m } = capture(v);
    const est = m > 0 ? (Math.round(v.M) * Math.round(v.n)) / m : Infinity;
    const hide = v.rev === 0 && v.bias === 1;
    return (
      <g>
        <rect x={10} y={20} width={320} height={270} rx={10} fill="#eef6e4" />
        {pts.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={marked.has(i) ? 4 : 3} fill={marked.has(i) ? C.accent : '#9aa58a'} />
        ))}
        {[...second].map((i) => (
          <circle key={`s${i}`} cx={pts[i][0]} cy={pts[i][1]} r={6.5} fill="none" stroke={C.navy} strokeWidth={1.4} />
        ))}
        <g transform="translate(350 40)">
          <circle cx={6} cy={-4} r={4} fill={C.accent} />
          <T x={16} y={0} size={11}>有記號</T>
          <circle cx={80} cy={-4} r={6} fill="none" stroke={C.navy} />
          <T x={92} y={0} size={11}>第二次抓到</T>
          <T x={0} y={36} size={13}>{`M = ${Math.round(v.M)}`}</T>
          <T x={0} y={60} size={13}>{`n = ${Math.round(v.n)}`}</T>
          <T x={0} y={84} size={13}>{`m = ${hide ? '？' : m}`}</T>
          <line x1={0} x2={150} y1={98} y2={98} stroke={C.grid} />
          <T x={0} y={122} size={13} bold>{`估計 N = ${hide ? '？' : Number.isFinite(est) ? Math.round(est) : '無法計算'}`}</T>
          <T x={0} y={146} size={12} color={C.green}>{`真實 N = ${TRUE_N}`}</T>
          {!hide && Number.isFinite(est) && <T x={0} y={170} size={12} color={est < TRUE_N ? C.red : C.blue}>{`誤差 ${est >= TRUE_N ? '+' : '−'}${Math.round(Math.abs((est / TRUE_N - 1) * 100))}%`}</T>}
        </g>
      </g>
    );
  },
  readout: (v) => {
    const { m } = capture(v);
    const hide = v.rev === 0 && v.bias === 1;
    const est = m > 0 ? (Math.round(v.M) * Math.round(v.n)) / m : Infinity;
    return [
      { label: '估計族群大小', value: hide ? '先猜再揭曉' : Number.isFinite(est) ? `${Math.round(v.M)} × ${Math.round(v.n)} ÷ ${m} ≈ ${Math.round(est)}` : 'm = 0，無法計算', strong: true },
      { label: '公式', value: 'N ≈ ⟦M × n|m⟧' },
      { label: '前提', value: '記號不脫落、不影響存活和被捕捉機率、兩次之間沒有大量出生死亡與遷移' },
    ];
  },
  mistakes: [
    '把公式寫成 Mm／n。第二次樣本中有記號的比例 m／n 等於族群中有記號的比例 M／N，所以 N = Mn／m。',
    '以為記號個體容易再被抓到會讓估計偏高。m 變大，分母變大，估計值偏低。',
    '在兩次捕捉之間隔太久。期間的出生、死亡、遷入遷出會破壞比例相等的前提。',
  ],
  faq: [
    { q: '什麼生物適合用捉放法？', a: '會移動、能均勻混回族群的動物，例如魚、鳥、昆蟲。固著或移動慢的生物如植物，通常用樣區法。' },
    { q: '為什麼放回後要等一段時間才捉第二次？', a: '讓有記號的個體重新均勻分散到族群中，否則第二次在同一處捕捉，有記號的比例會偏高。' },
  ],
};

export const BIO_C_TOOLS: ToolDef[] = [actionPotential, cardiac, oxygenCurve, bloodSugar, immunity, hardyWeinberg, drift, growth, predatorPrey, markRecapture];
