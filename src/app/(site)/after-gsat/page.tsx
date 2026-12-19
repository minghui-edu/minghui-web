import type { Metadata } from 'next';
import { TrackedInternalLink, TrackedLink } from '@/components/ui/TrackedLink';

/**
 * 學測後升學服務頁（2026-12-19 上線）
 * 依 明慧教育/01_產品/學測後升學服務/00_服務總覽_價格準備與宣傳.md。
 * 學測前不推價格（總覽第五節規則 1），所以頁面不寫價格，只收候補。
 * 三份免費 PDF 與 /free-resources 同一組 Drive 連結；日期依甄選會 116 申請入學日程。
 */

const inner = 'max-w-5xl mx-auto px-4 sm:px-6 lg:px-8';

function lineMsg(keyword: string) {
  return `https://line.me/R/oaMessage/%40minghuiedu/?${encodeURIComponent(keyword)}`;
}

export const metadata: Metadata = {
  title: '學測後升學服務｜選系諮詢、備審健檢、二階面試練習',
  description:
    '學測成績公布後，明慧教育提供選系諮詢、備審健檢與二階面試練習。現在可以先在官方 LINE 登記候補，開放時優先通知。',
  alternates: { canonical: 'https://www.minghuiedu.com/after-gsat' },
};

const SERVICES = [
  {
    keyword: '選系諮詢',
    tag: '成績公布後開放',
    title: '選系諮詢',
    desc: '拿著學測成績，一起把個人申請的 6 個志願排好：哪些校系採計對你有利、哪些是安全牌、哪些值得衝。線上一對一進行。',
    points: ['看各校系採計科目與倍率', '依興趣與成績排志願順序', '整理備審與面試的準備方向'],
  },
  {
    keyword: '備審',
    tag: '成績公布後一週開放',
    title: '備審健檢',
    desc: '交備審前，照教授看資料的角度逐項檢查：學習歷程有沒有對到校系要的能力、內容有沒有說服力，附修改建議。',
    points: ['最多 3 個校系', '逐項標出可以補強的地方', '修改後可再看一次'],
  },
  {
    keyword: '面試',
    tag: '一階放榜後開放',
    title: '二階面試練習',
    desc: '依校系常考題型準備，從自我介紹到備審追問一題一題練，練完知道哪裡講太長、哪裡沒講到重點。',
    points: ['校系常考題整理', '自我介紹與備審追問練習', '模擬面試回饋'],
  },
];

const FREE_PDFS = [
  {
    tag: '選系',
    title: '個申 6 個志願選填檢查表',
    desc: '6 個志願逐項檢查採計科目、檢定、篩選倍率、二階日期與審查資料，附 116 申請入學重要日期。',
    href: 'https://drive.google.com/file/d/1S7y6IhdYMd4LQk6wiLWi0vIQXoGxwsE0/view',
  },
  {
    tag: '備審',
    title: '備審自評檢核表',
    desc: '照審查資料五大類逐項勾，附每一類的弱例子和好例子對照。',
    href: 'https://drive.google.com/file/d/1X_CPDqw4dhTjzXgQQQsvLJ1UtSy78f9I/view',
  },
  {
    tag: '面試',
    title: '二階面試十類必準備題',
    desc: '從 860 個校系的面試題整理出十類題型，依出現比例排序，每類附一題例題。',
    href: 'https://drive.google.com/file/d/1zmNp3_zDUenBtnqt8xWxHKwSCcpOlQWG/view',
  },
];

const TIMELINE = [
  { when: '1/22 起', what: '學測' },
  { when: '2/25', what: '成績公布，選系諮詢開放' },
  { when: '3/23～3/24', what: '個人申請報名，備審健檢開放' },
  { when: '3/30', what: '第一階段篩選結果，面試練習開放' },
  { when: '4/29 起', what: '各校系陸續截止上傳審查資料（日期由各大學自訂）' },
  { when: '約 5 月中～5 月底', what: '各校二階面試' },
];

