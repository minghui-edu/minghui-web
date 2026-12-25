/**
 * 互動圖解熱門順序（每月依 GA4 更新一次）
 *
 * 分數＝/tools/<slug> 活躍使用者 × 每人平均參與秒數，由高到低排；少於 5 人的不列。
 * - 前 POPULAR_TOP 名會出現在 /tools 最上方「熱門互動圖解」區。
 * - 每個科目、每一冊的區塊裡，有列在這裡的圖解排前面（照這裡的順序），其餘照課本章節。
 * - 沒列到的新圖解不用加，會自動排在後面。
 *
 * 目前資料：GA4 2026-12-12～2026-12-25（12-25 更新）
 */
export const POPULAR_UPDATED = '2026-12-25';
export const POPULAR_TOP = 6;
export const POPULAR_ORDER: string[] = [
  'triangle-centers-centroid-circumcenter-incenter-orthocenter', // 三角形四心：20 人、每人 1:56
  'conic-sections-cone-slice', // 圓錐截痕：12、2:01
  'tides-semidiurnal-50-minutes-later', // 潮汐：35、0:36
  'apparent-absolute-magnitude-distance', // 視星等與絕對星等：87、0:14
  'sun-path-seasons', // 太陽周日運動：22、0:50
  'vector-linear-combination', // 向量線性組合：11、1:36
  'circle-line-position', // 圓與直線：8、1:30
  'series-parallel-circuit-bulb-brightness', // 串並聯燈泡亮度：10、0:53
  'absolute-value-inequality', // 絕對值不等式：20、0:21
  'great-circle-shortest-route', // 大圓航線：5、1:00
  'determinant-parallelogram-area', // 行列式與平行四邊形面積：6、0:33
  'quadratic-vertex-form', // 二次函數頂點式：7、0:28
];

const RANK = new Map(POPULAR_ORDER.map((s, i) => [s, i]));
/** 熱門名次（0 起算）；沒上榜的都排在榜上最後一名之後 */
export const popularRank = (slug: string) => RANK.get(slug) ?? POPULAR_ORDER.length;
