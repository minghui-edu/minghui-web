/**
 * 互動圖解熱門順序（每月依 GA4 更新一次）
 *
 * 分數＝/tools/<slug> 瀏覽數 × 每人停留秒數，由高到低排。
 * - 前 POPULAR_TOP 名會出現在 /tools 最上方「熱門互動圖解」區。
 * - 每個科目、每一冊的區塊裡，有列在這裡的圖解排前面（照這裡的順序），其餘照課本章節。
 * - 沒列到的新圖解不用加，會自動排在後面。
 *
 * 目前資料：GA4 2026-11-20～2026-12-18（12-19 更新）
 */
export const POPULAR_UPDATED = '2026-12-19';
export const POPULAR_TOP = 6;
export const POPULAR_ORDER: string[] = [
  'vector-linear-combination', // 向量線性組合：18 瀏覽、每人 3:17
  'triangle-centers-centroid-circumcenter-incenter-orthocenter', // 三角形四心：25、2:19
  'sun-path-seasons', // 太陽周日運動：40、0:41
  'circle-line-position', // 圓與直線：15、1:29
  'tides-semidiurnal-50-minutes-later', // 潮汐：34、0:34
  'apparent-absolute-magnitude-distance', // 視星等與絕對星等：113、0:10
  'cubic-equation-number-of-real-roots', // 三次方程實根：8、2:05
  'conic-sections-cone-slice', // 圓錐截痕：11、1:26
  'absolute-value-inequality', // 絕對值不等式：25、0:18
  'matrix-composition-order', // 矩陣合成順序：8、0:43
];

const RANK = new Map(POPULAR_ORDER.map((s, i) => [s, i]));
/** 熱門名次（0 起算）；沒上榜的都排在榜上最後一名之後 */
export const popularRank = (slug: string) => RANK.get(slug) ?? POPULAR_ORDER.length;
