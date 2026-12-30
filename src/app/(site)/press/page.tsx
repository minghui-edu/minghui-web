import type { Metadata } from 'next';
import Image from 'next/image';
import { TrackedInternalLink, TrackedLink } from '@/components/ui/TrackedLink';
import FaqSection, { type FaqItem } from '@/components/ui/FaqSection';
import { JsonLd } from '@/components/JsonLd';

const inner = 'max-w-5xl mx-auto px-4 sm:px-6 lg:px-8';
const URL = 'https://www.minghuiedu.com/press';
const EMAIL = 'timy@minghuiedu.com';

export const metadata: Metadata = {
  title: '媒體資料室｜學測答案分布研究：數學全部用猜約15分、「不會就選C」六科都不成立',
  description:
    '明慧教育逐題比對大考中心 111 到 115 學年度學測六科、970 道選擇題的官方答案：「不會就選C」六科都找不到統計證據，國文答案每年被平均分配。研究數字、圖表、新聞稿與六科速查表可供媒體引用下載。',
  keywords: ['學測答案分布', '學測猜題', '不會就選C', '學測選擇題答案', '學測作答技巧', '明慧教育新聞稿'],
  openGraph: {
    title: '學測五年答案分布研究｜明慧教育媒體資料室',
    description: '「不會就選C」六科都不成立。研究數字、圖表與新聞稿可直接引用。',
    url: URL,
    images: [{ url: '/press/chart-chinese-abcd.png', width: 1200, height: 630 }],
  },
  alternates: { canonical: URL },
};

const PAST_MEDIA = [
  { outlet: '風傳媒', date: '2026/12', kind: '專文', title: '整理7,505道二階面試題，教授最常問的是這幾件事', href: 'https://www.storm.mg/article/11192995' },
  { outlet: '自由時報 自由評論網', date: '2026/12', kind: '專文', title: '數B答對率五年一直降 文組考生先穩基本盤', href: 'https://talk.ltn.com.tw/article/breakingnews/5678585' },
  { outlet: 'ETtoday 雲論', date: '2026/12', kind: '專文', title: '考場口訣能信嗎？五年學測算給你看 規律最明顯的是數學', href: 'https://forum.ettoday.net/news/3291272' },
  { outlet: '工商時報', date: '2026/12', kind: '受訪', title: '人機協作新時代 財經新聞更接地氣', href: 'https://www.ctee.com.tw/news/20261202700123-439901' },
  { outlet: '壹電視 NEXT TV', date: '2021', kind: '受訪', title: '「黃金家教」台大碩士生專題', href: 'https://www.youtube.com/watch?v=5OYc3CdTUEQ' },
  { outlet: '民視新聞', date: '2021/4', kind: '受訪', title: '擔任家教收13學生 台大碩士生', href: 'https://tw.news.yahoo.com/%E6%93%94%E4%BB%BB%E5%AE%B6%E6%95%99%E6%94%B613%E5%AD%B8%E7%94%9F-%E5%8F%B0%E5%A4%A7%E7%A2%A9%E5%A3%AB%E7%94%9F%E5%B9%B4%E8%96%AA%E9%80%BE%E7%99%BE%E8%90%AC-054224903.html' },
  { outlet: '1111人力銀行', date: '2021', kind: '受訪', title: '疫情期間遠端家教與線上教育趨勢', href: 'https://www.youtube.com/watch?v=QQ3POug3gwc&t=136' },
  { outlet: 'ETtoday 財經雲', date: '2021/4', kind: '報導', title: '台大學生兼顧家教與課業', href: 'https://finance.ettoday.net/news/1958005' },
];

const FINDINGS = [
  {
    title: '數學規律最明顯，並用北模實測驗證',
    body: '數學B 單選 (3) 五年每年都剛好出現 2 次（機率 0.16%）；數學A 多選題 31 種組合五年只用過 16 種。完全不會的考生用最佳作答，數學A 期望 15.2 分。拿 115 北北基聯合模擬考實測，數學A 全部用猜約 15 分，和預測幾乎相同；數學B 約 12.6 分，低於預測 15.4 分。實測影片在 Instagram 有 9.4 萬次觀看。',
  },
  {
    title: '「不會就選 C」六科都找不到統計證據',
    body: '國文 132 道單選題，C 佔 25.0%，恰好等於隨機機率；英文 160 道四選一題目，A、B、C、D 分別出現 40、38、41、41 次；自然科單選題 C 佔 21.3%，和五選一的隨機值 20% 只差 1.3 個百分點。',
  },
  {
    title: '國文答案每年被「平均分配」',
    body: '五年來 A、B、C、D 每年都出現 5 到 7 次，20 個觀測值沒有一個例外。如果答案真的隨機排列，出現這種結果的機率約 48 萬分之一。研究推論，組卷時很可能刻意讓四個選項的次數接近。',
  },
  {
    title: '「三長一短選最短」，各科結果相反',
    body: '英文最長的選項是答案的比例只有 16.1%（p = .0008）；自然單選題的正解反而偏長，最短選項是答案只有 7.1%；國文最短選項是答案的比例 25.0%，和亂猜相同。',
  },
  {
    title: '猜題有天花板',
    body: '英文選擇題滿分 62 分，全部亂猜期望 14.8 分，最好的猜法也只到 16.7 分。社會科所有答案規律加起來約值 5 分，刪去法刪到剩兩個選項則多出 27 分。',
  },
];

