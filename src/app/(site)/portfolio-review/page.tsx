import type { Metadata } from 'next';
import { ChevronRight } from 'lucide-react';
import { TrackedLink, TrackedInternalLink } from '@/components/ui/TrackedLink';

/**
 * 學習歷程服務頁（2026-12-21 Timy 指示直接上架、價格與綠界都設好；選單名稱「學習歷程」）
 * 版面：先看備審四大項 → 依項目（02、04）分區列產品 → 購買流程。
 * 產品與流程：明慧教育/01_產品/PRD/2026-12-21_課程學習成果與學習歷程自述_產品設計.md
 *            明慧教育/01_產品/學測後升學服務/04_課程學習成果與自述_服務流程.md
 * 綠界收款連結 2026-12-21 建立（複製 2787818 備審健檢），清單見記憶 reference_ecpay_paylinks。
 */

const inner = 'max-w-5xl mx-auto px-4 sm:px-6 lg:px-8';
const LINE_PAID = 'https://line.me/R/oaMessage/%40minghuiedu/?' + encodeURIComponent('已付款');

type Plan = { label: string; price: number; href: string };
type Product = {
  id: string;
  grade: string;
  title: string;
  desc: string;
  youGive: string[];
  youGet: string[];
  time: string;
  plans: Plan[];
};
type Group = { id: string; no: string; item: string; intro: string; products: Product[] };

const GROUPS: Group[] = [
  {
    id: 'item-02',
    no: '02',
    item: '課程學習成果',
    intro: '每個校系最多看 3 件。高三從已上傳的成果裡挑；高一、高二還來得及做出新的成果。',
    products: [
      {
        id: 'course-results',
        grade: '高三',
        title: '課程學習成果挑選與簡述健檢',
        desc: '從你已上傳的成果裡，幫每個校系挑出最對味的 3 件，並逐句修改 100 字簡述。',
        youGive: ['目標校系，最多 3 個', '已認證的成果，最多 6 件', '每件目前的 100 字簡述'],
        youGet: ['每個校系建議的 3 件與理由', '6 件簡述逐句修改建議', '修改後 1 次複檢'],
        time: '72 小時內交付',
        plans: [
          { label: '單買', price: 1480, href: 'https://p.ecpay.com.tw/336C304' },
          { label: '加備審健檢合買', price: 3980, href: 'https://p.ecpay.com.tw/8AA0265' },
        ],
      },
      {
        id: 'project-coaching',
        grade: '高一、高二',
        title: '專題成果陪跑',
        desc: '把一份課堂作業或營隊專題，做成拿得出手的課程學習成果，也可以投全國小論文比賽。',
        youGive: ['想讀的學群與方向', '一份起點素材：作業、報告或營隊專題', '可以上課的時段'],
        youGet: ['4 次一對一線上課，每次 60 分鐘', '每次課後重點與作業', '定稿檢查與書面總評'],
        time: '兩週一次，共 8 週',
        plans: [
          { label: '一般', price: 4800, href: 'https://p.ecpay.com.tw/2CB15E0' },
          { label: 'DELC 營隊學員', price: 3980, href: 'https://p.ecpay.com.tw/5DECADA' },
        ],
      },
    ],
  },
  {
    id: 'item-04',
    no: '04',
    item: '學習歷程自述',
    intro: '學習歷程反思、就讀動機、未來學習計畫三段。先健檢找出問題，想要有人陪著寫完就選陪寫。',
    products: [
      {
        id: 'review-check',
        grade: '高三',
        title: '備審健檢',
        desc: '照教授看資料的角度逐段檢查自述與備審資料，標出問題、給引導問題，告訴你先改哪三處。',
        youGive: ['目標校系，最多 3 個', '備審資料或自述（PDF 或 Word）'],
        youGet: ['逐段標記與修改建議', '先改哪三處的優先順序', '修改後 1 次複檢'],
        time: '72 小時內交付',
        plans: [{ label: '最多 3 校系', price: 2980, href: 'https://p.ecpay.com.tw/9575E10' }],
      },
      {
        id: 'statement-coaching',
        grade: '高三',
        title: '學習歷程自述陪寫',
        desc: '從挖素材到定稿一路陪你寫完。文字都是你自己的，老師負責提問與修改建議。',
        youGive: ['主要校系 1 個，另外最多 2 個', '經歷清單與目前草稿（沒有也可以）', '繳交期限'],
        youGet: ['2 次一對一會談，各 45 分鐘', '3 輪書面修改', '3 個校系版本最後檢查'],
        time: '14 天完成，急件 7 天',
        plans: [
          { label: '標準', price: 6800, href: 'https://p.ecpay.com.tw/192BC4F' },
          { label: '急件（距繳交 7 天內）', price: 8800, href: 'https://p.ecpay.com.tw/508183A' },
        ],
      },
    ],
  },
];

