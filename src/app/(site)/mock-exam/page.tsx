import type { Metadata } from 'next';
import Image from 'next/image';
import { TrackedInternalLink, TrackedLink } from '@/components/ui/TrackedLink';
import PaperStatus from './PaperStatus';

const inner = 'max-w-5xl mx-auto px-4 sm:px-6 lg:px-8';
const LINE_MOCK = `https://line.me/R/oaMessage/%40minghuiedu/?${encodeURIComponent('模擬考')}`;
const SAMPLE_PDF = 'https://drive.google.com/file/d/1riKY2ACALIZhUliKyw2W_spGPmWJ7poV/view?usp=sharing';

export const metadata: Metadata = {
  title: '學測數學A模擬考｜免費 4 份，付費全套 8 份 799，每份都有個人分析報告',
  description:
    '明慧教育學測數學A模擬考：第 1、2 回全範圍仿真卷與第一、二冊分冊卷免費。寫完到報告網頁輸入答案，馬上看到四冊與單元得分率、先補哪三個概念。付費全套 8 份（第三冊A、第四冊A分冊卷＋第 3～8 回全範圍）NT$799，寫完全部再送一份跨回總分析報告。',
  openGraph: {
    title: '學測數學A模擬考：免費 4 份＋全套 8 份 | 明慧教育',
    description: '免費寫 4 份，寫完立刻知道卡在哪一冊。LINE 輸入「模擬考」免費領題本。',
    url: 'https://www.minghuiedu.com/mock-exam',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  alternates: { canonical: 'https://www.minghuiedu.com/mock-exam' },
};

type Paper = {
  tag: string; name: string; spec: string; note: string; url: string;
  level?: string; date?: string; start?: string; end?: string; always?: string;
};

const FREE: Paper[] = [
  { tag: '全範圍', name: '第 1 回', spec: '20 題・100 分鐘', level: '比學測簡單（熱身卷）', date: '聯合模考 12/20（日）截止，12/22 公布前三名', start: '2026-12-15T00:00:00+08:00', end: '2026-12-20T23:59:59+08:00', note: '現在可以自己寫，寫完到報告網頁對答案', url: 'minghuiedu.com/mock/1' },
  { tag: '全範圍', name: '第 2 回', spec: '20 題・100 分鐘', level: '比照學測', date: '聯合模考 12/27（日）截止，前三名已公布', start: '2026-12-23T00:00:00+08:00', end: '2026-12-27T23:59:59+08:00', note: '現在可以自己寫，寫完到報告網頁對答案', url: 'minghuiedu.com/mock/2' },
  { tag: '分冊卷', name: '分冊 A　第一冊', spec: '12 題・60 分鐘', level: '比照學測', date: '已釋出', always: '隨時可寫', note: '數與式、指數與對數、多項式函數、直線與圓', url: 'minghuiedu.com/mock/a' },
  { tag: '分冊卷', name: '分冊 B　第二冊', spec: '12 題・60 分鐘', level: '比照學測', date: '已釋出', always: '隨時可寫', note: '數列與級數、數據分析、排列組合與機率、三角比', url: 'minghuiedu.com/mock/b' },
];

const PAID: Paper[] = [
  { tag: '分冊卷', name: '分冊 C　第三冊A', spec: '12 題・60 分鐘', note: '三角函數、指數與對數函數、平面向量', url: 'minghuiedu.com/mock/c' },
  { tag: '分冊卷', name: '分冊 D　第四冊A', spec: '12 題・60 分鐘', note: '空間向量、平面與直線、條件機率、矩陣', url: 'minghuiedu.com/mock/d' },
  { tag: '全範圍', name: '第 3～5 回', spec: '各 20 題・100 分鐘', note: '難度比照學測', url: 'minghuiedu.com/mock/3～5' },
  { tag: '全範圍', name: '第 6～7 回', spec: '各 20 題・100 分鐘', note: '略高於學測，練穩中難題', url: 'minghuiedu.com/mock/6～7' },
  { tag: '全範圍', name: '第 8 回', spec: '20 題・100 分鐘', note: '頂標挑戰卷，難題比例最高', url: 'minghuiedu.com/mock/8' },
];

/** 付費全套：url 為 null 時不顯示購買按鈕，改成 LINE */
const FULL_SET = {
  price: 799,
  url: 'https://p.ecpay.com.tw/5E8895E' as string | null,
  delivery: '付款後到官方 LINE 輸入「已付款」，一天內寄出全套的雲端資料夾連結',
};

const FULL_SET_GETS = [
  '8 份題本 PDF，每題留計算區，可以直接列印作答',
  '8 份答題卷與完整詳解，難題附第二種解法和怎麼選',
  '每份一個報告網頁，輸入答案自動計分，看題型、四冊、單元得分率',
  '補強方向細到概念：多選題逐選項分析，易題、中題失分標成「基本分」排最前面',
  '跨回趨勢：同一台裝置寫過的每一份都會記錄，看得到哪一冊在進步',
  '8 份寫完，再送一份跨回總分析報告（PDF）',
];

const TOTAL_REPORT = [
  '8 份的弱點單元趨勢：哪些單元一直錯、哪些已經補起來',
  '四冊各自的得分率，和學測配分對照',
  '考前兩週該讀什麼，依失分多寡排好順序',
];

const USE_STEPS = [
  { t: '領題本', d: '免費 4 份：加明慧教育官方 LINE，輸入「模擬考」。付費全套：付款後寄雲端資料夾。' },
  { t: '計時寫完', d: '印出來或用平板，分冊卷 60 分鐘、全範圍 100 分鐘，中間不查資料。' },
  { t: '輸入答案', d: '打開題本封面印的報告網址（例如 minghuiedu.com/mock/a），把答案輸入進去。' },
  { t: '看報告', d: '馬上看到得分、四冊與單元得分率、先補哪三個概念，錯題可以和詳解並排對照。' },
];

const REPORT = [
  '總分與得分率；全範圍卷另外換算參考級分（以 115 年級分標準換算，僅供參考）',
  '每題作答一覽、四冊與各單元得分率',
  '多選題細到每個選項，錯的選項考哪個概念',
  '先補哪一冊、哪個單元、哪 3 個概念',
  '錯題計算過程拍照放進報告，和詳解並排，照片不會上傳',
];

/** 三次聯合模考前三名（第 3 次 2027-01-02 公布；Timy：辦三次就結束） */
const TOP3 = [
  { k: '第 3 次', note: '考前衝刺卷，難度高於學測', names: ['睿羿', 'CC', '小吳'] },
  { k: '第 2 次', note: '難度比照學測', names: ['威碩', 'CC', '睿'] },
  { k: '第 1 次', note: '熱身卷', names: ['CC', '威碩', '小吳'] },
];

const MISTAKES_PDF = '/free/gsat-math-a-12-mistakes.pdf';
const MISTAKES = [
  '「超過」門檻，要再往上一個',
  '底數在 0 和 1 之間，不等號要反向',
  '直線和平面的夾角，用 sin',
  '兩圓相切，有外切也有內切',
  '兩邊不能直接約掉 sin x 或 cos x',
  '會寫卻沒拿到分：作答列圈錯、漏圈',
];

const SAMPLES = [
  { src: '/mock-exam/report-advice.jpg', h: 595, cap: '怎麼進步：老師寫給你的建議', note: '看完你的計算過程，寫出失分原因和學測前的準備方向。' },
  { src: '/mock-exam/report-mistake.jpg', h: 1047, cap: '錯題對照：你的作答和詳解並排', note: '你在卷子上寫的過程放左邊，標出哪一步出錯。' },
  { src: '/mock-exam/report-similar.jpg', h: 1010, cap: '類題：照你的錯題出題', note: '每一道錯題配一題同觀念的新題，答案在最後一頁。' },
];

function LineButton({ location, label }: { location: string; label: string }) {
  return (
    <TrackedLink
      href={LINE_MOCK}
      target="_blank"
      rel="noopener noreferrer"
      data-line-keyword="模擬考"
      ga={{ event: 'mock_exam_join_click', location, name: 'math_a_free_4' }}
      className="inline-flex items-center justify-center px-7 py-3.5 font-semibold text-white"
      style={{ background: '#06C755' }}
    >
      {label}
    </TrackedLink>
  );
}

function PaperCard({ p, dark }: { p: Paper; dark?: boolean }) {
  return (
    <div
      className="p-5 flex flex-col"
      style={dark
        ? { background: 'rgba(255,255,255,0.06)', borderTop: '3px solid var(--accent)' }
        : { background: '#fff', border: '1px solid var(--border)', borderTop: '3px solid var(--accent)' }}
    >
      <div className="flex items-center justify-between gap-2 mb-1">
        <p className="text-xs font-semibold" style={{ color: dark ? 'var(--accent-light)' : 'var(--accent)' }}>{p.tag}</p>
        {(p.always || p.start) && <PaperStatus start={p.start} end={p.end} always={p.always} />}
      </div>
      <p className="font-bold text-lg mb-1" style={{ color: dark ? '#fff' : 'var(--navy)' }}>{p.name}</p>
      <p className="text-sm font-semibold mb-2" style={{ color: dark ? 'rgba(255,255,255,0.8)' : 'var(--navy)' }}>{p.spec}</p>
      {p.level && (
        <dl className="text-sm mb-2 space-y-1" style={{ color: 'var(--navy)' }}>
          <div className="flex gap-2"><dt className="font-semibold shrink-0 w-10">難度</dt><dd>{p.level}</dd></div>
          <div className="flex gap-2"><dt className="font-semibold shrink-0 w-10">日期</dt><dd>{p.date}</dd></div>
        </dl>
      )}
      <p className="text-sm leading-relaxed flex-1" style={{ color: dark ? 'rgba(255,255,255,0.65)' : 'var(--muted)' }}>{p.note}</p>
      <p className="text-xs mt-3" style={{ color: dark ? 'rgba(255,255,255,0.45)' : 'var(--muted)' }}>報告網頁 {p.url}</p>
    </div>
  );
}

function BuyButton({ location }: { location: string }) {
  if (FULL_SET.url) {
    return (
      <TrackedLink
        href={FULL_SET.url}
        target="_blank"
        rel="noopener noreferrer"
        ga={{ event: 'mock_full_set_purchase_click', location, name: 'math_a_full_set_8' }}
        className="inline-flex items-center justify-center px-7 py-3.5 font-semibold"
        style={{ background: 'var(--accent)', color: 'var(--navy)' }}
      >
        線上付款 NT$ {FULL_SET.price}
      </TrackedLink>
    );
  }
  return (
    <TrackedLink
      href={LINE_MOCK}
      target="_blank"
      rel="noopener noreferrer"
      data-line-keyword="模擬考"
      ga={{ event: 'mock_full_set_notify_click', location, name: 'math_a_full_set_8' }}
      className="inline-flex items-center justify-center px-7 py-3.5 font-semibold text-white"
      style={{ background: '#06C755' }}
    >
      LINE 輸入「模擬考」購買
    </TrackedLink>
  );
}

export default function MockExamPage() {
  return (
    <div>
      {/* ── Hero ── */}
      <section className="relative overflow-hidden py-16 md:py-20" style={{ background: 'var(--navy)' }}>
        <div className="dot-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-[1fr_340px] gap-10 lg:gap-12 items-start">
          <div>
            <p className="text-xs font-semibold tracking-[0.15em] mb-3" style={{ color: 'var(--accent-light)' }}>學測數學A模擬考</p>
            <h1 className="font-display font-bold leading-[1.2] mb-4" style={{ color: '#fff', fontSize: 'clamp(1.9rem, 5vw, 3rem)' }}>
              先免費寫 4 份，<br className="hidden sm:block" />寫完就知道卡在哪一冊
            </h1>
            <p className="text-lg leading-relaxed max-w-2xl" style={{ color: 'rgba(255,255,255,0.7)' }}>
              全範圍第 1、2 回，加第一冊、第二冊分冊卷，都免費。每份寫完到報告網頁輸入答案，馬上看到四冊與單元得分率，還有先補哪三個概念。
            </p>
            <div className="flex flex-wrap items-center gap-4 mt-7">
              <LineButton location="hero" label="LINE 輸入「模擬考」免費領 4 份" />
              <a href="#full-set" className="text-sm underline underline-offset-4" style={{ color: 'rgba(255,255,255,0.8)' }}>
                看付費全套 8 份（NT$ {FULL_SET.price}）
              </a>
            </div>
          </div>

          {/* 聯合模考 */}
          <aside data-section="mock_joint" className="p-6" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.14)', borderTop: '3px solid var(--accent)' }}>
            <p className="text-xs font-semibold tracking-[0.15em] mb-2" style={{ color: 'var(--accent-light)' }}>免費聯合模考</p>
            <p className="font-display font-bold text-2xl mb-1" style={{ color: '#fff' }}>三次圓滿結束</p>
            <p className="text-sm mb-3" style={{ color: 'rgba(255,255,255,0.7)' }}>恭喜三次的前三名，也謝謝每一位寫完寄回的同學。</p>
            <dl className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
              {TOP3.map((r) => (
                <div key={r.k} className="py-2.5 text-sm" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
                  <dt className="font-semibold" style={{ color: 'var(--accent-light)' }}>{r.k}前三名</dt>
                  <dd style={{ color: '#fff' }}>{r.names.join('、')}</dd>
                </div>
              ))}
            </dl>
            <a href="#mistakes" className="text-sm font-semibold underline underline-offset-4 mt-3 inline-block" style={{ color: '#fff' }}>免費下載：考前 12 個掉分點</a>
          </aside>
        </div>
      </section>

      {/* ── 免費 4 份 ── */}
      <section data-section="mock_free" className="py-16" style={{ background: 'var(--cream)' }}>
        <div className={inner}>
          <p className="text-xs font-semibold tracking-[0.15em] mb-2" style={{ color: 'var(--accent)' }}>免費</p>
          <h2 className="font-display font-bold text-2xl md:text-3xl mb-3" style={{ color: 'var(--navy)' }}>免費 4 份</h2>
          <p className="text-sm mb-8 max-w-2xl" style={{ color: 'var(--muted)' }}>
            題型配分比照學測，全部原創題。建議先寫分冊 A、B 找出前兩冊的洞，再用全範圍卷檢查整體。
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {FREE.map((p) => <PaperCard key={p.name} p={p} />)}
          </div>
          <LineButton location="free_list" label="LINE 輸入「模擬考」免費領 4 份" />
        </div>
      </section>

      {/* ── 怎麼用 ── */}
      <section data-section="mock_steps" className="py-16" style={{ background: 'var(--surface)' }}>
        <div className={inner}>
          <h2 className="font-display font-bold text-2xl md:text-3xl mb-8" style={{ color: 'var(--navy)' }}>寫完 20 分鐘內拿到報告</h2>
          <ol className="grid md:grid-cols-4 gap-5">
            {USE_STEPS.map((s, i) => (
              <li key={s.t} className="p-5" style={{ border: '1px solid var(--border)' }}>
                <span className="font-display text-3xl font-bold" style={{ color: 'var(--accent)' }}>{i + 1}</span>
                <p className="font-bold mt-2 mb-2" style={{ color: 'var(--navy)' }}>{s.t}</p>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── 報告 ── */}
      <section data-section="mock_report" className="py-16" style={{ background: 'var(--cream)' }}>
        <div className={inner}>
          <h2 className="font-display font-bold text-2xl md:text-3xl mb-3" style={{ color: 'var(--navy)' }}>報告長什麼樣</h2>
          <p className="text-sm mb-8" style={{ color: 'var(--muted)' }}>
            下面兩張是虛構學生寫分冊卷的報告範例。
            <TrackedLink
              href={SAMPLE_PDF}
              target="_blank"
              rel="noopener noreferrer"
              ga={{ event: 'mock_exam_sample_click', location: 'report', name: 'report_sample_pdf' }}
              className="underline underline-offset-4 ml-1"
              style={{ color: 'var(--navy)' }}
            >
              看完整報告與詳解範例
            </TrackedLink>
          </p>
          <div className="grid md:grid-cols-[1fr_1fr] gap-6 mb-8">
            <Image src="/mock-exam/report-04.jpg" alt="報告範例：總分、題型得分與每題對錯" width={900} height={1125} className="w-full h-auto" />
            <Image src="/mock-exam/report-05.jpg" alt="報告範例：先補哪一冊、哪個單元、哪個概念" width={900} height={1125} className="w-full h-auto" />
          </div>
          <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-3">
            {REPORT.map((r) => (
              <li key={r} className="text-sm flex gap-2" style={{ color: 'var(--navy)' }}>
                <span style={{ color: 'var(--accent)' }}>・</span>{r}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── 付費全套 ── */}
      <section id="full-set" data-section="mock_full_set" className="py-16" style={{ background: 'var(--navy)' }}>
        <div className={inner}>
          <p className="text-xs font-semibold tracking-[0.15em] mb-2" style={{ color: 'var(--accent-light)' }}>寫完免費卷的下一步</p>
          <h2 className="font-display font-bold text-2xl md:text-3xl mb-3" style={{ color: '#fff' }}>付費全套 8 份</h2>
          <p className="text-sm leading-relaxed mb-8 max-w-2xl" style={{ color: 'rgba(255,255,255,0.7)' }}>
            免費 4 份告訴你前兩冊哪裡弱。全套補上第三冊A、第四冊A分冊卷，再用 6 份全範圍卷從學測難度練到頂標挑戰，每寫一份都知道下一步補什麼。
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
            {PAID.map((p) => <PaperCard key={p.name} p={p} dark />)}
          </div>
          <div className="grid md:grid-cols-2 gap-8 mb-10">
            <div>
              <p className="font-bold mb-3" style={{ color: '#fff' }}>全套內容</p>
              <ul className="space-y-2">
                {FULL_SET_GETS.map((g) => (
                  <li key={g} className="text-sm leading-relaxed flex gap-2" style={{ color: 'rgba(255,255,255,0.8)' }}>
                    <span style={{ color: 'var(--accent-light)' }}>・</span>{g}
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-5" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.14)' }}>
              <p className="font-bold mb-2" style={{ color: 'var(--accent-light)' }}>跨回總分析報告</p>
              <p className="text-sm leading-relaxed mb-3" style={{ color: 'rgba(255,255,255,0.75)' }}>
                不用填表。8 份都寫完、在報告網頁輸入過答案後，把八組作答碼傳給明慧（明慧 LINE 或購買時留的聯絡方式），報告由明慧寄出一份 PDF：
              </p>
              <ul className="space-y-1.5">
                {TOTAL_REPORT.map((t) => (
                  <li key={t} className="text-sm leading-relaxed flex gap-2" style={{ color: 'rgba(255,255,255,0.8)' }}>
                    <span style={{ color: 'var(--accent-light)' }}>・</span>{t}
                  </li>
                ))}
              </ul>
              <p className="text-xs mt-3" style={{ color: 'rgba(255,255,255,0.5)' }}>收件到 2027/1/15（學測前一週）。</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <span className="font-display font-bold" style={{ color: 'var(--accent-light)', fontSize: '2rem' }}>NT$ {FULL_SET.price}</span>
            <BuyButton location="full_set" />
          </div>
          <p className="text-xs mt-4 leading-relaxed" style={{ color: 'rgba(255,255,255,0.55)' }}>
            PDF 電子檔與報告網頁。{FULL_SET.delivery}。
            {FULL_SET.url && '付款頁的商店名稱是「我要上台大」，是明慧教育的收款帳戶。'}
            數位商品寄出後無法退款。
          </p>
        </div>
      </section>

      {/* ── 三次前三名 ── */}
      <section id="top3" data-section="mock_top3" className="py-16" style={{ background: 'var(--cream)' }}>
        <div className={inner}>
          <p className="text-xs font-semibold tracking-[0.15em] mb-2" style={{ color: 'var(--accent)' }}>恭喜</p>
          <h2 className="font-display font-bold text-2xl md:text-3xl mb-6" style={{ color: 'var(--navy)' }}>三次聯合模考前三名</h2>
          <div className="grid md:grid-cols-3 gap-4 mb-4">
            {TOP3.map((r) => (
              <div key={r.k} className="bg-white p-5" style={{ border: '1px solid var(--border)', borderTop: '3px solid var(--accent)' }}>
                <p className="font-bold text-lg" style={{ color: 'var(--navy)' }}>{r.k}</p>
                <p className="text-xs mb-3" style={{ color: 'var(--muted)' }}>{r.note}</p>
                <ol className="space-y-1.5">
                  {r.names.map((n, i) => (
                    <li key={n} className="flex items-baseline gap-3">
                      <span className="text-sm font-semibold" style={{ color: 'var(--accent)' }}>第 {i + 1} 名</span>
                      <span className="font-display font-bold text-xl" style={{ color: 'var(--navy)' }}>{n}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
          <p className="text-sm mb-12" style={{ color: 'var(--muted)' }}>同分先比非選題，再比寄出時間。為了保護隱私，只公布稱呼。</p>

          <h3 className="font-bold text-xl mb-2" style={{ color: 'var(--navy)' }}>每位寄回的同學，都收到這樣一份報告</h3>
          <p className="text-sm mb-6 max-w-2xl" style={{ color: 'var(--muted)' }}>
            老師逐題看過計算過程，寫出這次失分的原因和進步方法，再照每一道錯題出一題類題讓你重算。下面是其中一位同學的報告（姓名已隱藏）。
          </p>
          <div className="grid md:grid-cols-3 gap-5 mb-12">
            {SAMPLES.map((x) => (
              <figure key={x.src} className="bg-white p-3" style={{ border: '1px solid var(--border)' }}>
                <Image src={x.src} alt={x.cap} width={1100} height={x.h} className="w-full h-auto" />
                <figcaption className="text-sm font-semibold mt-3" style={{ color: 'var(--navy)' }}>{x.cap}</figcaption>
                <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--muted)' }}>{x.note}</p>
              </figure>
            ))}
          </div>

          <div id="mistakes" data-section="mock_mistakes" className="p-6 md:p-8 scroll-mt-24" style={{ background: 'var(--navy)' }}>
            <p className="text-xs font-semibold tracking-[0.15em] mb-2" style={{ color: 'var(--accent-light)' }}>免費講義</p>
            <p className="font-display font-bold text-xl md:text-2xl mb-3" style={{ color: '#fff' }}>學測數學A 考前 12 個掉分點</p>
            <p className="text-sm leading-relaxed mb-4 max-w-2xl" style={{ color: 'rgba(255,255,255,0.75)' }}>
              改完三次聯合模考，同學丟分的地方很集中。我們整理成 8 頁：常見寫法、該怎麼改、30 秒自測題，答案在最後一頁。
            </p>
            <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-2 mb-6">
              {MISTAKES.map((m) => (
                <li key={m} className="text-sm flex gap-2" style={{ color: 'rgba(255,255,255,0.85)' }}>
                  <span style={{ color: 'var(--accent-light)' }}>・</span>{m}
                </li>
              ))}
            </ul>
            <TrackedLink
              href={MISTAKES_PDF}
              target="_blank"
              rel="noopener noreferrer"
              ga={{ event: 'mock_mistakes_pdf_click', location: 'top3', name: 'math_a_12_mistakes' }}
              className="inline-flex items-center justify-center px-7 py-3.5 font-semibold"
              style={{ background: 'var(--accent)', color: 'var(--navy)' }}
            >
              免費下載 PDF
            </TrackedLink>
          </div>
        </div>
      </section>

      {/* ── 下一步 ── */}
      <section className="py-16" style={{ background: 'var(--cream)' }}>
        <div className={inner}>
          <h2 className="font-display font-bold text-2xl md:text-3xl mb-6" style={{ color: 'var(--navy)' }}>寫完之後</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <a href="#full-set" className="bg-white p-5 block hover:shadow-md transition-shadow" style={{ border: '1px solid var(--border)' }}>
              <p className="font-bold mb-2" style={{ color: 'var(--navy)' }}>付費全套 8 份 →</p>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>分冊 C、D 加全範圍第 3～8 回，寫完全部再送跨回總分析報告。</p>
            </a>
            <TrackedInternalLink href="/notes" ga={{ event: 'cta_click', location: 'mock_next', name: 'notes' }} className="bg-white p-5 block hover:shadow-md transition-shadow" style={{ border: '1px solid var(--border)' }}>
              <p className="font-bold mb-2" style={{ color: 'var(--navy)' }}>學測精華筆記 →</p>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>各科依歷屆考題整理的筆記，都有免費試讀。</p>
            </TrackedInternalLink>
            <TrackedInternalLink href="/tools" ga={{ event: 'cta_click', location: 'mock_next', name: 'tools' }} className="bg-white p-5 block hover:shadow-md transition-shadow" style={{ border: '1px solid var(--border)' }}>
              <p className="font-bold mb-2" style={{ color: 'var(--navy)' }}>數學互動圖解 →</p>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>報告裡要補的單元，照課本章節找對應的圖解，拉一拉就懂。</p>
            </TrackedInternalLink>
          </div>
          <div className="mt-10 text-center">
            <LineButton location="page_bottom" label="LINE 輸入「模擬考」免費領 4 份" />
          </div>
          <p className="text-xs mt-8 text-center" style={{ color: 'var(--muted)' }}>
            本卷為明慧教育自編的仿真試題，非大學入學考試中心試題。報告中的級分以 115 年級分標準換算，僅供參考。
          </p>
        </div>
      </section>
    </div>
  );
}