const NUMBERS = [
  { subject: '國文', n: '167', text: '單選 C 佔 25.0%；A～D 每年都出現 5～7 次（機率約 48 萬分之一）；完全不會的人用最佳猜法期望 18.6 分（選擇題滿分 80）' },
  { subject: '英文', n: '160', text: '全部亂猜期望 14.8 分，最佳猜法 16.7 分（選擇題滿分 62）；最長的選項是答案只有 16.1%' },
  { subject: '數學A', n: '60', text: '多選題 31 種組合五年只用過 16 種；完全不會時填「2、4」每題期望 1.43 分，六題全空等於放棄 8.6 分；完全不會的人期望 15.2 分；115 北模實測全部用猜約 15 分（多選實拿 9 分）' },
  { subject: '數學B', n: '60', text: '單選 (3) 每年都恰好出現 2 次（五年皆如此的機率 0.16%）；多選完全不會填「1、4」每題期望 1.56 分，全部畫滿只剩 0.40 分；完全不會的人期望約 15.4 分；115 北模實測約 12.6 分' },
  { subject: '社會', n: '275', text: '全部猜 D 五年平均命中 29.8%，但 114 學年度只有 25.9%，比亂猜少 1 分；唯一通過留一年驗證的是地理題猜 D（33.7%）' },
  { subject: '自然', n: '248', text: '單選 C 佔 21.3%；多選題只出現過應選 2 項和 3 項；完全不會的人期望 24.8 分（全卷 128 分）' },
];

const CHARTS = [
  { src: '/press/chart-chinese-abcd.png', alt: '國文單選題 111 到 115 學年度 A、B、C、D 各選項出現次數長條圖，每年都在 5 到 7 次之間', w: 1200, h: 630, name: '國文 A～D 逐年次數' },
  { src: '/press/chart-social-strategy.png', alt: '社會科完全不會的考生各種作答方式期望分數：純亂猜 27 分、全部猜 D 32.2 分、地理猜 D 28.6 分、刪去法刪到剩兩個 54 分', w: 1200, h: 630, name: '社會科猜題與刪去法對照' },
  { src: '/press/card-four-tips.png', alt: '學測考場四個提醒圖卡：塗滿、多選題把握過半才畫、刪去法、自然科看應選幾項', w: 1080, h: 1080, name: '考場四個提醒圖卡' },
];

const DOWNLOADS = [
  { name: '新聞稿（PDF）', href: '/press/press-release-gsat-answer-distribution.pdf' },
  { name: '新聞稿（Word，方便複製）', href: '/press/press-release-gsat-answer-distribution.docx' },
  { name: '國文作答策略速查表', href: '/press/gsat-chinese-cheatsheet.pdf' },
  { name: '英文作答策略速查表', href: '/press/gsat-english-cheatsheet.pdf' },
  { name: '數學A作答策略速查表', href: '/press/gsat-math-a-cheatsheet.pdf' },
  { name: '數學B作答策略速查表', href: '/press/gsat-math-b-cheatsheet.pdf' },
  { name: '社會作答策略速查表', href: '/press/gsat-social-cheatsheet.pdf' },
  { name: '自然作答策略速查表', href: '/press/gsat-science-cheatsheet.pdf' },
  { name: '受訪者照片（JPG）', href: '/press/laisenkui-photo.jpg' },
];

const TOPICS = [
  '學測答案分布與猜題迷思（六科）',
  '考場作答策略：多選題、刪去法、時間分配',
  '學測成績公布後怎麼選系（家教 12 年、DELC 科系探索營十屆經驗）',
  '二階面試準備：860 個校系、7,505 道歷年面試題整理',
  '學習歷程與 AI 使用',
];

