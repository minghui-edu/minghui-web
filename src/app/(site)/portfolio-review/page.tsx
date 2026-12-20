import type { Metadata } from 'next';
import { ChevronRight } from 'lucide-react';
import { TrackedLink, TrackedInternalLink } from '@/components/ui/TrackedLink';

/**
 * 備審與學習歷程服務頁（2026-12-21 Timy 指示直接上架、價格與綠界都設好）
 * 產品與流程：明慧教育/01_產品/PRD/2026-12-21_課程學習成果與學習歷程自述_產品設計.md
 *            明慧教育/01_產品/學測後升學服務/04_課程學習成果與自述_服務流程.md
 * 付款：綠界收款連結，付完到官方 LINE 傳後五碼開案。
 */

const inner = 'max-w-5xl mx-auto px-4 sm:px-6 lg:px-8';
const LINE_PAID = 'https://line.me/R/oaMessage/%40minghuiedu/?' + encodeURIComponent('已付款');

type Plan = { label: string; price: number; href: string };

/** 綠界連結還沒建好的方案（href 以 PAY_ 開頭），先導到官方 LINE 帶入購買訊息 */
function payHref(title: string, pl: Plan) {
  if (!pl.href.startsWith('PAY_')) return pl.href;
  const msg = `購買 ${title}（${pl.label}）NT$${pl.price}`;
  return 'https://line.me/R/oaMessage/%40minghuiedu/?' + encodeURIComponent(msg);
}
type Product = {
  id: string;
  item: string;
  grade: string;
  title: string;
  desc: string;
  youGive: string[];
  youGet: string[];
  time: string;
  plans: Plan[];
};

const PRODUCTS: Product[] = [
  {
    id: 'course-results',
    item: '02 課程學習成果',
    grade: '高三',
    title: '課程學習成果挑選與簡述健檢',
    desc: '每個校系只看 3 件課程學習成果。從你已經上傳的成果裡，幫每個校系挑出最對味的 3 件，並逐句修改 100 字簡述。',
    youGive: ['目標校系，最多 3 個', '已認證的課程學習成果，最多 6 件', '每件目前的 100 字簡述'],
    youGet: ['每個校系建議放的 3 件與理由', '6 件簡述逐句修改建議', '修改後 1 次複檢'],
    time: '72 小時內交付報告',
    plans: [
      { label: '單買', price: 1480, href: 'PAY_2A' },
      { label: '加備審健檢合買', price: 3980, href: 'PAY_2A_BUNDLE' },
    ],
  },
  {
    id: 'project-coaching',
    item: '02 課程學習成果',
    grade: '高一、高二',
    title: '專題成果陪跑',
    desc: '把一份課堂作業或營隊專題，做成拿得出手的課程學習成果。做得好的，可以直接投全國小論文比賽。',
    youGive: ['想讀的學群與想做的方向', '一份起點素材：作業、報告或營隊專題', '可以上課的時段'],
    youGet: ['4 次一對一線上課，每次 60 分鐘', '每次課後重點與作業', '定稿檢查與書面總評'],
    time: '兩週一次，共 8 週',
    plans: [
      { label: '一般', price: 4800, href: 'PAY_2B' },
      { label: 'DELC 營隊學員', price: 3980, href: 'PAY_2B_DELC' },
    ],
  },
  {
    id: 'review-check',
    item: '04 學習歷程自述',
    grade: '高三',
    title: '備審健檢',
    desc: '交備審前，照教授看資料的角度逐段檢查自述與備審資料，標出問題、給引導問題，告訴你先改哪三處。',
    youGive: ['目標校系，最多 3 個', '備審資料或學習歷程自述（PDF 或 Word）'],
    youGet: ['逐段標記與修改建議', '先改哪三處的優先順序', '修改後 1 次複檢'],
    time: '72 小時內交付報告',
    plans: [{ label: '最多 3 校系', price: 2980, href: 'https://p.ecpay.com.tw/9575E10' }],
  },
  {
    id: 'statement-coaching',
    item: '04 學習歷程自述',
    grade: '高三',
    title: '學習歷程自述陪寫',
    desc: '學習歷程反思、就讀動機、未來學習計畫三段，從挖素材到定稿一路陪你寫完。文字都是你自己的，老師負責提問與修改建議。',
    youGive: ['主要校系 1 個，另外最多 2 個', '經歷清單與目前的草稿（沒有也可以）', '繳交期限'],
    youGet: ['2 次一對一會談，各 45 分鐘', '3 輪書面修改', '3 個校系版本的最後檢查'],
    time: '14 天完成，急件 7 天',
    plans: [
      { label: '標準', price: 6800, href: 'PAY_4A' },
      { label: '急件（距繳交 7 天內）', price: 8800, href: 'PAY_4A_RUSH' },
    ],
  },
];