export default function AfterGsatPage() {
  return (
    <div>
      <section className="relative overflow-hidden py-16" style={{ background: 'var(--navy)' }}>
        <div className="dot-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className={`relative ${inner}`}>
          <p className="text-xs font-semibold tracking-[0.15em] mb-3" style={{ color: 'var(--accent-light)' }}>學測後升學服務</p>
          <h1 className="font-display font-bold leading-[1.2] mb-4" style={{ color: '#fff', fontSize: 'clamp(1.9rem, 5vw, 3rem)' }}>
            考完學測，接下來的選系、備審、面試
          </h1>
          <p className="text-lg leading-relaxed max-w-2xl" style={{ color: 'rgba(255,255,255,0.65)' }}>
            成績公布到二階面試只有三個月。三項服務會在各自需要的時間點開放，現在先登記候補，開放時候補名單會先收到通知。
          </p>
          <TrackedLink
            href={lineMsg('升學')}
            target="_blank"
            rel="noopener noreferrer"
            ga={{ event: 'line_click', location: 'after_gsat_hero', name: '升學' }}
            className="inline-block mt-6 px-6 py-3 font-semibold text-white"
            style={{ background: '#06C755' }}
          >
            LINE 傳「升學」登記候補
          </TrackedLink>
        </div>
      </section>

      <section style={{ background: 'var(--cream)' }}>
        <div className={`${inner} py-12`}>
          <h2 className="font-display font-bold text-2xl mb-6" style={{ color: 'var(--navy)' }}>三項服務</h2>
          <ul className="grid gap-4 md:grid-cols-3">
            {SERVICES.map((s) => (
              <li key={s.keyword} className="flex flex-col bg-white p-6 border" style={{ borderColor: 'var(--border)' }}>
                <span className="text-xs font-semibold mb-1" style={{ color: 'var(--accent)' }}>{s.tag}</span>
                <span className="font-bold text-xl mb-2" style={{ color: 'var(--navy)' }}>{s.title}</span>
                <span className="text-sm leading-relaxed mb-3" style={{ color: 'var(--muted)' }}>{s.desc}</span>
                <ul className="text-sm space-y-1 mb-5 flex-1" style={{ color: 'var(--navy)' }}>
                  {s.points.map((p) => (
                    <li key={p}>・{p}</li>
                  ))}
                </ul>
                <TrackedLink
                  href={lineMsg(s.keyword)}
                  target="_blank"
                  rel="noopener noreferrer"
                  ga={{ event: 'line_click', location: 'after_gsat_service', name: s.keyword }}
                  className="self-start px-4 py-2 text-sm font-semibold text-white"
                  style={{ background: '#06C755' }}
                >
                  LINE 傳「{s.keyword}」看說明
                </TrackedLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section style={{ background: 'var(--surface)' }}>
        <div className={`${inner} py-12`}>
          <h2 className="font-display font-bold text-2xl mb-2" style={{ color: 'var(--navy)' }}>先免費試試</h2>
          <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>三份檢查表點了直接開 PDF；還沒想好要選什麼科系，可以先做科系測驗。</p>
          <ul className="grid gap-4 md:grid-cols-3 mb-4">
            {FREE_PDFS.map((it) => (
              <li key={it.href}>
                <TrackedLink
                  href={it.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  ga={{ event: 'free_resource_click', location: 'after_gsat', name: it.title }}
                  className="flex h-full flex-col bg-white p-5 border hover:shadow-md transition-shadow"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <span className="text-xs font-semibold mb-1" style={{ color: 'var(--accent)' }}>免費 PDF・{it.tag}</span>
                  <span className="font-bold text-lg mb-2" style={{ color: 'var(--navy)' }}>{it.title}</span>
                  <span className="text-sm leading-relaxed mb-3 flex-1" style={{ color: 'var(--muted)' }}>{it.desc}</span>
                  <span className="text-sm font-semibold" style={{ color: 'var(--navy)' }}>免費下載 PDF →</span>
                </TrackedLink>
              </li>
            ))}
          </ul>
          <TrackedInternalLink
            href="/major-quiz"
            ga={{ event: 'free_resource_click', location: 'after_gsat', name: '科系羅盤免費測驗' }}
            className="flex flex-col bg-white p-5 border max-w-md hover:shadow-md transition-shadow"
            style={{ borderColor: 'var(--border)' }}
          >
            <span className="text-xs font-semibold mb-1" style={{ color: 'var(--accent)' }}>免費測驗</span>
            <span className="font-bold text-lg mb-2" style={{ color: 'var(--navy)' }}>科系羅盤</span>
            <span className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>回答興趣與能力題目，看 18 個學群裡哪幾個最適合你。</span>
          </TrackedInternalLink>
        </div>
      </section>

      <section style={{ background: 'var(--cream)' }}>
        <div className={`${inner} py-12`}>
          <h2 className="font-display font-bold text-2xl mb-2" style={{ color: 'var(--navy)' }}>時間表</h2>
          <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>依甄選會 116 學年度申請入學日程，二階日期為各校系概估，正式日期以大考中心與甄選會公告為準。</p>
          <ol className="space-y-3">
            {TIMELINE.map((t) => (
              <li key={t.when} className="flex gap-4 bg-white p-4 border" style={{ borderColor: 'var(--border)' }}>
                <span className="font-semibold shrink-0 w-36" style={{ color: 'var(--accent)' }}>{t.when}</span>
                <span style={{ color: 'var(--navy)' }}>{t.what}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