const FAQ: FaqItem[] = [
  {
    q: '學測「不會就選 C」有用嗎？',
    a: '沒有統計證據。明慧教育分析 111 到 115 學年度六科選擇題，國文單選 C 佔 25.0%，英文 A～D 出現 40、38、41、41 次，自然單選 C 佔 21.3%，都在隨機範圍內。',
  },
  {
    q: '學測猜題最多能多拿幾分？',
    a: '很有限。英文選擇題滿分 62 分，全部亂猜期望 14.8 分，研究中最好的猜法也只有 16.7 分。社會科所有答案規律加起來約值 5 分，刪去法刪到剩兩個選項則能多出 27 分。',
  },
  {
    q: '這套方法拿模擬考測過準嗎？',
    a: '拿 115 學年度北北基聯合模擬考實測，數學A 全部用猜約 15 分，和預測的 15.2 分幾乎相同；數學B 約 12.6 分，低於預測。不留白、多選題別畫滿、把握過半才多畫這類計分規則策略在模擬考一樣有效；答案長相的規律則因模擬考由出版社命題而失準。',
  },
  {
    q: '這份研究的資料來源是什麼？',
    a: '大考中心公布的 111 到 115 學年度學測國文、英文、數學A、數學B、社會、自然官方試卷與參考答案，共 970 道選擇題，以卡方檢定、二項檢定、置換檢定與留一年交叉驗證分析，六科各寫成一篇預印本論文。',
  },
  {
    q: '媒體可以引用這些數字和圖表嗎？',
    a: '可以，請註明「資料來源：明慧教育學測答案分布研究」。需要逐年明細或完整分析報告，請來信 timy@minghuiedu.com。',
  },
];

const datasetSchema = {
  '@context': 'https://schema.org',
  '@type': 'Dataset',
  name: '學測五年答案分布研究（111–115 學年度）',
  description:
    '大考中心 111 到 115 學年度學測國文、英文、數學A、數學B、社會、自然六科 970 道選擇題官方答案的分布統計，含卡方檢定、二項檢定、置換檢定與留一年交叉驗證。',
  url: URL,
  creator: { '@id': 'https://www.minghuiedu.com/#organization' },
  temporalCoverage: '2022/2026',
  inLanguage: 'zh-TW',
  isAccessibleForFree: true,
  license: 'https://www.minghuiedu.com/press',
  distribution: DOWNLOADS.filter((d) => d.href.endsWith('.pdf')).map((d) => ({
    '@type': 'DataDownload',
    name: d.name,
    encodingFormat: 'application/pdf',
    contentUrl: `https://www.minghuiedu.com${d.href}`,
  })),
};

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-6">
      <p className="text-xs font-semibold tracking-[0.15em] mb-2" style={{ color: 'var(--accent)' }}>{eyebrow}</p>
      <h2 className="font-display font-bold text-2xl" style={{ color: 'var(--navy)' }}>{title}</h2>
    </div>
  );
}

