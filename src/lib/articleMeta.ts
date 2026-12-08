export type ArticleCategory = 'overseas' | 'exploration' | 'tutor' | 'study';

export const categories: Record<ArticleCategory, { label: string; ctaText: string; ctaHref: string }> = {
  overseas:    { label: '海外升學', ctaText: '想親自走進海外名校？',     ctaHref: '/overseas' },
  exploration: { label: '科系探索', ctaText: '想更了解自己適合的科系？', ctaHref: '/exploration' },
  tutor:       { label: '家教選擇', ctaText: '想找適合孩子的老師？',     ctaHref: '/tutor' },
  study:       { label: '讀書方法', ctaText: '想看學霸怎麼整理重點？',   ctaHref: '/notes' },
};

export type ArticleSubject = 'chinese' | 'english' | 'math' | 'science' | 'social' | 'cap' | 'planning';

/** 讀書方法的科目子分類（順序即按鈕順序） */
export const subjects: Record<ArticleSubject, string> = {
  chinese: '國文',
  english: '英文',
  math: '數學',
  science: '自然',
  social: '社會',
  cap: '國中會考',
  planning: '考試規劃',
};

export type ArticleCard = {
  title: string;
  slug: string;
  category: ArticleCategory;
  subject?: ArticleSubject;
  summary: string;
  /** 置頂順序：有值的排在列表最前面 */
  pinOrder?: number;
  publishedAt: string;
  updatedAt?: string;
  readingMinutes: number;
  authorName?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  cover: any;
};

export function formatDate(date: string) {
  return new Intl.DateTimeFormat('zh-TW', { timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(date));
}
