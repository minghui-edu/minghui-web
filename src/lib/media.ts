/**
 * 媒體受訪與專文的唯一清單：關於頁、媒體資料室、創辦人頁、首頁、文章作者區都從這裡讀。
 * kind：專文＝自己投稿刊登；受訪＝接受採訪；報導＝媒體報導本人事蹟。三種不要混稱。
 */
export type MediaItem = {
  id: string;
  outlet: string;
  date: string;
  isoDate?: string;
  kind: '專文' | '受訪' | '報導';
  title: string;
  href: string;
  image: string;
  /** 主題相同的站內文章，文末作者區會放這篇專文 */
  articles?: string[];
};

export const FOUNDER_ID = 'https://www.minghuiedu.com/#timy';
export const FOUNDER_URL = 'https://www.minghuiedu.com/tutor/teacher_001';
const ORG_ID = 'https://www.minghuiedu.com/#organization';

export const MEDIA: MediaItem[] = [
  {
    id: 'storm', outlet: '風傳媒', date: '2026/12', isoDate: '2026-12-26', kind: '專文',
    title: '整理7,505道二階面試題，教授最常問的是這幾件事',
    href: 'https://www.storm.mg/article/11192995',
    image: 'https://images.storm.mg/i/w_1600,h_900,g_sm,s_png/gallery/2162243/6DWlsIgSEv9tjWpREUcbUZLz44vgLMtiTGyHln8z.jpg',
    articles: ['university-interview-questions'],
  },
  {
    id: 'ltn', outlet: '自由時報 自由評論網', date: '2026/12', isoDate: '2026-12-21', kind: '專文',
    title: '數B答對率五年一直降 文組考生先穩基本盤',
    href: 'https://talk.ltn.com.tw/article/breakingnews/5678585',
    image: 'https://img.ltn.com.tw/Upload/talk/page/800S/2026/12/20/phpJe6IHg.jpg',
    articles: ['gsat-111-math-b-solutions', 'gsat-112-math-b-solutions', 'gsat-113-math-b-solutions', 'gsat-114-math-b-solutions', 'gsat-115-math-b-solutions', 'gsat-math-a-b-guide'],
  },
  {
    id: 'ettoday-forum', outlet: 'ETtoday 雲論', date: '2026/12', isoDate: '2026-12-20', kind: '專文',
    title: '考場口訣能信嗎？五年學測算給你看 規律最明顯的是數學',
    href: 'https://forum.ettoday.net/news/3291272',
    image: 'https://cdn2.ettoday.net/images/2742/e2742559.jpg',
    articles: ['gsat-multiple-choice-scoring'],
  },
  {
    id: 'ctee', outlet: '工商時報', date: '2026/12', isoDate: '2026-12-02', kind: '受訪',
    title: '人機協作新時代 財經新聞更接地氣',
    href: 'https://www.ctee.com.tw/news/20261202700123-439901',
    image: '/media/ctee-2026-12-02-laisenkui.jpg',
  },
  {
    id: 'nexttv', outlet: '壹電視 NEXT TV', date: '2021', kind: '受訪',
    title: '「黃金家教」台大碩士生專題',
    href: 'https://www.youtube.com/watch?v=5OYc3CdTUEQ',
    image: 'https://img.youtube.com/vi/5OYc3CdTUEQ/hqdefault.jpg',
  },
  {
    id: 'ftv', outlet: '民視新聞', date: '2021/4', isoDate: '2021-04-06', kind: '受訪',
    title: '擔任家教收13學生 台大碩士生',
    href: 'https://tw.news.yahoo.com/%E6%93%94%E4%BB%BB%E5%AE%B6%E6%95%99%E6%94%B613%E5%AD%B8%E7%94%9F-%E5%8F%B0%E5%A4%A7%E7%A2%A9%E5%A3%AB%E7%94%9F%E5%B9%B4%E8%96%AA%E9%80%BE%E7%99%BE%E8%90%AC-054224903.html',
    image: 'https://img.youtube.com/vi/kp4nQ12KSN8/hqdefault.jpg',
  },
  {
    id: '1111', outlet: '1111人力銀行', date: '2021', kind: '受訪',
    title: '疫情期間遠端家教與線上教育趨勢',
    href: 'https://www.youtube.com/watch?v=QQ3POug3gwc&t=136',
    image: 'https://img.youtube.com/vi/QQ3POug3gwc/hqdefault.jpg',
  },
  {
    id: 'ettoday-finance', outlet: 'ETtoday 財經雲', date: '2021/4', isoDate: '2021-04-11', kind: '報導',
    title: '台大學生兼顧家教與課業',
    href: 'https://finance.ettoday.net/news/1958005',
    image: 'https://cdn2.ettoday.net/images/4276/e4276749.jpg',
  },
];

export const COLUMNS = MEDIA.filter((m) => m.kind === '專文');
export const INTERVIEWS = MEDIA.filter((m) => m.kind !== '專文');

export const mediaForArticle = (slug: string) => MEDIA.find((m) => m.articles?.includes(slug));

/** 全站指同一個人時都用這個 @id，讓搜尋引擎把文章、受訪和官網連在一起 */
export const founderSchema = {
  '@type': 'Person',
  '@id': FOUNDER_ID,
  name: '賴森奎',
  alternateName: ['奎哥', 'Timy Lai'],
  jobTitle: '明慧教育創辦人',
  url: FOUNDER_URL,
  image: 'https://www.minghuiedu.com/press/laisenkui-photo.jpg',
  worksFor: { '@id': ORG_ID },
  alumniOf: { '@type': 'CollegeOrUniversity', name: '國立臺灣大學' },
  sameAs: [
    'https://www.instagram.com/timy0514',
    'https://www.youtube.com/@gotontu4507',
  ],
};

/** 創辦人頁專用：列出專文與受訪 */
export const founderProfileSchema = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  '@id': `${FOUNDER_URL}#profile`,
  url: FOUNDER_URL,
  mainEntity: {
    ...founderSchema,
    knowsAbout: ['學測', '高中數學', '個人申請', '二階面試', '科系探索', '家教'],
    subjectOf: INTERVIEWS.map((m) => ({
      '@type': 'CreativeWork',
      headline: m.title,
      url: m.href,
      ...(m.isoDate && { datePublished: m.isoDate }),
      publisher: { '@type': 'Organization', name: m.outlet },
    })),
  },
  hasPart: COLUMNS.map((m) => ({
    '@type': 'Article',
    headline: m.title,
    url: m.href,
    ...(m.isoDate && { datePublished: m.isoDate }),
    image: m.image,
    author: { '@id': FOUNDER_ID },
    publisher: { '@type': 'Organization', name: m.outlet },
  })),
};