export default function PressPage() {
  return (
    <div>
      <JsonLd data={datasetSchema} />

      <section className="relative overflow-hidden py-16" style={{ background: 'var(--navy)' }}>
        <div className="dot-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className={`relative ${inner}`}>
          <p className="text-xs font-semibold tracking-[0.15em] mb-3" style={{ color: 'var(--accent-light)' }}>媒體資料室</p>
          <h1 className="font-display font-bold leading-[1.25] mb-4" style={{ color: '#fff', fontSize: 'clamp(1.8rem, 4.6vw, 2.8rem)' }}>
            學測五年答案分布研究：數學全部用猜約 15 分，「不會就選 C」六科都不成立
          </h1>
          <p className="text-lg leading-relaxed max-w-3xl" style={{ color: 'rgba(255,255,255,0.7)' }}>
            明慧教育逐題比對大考中心公布的 111 到 115 學年度官方試卷與參考答案，分析國文、英文、數學A、數學B、社會、自然六科共 970 道選擇題，六科都寫成預印本論文。本頁數字、圖表與檔案歡迎媒體引用。
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <TrackedLink
              href="/press/press-release-gsat-answer-distribution.pdf"
              target="_blank"
              rel="noopener"
              ga={{ event: 'press_download', location: 'press_hero', name: '新聞稿 PDF' }}
              className="px-5 py-3 font-semibold text-white"
              style={{ background: 'var(--accent)' }}
            >
              下載新聞稿
            </TrackedLink>
            <TrackedLink
              href={`mailto:${EMAIL}`}
              ga={{ event: 'press_contact', location: 'press_hero', name: 'email' }}
              className="px-5 py-3 font-semibold border"
              style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.4)' }}
            >
              聯絡受訪
            </TrackedLink>
          </div>
          <p className="text-xs mt-5" style={{ color: 'rgba(255,255,255,0.5)' }}>發布：2026 年 12 月｜研究團隊：明慧教育</p>
        </div>
      </section>

      <section data-section="findings" style={{ background: 'var(--cream)' }}>
        <div className={`${inner} py-12`}>
          <SectionTitle eyebrow="主要發現" title="五個主要發現" />
          <ol className="grid gap-4 sm:grid-cols-2">
            {FINDINGS.map((f, i) => (
              <li key={f.title} className="rounded-2xl bg-white p-6 border" style={{ borderColor: 'var(--border)' }}>
                <span className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>發現 {i + 1}</span>
                <h3 className="font-bold text-lg mt-1 mb-2" style={{ color: 'var(--navy)' }}>{f.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{f.body}</p>
              </li>
            ))}
          </ol>
          <p className="text-xs mt-5 leading-relaxed" style={{ color: 'var(--muted)' }}>
            研究限制：樣本為五個年度，事後觀察到的型態不保證 116 學年度延續。這份研究的用途是交卷前檢查與時間不夠時的作答決策，不建議考生拿來取代作答。
          </p>
        </div>
      </section>

      <section data-section="numbers" style={{ background: 'var(--surface)' }}>
        <div className={`${inner} py-12`}>
          <SectionTitle eyebrow="可直接引用" title="六科重點數字" />
          <div className="overflow-x-auto rounded-2xl border bg-white" style={{ borderColor: 'var(--border)' }}>
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: 'var(--cream)', color: 'var(--navy)' }}>
                  <th className="text-left p-3 whitespace-nowrap">科目</th>
                  <th className="text-left p-3 whitespace-nowrap">題數</th>
                  <th className="text-left p-3">重點數字</th>
                </tr>
              </thead>
              <tbody>
                {NUMBERS.map((r) => (
                  <tr key={r.subject} className="border-t" style={{ borderColor: 'var(--border)' }}>
                    <td className="p-3 font-semibold whitespace-nowrap" style={{ color: 'var(--navy)' }}>{r.subject}</td>
                    <td className="p-3 whitespace-nowrap">{r.n}</td>
                    <td className="p-3 leading-relaxed" style={{ color: 'var(--muted)' }}>{r.text}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section data-section="charts" style={{ background: 'var(--cream)' }}>
        <div className={`${inner} py-12`}>
          <SectionTitle eyebrow="圖表" title="圖表下載" />
          <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>點圖片開啟原尺寸 PNG，可直接下載使用。</p>
          <ul className="grid gap-6 md:grid-cols-2">
            {CHARTS.map((c) => (
              <li key={c.src} className="rounded-2xl bg-white p-3 border" style={{ borderColor: 'var(--border)' }}>
                <TrackedLink
                  href={c.src}
                  target="_blank"
                  rel="noopener"
                  ga={{ event: 'press_download', location: 'press_charts', name: c.name }}
                >
                  <Image src={c.src} alt={c.alt} width={c.w} height={c.h} className="w-full h-auto rounded-lg" />
                </TrackedLink>
                <p className="text-sm font-semibold mt-2 px-1" style={{ color: 'var(--navy)' }}>{c.name}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section data-section="downloads" style={{ background: 'var(--surface)' }}>
        <div className={`${inner} py-12`}>
          <SectionTitle eyebrow="檔案" title="新聞稿與六科速查表" />
          <ul className="grid gap-3 sm:grid-cols-2">
            {DOWNLOADS.map((d) => (
              <li key={d.href}>
                <TrackedLink
                  href={d.href}
                  target="_blank"
                  rel="noopener"
                  ga={{ event: 'press_download', location: 'press_files', name: d.name }}
                  className="flex items-center justify-between rounded-xl bg-white px-5 py-4 border hover:shadow-md transition-shadow"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <span className="font-semibold" style={{ color: 'var(--navy)' }}>{d.name}</span>
                  <span className="text-xs" style={{ color: 'var(--accent)' }}>下載</span>
                </TrackedLink>
              </li>
            ))}
          </ul>
          <p className="text-sm mt-5" style={{ color: 'var(--muted)' }}>六科研究都已寫成預印本論文（每科 7 到 13 頁，合計 55 頁，含統計檢定與研究限制）。論文、完整分析報告與逐年明細，請來信索取。</p>
        </div>
      </section>

      <section data-section="gsat116" style={{ background: 'var(--cream)' }}>
        <div className={`${inner} py-12`}>
          <SectionTitle eyebrow="考後更新" title="116 學測答案分布" />
          <div className="rounded-2xl bg-white p-6 border" style={{ borderColor: 'var(--border)' }}>
            <p className="leading-relaxed" style={{ color: 'var(--ink, #1f2937)' }}>
              116 學年度學測 1 月 22 日至 24 日舉行。大考中心公布答案後，明慧教育會在當晚更新本區，加入第六年的資料，檢查國文「每年 5 到 7 次」、數學B「(3) 每年 2 次」等規律有沒有延續。
            </p>
            <TrackedInternalLink
              href="/gsat-answers"
              ga={{ event: 'internal_click', location: 'press_gsat116', name: '學測對答案' }}
              className="inline-block mt-4 text-sm font-semibold"
              style={{ color: 'var(--accent)' }}
            >
              考生對答案與級分換算 →
            </TrackedInternalLink>
          </div>
        </div>
      </section>

      <section data-section="spokesperson" style={{ background: 'var(--surface)' }}>
        <div className={`${inner} py-12 grid gap-8 md:grid-cols-2`}>
          <div>
            <SectionTitle eyebrow="受訪者" title="賴森奎｜明慧教育創辦人" />
            <figure className="mb-5 max-w-[260px]">
              <Image
                src="/press/laisenkui-photo.jpg"
                alt="明慧教育創辦人賴森奎"
                width={1080}
                height={1080}
                className="w-full h-auto rounded-2xl"
              />
              <figcaption className="text-xs mt-2" style={{ color: 'var(--muted)' }}>
                受訪照片，媒體可使用。
                <TrackedLink
                  href="/press/laisenkui-photo.jpg"
                  target="_blank"
                  rel="noopener"
                  download
                  ga={{ event: 'press_download', location: 'press_spokesperson', name: '受訪照片' }}
                  className="font-semibold ml-1"
                  style={{ color: 'var(--accent)' }}
                >
                  下載原圖
                </TrackedLink>
              </figcaption>
            </figure>
            <p className="leading-relaxed" style={{ color: 'var(--muted)' }}>
              國立臺灣大學學士、碩士，北京大學生物醫學博士班。高中家教 12 年，創辦 DELC 科系探索營並舉辦十屆，經營 YouTube 頻道「Go To NTU 奎哥我要上台大」。曾接受工商時報、壹電視、民視、1111 人力銀行等媒體採訪，並在 ETtoday 雲論、自由時報自由評論網、風傳媒發表升學專文。
            </p>
            <h3 className="font-bold mt-6 mb-3" style={{ color: 'var(--navy)' }}>受訪與報導</h3>
            <ul className="space-y-2 text-sm mb-2" style={{ color: 'var(--muted)' }}>
              {PAST_MEDIA.map((m) => (
                <li key={m.href}>
                  ・{m.outlet}（{m.date}，{m.kind}）
                  <TrackedLink
                    href={m.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    ga={{ event: 'media_click', location: 'press_past_media', name: m.outlet }}
                    className="font-semibold ml-1"
                    style={{ color: 'var(--accent)' }}
                  >
                    {m.title}
                  </TrackedLink>
                </li>
              ))}
            </ul>
            <h3 className="font-bold mt-6 mb-3" style={{ color: 'var(--navy)' }}>可受訪主題</h3>
            <ul className="space-y-2 text-sm" style={{ color: 'var(--muted)' }}>
              {TOPICS.map((t) => (
                <li key={t}>・{t}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-white p-6 border h-fit" style={{ borderColor: 'var(--border)' }}>
            <h3 className="font-bold text-lg mb-3" style={{ color: 'var(--navy)' }}>媒體聯絡</h3>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
              Email：
              <TrackedLink
                href={`mailto:${EMAIL}`}
                ga={{ event: 'press_contact', location: 'press_contact', name: 'email' }}
                className="font-semibold"
                style={{ color: 'var(--accent)' }}
              >
                {EMAIL}
              </TrackedLink>
              <br />
              Email 聯繫最快，通常 12 小時內回覆。
            </p>
            <h3 className="font-bold mt-6 mb-2" style={{ color: 'var(--navy)' }}>引用說明</h3>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
              歡迎引用本頁數字與圖表，請註明「資料來源：明慧教育學測答案分布研究」。數字以本頁與下載檔為準。
            </p>
          </div>
        </div>
      </section>

      <FaqSection items={FAQ} />
    </div>
  );
}
