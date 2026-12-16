import type { Metadata } from 'next';
import Image from 'next/image';
import { TrackedInternalLink, TrackedLink } from '@/components/ui/TrackedLink';
import DeadlineStatus from './DeadlineStatus';

const inner = 'max-w-5xl mx-auto px-4 sm:px-6 lg:px-8';
const LINE_MOCK = `https://line.me/R/oaMessage/%40minghuiedu/?${encodeURIComponent('模擬考')}`;
const SAMPLE_PDF = 'https://drive.google.com/file/d/1riKY2ACALIZhUliKyw2W_spGPmWJ7poV/view?usp=sharing';

export const metadata: Metadata = {
  title: '學測數學A免費聯合模擬考｜第 1 回仿真卷，寫完拿 PR 與個人報告',
  description:
    '明慧教育數學A第 1 回免費聯合模擬考：題型配分比照學測，單選 6、多選 6、選填 5、混合題組 3，100 分鐘四冊全範圍。12/20 前寄回題本，12/22 收到個人報告（PR、參考級分、要補的冊別單元與概念、完整詳解），前三名送筆記。',
  openGraph: {
    title: '學測數學A免費聯合模擬考 | 明慧教育',
    description: '題型配分比照學測，寫完拿 PR、參考級分與補強方向報告。LINE 輸入「模擬考」免費領題本。',
    url: 'https://www.minghuiedu.com/mock-exam',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  alternates: { canonical: 'https://www.minghuiedu.com/mock-exam' },
};

const SPECS = [
  { k: '題型', v: '單選 6、多選 6、選填 5、混合題組 3' },
  { k: '時間', v: '100 分鐘' },
  { k: '範圍', v: '數學A 四冊全範圍' },
  { k: '難度', v: '熱身卷，比學測簡單，先檢查基本分' },
];

const NEXT_ROUND = [
  { k: '範圍', v: '數學A 四冊全範圍' },
  { k: '難度', v: '比照學測' },
  { k: '題本釋出', v: '12/23（三）' },
  { k: '截止寄回', v: '12/27（日）23:59' },
  { k: '成績公布', v: '12/29（二）寄報告、公布前三名' },
];

/** 全套 10 回：url 為 null 時不顯示購買按鈕，改成 LINE 開賣通知 */
const FULL_SET = {
  price: 599,
  url: null as string | null,
  delivery: '付款後到官方 LINE 輸入「已付款」，一天內寄出',
};

const FULL_SET_ROUNDS = [
  { k: '分冊卷 4 回', v: '第一、二、三A、四A冊各一回，每回 12 題 60 分鐘，一冊一冊把洞找出來' },
  { k: '全範圍 6 回', v: '第 3～8 回，題型配分比照學測，100 分鐘；難度從學測水準一路到頂標挑戰' },
];

const FULL_SET_GETS = [
  '每回題本 PDF，每題留計算區，可以直接列印作答',
  '每回完整詳解，寫給中等程度高三生看得懂的步驟',
  '每回個人分析報告：輸入答案自動計分，看題型、四冊、單元得分率',
  '補強方向細到概念：多選題逐選項分析，易題、中題失分標成「基本分」排最前面',
  '跨回趨勢：同一台裝置寫過的每一回都會記錄，看得到哪一冊在進步',
  '錯題計算過程拍照放進報告，和詳解並排對照，照片不會上傳',
];

const FULL_SET_DIFF = [
  { a: '一般題本', b: '對完答案只知道錯幾題' },
  { a: '明慧模擬卷', b: '知道錯在哪一冊、哪個單元、哪個概念，先補哪三個' },
  { a: '一般題本', b: '每回難度差不多' },
  { a: '明慧模擬卷', b: '分冊找洞，再用全範圍從學測難度練到頂標挑戰' },
];

const STEPS = [
  { t: '領題本', d: '加明慧教育官方 LINE，輸入「模擬考」，會收到題本和報告範例。' },
  { t: '計時寫完', d: '印出來或用平板，計時 100 分鐘，中間不查資料，答案直接寫在題本上。' },
  { t: '拍照寄回', d: '12/20（日）23:59 前，封面和每一頁拍照或掃描成 PDF，寄到 timy@minghuiedu.com，主旨寫「模擬考＋你的稱呼」。' },
  { t: '收報告', d: '12/22（二）回信寄你的個人報告和完整詳解，同一天在明慧 IG、Threads 公布前三名。' },
];

const REPORT = [
  '總分和參考級分（以 115 年級分標準換算，僅供參考）',
  '你在所有參加者中的 PR',
  '每題作答一覽、四冊與各單元得分率',
  '多選題細到每個選項，錯的選項考哪個概念',
  '先補哪一冊、哪個單元、哪 3 個概念',
  '完整詳解',
];

const PRIZES = [
  { rank: '第 1 名', gift: '明慧筆記任選 3 本＋數學A分冊模擬卷四回' },
  { rank: '第 2 名', gift: '明慧筆記任選 2 本＋數學A分冊模擬卷四回' },
  { rank: '第 3 名', gift: '明慧筆記任選 1 本＋數學A分冊模擬卷四回' },
];

function LineButton({ location, label }: { location: string; label: string }) {
  return (
    <TrackedLink
      href={LINE_MOCK}
      target="_blank"
      rel="noopener noreferrer"
      data-line-keyword="模擬考"
      ga={{ event: 'mock_exam_join_click', location, name: 'math_a_joint_1' }}
      className="inline-flex items-center justify-center px-7 py-3.5 font-semibold text-white"
      style={{ background: '#06C755' }}
    >
      {label}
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
          <p className="text-xs font-semibold tracking-[0.15em] mb-3" style={{ color: 'var(--accent-light)' }}>學測數學A・第 1 回</p>
          <h1 className="font-display font-bold leading-[1.2] mb-4" style={{ color: '#fff', fontSize: 'clamp(1.9rem, 5vw, 3rem)' }}>
            免費聯合模擬考
          </h1>
          <p className="text-lg leading-relaxed max-w-2xl" style={{ color: 'rgba(255,255,255,0.7)' }}>
            一份完整的仿真卷，題型和配分比照學測。寫完寄回，拿到你的 PR、參考級分，以及要先補哪一冊、哪個單元、哪個概念。
          </p>
          <DeadlineStatus />
          <div className="flex flex-wrap items-center gap-4 mt-6">
            <LineButton location="hero" label="LINE 輸入「模擬考」免費領題本" />
            <TrackedLink
              href={SAMPLE_PDF}
              target="_blank"
              rel="noopener noreferrer"
              ga={{ event: 'mock_exam_sample_click', location: 'hero', name: 'report_sample_pdf' }}
              className="text-sm underline underline-offset-4"
              style={{ color: 'rgba(255,255,255,0.8)' }}
            >
              先看報告與詳解範例
            </TrackedLink>
          </div>
          </div>

          {/* 下一回預告 */}
          <aside data-section="mock_next_round" className="p-6" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.14)', borderTop: '3px solid var(--accent)' }}>
            <p className="text-xs font-semibold tracking-[0.15em] mb-2" style={{ color: 'var(--accent-light)' }}>下一回預告</p>
            <p className="font-display font-bold text-2xl mb-1" style={{ color: '#fff' }}>第 2 回聯合模考</p>
            <p className="text-sm mb-5" style={{ color: 'rgba(255,255,255,0.7)' }}>第 1 回公布成績的隔天就開考，難度改成比照學測。一樣免費，一樣寄報告、算 PR、公布前三名。</p>
            <dl className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
              {NEXT_ROUND.map((r) => (
                <div key={r.k} className="flex justify-between gap-4 py-2.5 text-sm" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
                  <dt style={{ color: 'rgba(255,255,255,0.55)' }}>{r.k}</dt>
                  <dd className="font-semibold text-right" style={{ color: '#fff' }}>{r.v}</dd>
                </div>
              ))}
            </dl>
            <p className="text-xs mt-4" style={{ color: 'rgba(255,255,255,0.5)' }}>題本釋出時會在明慧官方 LINE 通知。</p>
          </aside>
        </div>
      </section>

      {/* ── 考試規格 ── */}
      <section className="py-14" style={{ background: 'var(--cream)' }}>
        <div className={inner}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {SPECS.map((s) => (
              <div key={s.k} className="bg-white p-5" style={{ border: '1px solid var(--border)', borderTop: '3px solid var(--accent)' }}>
                <p className="text-xs font-semibold mb-2" style={{ color: 'var(--accent)' }}>{s.k}</p>
                <p className="text-sm leading-relaxed font-semibold" style={{ color: 'var(--navy)' }}>{s.v}</p>
              </div>
            ))}
          </div>
          <p className="text-sm mt-5" style={{ color: 'var(--muted)' }}>
            適合四冊都學過、要考數學A的高三生與重考生。這回拿不到高分，學測時那幾個單元最容易掉分，報告會告訴你先補哪裡。
          </p>
        </div>
      </section>

      {/* ── 怎麼參加 ── */}
      <section data-section="mock_steps" className="py-16" style={{ background: 'var(--surface)' }}>
        <div className={inner}>
          <h2 className="font-display font-bold text-2xl md:text-3xl mb-8" style={{ color: 'var(--navy)' }}>怎麼參加</h2>
          <ol className="grid md:grid-cols-4 gap-5">
            {STEPS.map((s, i) => (
              <li key={s.t} className="p-5" style={{ border: '1px solid var(--border)' }}>
                <span className="font-display text-3xl font-bold" style={{ color: 'var(--accent)' }}>{i + 1}</span>
                <p className="font-bold mt-2 mb-2" style={{ color: 'var(--navy)' }}>{s.t}</p>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{s.d}</p>
              </li>
            ))}
          </ol>
          <p className="text-sm mt-6 p-4" style={{ background: 'var(--cream)', color: 'var(--navy)' }}>
            圈選圈清楚、改過的擦乾淨，選填數字一格一個，非選題字跡工整；照片正面、整頁、不反光。看不清楚的地方只能以未作答計分。
          </p>
        </div>
      </section>

      {/* ── 報告 ── */}
      <section data-section="mock_report" className="py-16" style={{ background: 'var(--cream)' }}>
        <div className={inner}>
          <h2 className="font-display font-bold text-2xl md:text-3xl mb-3" style={{ color: 'var(--navy)' }}>寫完會拿到什麼</h2>
          <p className="text-sm mb-8" style={{ color: 'var(--muted)' }}>下面兩張是虛構學生寫分冊卷的報告範例，第 1 回的報告格式相同。</p>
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

      {/* ── 前三名 ── */}
      <section data-section="mock_prizes" className="py-16" style={{ background: 'var(--surface)' }}>
        <div className={inner}>
          <h2 className="font-display font-bold text-2xl md:text-3xl mb-6" style={{ color: 'var(--navy)' }}>前三名送筆記</h2>
          <div className="grid md:grid-cols-3 gap-4 mb-5">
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
          <p className="text-sm mt-3" style={{ color: 'var(--muted)' }}>找同學一起寫，參加的人越多，PR 越有參考價值。</p>
        </div>
      </section>

      {/* ── 全套 10 回 ── */}
      <section id="full-set" data-section="mock_full_set" className="py-16" style={{ background: 'var(--navy)' }}>
        <div className={inner}>
          <p className="text-xs font-semibold tracking-[0.15em] mb-2" style={{ color: 'var(--accent-light)' }}>考前衝刺</p>
          <h2 className="font-display font-bold text-2xl md:text-3xl mb-3" style={{ color: '#fff' }}>數學A 全套模擬考 10 回</h2>
          <p className="text-sm leading-relaxed mb-8 max-w-2xl" style={{ color: 'rgba(255,255,255,0.7)' }}>
            聯合模考一回只能看一次程度。全套 10 回讓你在學測前，先一冊一冊找出弱點，再用全範圍卷反覆實戰，每寫一回都知道下一步該補什麼。
          </p>
          <div className="grid md:grid-cols-2 gap-4 mb-8">
            {FULL_SET_ROUNDS.map((r) => (
              <div key={r.k} className="p-5" style={{ background: 'rgba(255,255,255,0.06)', borderTop: '3px solid var(--accent)' }}>
                <p className="font-bold mb-2" style={{ color: 'var(--accent-light)' }}>{r.k}</p>
                <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.85)' }}>{r.v}</p>
              </div>
            ))}
          </div>
          <div className="grid md:grid-cols-2 gap-8 mb-10">
            <div>
              <p className="font-bold mb-3" style={{ color: '#fff' }}>每一回你會拿到</p>
              <ul className="space-y-2">
                {FULL_SET_GETS.map((g) => (
                  <li key={g} className="text-sm leading-relaxed flex gap-2" style={{ color: 'rgba(255,255,255,0.8)' }}>
                    <span style={{ color: 'var(--accent-light)' }}>・</span>{g}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-bold mb-3" style={{ color: '#fff' }}>和一般題本差在哪</p>
              <div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                {FULL_SET_DIFF.map((d, i) => (
                  <div key={i} className="contents">
                    <span className="font-semibold whitespace-nowrap" style={{ color: d.a === '明慧模擬卷' ? 'var(--accent-light)' : 'rgba(255,255,255,0.5)' }}>{d.a}</span>
                    <span style={{ color: d.a === '明慧模擬卷' ? '#fff' : 'rgba(255,255,255,0.5)' }}>{d.b}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <span className="font-display font-bold" style={{ color: 'var(--accent-light)', fontSize: '2rem' }}>NT$ {FULL_SET.price}</span>
            {FULL_SET.url ? (
              <TrackedLink
                href={FULL_SET.url}
                target="_blank"
                rel="noopener noreferrer"
                ga={{ event: 'mock_full_set_purchase_click', location: 'full_set', name: 'math_a_full_set_10' }}
                className="inline-flex items-center justify-center px-7 py-3.5 font-semibold"
                style={{ background: 'var(--accent)', color: 'var(--navy)' }}
              >
                購買全套 10 回
              </TrackedLink>
            ) : (
              <TrackedLink
                href={LINE_MOCK}
                target="_blank"
                rel="noopener noreferrer"
                data-line-keyword="模擬考"
                ga={{ event: 'mock_full_set_notify_click', location: 'full_set', name: 'math_a_full_set_10' }}
                className="inline-flex items-center justify-center px-7 py-3.5 font-semibold text-white"
                style={{ background: '#06C755' }}
              >
                開賣準備中，LINE 輸入「模擬考」等通知
              </TrackedLink>
            )}
          </div>
          {FULL_SET.url && (
            <p className="text-xs mt-4 leading-relaxed" style={{ color: 'rgba(255,255,255,0.55)' }}>
              PDF 電子檔與報告網頁。{FULL_SET.delivery}。付款頁的商店名稱是「我要上台大」，是明慧教育的收款帳戶。數位商品寄出後無法退款。
            </p>
          )}
        </div>
      </section>

      {/* ── 下一步 ── */}
      <section className="py-16" style={{ background: 'var(--cream)' }}>
        <div className={inner}>
          <h2 className="font-display font-bold text-2xl md:text-3xl mb-6" style={{ color: 'var(--navy)' }}>寫完之後</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <a href="#full-set" className="bg-white p-5 block hover:shadow-md transition-shadow" style={{ border: '1px solid var(--border)' }}>
              <p className="font-bold mb-2" style={{ color: 'var(--navy)' }}>全套模擬考 10 回 →</p>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>分冊 4 回加全範圍 6 回，每回都有個人分析報告。報告指出哪一冊最弱，就從那一冊開始。</p>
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
            <LineButton location="page_bottom" label="LINE 輸入「模擬考」免費領題本" />
          </div>
          <p className="text-xs mt-8 text-center" style={{ color: 'var(--muted)' }}>
            本卷為明慧教育自編的仿真試題，非大學入學考試中心試題。截止前不公布答案。
          </p>
        </div>
      </section>
    </div>
  );
}
