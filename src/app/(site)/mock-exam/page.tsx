import type { Metadata } from 'next';
import Image from 'next/image';
import { TrackedInternalLink, TrackedLink } from '@/components/ui/TrackedLink';
import DeadlineStatus from './DeadlineStatus';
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
  { tag: '全範圍', name: '第 2 回', spec: '20 題・100 分鐘', level: '比照學測', date: '12/23（三）發題本，12/27（日）23:59 截止寄回，12/29（二）寄報告', start: '2026-12-23T00:00:00+08:00', end: '2026-12-27T23:59:59+08:00', note: '截止後 12/28 起開放報告網頁', url: 'minghuiedu.com/mock/2' },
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

const JOINT = [
  { k: '第 1 回', v: '已結束，前三名：CC、威碩、小吳' },
  { k: '第 2 回', v: '12/23（三）釋出，12/27（日）23:59 截止寄回，12/29（二）寄報告、公布前三名' },
  { k: '考前衝刺卷', v: '1/3（日）發題本，1/10（日）23:59 截止寄回，1/13（三）寄報告' },
];

const TOP3 = [{ name: 'CC' }, { name: '威碩' }, { name: '小吳' }];

const SAMPLES = [
  { src: '/mock-exam/report-advice.jpg', h: 595, cap: '怎麼進步：老師寫給你的建議', note: '看完你的計算過程，寫出失分原因和學測前的準備方向。' },
  { src: '/mock-exam/report-mistake.jpg', h: 1047, cap: '錯題對照：你的作答和詳解並排', note: '你在卷子上寫的過程放左邊，標出哪一步出錯。' },
  { src: '/mock-exam/report-similar.jpg', h: 1010, cap: '類題：照你的錯題出題', note: '每一道錯題配一題同觀念的新題，答案在最後一頁。' },
];