// 備審四大項總覽：01、03 連到其他頁，02、04 跳到本頁分區
const OVERVIEW = [
  { no: '01', title: '修課紀錄', desc: '高中三年成績，學校上傳', cta: '家教與筆記', href: '/tutor' },
  { no: '02', title: '課程學習成果', desc: '作業、報告、實作，最多 3 件', cta: '看本頁服務', href: '#item-02', here: true },
  { no: '03', title: '多元表現', desc: '營隊、社團、競賽，最多 10 件', cta: '科系營隊', href: '/exploration' },
  { no: '04', title: '學習歷程自述', desc: '反思、就讀動機、學習計畫', cta: '看本頁服務', href: '#item-04', here: true },
];

// 重要截止時間：甄選會 116 申請入學重要時程（https://www.cac.edu.tw/apply116/schedule.php，2026-12-21 讀取）
// 高中端上傳與認證期限全國不統一，由各校教務處公告
const DEADLINES = [
  { when: '116 年 2 月初', what: '115 學年第 1 學期課程學習成果上傳與教師認證', note: '各高中自訂，以學校教務處公告為準', by: '各高中', key: true },
  { when: '2/25（四）', what: '學測成績公告', by: '大考中心' },
  { when: '3/23（二）～3/24（三）', what: '個人申請報名（繳費 3/22～3/24）', by: '甄選會' },
  { when: '3/30（二）', what: '第一階段篩選結果公告', by: '甄選會' },
  { when: '4/9（五）～4/14（三）', what: '審查資料上傳測試，檢視核對學習歷程中央資料庫檔案', by: '甄選會', key: true },
  { when: '4/29（四）起', what: '審查資料上傳截止（勾選學習歷程或自製 PDF，每校系擇一）', note: '截止日由各大學自訂，詳見校系分則', by: '甄選會', key: true },
  { when: '5/13（四）～5/30（日）', what: '第二階段指定項目甄試（面試等）', note: '各校系日期不同', by: '各大學' },
  { when: '6/3（四）～6/4（五）', what: '錄取生登記就讀志願序', by: '甄選會' },
  { when: '6/10（四）', what: '統一分發結果公告', by: '甄選會' },
];

const STEPS = [
  { no: '1', title: '線上付款', desc: '點方案按鈕，用信用卡或超商條碼付款。' },
  { no: '2', title: 'LINE 傳後五碼', desc: '到明慧官方 LINE 傳「已付款」、付款後五碼與購買項目。' },
  { no: '3', title: '上傳資料', desc: '24 小時內收到上傳表單與預約連結。' },
  { no: '4', title: '開始服務', desc: '依各方案的時程交付報告或上課。' },
];

export const metadata: Metadata = {
  title: '學習歷程服務｜課程學習成果、學習歷程自述、備審健檢',
  description:
    '明慧教育學習歷程服務：課程學習成果挑選與簡述健檢、專題成果陪跑、備審健檢、學習歷程自述陪寫。線上付款，一對一陪你改，不代寫。',
  alternates: { canonical: 'https://www.minghuiedu.com/portfolio-review' },
};

