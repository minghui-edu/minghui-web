import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ShieldCheck, Banknote, GraduationCap, ClipboardList, UserCheck, MessageCircle, Handshake, FileText } from 'lucide-react';
import { TrackedLink } from '@/components/ui/TrackedLink';
import FaqSection from '@/components/ui/FaqSection';
import { sanityClient } from '@/lib/sanity/client';
import TutorGrid from './TutorGrid';
import RequestBox from './RequestBox';
import CaseBoard, { type TutorCase } from './CaseBoard';
import { PARENT_FORM, TEACHER_FORM } from './lineLink';

export const revalidate = 86400; // 一天重新產生一次；後台改內容時由 /api/revalidate 立即更新

export const metadata: Metadata = {
  title: '家教媒合平台｜找家教老師，零抽成、家長免費媒合',
  description: '明慧教育家教媒合平台：找國中、高中家教老師，數學、英文各科都有。老師經學歷與教學審核，四級時薪公開（NT$600 起），家長免費媒合、零抽成。大台北、桃園、新竹可到府，全台可線上家教。',
  keywords: ['家教媒合平台', '找家教', '家教老師', '家教費用', '數學家教', '英文家教', '線上家教', '到府家教', '台北家教', '桃園家教', '新竹家教', '台大家教'],
  openGraph: {
    title: '家教媒合平台｜找家教老師，零抽成 | 明慧教育',
    description: '老師經學歷與教學審核，四級時薪公開，家長免費媒合、零抽成。大台北、桃園、新竹到府，全台線上家教。',
    url: 'https://www.minghuiedu.com/tutor',
    images: [{ url: '/og/tutor.jpg', width: 1200, height: 630 }],
  },
  alternates: { canonical: 'https://www.minghuiedu.com/tutor' },
};

const inner = 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8';

function SectionLabel({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p
      className="text-xs font-semibold tracking-[0.15em] uppercase mb-3 flex items-center gap-2"
      style={{ color: light ? 'var(--accent-light)' : 'var(--accent)' }}
    >
      <span className="w-5 h-px shrink-0" style={{ background: 'currentColor' }} aria-hidden="true" />
      {children}
    </p>
  );
}

const features = [
  {
    icon: ShieldCheck,
    title: '嚴格把關，保證品質',
    desc: '我們不開放自由刊登。平台上的每一位老師都必須經過官方的嚴格學歷查核，評估其實際教學能力、自編教材內容，並給予分級。',
    color: 'var(--navy)',
    bg: 'rgba(11,10,63,0.06)',
  },
  {
    icon: Banknote,
    title: '共創雙贏的收費機制',
    desc: '家長免費媒合，學費直接付給老師，平台不抽成。媒合成功後只向老師收一次媒合費，金額是一堂課的費用（2 小時時薪）；試教沒成交不收任何費用。',
    color: '#0F5132',
    bg: 'rgba(15,81,50,0.06)',
  },
];

const steps = [
  { num: '01', icon: ClipboardList, title: '填表', desc: '家長填需求表，老師填報名表並上傳學歷、履歷與教材。兩邊都由我們人工審核。' },
  { num: '02', icon: UserCheck,    title: '審核後刊登', desc: '老師依等級刊登為師資卡片；家長需求去掉姓名、學校與聯絡方式後，以案件編號刊登，每週更新。' },
  { num: '03', icon: MessageCircle, title: 'LINE 聯繫試教', desc: '按老師卡片或案件上的按鈕，會開啟官方 LINE 並帶入編號。我們確認需求，推薦 2～3 位老師並安排試教。' },
  { num: '04', icon: Handshake,    title: '成交開始上課', desc: '試教滿意才成交。老師付一次媒合費（一堂課費用）後交換聯絡方式，之後學費直接付給老師。' },
];

const GUIDES_QUERY = `*[_type == "article" && category == "tutor" && defined(slug.current)] | order(publishedAt desc) { title, "slug": slug.current }`;

const TUTORS_QUERY = `*[_type == "tutor" && isActive == true] | order(tier desc, _createdAt asc) {
  name,
  code,
  "slug": slug.current,
  title,
  photo,
  tags,
  locations,
  shortExp,
  tier
}`;