const PRIZES = [
  { rank: '第 1 名', gift: '明慧筆記任選 3 本＋數學A分冊模擬卷' },
  { rank: '第 2 名', gift: '明慧筆記任選 2 本＋數學A分冊模擬卷' },
  { rank: '第 3 名', gift: '明慧筆記任選 1 本＋數學A分冊模擬卷' },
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
            <p className="text-xs font-semibold tracking-[0.15em] mb-2" style={{ color: 'var(--accent-light)' }}>想知道自己的位置</p>
            <p className="font-display font-bold text-2xl mb-1" style={{ color: '#fff' }}>第 1、2 回聯合模考</p>
            <p className="text-sm mb-3" style={{ color: 'rgba(255,255,255,0.7)' }}>截止前寄回，收到個人報告和詳解，前三名送筆記。</p>
            <DeadlineStatus />
            <dl className="divide-y mt-4" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
              {JOINT.map((r) => (
                <div key={r.k} className="py-2.5 text-sm" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
                  <dt className="font-semibold" style={{ color: '#fff' }}>{r.k}</dt>
                  <dd style={{ color: 'rgba(255,255,255,0.65)' }}>{r.v}</dd>
                </div>
              ))}
            </dl>
            <a href="#top3" className="text-xs underline underline-offset-4 mt-3 inline-block" style={{ color: 'rgba(255,255,255,0.7)' }}>第 1 回前三名、怎麼寄回</a>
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

      {/* ── 第 1 回前三名 ── */}
      <section id="top3" data-section="mock_top3" className="py-16" style={{ background: 'var(--cream)' }}>
        <div className={inner}>
          <p className="text-xs font-semibold tracking-[0.15em] mb-2" style={{ color: 'var(--accent)' }}>12/22 公布</p>
          <h2 className="font-display font-bold text-2xl md:text-3xl mb-6" style={{ color: 'var(--navy)' }}>第 1 回聯合模考前三名</h2>
          <div className="grid md:grid-cols-3 gap-4 mb-4">
            {TOP3.map((t, i) => (
              <div key={t.name} className="bg-white p-5" style={{ border: '1px solid var(--border)', borderTop: '3px solid var(--accent)' }}>
                <p className="text-sm font-semibold mb-1" style={{ color: 'var(--accent)' }}>第 {i + 1} 名</p>
                <p className="font-display font-bold text-2xl mb-2" style={{ color: 'var(--navy)' }}>{t.name}</p>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{PRIZES[i].gift}</p>
              </div>
            ))}
          </div>
          <p className="text-sm mb-12" style={{ color: 'var(--muted)' }}>恭喜三位！依公告規則，同分先比非選題，再比寄出時間。得獎同學請直接回覆報告信，告訴我們想選的筆記。</p>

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

          <div className="p-6 md:p-8 mb-6" style={{ background: 'var(--navy)' }}>
            <p className="text-xs font-semibold tracking-[0.15em] mb-2" style={{ color: 'var(--accent-light)' }}>挑戰看看</p>
            <p className="font-display font-bold text-xl md:text-2xl mb-3" style={{ color: '#fff' }}>第 1 回得分率最低：第 3 題分貝、第 17 題平面向量</p>
            <p className="text-sm leading-relaxed mb-5 max-w-2xl" style={{ color: 'rgba(255,255,255,0.75)' }}>
              這兩題全體大約只有六成拿到分。第 1 回題本可以免費領，自己計時寫，寫完到報告網頁輸入答案，馬上看到得分和要補的概念。
            </p>
            <LineButton location="top3_challenge" label="LINE 輸入「模擬考」免費領題本" />
          </div>
          <p className="text-base font-bold" style={{ color: 'var(--navy)' }}>
            第 2 回難度比照學測：12/23（三）發題本、12/27（日）23:59 截止、12/29（二）收到報告，前三名一樣在明慧 IG、Threads 公布。學測前最後一次是考前衝刺卷（難度高於學測）：1/3 發題本、1/10 截止。
            <a href="#joint" className="underline underline-offset-4 ml-2" style={{ color: 'var(--accent)' }}>怎麼參加</a>
          </p>
        </div>
      </section>

      {/* ── 聯合模考 ── */}
      <section id="joint" data-section="mock_joint_detail" className="py-16" style={{ background: 'var(--surface)' }}>
        <div className={inner}>
          <h2 className="font-display font-bold text-2xl md:text-3xl mb-3" style={{ color: 'var(--navy)' }}>第 2 回聯合模考：寄回拿個人報告</h2>
          <p className="text-sm mb-6 max-w-2xl" style={{ color: 'var(--muted)' }}>
            第 2 回截止前不公布答案。想知道自己在所有參加者中的位置，12/27（日）23:59 前照下面方式寄回；過了截止日，一樣可以自己寫、用報告網頁對答案。
          </p>
          <ol className="space-y-3 mb-6 max-w-3xl">
            <li className="text-sm leading-relaxed" style={{ color: 'var(--navy)' }}>
              <b>1.</b> 計時 100 分鐘，答案直接寫在題本上，封面填稱呼與用時。
            </li>
            <li className="text-sm leading-relaxed" style={{ color: 'var(--navy)' }}>
              <b>2.</b> 截止前把封面和每一頁拍照或掃描成 PDF，寄到 timy@minghuiedu.com，主旨寫「模擬考＋你的稱呼」。
            </li>
            <li className="text-sm leading-relaxed" style={{ color: 'var(--navy)' }}>
              <b>3.</b> 公布日回信寄你的個人報告（你在全體中的位置、參考級分、老師看完計算過程寫的改進建議、照錯題出的類題）和完整詳解，同一天在明慧 IG、Threads 公布前三名。
            </li>
          </ol>
          <p className="text-sm p-4 mb-10" style={{ background: 'var(--cream)', color: 'var(--navy)' }}>
            圈選圈清楚、改過的擦乾淨，選填數字一格一個，非選題字跡工整；照片正面、整頁、不反光。看不清楚的地方只能以未作答計分。
          </p>
          <h3 className="font-bold text-lg mb-4" style={{ color: 'var(--navy)' }}>第 2 回前三名送筆記</h3>
          <div className="grid md:grid-cols-3 gap-4 mb-4">
            {PRIZES.map((p) => (
              <div key={p.rank} className="p-5" style={{ border: '1px solid var(--accent)' }}>
                <p className="font-bold mb-2" style={{ color: 'var(--accent)' }}>{p.rank}</p>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--navy)' }}>{p.gift}</p>
              </div>
            ))}
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
            筆記從官網商城任選（電子檔）。排名限高三、重考生，準時寄回、用時 100 分鐘內、寫前沒看過答案。同分先比非選題，再比寄出時間。前三名用封面寫的稱呼公布。
          </p>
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
