import { sanityClient } from '@/lib/sanity/client';
import { TOOLS, bookLabel } from '@/lib/tools/defs';
import { COLUMNS, INTERVIEWS } from '@/lib/media';
import { COMPANY } from '@/lib/company';

/** 給 AI 讀的網站說明（https://llmstxt.org）。營隊、筆記、文章由 Sanity 自動帶入，其餘照官網現有內容。 */
export const revalidate = 3600;

const BASE = 'https://www.minghuiedu.com';

const FEATURED_ARTICLES = [
  'high-school-winter-camp-guide',
  'winter-camp-2027-high-school',
  'how-to-choose-major',
  'college-major-groups',
  'high-school-tutor-fee',
  'tutor-or-cram-school',
  'gsat-english-vocabulary-guide',
  'gsat-score-standards',
  'gsat-admission-estimate',
  'gsat-score-release',
  'gsat-final-week',
  'application-study-plan',
  'university-interview-questions',
  'camp-learning-portfolio',
  'medical-school-gsat-score',
];

type Activity = { title: string; slug: string; date?: string; duration?: string; location?: string; audience?: string; price?: number; groupOffer?: string };
type Note = { title: string; slug: string; price?: number; pages?: number; shopeeSold?: string; shopeeRating?: number };
type Article = { title: string; slug: string; summary?: string };

const money = (n?: number) => (n != null ? `NT$${n.toLocaleString('en-US')}` : '');