const CASES_QUERY = `*[_type == "tutorCase" && isActive == true && dateTime(publishedAt) > dateTime(now()) - 60*60*24*14] | order(publishedAt desc) {
  code, title, goal, mode, area, schedule, need, budget, minTier, status
}`;

type TutorTier = 'JR' | 'A' | 'S' | 'SS';

type SanityTutor = {
  name: string;
  code?: string;
  slug: string;
  title?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  photo?: any;
  tags?: string[];
  locations?: string[];
  shortExp?: string;
  tier?: TutorTier;
};

const tierConfig: Record<TutorTier, { label: string; bg: string; color: string; border: string }> = {
  SS: { label: 'SS 級', bg: 'rgba(232,144,39,0.12)', color: 'var(--accent)',  border: 'rgba(232,144,39,0.4)' },
  S:  { label: 'S 級',  bg: 'rgba(148,163,184,0.12)', color: '#94A3B8',       border: 'rgba(148,163,184,0.4)' },
  A:  { label: 'A 級',  bg: 'rgba(30,86,160,0.1)',    color: '#1E56A0',        border: 'rgba(30,86,160,0.3)' },
  JR: { label: '學長姐級', bg: 'rgba(99,153,34,0.12)', color: '#3B6D11',        border: 'rgba(99,153,34,0.35)' },
};

const tiers: { key: TutorTier; name: string; exp: string; rate: string; desc: string }[] = [
  {
    key: 'JR',
    name: '學長姐級',
    exp: '頂大在學或剛畢業',
    rate: 'NT$600 – 900 / 時',
    desc: '台大等頂大學長姐，學歷與學測成績已查核。適合段考複習、基礎補強與陪讀。',
  },
  {
    key: 'A',
    name: 'A 級',
    exp: '至少 1 年教學經驗',
    rate: 'NT$900 – 1,200 / 時',
    desc: '具備紮實學科基礎與一年以上實際教學經歷，通過官方學歷審核。',
  },
  {
    key: 'S',
    name: 'S 級',
    exp: '至少 5 年教學經驗',
    rate: 'NT$1,200 – 1,500 / 時',
    desc: '累積豐富教學實戰經驗，具備完整的升學輔導方法論與多年成功案例。',
  },
  {
    key: 'SS',
    name: 'SS 級',
    exp: '5,000 小時以上 / 教學成果卓越',
    rate: 'NT$1,500 起 / 時',
    desc: '已建立自己的一套專屬教材，教學時數或成果達到業界頂尖水準。',
  },
];

