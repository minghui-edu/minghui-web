import type { ArticleSubject } from '@/lib/articleMeta';

/** 讀書方法文章依科目推薦的筆記（note 的 slug，順序即顯示順序） */
const SUBJECT_NOTES: Record<ArticleSubject, string[]> = {
  chinese: ['chinese_note', 'chinese_knowledge_note'],
  english: ['english_note', 'vocab337_note', 'englishword_note'],
  math: ['math_strategy_note', 'calculus_note'],
  science: ['biology_note', 'chemistry_note', 'physics_note', 'earth_science_note'],
  social: ['civics_note', 'history_note', 'geography_note'],
  cap: ['huikao_composition_note', 'huikao_physchem_note', 'huikao_biology_note'],
  planning: ['math_strategy_note', 'english_note', 'vocab337_note'],
};

/** 文章網址含科目關鍵字時，把那本筆記排到最前面（例：生物文章先推生物筆記） */
const SLUG_HINTS: [string, string][] = [
  ['biology', 'biology_note'],
  ['chemistry', 'chemistry_note'],
  ['physics', 'physics_note'],
  ['earth-science', 'earth_science_note'],
  ['civics', 'civics_note'],
  ['history', 'history_note'],
  ['geography', 'geography_note'],
  ['vocabulary', 'vocab337_note'],
  ['polysemy', 'englishword_note'],
];

export function notesForArticle(subject: ArticleSubject | undefined, articleSlug: string): string[] {
  if (!subject) return [];
  const list = [...SUBJECT_NOTES[subject]];
  const hint = SLUG_HINTS.find(([k]) => articleSlug.includes(k))?.[1];
  if (hint) {
    const i = list.indexOf(hint);
    if (i > 0) list.splice(i, 1);
    if (i !== 0) list.unshift(hint);
  }
  return list.slice(0, 3);
}