// 備審四大項（2026-12-21 由營隊頁搬來；件數依 116 學年度大學個人申請規定）
const REVIEW_ITEMS = [
  { no: '01', title: '修課紀錄', desc: '高中三年各科成績，由高中學校統一上傳。',
    services: [{ label: '專業家教', href: '/tutor' }, { label: '高分筆記', href: '/notes' }, { label: '數學模考', href: '/mock-exam' }] },
  { no: '02', title: '課程學習成果', desc: '課堂上完成的作業、報告與實作，每個校系最多看 3 件。',
    services: [{ label: '課程學習成果挑選健檢', href: '#course-results' }, { label: '專題成果陪跑', href: '#project-coaching' }] },
  { no: '03', title: '多元表現', desc: '社團、幹部、競賽、營隊、自主學習等課堂以外的經歷。每個校系最多看 10 件，另附 800 字綜整心得。',
    services: [{ label: '科系營隊與講座', href: '/exploration' }, { label: '海外遊學', href: '/overseas' }] },
  { no: '04', title: '學習歷程自述', desc: '包含學習歷程反思、就讀動機、未來學習計畫與生涯規劃。',
    services: [{ label: '備審健檢', href: '#review-check' }, { label: '學習歷程自述陪寫', href: '#statement-coaching' }, { label: '科系測驗', href: '/major-quiz' }] },
];

const STEPS = [
  { no: '1', title: '選方案下單', desc: '點方案按鈕，線上付款或到官方 LINE 下單。' },
  { no: '2', title: 'LINE 傳後五碼', desc: '到明慧官方 LINE 傳「已付款」、付款後五碼與購買項目。' },
  { no: '3', title: '上傳資料', desc: '24 小時內收到上傳表單與預約連結，照表單交資料。' },
  { no: '4', title: '開始服務', desc: '依各方案的時程交付報告或上課。' },
];

export const metadata: Metadata = {
  title: '備審與學習歷程服務｜課程學習成果、學習歷程自述、備審健檢',
  description:
    '明慧教育備審服務：課程學習成果挑選與簡述健檢、專題成果陪跑、備審健檢、學習歷程自述陪寫。線上付款，一對一陪你改，不代寫。',
  alternates: { canonical: 'https://www.minghuiedu.com/portfolio-review' },
};