function ProductCard({ p }: { p: Product }) {
  return (
    <article id={p.id} className="flex flex-col bg-white border scroll-mt-24" style={{ borderColor: 'var(--border)' }}>
      <div className="p-6 flex-1">
        <span className="inline-block text-[11px] font-semibold px-2 py-0.5 mb-3" style={{ background: 'rgba(232,144,39,0.12)', color: 'var(--accent)' }}>
          適合{p.grade}
        </span>
        <h3 className="font-display font-bold text-xl mb-2" style={{ color: 'var(--navy)' }}>{p.title}</h3>
        <p className="text-sm leading-relaxed mb-5" style={{ color: 'var(--muted)' }}>{p.desc}</p>
        <dl className="text-sm space-y-4">
          <div>
            <dt className="font-bold mb-1" style={{ color: 'var(--navy)' }}>你要準備</dt>
            <dd style={{ color: 'var(--muted)' }}>
              <ul className="space-y-0.5">{p.youGive.map((g) => <li key={g}>・{g}</li>)}</ul>
            </dd>
          </div>
          <div>
            <dt className="font-bold mb-1" style={{ color: 'var(--navy)' }}>你會拿到</dt>
            <dd style={{ color: 'var(--muted)' }}>
              <ul className="space-y-0.5">{p.youGet.map((g) => <li key={g}>・{g}</li>)}</ul>
            </dd>
          </div>
          <div className="flex gap-2">
            <dt className="font-bold" style={{ color: 'var(--navy)' }}>時程</dt>
            <dd style={{ color: 'var(--muted)' }}>{p.time}</dd>
          </div>
        </dl>
      </div>
      <div className="p-4 space-y-2" style={{ borderTop: '1px solid var(--border)', background: 'var(--cream)' }}>
        {p.plans.map((pl) => (
          <TrackedLink
            key={pl.label}
            href={pl.href}
            target="_blank"
            rel="noopener noreferrer"
            ga={{ event: 'purchase_click', location: 'portfolio_review', name: `${p.id}_${pl.price}` }}
            className="flex items-center justify-between px-4 py-3 transition-opacity hover:opacity-90"
            style={{ background: 'var(--accent)', color: 'var(--navy)' }}
          >
            <span className="text-sm font-medium">{pl.label}</span>
            <span className="font-bold">NT${pl.price.toLocaleString()}　購買 ›</span>
          </TrackedLink>
        ))}
      </div>
    </article>
  );
}