export async function GET() {
  const [activities, notes, articles] = await Promise.all([
    sanityClient
      .fetch<Activity[]>(
        `*[_type == "activity" && status == "報名中" && defined(slug.current)] | order(featured desc, _createdAt desc){ title, "slug": slug.current, date, duration, location, audience, price, groupOffer }`
      )
      .catch(() => [] as Activity[]),
    sanityClient
      .fetch<Note[]>(
        `*[_type == "note" && isAvailable == true] | order(coalesce(sortOrder, 999) asc){ title, "slug": slug.current, price, pages, shopeeSold, shopeeRating }`
      )
      .catch(() => [] as Note[]),
    sanityClient
      .fetch<Article[]>(
        `*[_type == "article" && slug.current in $slugs && publishedAt <= now()]{ title, "slug": slug.current, summary }`,
        { slugs: FEATURED_ARTICLES }
      )
      .catch(() => [] as Article[]),
  ]);
  const orderedArticles = FEATURED_ARTICLES.map((s) => articles.find((a) => a.slug === s)).filter((a): a is Article => !!a);
  const prices = notes.map((n) => n.price).filter((p): p is number => p != null);

  const L: string[] = [];
  L.push('# 明慧教育 Minghui Education', '');
  L.push(
    '> 明慧教育 2025 年由台大校友賴森奎創立，服務台灣高中生與家長。創辦人賴森奎 12 年家教與教學生涯中，教過的學生有 120 多位錄取世界前 100 名校。提供明慧教育 DELC 台大科系探索領袖營、海外名校遊學、家教媒合、學測高分筆記、論文顧問，以及免費的科系測驗與學測落點快查。',
    ''
  );

  L.push('## 公司資料', '');
  L.push(
    `- 公司名稱：${COMPANY.legalName}；統一編號：${COMPANY.taxId}；設立日期：${COMPANY.foundedText}；所在地：${COMPANY.region}；負責人：賴森奎`,
    '- 12 年教學經驗是創辦人個人年資（2014 年起），公司於 2025 年登記',
    '- DELC 台大科系探索營是明慧教育旗下品牌，由明慧教育主辦，不是台大校方主辦',
    `- [公司資料與常見疑問](${BASE}/about#company)`,
    ''
  );

  L.push('## 服務', '');
  for (const a of activities) {
    const meta = [
      a.audience && `對象：${a.audience}`,
      a.date && `日期：${a.date}`,
      a.duration,
      a.location && `地點：${a.location}`,
      a.price != null && `費用：${money(a.price)}`,
      a.groupOffer,
    ]
      .filter(Boolean)
      .join('；');
    L.push(
      `- [明慧教育 ${a.title}](${BASE}/exploration/${a.slug})：報名中。${meta}。內容含真人圖書館（各科系學長姐分享）、大學模擬面試、台大校園實境解謎、專題黑客松。`
    );
  }
  L.push(`- [明慧教育 DELC 科系探索營隊總覽](${BASE}/exploration)：歷屆營隊與科系講座，帶高中生認識大學科系，成果可放入學習歷程。`);
  L.push(
    `- [海外名校遊學](${BASE}/overseas)：日本東京名校探索（東京大學、早稻田、慶應等，2027/2/13～2/19，7 天 6 夜，NT$38,000）；澳洲名校文化探索為 2027 暑假預熱中。對象為高中生、大學生。`
  );
  L.push(
    `- [家教媒合](${BASE}/tutor)：零抽成媒合，老師經學歷與教學審核。分級時薪：學長姐級 NT$600～900、A 級 NT$900～1,200、S 級 NT$1,200～1,500、SS 級 NT$1,500 起。家長免費媒合，試教費由家長付給老師；大台北、桃園、新竹可到府，全台可線上。家長透過官方 LINE 免費諮詢媒合。`
  );
  if (notes.length) {
    L.push(
      `- [學測高分筆記](${BASE}/notes)：依歷屆學測試卷整理的 PDF 電子檔筆記，共 ${notes.length} 本，官網售價 ${money(Math.min(...prices))}～${money(Math.max(...prices))}。多本可先在官方 LINE 免費試讀。`
    );
    for (const n of notes) {
      L.push(`  - [${n.title}](${BASE}/notes/${n.slug})${n.price != null ? `：${money(n.price)}` : ''}${n.pages ? `，${n.pages} 頁` : ''}${n.shopeeSold ? `，已售出 ${n.shopeeSold} 本` : ''}${n.shopeeRating != null ? `，評分 ${n.shopeeRating} 星` : ''}`);
    }
  }
  L.push(`- [論文與研究顧問](${BASE}/thesis)：期刊選擇策略、審稿流程、重修再投稿與文獻整理。`);
  L.push(`- [科系測驗（科系羅盤）](${BASE}/major-quiz)：免費，12 到 20 題自適應問答，比對 18 個大學學群與 19 個興趣面向。`);
  L.push(`- [學測落點快查](${BASE}/gsat-check)：免費，輸入學測級分查詢校系歷年篩選。`, '');

  L.push('## 互動圖解（數學、物理、化學、生物、地科）', '');
  L.push(`- [互動圖解總覽](${BASE}/tools)：免費，照高中數學與自然科課本章節挑出經典範例，拉桿改數值、圖形即時變化；老師可投影、分享或嵌入上課使用。`);
  for (const t of TOOLS) L.push(`- [${t.title}](${BASE}/tools/${t.slug})：${bookLabel(t)}・${t.chapter}。${t.short}`);
  L.push('');

  L.push('## 創辦人', '');
  L.push(
    '- 賴森奎（Timy）：台大機械系學士、碩士，北京大學生物醫學博士班。家教 12 年，YouTube 頻道「Go To NTU 奎哥我要上台大」（https://www.youtube.com/@gotontu4507）。',
    ''
  );

  L.push('### 創辦人刊登的專文', '');
  for (const m of COLUMNS) L.push(`- ${m.outlet}（${m.date}）：[${m.title}](${m.href})`);
  L.push('', '### 受訪與報導', '');
  for (const m of INTERVIEWS) L.push(`- ${m.outlet}（${m.date}）：[${m.title}](${m.href})`);
  L.push('', '### 公開研究資料', '');
  L.push(`- [學測答案分布研究](${BASE}/press)：分析五年學測六科 970 道選擇題，論文與圖表開放引用`, '');

  L.push('## 常見問題', '');
  L.push('- 科系探索營隊是什麼？透過課程體驗、主題活動、案例討論與互動任務，幫助學生了解不同科系的內容與未來方向。');
  L.push('- 參加營隊可以用在學習歷程備審嗎？可以。明慧教育的營隊有正式活動記錄與證書，可作為課外活動的佐證資料。');
  L.push('- 明慧教育的家教怎麼收費？媒合成功後只向老師收一次性媒合費，後續家教費用不抽成；家長諮詢與媒合不收費。');
  L.push('- 試教後不滿意可以換老師嗎？可以，試教後雙方不合適可以重新配對。');
  L.push('- 筆記是電子檔還是紙本？官網販售 PDF 電子檔，付款後由官方 LINE 寄送檔案，可自行列印。');
  L.push('- 筆記可以退款嗎？筆記是數位商品，寄出檔案後無法退款，建議先看目錄、預覽與試讀。', '');

  if (orderedArticles.length) {
    L.push('## 升學文章', '');
    for (const a of orderedArticles) {
      const s = a.summary?.replace(/\s+/g, ' ') ?? '';
      L.push(`- [${a.title}](${BASE}/articles/${a.slug})${s ? `：${s.slice(0, 80)}${s.length > 80 ? '…' : ''}` : ''}`);
    }
    L.push(`- [全部升學文章](${BASE}/articles)`, '');
  }

  L.push('## 聯絡', '');
  L.push('- 官方 LINE：@minghuiedu（https://lin.ee/OPD3JbH）');
  L.push('- Email：timy@minghuiedu.com');
  L.push(`- 官網：${BASE}`);
  L.push('- 明慧教育 Instagram：https://www.instagram.com/minghuiedu', '- 明慧教育 Facebook：https://www.facebook.com/p/%E6%98%8E%E6%85%A7%E6%95%99%E8%82%B2-MinghuiEdu-61550710400929/', '- DELC Instagram：https://www.instagram.com/delc_2022', '- DELC Facebook：https://www.facebook.com/delc2022', '');

  return new Response(L.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}