export default function PortfolioReviewPage() {
  return (
    <div>
      <section className="relative overflow-hidden py-16" style={{ background: 'var(--navy)' }}>
        <div className="dot-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className={`relative ${inner}`}>
          <p className="text-xs font-semibold tracking-[0.15em] mb-3" style={{ color: 'var(--accent-light)' }}>備審與學習歷程服務</p>
          <h1 className="font-display font-bold leading-[1.2] mb-4" style={{ color: '#fff', fontSize: 'clamp(1.9rem, 5vw, 3rem)' }}>
            課程學習成果、學習歷程自述，一對一陪你改
          </h1>
          <p className="text-lg leading-relaxed max-w-2xl" style={{ color: 'rgba(255,255,255,0.65)' }}>
            備審四大項裡，最多人卡關的是課程學習成果和學習歷程自述。所有文字都由你自己寫，老師負責看出問題、提問引導，讓教授讀得出你是誰。
          </p>
          <nav className="flex flex-wrap gap-2 mt-6" aria-label="服務列表">
            {PRODUCTS.map((p) => (
              <a key={p.id} href={`#${p.id}`} className="text-sm px-3 py-1.5" style={{ border: '1px solid rgba(255,255,255,0.25)', color: '#fff' }}>
                {p.title}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <section style={{ background: 'var(--surface)' }}>
        <div className={`${inner} py-12`}>
          <h2 className="font-display font-bold text-2xl mb-2" style={{ color: 'var(--navy)' }}>備審資料的四大項</h2>
          <p className="text-sm leading-relaxed mb-6 max-w-3xl" style={{ color: 'var(--muted)' }}>
            大學個人申請第二階段，校系教授會書面審查每位考生的學習歷程檔案。每一項明慧都有對應的服務。
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {REVIEW_ITEMS.map(({ no, title, desc, services }) => (
              <div key={no} className="flex flex-col bg-white p-5 border" style={{ borderColor: 'var(--border)' }}>
                <p className="text-xs font-bold tracking-widest" style={{ color: 'var(--accent)' }}>{no}</p>
                <h3 className="font-bold text-lg mt-1 mb-2" style={{ color: 'var(--navy)' }}>{title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{desc}</p>
                <div className="mt-auto pt-4">
                  <p className="text-[11px] font-semibold tracking-wider mb-2 pt-3" style={{ color: 'var(--accent)', borderTop: '1px solid var(--border)' }}>
                    明慧可以幫你
                  </p>
                  <ul className="space-y-1.5 lg:min-h-[84px]">
                    {services.map((sv) => (
                      <li key={sv.label}>
                        <TrackedInternalLink
                          href={sv.href}
                          ga={{ event: 'cta_click', location: 'portfolio_review_items', name: `${no}_${sv.label}` }}
                          className="inline-flex items-center gap-1 text-sm font-medium hover:underline underline-offset-4"
                          style={{ color: 'var(--navy)' }}
                        >
                          {sv.label}
                          <ChevronRight aria-hidden="true" size={14} style={{ color: 'var(--accent)' }} />
                        </TrackedInternalLink>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs mt-6" style={{ color: 'var(--muted)' }}>件數依 116 學年度大學個人申請規定整理，各校系要求不同，請以該校系簡章分則為準。</p>
        </div>
      </section>

      <section style={{ background: 'var(--cream)' }}>
        <div className={`${inner} py-12 space-y-6`}>
          {PRODUCTS.map((p) => (
            <article id={p.id} key={p.id} className="bg-white p-6 sm:p-8 border scroll-mt-24" style={{ borderColor: 'var(--border)' }}>
              <p className="text-xs font-semibold mb-1" style={{ color: 'var(--accent)' }}>
                {p.item}・適合{p.grade}
              </p>
              <h2 className="font-display font-bold text-2xl mb-2" style={{ color: 'var(--navy)' }}>{p.title}</h2>
              <p className="text-sm leading-relaxed mb-5 max-w-3xl" style={{ color: 'var(--muted)' }}>{p.desc}</p>

              <div className="grid gap-5 md:grid-cols-3 mb-6">
                <div>
                  <p className="text-sm font-bold mb-2" style={{ color: 'var(--navy)' }}>你要準備</p>
                  <ul className="text-sm space-y-1" style={{ color: 'var(--muted)' }}>
                    {p.youGive.map((g) => <li key={g}>・{g}</li>)}
                  </ul>
                </div>
                <div>
                  <p className="text-sm font-bold mb-2" style={{ color: 'var(--navy)' }}>你會拿到</p>
                  <ul className="text-sm space-y-1" style={{ color: 'var(--muted)' }}>
                    {p.youGet.map((g) => <li key={g}>・{g}</li>)}
                  </ul>
                </div>
                <div>
                  <p className="text-sm font-bold mb-2" style={{ color: 'var(--navy)' }}>時程</p>
                  <p className="text-sm" style={{ color: 'var(--muted)' }}>{p.time}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {p.plans.map((pl) => (
                  <TrackedLink
                    key={pl.label}
                    href={payHref(p.title, pl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    ga={{ event: 'purchase_click', location: 'portfolio_review', name: `${p.id}_${pl.price}` }}
                    className="flex flex-col px-5 py-3 transition-opacity hover:opacity-90"
                    style={{ background: 'var(--accent)', color: 'var(--navy)' }}
                  >
                    <span className="text-xs font-medium">{pl.label}</span>
                    <span className="font-bold text-lg">NT${pl.price.toLocaleString()}　立即購買</span>
                  </TrackedLink>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section style={{ background: 'var(--surface)' }}>
        <div className={`${inner} py-12`}>
          <h2 className="font-display font-bold text-2xl mb-6" style={{ color: 'var(--navy)' }}>購買流程</h2>
          <ol className="grid gap-4 md:grid-cols-4 mb-8">
            {STEPS.map((s) => (
              <li key={s.no} className="bg-white p-5 border" style={{ borderColor: 'var(--border)' }}>
                <span className="font-display font-bold text-2xl" style={{ color: 'var(--accent)' }}>{s.no}</span>
                <p className="font-bold mt-1 mb-1" style={{ color: 'var(--navy)' }}>{s.title}</p>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{s.desc}</p>
              </li>
            ))}
          </ol>
          <TrackedLink
            href={LINE_PAID}
            target="_blank"
            rel="noopener noreferrer"
            ga={{ event: 'line_click', location: 'portfolio_review', name: '已付款' }}
            className="inline-block px-6 py-3 font-semibold text-white"
            style={{ background: '#06C755' }}
          >
            付款完成，到 LINE 傳後五碼
          </TrackedLink>
          <ul className="text-xs leading-relaxed mt-8 space-y-1" style={{ color: 'var(--muted)' }}>
            <li>・所有文字由學生自己完成，老師只提供標記、提問與修改建議，不代寫。</li>
            <li>・服務內容以回饋次數與項目計算，不保證錄取結果。</li>
            <li>・退費：會談前 3 天取消全額退費，改期一次免費，當天缺席不退；書面服務在老師開始審閱前可全額退費。</li>
            <li>・DELC 營隊學員價需為歷屆營隊學員，付款後在 LINE 核對報名資料。</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
