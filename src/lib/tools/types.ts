import type { ReactNode } from 'react';

/** 文字欄位可用 MathText 的標記：⟦分子|分母⟧、√⟨…⟩、⟪a,b;c,d⟫ */
export type Values = Record<string, number>;

export type Param = {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  /** 依其他參數決定的上限（例如捷徑的路徑編號） */
  maxFn?: (v: Values) => number;
  kind?: 'range' | 'toggle';
  /** false：步驟切換時直接跳，不做中間值（只能是整數的參數） */
  smooth?: boolean;
  fmt?: (n: number) => string;
  /** 刻度間距；沒給就自動挑整數級距 */
  tickStep?: number;
  /** 每隔多少標一次數字；沒給就自動 */
  labelStep?: number;
  /** 指定刻度位置（例如節氣），全部都標字 */
  ticks?: number[];
  /** 刻度上要顯示的字（例如 AA、Aa、aa）；有給就不特別標 0 */
  tickLabel?: (n: number) => string;
  /** 有給就在拉桿旁加播放鍵：從目前位置一路走到最右邊要幾秒 */
  play?: number;
  /** 不顯示拉桿，只能在圖上拖（例如 3D 視角、向量端點） */
  hidden?: boolean;
};

export type Step = { title: string; text: string; values: Values };

export type Readout = {
  label: string;
  value: string;
  strong?: boolean;
};

export type ToolDef = {
  /** 沒給就是數學 */
  subject?: '數學' | '物理' | '化學' | '生物' | '地科';
  slug: string;
  title: string;
  /** 目錄卡上的一句話 */
  short: string;
  book: string;
  chapter: string;
  track: string;
  seoTitle: string;
  seoDescription: string;
  question: string;
  params: Param[];
  steps: Step[];
  viewBox: [number, number];
  render: (v: Values) => ReactNode;
  readout: (v: Values) => Readout[];
  /**
   * 在圖上拖曳時，把 SVG 座標換成參數值。
   * start 為 true 是剛按下：圖上有好幾個點時，可以回傳 { _g: 編號 } 記住抓的是哪一個，之後移動時從 v._g 讀。
   */
  onDrag?: (x: number, y: number, v: Values, start: boolean) => Values | null;
  /** 圖下方的拖曳提示；沒給就是「可以直接在圖上拖曳橘色的點」 */
  dragHint?: string;
  /**
   * 先猜再揭曉：學生先選一個答案，按「揭曉」才把 reveal 這個參數設成 1。
   * render、readout 依 v[reveal] 決定要不要把答案畫出來。
   */
  guess?: {
    prompt: string;
    options: string[];
    /** 正確選項的編號，可以依目前參數決定 */
    answer: number | ((v: Values) => number);
    /** 開關型參數的 key，揭曉後設成 1 */
    reveal: string;
  };
  mistakes: string[];
  faq: { q: string; a: string }[];
};

/** SVG 裡直接寫色碼：下載成圖片時 CSS 變數讀不到 */
export const C = {
  navy: '#0b0a3f',
  navyLight: '#1c1b62',
  accent: '#e89027',
  accentSoft: 'rgba(232,144,39,0.18)',
  blue: '#2f6fd6',
  blueSoft: 'rgba(47,111,214,0.15)',
  red: '#d2453b',
  green: '#2e8b57',
  grid: '#e6e2da',
  axis: '#5a5a7a',
  muted: '#8a8aa3',
  text: '#0b0a3f',
};
