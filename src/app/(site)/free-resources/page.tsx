import type { Metadata } from 'next';
import { TrackedInternalLink, TrackedLink } from '@/components/ui/TrackedLink';

const inner = 'max-w-6xl mx-auto px-4 sm:px-6 lg:px-8';
const LINE_ADD = 'https://lin.ee/OPD3JbH';

/** 開 LINE 並預填關鍵字（關鍵字只用 LINE 關鍵字總表上的詞） */
function lineMsg(keyword: string) {
  return `https://line.me/R/oaMessage/%40minghuiedu/?${encodeURIComponent(keyword)}`;
}

export const metadata: Metadata = {
  title: '學測免費資源下載｜筆記試讀、數學答案分布論文、讀書計畫表',
  description:
    '明慧教育整理的學測免費資源：數學 A／B 答案分布論文、英文作文與國寫筆記試閱、高頻單字試讀、自然與社會筆記試讀、科系測驗、互動圖解、歷屆試題下載整理。加 LINE 傳關鍵字就能領。',
  openGraph: {
    title: '學測免費資源下載 | 明慧教育',
    description: '筆記試讀、數學答案分布論文、科系測驗與讀書計畫表，加 LINE 傳關鍵字就能領。',
    url: 'https://www.minghuiedu.com/free-resources',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  alternates: { canonical: 'https://www.minghuiedu.com/free-resources' },
};

type LineItem = { title: string; desc: string; keyword: string; tag: string };
type WebItem = { title: string; desc: string; href: string; tag: string };

const LINE_ITEMS: LineItem[] = [
  {
    tag: '數學・物理・化學',
    title: '115 學測數學 A／B、物理、化學真題拆解（整冊免費）',
    desc: '115 學測數A、數B、物理、化學逐題拆解，每題寫解題路線、每個選項逐一看，附大考中心答對率。',
    keyword: '真題拆解',
  },
  {
    tag: '數學',
    title: '學測數學 A／B 答案分布論文',
    desc: '歷屆學測數學選擇題的答案分布統計，看完知道真的不會時該怎麼選。',
    keyword: '數學論文',
  },
  {
    tag: '英文・國文',
    title: '英文作文、國寫筆記試閱',
    desc: '英文作文 13 頁、國寫 12 頁試閱，含題型整理與範文拆解。',
    keyword: '試閱',
  },
  {
    tag: '英文',
    title: '近五年學測高頻單字筆記試讀',
    desc: '依五年考卷出現次數整理的單字筆記，試讀版 11 頁。',
    keyword: '單字',
  },
  {
    tag: '自然・社會・會考',
    title: '各科精華筆記試讀',
    desc: '物理、化學、生物、地科與公民、歷史、地理筆記的試讀 PDF，國中會考筆記也在這裡。',
    keyword: '筆記',
  },
];

type PdfItem = { title: string; desc: string; href: string; tag: string; keyword: string; service: string };

/** 學測後升學服務的免費鉤子（Drive 公開檢視），一對一協助走 LINE 關鍵字 */
const AFTER_GSAT_ITEMS: PdfItem[] = [
  {
    tag: '個人申請',
    title: '個申 6 個志願選填檢查表',
    desc: '6 個志願逐項檢查採計科目、檢定、篩選倍率、二階日期與審查資料，附 116 申請入學重要日期。',
    href: 'https://drive.google.com/file/d/1S7y6IhdYMd4LQk6wiLWi0vIQXoGxwsE0/view',
    keyword: '選系諮詢',
    service: '選系諮詢',
  },
  {
    tag: '備審資料',
    title: '備審自評檢核表',
    desc: '照審查資料五大類逐項勾，附每一類的弱例子和好例子對照。',
    href: 'https://drive.google.com/file/d/1X_CPDqw4dhTjzXgQQQsvLJ1UtSy78f9I/view',
    keyword: '備審',
    service: '備審健檢',
  },
  {
    tag: '二階面試',
    title: '二階面試十類必準備題',
    desc: '從 860 個校系的面試題整理出十類題型，依出現比例排序，每類附一題例題。',
    href: 'https://drive.google.com/file/d/1zmNp3_zDUenBtnqt8xWxHKwSCcpOlQWG/view',
    keyword: '面試',
    service: '面試練習',
  },
];

const WEB_ITEMS: WebItem[] = [
  {
    tag: '數學A',
    title: '學測數學A 考前 12 個掉分點（PDF）',
    desc: '從三次聯合模考的常錯題整理出來，每點附正確做法和 30 秒自測題，共 8 頁，直接下載。',
    href: '/free/gsat-math-a-12-mistakes.pdf',
  },
  {
    tag: '數學A',
    title: '數學A 免費模擬考 4 份',
    desc: '全範圍第 1、2 回加第一、二冊分冊卷，寫完輸入答案就拿到得分率和補強方向報告。',
    href: '/mock-exam',
  },
  {
    tag: '選系',
    title: '科系羅盤免費測驗',
    desc: '回答興趣與能力題目，看 18 個學群裡哪幾個最適合你。',
    href: '/major-quiz',
  },
  {
    tag: '研究',
    title: '學測五年答案分布研究',
    desc: '六科 970 道選擇題實測：「不會就選 C」有沒有用、猜題最多能多拿幾分，附六科速查表下載。',
    href: '/press',
  },
  {
    tag: '考後',
    title: '學測對答案與級分換算',
    desc: '大考中心公布答案後整理各科答案，並用原始分數估算級分。',
    href: '/gsat-answers',
  },
  {
    tag: '數學・物理・化學',
    title: '互動圖解',
    desc: '照課本章節做的互動圖，拉桿改數值，圖形跟著變。',
    href: '/tools',
  },
  {
    tag: '刷題',
    title: '學測歷屆試題與答案下載整理',
    desc: '各科歷屆試題、答案與詳解去哪裡下載，以及建議的刷題順序。',
    href: '/articles/gsat-past-papers-download',
  },
  {
    tag: '讀書計畫',
    title: '讀書計畫表範例',
    desc: '高中學測每日、每週讀書計畫的排法與範例。',
    href: '/articles/study-plan-template',
  },
];

export default function FreeResourcesPage() {
  return (
    <div>
      <section className="relative overflow-hidden py-16" style={{ background: 'var(--navy)' }}>
        <div className="dot-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className={`relative ${inner}`}>
          <p className="text-xs font-semibold tracking-[0.15em] mb-3" style={{ color: 'var(--accent-light)' }}>免費資源</p>
          <h1 className="font-display font-bold leading-[1.2] mb-4" style={{ color: '#fff', fontSize: 'clamp(1.9rem, 5vw, 3rem)' }}>
            學測免費資源，一頁領完
          </h1>
          <p className="text-lg leading-relaxed max-w-2xl" style={{ color: 'rgba(255,255,255,0.65)' }}>
            筆記試讀和數學論文放在明慧教育官方 LINE，加好友後傳關鍵字就會自動回覆檔案。測驗、圖解和整理文章直接在官網看。
          </p>
          <TrackedLink
            href={LINE_ADD}
            target="_blank"
            rel="noopener noreferrer"
            ga={{ event: 'line_click', location: 'free_resources_hero', name: '加入官方 LINE' }}
            className="inline-block mt-6 px-6 py-3 font-semibold text-white"
            style={{ background: '#06C755' }}
          >
            先加入官方 LINE
          </TrackedLink>
        </div>
      </section>

      <section style={{ background: 'var(--cream)' }}>
        <div className={`${inner} py-12`}>
          <h2 className="font-display font-bold text-2xl mb-2" style={{ color: 'var(--navy)' }}>加 LINE 傳關鍵字領取</h2>
          <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>
            手機點按鈕會直接打開 LINE 並帶入關鍵字，按送出就好。電腦版請先加好友，再手動傳關鍵字。
          </p>
          <ul className="grid gap-4 sm:grid-cols-2">
            {LINE_ITEMS.map((it) => (
              <li key={it.keyword} className="flex flex-col rounded-2xl bg-white p-6 border" style={{ borderColor: 'var(--border)' }}>
                <span className="text-xs font-semibold mb-1" style={{ color: 'var(--accent)' }}>{it.tag}</span>
                <span className="font-bold text-lg mb-2" style={{ color: 'var(--navy)' }}>{it.title}</span>
                <span className="text-sm leading-relaxed mb-4 flex-1" style={{ color: 'var(--muted)' }}>{it.desc}</span>
                <div className="flex items-center gap-3 flex-wrap">
                  <TrackedLink
                    href={lineMsg(it.keyword)}
                    target="_blank"
                    rel="noopener noreferrer"
                    ga={{ event: 'line_click', location: 'free_resources', name: it.keyword }}
                    className="px-4 py-2 text-sm font-semibold text-white"
                    style={{ background: '#06C755' }}
                  >
                    LINE 傳「{it.keyword}」
                  </TrackedLink>
                  <span className="text-xs" style={{ color: 'var(--muted)' }}>關鍵字：{it.keyword}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section style={{ background: 'var(--surface)' }}>
        <div className={`${inner} py-12`}>
          <h2 className="font-display font-bold text-2xl mb-2" style={{ color: 'var(--navy)' }}>學測後升學準備（免費下載）</h2>
          <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>
            成績公布後就用得到，點按鈕直接開 PDF。想要一對一協助，可以在 LINE 傳關鍵字登記候補，或先看{' '}
            <TrackedInternalLink href="/after-gsat" ga={{ event: 'free_resource_click', location: 'free_resources', name: '學測後升學服務' }} className="underline underline-offset-4" style={{ color: 'var(--navy)' }}>
              學測後升學服務
            </TrackedInternalLink>
            。
          </p>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {AFTER_GSAT_ITEMS.map((it) => (
              <li key={it.href} className="flex flex-col rounded-2xl bg-white p-6 border" style={{ borderColor: 'var(--border)' }}>
                <span className="text-xs font-semibold mb-1" style={{ color: 'var(--accent)' }}>{it.tag}</span>
                <span className="font-bold text-lg mb-2" style={{ color: 'var(--navy)' }}>{it.title}</span>
                <span className="text-sm leading-relaxed mb-4 flex-1" style={{ color: 'var(--muted)' }}>{it.desc}</span>
                <div className="flex items-center gap-3 flex-wrap">
                  <TrackedLink
                    href={it.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    ga={{ event: 'free_resource_click', location: 'free_resources', name: it.title }}
                    className="px-4 py-2 text-sm font-semibold text-white"
                    style={{ background: 'var(--navy)' }}
                  >
                    免費下載 PDF
                  </TrackedLink>
                  <TrackedLink
                    href={lineMsg(it.keyword)}
                    target="_blank"
                    rel="noopener noreferrer"
                    ga={{ event: 'line_click', location: 'free_resources', name: it.keyword }}
                    className="text-sm font-semibold underline underline-offset-4"
                    style={{ color: '#06A94D' }}
                  >
                    {it.service}：LINE 傳「{it.keyword}」
                  </TrackedLink>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section style={{ background: 'var(--cream)' }}>
        <div className={`${inner} py-12`}>
          <h2 className="font-display font-bold text-2xl mb-6" style={{ color: 'var(--navy)' }}>直接在官網使用</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {WEB_ITEMS.map((it) => (
              <li key={it.href}>
                <TrackedInternalLink
                  href={it.href}
                  ga={{ event: 'free_resource_click', location: 'free_resources', name: it.title }}
                  className="flex h-full flex-col rounded-2xl bg-white p-5 border hover:shadow-md transition-shadow"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <span className="text-xs font-semibold mb-1" style={{ color: 'var(--accent)' }}>{it.tag}</span>
                  <span className="font-bold text-lg mb-2" style={{ color: 'var(--navy)' }}>{it.title}</span>
                  <span className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{it.desc}</span>
                </TrackedInternalLink>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
