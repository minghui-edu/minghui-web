/** 學測各科資料。級距來源：大考中心 115 學年度學測原得總分與級分對照表 */
export type GsatSubject = {
  key: string;
  name: string;
  /** 卷面滿分 */
  full: number;
  /** 115 學測級距 */
  step115: number;
  /** 116 學測選擇題答案，大考中心公布後填入，題號順序以空白分隔（多選寫成 AC）；空字串表示尚未公布 */
  answers116: string;
};

export const GSAT_SUBJECTS: GsatSubject[] = [
  { key: 'chinese', name: '國文', full: 100, step115: 5.106, answers116: '' },
  { key: 'english', name: '英文', full: 100, step115: 6.09733, answers116: '' },
  { key: 'mathA', name: '數學A', full: 100, step115: 5.72333, answers116: '' },
  { key: 'mathB', name: '數學B', full: 100, step115: 6.214, answers116: '' },
  { key: 'social', name: '社會', full: 144, step115: 7.80133, answers116: '' },
  { key: 'science', name: '自然', full: 128, step115: 7.90533, answers116: '' },
];

/** 原得總分換級分：0 分為 0 級分；(n-1)×級距 < X ≦ n×級距 為 n 級分；最高 15 */
export function toLevel(score: number, step: number): number {
  if (!(score > 0)) return 0;
  const n = Math.ceil(Number((score / step).toFixed(6)));
  return Math.min(15, Math.max(1, n));
}

/** n 級分的原得總分下限（不含） */
export function levelFloor(n: number, step: number): number {
  return Math.round((n - 1) * step * 100) / 100;
}