export default function PortfolioReviewPage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden py-14" style={{ background: 'var(--navy)' }}>
        <div className="dot-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className={`relative ${inner}`}>
          <p className="text-xs font-semibold tracking-[0.15em] mb-3" style={{ color: 'var(--accent-light)' }}>學習歷程服務</p>
          <h1 className="font-display font-bold leading-[1.2] mb-4" style={{ color: '#fff', fontSize: 'clamp(1.9rem, 5vw, 3rem)' }}>
            學習歷程，一對一陪你改
          </h1>
          <p className="text-lg leading-relaxed max-w-2xl" style={{ color: 'rgba(255,255,255,0.65)' }}>
            大學個人申請第二階段，教授會書面審查學習歷程檔案，分成四大項。最多人卡關的是第 02 項課程學習成果和第 04 項學習歷程自述，這兩項我們一對一陪你改，文字都由你自己寫。
          </p>
        </div>
      </section>

      {/* 四大項總覽 */}
      <section style={{ background: 'var(--surface)' }}>
        <div className={`${inner} py-10`}>
          <h2 className="font-bold text-lg mb-4" style={{ color: 'var(--navy)' }}>先看備審的四大項</h2>
          <ol className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {OVERVIEW.map((o) => (
              <li key={o.no}>
                <TrackedInternalLink
                  href={o.href}
                  ga={{ event: 'cta_click', location: 'portfolio_review_overview', name: o.no }}
                  className="flex h-full flex-col p-4 border transition-shadow hover:shadow-md"
                  style={{
                    background: o.here ? 'var(--navy)' : '#fff',
                    borderColor: o.here ? 'var(--navy)' : 'var(--border)',
                  }}
                >
                  <span className="text-xs font-bold tracking-widest" style={{ color: o.here ? 'var(--accent-light)' : 'var(--accent)' }}>{o.no}</span>
                  <span className="font-bold mt-1" style={{ color: o.here ? '#fff' : 'var(--navy)' }}>{o.title}</span>
                  <span className="text-xs mt-1 mb-3 flex-1" style={{ color: o.here ? 'rgba(255,255,255,0.7)' : 'var(--muted)' }}>{o.desc}</span>
                  <span className="inline-flex items-center gap-0.5 text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                    {o.cta}
                    <ChevronRight aria-hidden="true" size={13} />
                  </span>
                </TrackedInternalLink>
              </li>
            ))}
          </ol>
          <p className="text-xs mt-4" style={{ color: 'var(--muted)' }}>件數依 116 學年度大學個人申請規定整理，各校系要求不同，請以該校系簡章分則為準。</p>
        </div>
      </section>

      {/* 重要截止時間 */}
      <section style={{ background: '#fff', borderTop: '1px solid var(--border)' }}>
        <div className={`${inner} py-10`}>
          <h2 className="font-bold text-lg mb-1" style={{ color: 'var(--navy)' }}>116 學年度重要截止時間</h2>
          <p className="text-xs mb-4" style={{ color: 'var(--muted)' }}>
            依大學甄選入學委員會公告的 116 學年度申請入學重要時程整理，粗體是跟學習歷程直接相關的期限。
          </p>
          <ol className="divide-y border" style={{ borderColor: 'var(--border)' }}>
            {DEADLINES.map((d) => (
              <li key={d.what} className="grid grid-cols-[7.5rem_1fr] sm:grid-cols-[11rem_1fr_5rem] gap-x-4 gap-y-0.5 px-4 py-3" style={{ borderColor: 'var(--border)', background: d.key ? 'rgba(232,144,39,0.06)' : undefined }}>
                <span className="text-sm font-semibold" style={{ color: 'var(--accent)' }}>{d.when}</span>
                <span className="text-sm" style={{ color: 'var(--navy)' }}>
                  <span className={d.key ? 'font-bold' : undefined}>{d.what}</span>
                  {d.note && <span className="block text-xs mt-0.5" style={{ color: 'var(--muted)' }}>{d.note}</span>}
                </span>
                <span className="hidden sm:block text-xs text-right" style={{ color: 'var(--muted)' }}>{d.by}</span>
              </li>
            ))}
          </ol>
          <p className="text-xs mt-3" style={{ color: 'var(--muted)' }}>
            資料來源：
            <a href="https://www.cac.edu.tw/apply116/schedule.php" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
              大學甄選入學委員會 116 學年度申請入學重要時程
            </a>
            。正式日期以甄選會、大考中心與各校公告為準。
          </p>
        </div>
      </section>

      {/* 依項目分區列產品 */}
      {GROUPS.map((g, i) => (
        <section key={g.id} id={g.id} className="scroll-mt-20" style={{ background: i % 2 === 0 ? 'var(--cream)' : 'var(--surface)' }}>
          <div className={`${inner} py-12`}>
            <div className="flex items-baseline gap-3 mb-2">
              <span className="font-display font-bold text-3xl" style={{ color: 'var(--accent)' }}>{g.no}</span>
              <h2 className="font-display font-bold text-2xl md:text-3xl" style={{ color: 'var(--navy)' }}>{g.item}</h2>
            </div>
            <p className="text-sm leading-relaxed mb-6 max-w-3xl" style={{ color: 'var(--muted)' }}>{g.intro}</p>
            <div className="grid gap-5 md:grid-cols-2">
              {g.products.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
          </div>
        </section>
      ))}

      {/* 購買流程 */}
      <section style={{ background: 'var(--navy)' }}>
        <div className={`${inner} py-12`}>
          <h2 className="font-display font-bold text-2xl mb-6" style={{ color: '#fff' }}>購買流程</h2>
          <ol className="grid gap-4 grid-cols-2 md:grid-cols-4 mb-8">
            {STEPS.map((s) => (
              <li key={s.no} className="p-5" style={{ border: '1px solid rgba(255,255,255,0.15)' }}>
                <span className="font-display font-bold text-2xl" style={{ color: 'var(--accent)' }}>{s.no}</span>
                <p className="font-bold mt-1 mb-1" style={{ color: '#fff' }}>{s.title}</p>
                <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.65)' }}>{s.desc}</p>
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
          <ul className="text-xs leading-relaxed mt-8 space-y-1" style={{ color: 'rgba(255,255,255,0.55)' }}>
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