export default async function TutorPage() {
  const [tutors, cases, guides]: [SanityTutor[], TutorCase[], { title: string; slug: string }[]] = await Promise.all([
    sanityClient.fetch(TUTORS_QUERY, {}, { next: { revalidate: 86400 } }),
    sanityClient.fetch(CASES_QUERY, {}, { next: { revalidate: 86400 } }),
    sanityClient.fetch(GUIDES_QUERY, {}, { next: { revalidate: 86400 } }),
  ]);

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: '首頁', item: 'https://www.minghuiedu.com' },
      { '@type': 'ListItem', position: 2, name: '家教媒合平台', item: 'https://www.minghuiedu.com/tutor' },
    ],
  };

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      {/* ── Hero ──────────────────────────────── */}
      <section className="relative overflow-hidden py-28" style={{ background: 'var(--navy)' }}>
        <div className="hidden md:block absolute inset-0">
          <div className="absolute inset-y-0 right-0 w-[58%] overflow-hidden">
            <Image src="/hero-tutor.png" alt="" fill className="object-cover object-center" priority sizes="58vw" />
          </div>
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, var(--navy) 32%, rgba(11,10,63,0.92) 48%, rgba(11,10,63,0.35) 68%, transparent 84%)' }} />
        </div>
        <div className="dot-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div
          className="absolute top-0 right-0 pointer-events-none"
          style={{ width: '50vw', height: '100%', background: 'radial-gradient(ellipse at 80% 30%, rgba(232,144,39,0.06) 0%, transparent 65%)' }}
          aria-hidden="true"
        />
        <div className={`relative ${inner}`}>
          <SectionLabel light>師資媒合平台</SectionLabel>
          <h1
            className="font-display font-bold leading-[1.1] mb-6"
            style={{ color: '#FFFFFF', fontSize: 'clamp(2.4rem, 5.5vw, 4rem)' }}
          >
            專業家教媒合平台
            <br />
            <em style={{ color: 'var(--accent-light)', fontStyle: 'italic' }}>零抽成，透明媒合</em>
          </h1>
          <div className="gold-rule w-20 mb-8" aria-hidden="true" />
          <p className="text-lg leading-relaxed max-w-2xl" style={{ color: 'rgba(255,255,255,0.62)' }}>
            升學輔導、各科補強、考試準備。家長刊登需求，老師看案件應徵，師資都經學歷與教學審核。
          </p>
          <p className="text-sm mt-3" style={{ color: 'rgba(255,255,255,0.5)' }}>
            服務地區：大台北、桃園、新竹到府家教，全台線上家教。
          </p>
          <div className="grid sm:grid-cols-2 gap-4 mt-10 max-w-3xl">
            {/* 家長 */}
            <div className="p-6" style={{ background: 'rgba(12,16,72,0.88)', border: '1px solid rgba(255,255,255,0.18)', backdropFilter: 'blur(4px)' }}>
              <p className="text-xs font-bold tracking-[0.2em] mb-4" style={{ color: 'var(--accent-light)' }}>我是家長</p>
              <a
                href={PARENT_FORM}
                target="_blank"
                rel="noopener noreferrer"
                data-track="tutor_request_form_click"
                data-cta-location="hero"
                data-item-name="家長需求表"
                className="flex items-center justify-center gap-2 px-6 py-3.5 font-semibold text-base"
                style={{ background: 'var(--accent)', color: 'var(--navy)' }}
              >
                <FileText aria-hidden="true" size={19} />
                刊登家教需求
              </a>
              <div className="flex justify-between gap-3 mt-4 text-sm" style={{ color: 'rgba(255,255,255,0.7)' }}>
                <a href="#tutors" className="underline underline-offset-4 hover:text-white">看精選師資</a>
                <a
                  href="https://lin.ee/6uAXvJu"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track="tutor_contact_click"
                  data-cta-location="hero"
                  data-item-name="家教媒合諮詢"
                  data-item-category="tutor"
                  className="inline-flex items-center gap-1.5 underline underline-offset-4 hover:text-white"
                >
                  <MessageCircle aria-hidden="true" size={15} />
                  LINE 免費諮詢
                </a>
              </div>
            </div>
            {/* 老師 */}
            <div className="p-6" style={{ background: 'rgba(12,16,72,0.88)', border: '1px solid rgba(255,255,255,0.18)', backdropFilter: 'blur(4px)' }}>
              <p className="text-xs font-bold tracking-[0.2em] mb-4" style={{ color: 'var(--accent-light)' }}>我是老師</p>
              <a
                href="#cases"
                data-track="tutor_cases_view_click"
                data-cta-location="hero"
                className="flex items-center justify-center gap-2 px-6 py-3.5 font-semibold text-base"
                style={{ background: '#FFFFFF', color: 'var(--navy)' }}
              >
                <ClipboardList aria-hidden="true" size={19} />
                看家教案件
              </a>
              <div className="flex justify-between gap-3 mt-4 text-sm" style={{ color: 'rgba(255,255,255,0.7)' }}>
                <a
                  href={TEACHER_FORM}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track="tutor_teacher_form_click"
                  data-cta-location="hero"
                  className="underline underline-offset-4 hover:text-white"
                >
                  刊登老師履歷
                </a>
              </div>
            </div>
          </div>
          <p className="text-sm mt-4" style={{ color: 'rgba(255,255,255,0.5)' }}>家長刊登與媒合不收費，3 個工作天內回覆。</p>
        </div>
      </section>

      {/* ── 平台特色 ───────────────────────────── */}
      <section className="py-20" style={{ background: 'var(--cream)' }}>
        <div className={inner}>
          <div className="text-center mb-14">
            <SectionLabel>平台特色</SectionLabel>
            <h2 className="font-display font-bold text-3xl md:text-4xl" style={{ color: 'var(--navy)' }}>
              為什麼選擇明慧教育家教
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {features.map(({ icon: Icon, title, desc, color, bg }) => (
              <div
                key={title}
                className="p-8"
                style={{ border: '1px solid var(--border)', borderLeft: `4px solid ${color}` }}
              >
                <div className="w-12 h-12 flex items-center justify-center mb-6" style={{ background: bg }}>
                  <Icon aria-hidden="true" size={24} style={{ color }} />
                </div>
                <h3 className="font-display font-bold text-xl mb-3" style={{ color: 'var(--navy)' }}>{title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 媒合流程 ───────────────────────────── */}
      <section data-section="process" className="py-20" style={{ background: 'var(--surface)' }}>
        <div className={inner}>
          <div className="text-center mb-14">
            <SectionLabel>媒合流程</SectionLabel>
            <h2 className="font-display font-bold text-3xl md:text-4xl" style={{ color: 'var(--navy)' }}>
              專業嚴謹的媒合流程
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map(({ num, icon: Icon, title, desc }) => (
              <div
                key={num}
                className="p-6 relative overflow-hidden"
                style={{ border: '1px solid var(--border)', borderTop: '3px solid var(--accent)' }}
              >
                <span
                  className="font-display absolute top-3 right-4 text-7xl font-bold select-none pointer-events-none leading-none"
                  style={{ color: 'rgba(11,10,63,0.04)' }}
                  aria-hidden="true"
                >
                  {num}
                </span>
                <div className="w-10 h-10 flex items-center justify-center mb-5" style={{ background: 'var(--accent-dim)' }}>
                  <Icon aria-hidden="true" size={20} style={{ color: 'var(--accent)' }} />
                </div>
                <h3 className="font-bold text-base mb-2" style={{ color: 'var(--navy)' }}>{title}</h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 師資分級說明 ───────────────────────── */}
      <section data-section="pricing_tiers" className="py-20" style={{ background: 'var(--cream)' }}>
        <div className={inner}>
          <div className="text-center mb-12">
            <SectionLabel>透明收費</SectionLabel>
            <h2 className="font-display font-bold text-3xl md:text-4xl mb-4" style={{ color: 'var(--navy)' }}>
              師資分級制度
            </h2>
            <p className="text-sm" style={{ color: 'var(--muted)' }}>
              所有老師依學歷、教學經歷與教學能力分為四個等級，時薪範圍公開透明，讓你在媒合前就能掌握預算。
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {tiers.map(({ key, name, exp, rate, desc }) => {
              const tc = tierConfig[key];
              return (
                <div
                  key={key}
                  className="p-7 bg-white flex flex-col gap-4"
                  style={{ border: '1px solid var(--border)', borderTop: `3px solid ${tc.color}` }}
                >
                  <div className="flex flex-col items-start gap-2">
                    <span
                      className="text-sm font-display font-bold px-3 py-1 whitespace-nowrap"
                      style={{ background: tc.bg, color: tc.color, border: `1px solid ${tc.border}` }}
                    >
                      {name}
                    </span>
                    <span className="text-xs font-semibold" style={{ color: tc.color }}>{exp}</span>
                  </div>
                  <div>
                    <div className="text-xs font-semibold tracking-wide mb-1" style={{ color: 'var(--muted)' }}>時薪範圍</div>
                    <div className="font-display font-bold text-lg" style={{ color: 'var(--navy)' }}>{rate}</div>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>{desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 師資列表 ───────────────────────────── */}
      <section data-section="teacher_list" id="tutors" className="py-20 scroll-mt-16" style={{ background: 'var(--surface)' }}>
        <div className={inner}>
          <div className="flex items-end justify-between mb-12 gap-4">
            <div>
              <SectionLabel>精選師資</SectionLabel>
              <h2 className="font-display font-bold text-3xl md:text-4xl" style={{ color: 'var(--navy)' }}>
                精選師資陣容
              </h2>
            </div>
          </div>
          {tutors.length === 0 ? (
            <p className="text-center py-12" style={{ color: 'var(--muted)' }}>師資資料更新中，請稍後再查看。</p>
          ) : (
            <TutorGrid tutors={tutors} />
          )}
        </div>
      </section>

      <RequestBox />

      {/* ── 家教案件（給老師） ─────────────────── */}
      <section data-section="case_list" id="cases" className="py-20 scroll-mt-16" style={{ background: 'var(--surface)' }}>
        <div className={inner}>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <SectionLabel>家教案件</SectionLabel>
              <h2 className="font-display font-bold text-3xl md:text-4xl mb-3" style={{ color: 'var(--navy)' }}>
                老師找學生
              </h2>
              <p className="text-sm" style={{ color: 'var(--muted)' }}>
                家長需求經審核、去掉個資後刊登，每週更新，刊登 14 天自動下架。按「我要應徵」會開啟官方 LINE 並帶入案件編號。
              </p>
            </div>
            <a
              href={TEACHER_FORM}
              target="_blank"
              rel="noopener noreferrer"
              data-track="tutor_apply_click"
              data-cta-location="cases"
              data-item-name="老師報名表"
              className="inline-flex items-center gap-2 px-6 py-3 font-semibold text-sm shrink-0"
              style={{ border: '1px solid var(--navy)', color: 'var(--navy)' }}
            >
              <GraduationCap aria-hidden="true" size={16} />
              還沒報名？填老師報名表
            </a>
          </div>
          <CaseBoard cases={cases} />
        </div>
      </section>

      {/* ── FAQ ───────────────────────────────── */}
      <FaqSection items={[
        { q: '專業家教適合哪些學生？', a: '專業家教適合需要補強特定科目、建立讀書方法、準備考試，或希望提升整體學習效率的學生。無論是國內升學、海外申請，還是單純想提升學科能力，都能透過家教媒合找到合適的老師。' },
        { q: '明慧教育的家教和一般家教有什麼不同？', a: '每位老師上課前會先看學生程度，再一起調整讀書習慣、排長期進度。除了課業，也和學生建立亦師亦友的關係。' },
        { q: '什麼是好的家教老師？SS級的標準？', a: '一個頂尖的老師除了大量教學經驗的累積，也對於課程內容能形成一套自己的見解，並有能力親自編撰教材。SS 級老師都有自己的一套講義。' },
        { q: '專業家教只適合準備考試的學生嗎？', a: '不一定。除了考試準備之外，專業家教也適合想建立讀書習慣、改善學習效率，或希望提前打好基礎的學生，不限科目與學習階段。' },
        { q: '什麼是「零抽成」家教媒合？', a: '媒合成功後，我們只向老師收一次媒合費，後續學費由家長直接付給老師，我們完全不抽成。這讓老師可以專注在教學品質，學生也能和老師建立長期穩定的師生關係。' },
        { q: '媒合費是多少？誰付？', a: '家長完全免費。老師在媒合成功後付一次媒合費，金額是一堂課的費用（2 小時時薪），例如時薪 1,000 元的老師付 2,000 元。試教沒成交不收任何費用。' },
        { q: '學長姐級和 A、S、SS 級有什麼不同？', a: '學長姐級是台大等頂大的在學學長姐，學歷與學測成績都查核過，時薪較親民，適合段考複習、基礎補強與陪讀。A、S、SS 級是有多年教學經驗的老師，適合升學衝刺與長期規劃。學長姐級老師教滿一年、家長評價好，可以升為 A 級。' },
        { q: '家教老師的資格如何審核？', a: '每位老師都需提交學歷證明（海內外頂尖名校優先），並通過我們的背景審查與教學能力評估，確保師資品質。我們不開放自由刊登，每位老師都經過篩選。' },
        { q: '如何開始申請家教媒合？', a: '在師資卡片按「想找這位老師」，或填寫家長需求表（約 3 分鐘），我們會用 LINE 聯絡你，在 3 個工作天內確認雙方意願並安排試教。' },
        { q: '家教一小時多少錢？', a: '依老師等級公開時薪：學長姐級 NT$600～900、A 級 NT$900～1,200、S 級 NT$1,200～1,500、SS 級 NT$1,500 起。實際時薪依年級、科目、地區與老師經歷而定，媒合前就會先講清楚。' },
        { q: '試教要收費嗎？', a: '要。試教是一堂正式的課，老師會先看孩子的考卷並備課，試教費由家長直接付給老師，金額在安排試教時先說明。試教後沒成交，我們不向老師收媒合費，也可以重新配對。' },
        { q: '服務哪些地區？可以線上上課嗎？', a: '大台北（台北、新北）、桃園、新竹可以到府或約在住家附近上課；其他縣市可以線上上課，全台都能媒合。也可以先線上試教，再決定要線上或到府。' },
        { q: '數學家教、英文家教都找得到嗎？', a: '可以。國中、高中各科都能媒合，常見是數學、英文、自然與國文作文，也有學測、會考衝刺與海外升學輔導。填需求表時寫清楚年級、科目與目標，我們推薦 2～3 位老師給你選。' },
        { q: '如果試教後不滿意，可以更換老師嗎？', a: '可以。我們重視師生適配度，如果試教後雙方不合適，可以提出重新配對，確保你找到真正合適的師資。' },
      ]} />

      {/* ── 家教指南（站內文章） ─────────────────── */}
      {guides.length > 0 && (
        <section className="py-16" style={{ background: 'var(--surface)' }}>
          <div className={inner}>
            <h2 className="font-display font-bold text-2xl md:text-3xl mb-2" style={{ color: 'var(--navy)' }}>
              找家教指南
            </h2>
            <p className="text-sm mb-8" style={{ color: 'var(--muted)' }}>
              家教費用、試教、挑老師、線上或到府，找家教前常見的問題都整理在這裡。
            </p>
            <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-3">
              {guides.map((g) => (
                <li key={g.slug}>
                  <Link href={`/articles/${g.slug}`} className="text-sm underline underline-offset-4 hover:opacity-70" style={{ color: 'var(--navy)' }}>
                    {g.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ── 老師招募（給老師） ─────────────────── */}
      <section className="py-12" style={{ background: 'var(--cream)', borderTop: '1px solid var(--border)' }}>
        <div className={`${inner} flex flex-col sm:flex-row items-center justify-between gap-4`}>
          <p className="text-sm" style={{ color: 'var(--muted)' }}>
            你是老師、想加入明慧教育師資群？填寫報名表，我們審核、定級後刊登，有適合的案件會優先通知你。
          </p>
          <TrackedLink
            href={TEACHER_FORM}
            ga={{ event: 'tutor_apply_click', location: 'page_bottom', name: '老師填寫履歷表單' }}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 font-semibold text-sm shrink-0"
            style={{ border: '1px solid var(--navy)', color: 'var(--navy)' }}
          >
            <GraduationCap aria-hidden="true" size={16} />
            填老師報名表
          </TrackedLink>
        </div>
      </section>

      {/* 手機版底部固定：家長預約 */}
      <div className="h-16 md:hidden" aria-hidden="true" />
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 p-3 bg-white flex gap-2" style={{ borderTop: '1px solid var(--border)', boxShadow: '0 -4px 16px rgba(11,10,63,0.08)' }}>
        <a
          href={PARENT_FORM}
          target="_blank"
          rel="noopener noreferrer"
          data-track="tutor_request_form_click"
          data-cta-location="sticky_bottom"
          data-item-name="家長需求表"
          className="flex items-center justify-center gap-2 flex-1 py-3 font-semibold text-sm"
          style={{ background: 'var(--accent)', color: 'var(--navy)' }}
        >
          <FileText aria-hidden="true" size={18} />
          填需求表
        </a>
        <a
          href="https://lin.ee/6uAXvJu"
          target="_blank"
          rel="noopener noreferrer"
          data-track="tutor_contact_click"
          data-cta-location="sticky_bottom"
          data-item-name="家教媒合諮詢"
          data-item-category="tutor"
          className="flex items-center justify-center gap-2 flex-1 py-3 font-semibold text-sm"
          style={{ background: '#00B900', color: '#FFFFFF' }}
        >
          <MessageCircle aria-hidden="true" size={18} />
          LINE 諮詢
        </a>
      </div>
    </div>
  );
}
