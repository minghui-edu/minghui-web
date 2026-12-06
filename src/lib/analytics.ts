/** GA4 事件的共用參數，名稱要和 GA4 後台的自訂維度一致 */
export type TrackParams = {
  cta_location?: string;
  item_name?: string;
  item_category?: string;
  line_keyword?: string;
  content_id?: string;
  page_type?: string;
  section_id?: string;
  percent?: number;
  seconds?: number;
  link_domain?: string;
  filter_value?: string;
  tool_name?: string;
  action?: string;
  form_name?: string;
  step?: string;
  preview_page?: number;
};

/** 只送匿名的動作，不送姓名、聯絡方式、成績或作答內容 */
export function track(event: string, params: TrackParams = {}) {
  const { gtag } = window as unknown as { gtag?: (...args: unknown[]) => void };
  if (typeof gtag === 'function') gtag('event', event, { page_type: pageType(window.location.pathname), ...params });
}

/** 頁面類型（GA4 自訂維度 page_type），名稱固定後不要改 */
export function pageType(pathname: string): string {
  const [section = '', id] = pathname.split('/').filter(Boolean);
  switch (section) {
    case '': return 'home';
    case 'exploration': return id ? 'camp' : 'camp_list';
    case 'tutor': return id ? 'teacher' : 'tutor';
    case 'notes': return id ? 'note' : 'note_list';
    case 'articles': return id ? 'article' : 'article_list';
    case 'overseas': return 'overseas';
    case 'thesis': return 'thesis';
    case 'major-quiz': return 'quiz';
    case 'gsat-check':
    case 'gsat-answers': return 'gsat';
    case 'tools': return 'tool';
    case 'free-resources': return 'free';
    case 'newsletter': return 'newsletter';
    case 'about': return 'about';
    default: return section;
  }
}

const CATEGORY_BY_PATH: Record<string, string> = {
  '': 'home',
  about: 'about',
  exploration: 'camp',
  overseas: 'overseas',
  notes: 'notes',
  tutor: 'tutor',
  thesis: 'thesis',
  articles: 'article',
  'major-quiz': 'quiz',
  'gsat-check': 'gsat',
  newsletter: 'newsletter',
};

/** 從網址推出服務類別與內容編號，例如 /notes/english_note → notes、english_note */
export function pageParams(pathname: string): TrackParams {
  const [section = '', id] = pathname.split('/').filter(Boolean);
  return {
    item_category: CATEGORY_BY_PATH[section] ?? section,
    ...(id && { content_id: decodeURIComponent(id) }),
  };
}
