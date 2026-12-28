import type { Metadata } from 'next';
import { bundleForCategory } from '@/lib/noteBundles';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronRight, ShoppingCart, BookOpen, FileText } from 'lucide-react';
import { TrackedLink } from '@/components/ui/TrackedLink';
import FaqSection from '@/components/ui/FaqSection';
import { sanityClient } from '@/lib/sanity/client';
import { urlFor } from '@/lib/sanity/image';
import YouTubeLiteEmbed from '@/components/YouTubeLiteEmbed';
import { JsonLd } from '@/components/JsonLd';

export const metadata: Metadata = {
  title: '學測筆記商城',
  description: '學測筆記商城：英文作文、國寫、英文單字、國文、數學、物理、地科、生物與會考作文筆記，用歷屆學測試卷整理重點，PDF 電子檔可自行列印，多本可先免費試讀。',
  openGraph: {
    title: '學測筆記商城 | 明慧教育',
    description: '用歷屆學測試卷整理的重點筆記，PDF 電子檔，多本可先免費試讀。',
    url: 'https://www.minghuiedu.com/notes',
    images: [{ url: '/og/notes.jpg', width: 1200, height: 630 }],
  },
  alternates: { canonical: 'https://www.minghuiedu.com/notes' },
};

export const revalidate = 86400; // 一天重新產生一次；後台改內容時由 /api/revalidate 立即更新

/* ─── Shared layout token ───────────────────── */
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

/* ─── Types ─────────────────────────────────── */

type SanityNote = {
  _id: string;
  title: string;
  slug: { current: string };
  cover?: { asset: { _ref: string } };
  subject?: string;
  tagline?: string;
  category?: string;
  pages?: number;
  trialKeyword?: string;
  level?: string;
  price?: number;
  purchaseUrl?: string;
  shopeeSold?: string;
  shopeeRating?: number;
};

/* ─── Data ──────────────────────────────────── */

const videos = [
  { id: 'zogyPJGz9fE', title: '英文作文一天入門：模板怎麼用' },
  { id: 'uytwHHWCfnM', title: '學測考點從哪裡來：這一冊要先讀' },
  { id: '5U-UixNj_eE', title: '學測國寫模板：作文準備方法' },
];

const CATEGORIES = [
  { key: '作文', label: '學測作文', desc: '國寫、英文作文，題型、模板與範文' },
  { key: '英文詞彙', label: '英文詞彙', desc: '高頻單字、替換詞，寫作和閱讀都用得到' },
  { key: '國文', label: '國文', desc: '國學常識與文學史，6 部 46 單元' },
  { key: '數學', label: '數學', desc: '微積分、考場作答策略' },
  { key: '自然', label: '自然', desc: '物理、化學、生物、地科，五年學測考點' },
  { key: '社會', label: '社會', desc: '公民與社會，五年學測考點' },
  { key: '國中會考', label: '國中會考', desc: '會考國文作文、理化、生物' },
];

const trustPoints = [
  '作者賴森奎：台大機械系、台大機械碩士，北京大學生物醫學博士班，家教 12 年',
  '多本筆記依 111 到 115 年學測試卷整理考點',
  'PDF 電子檔，平板、手機都能讀，也可以自行列印',
];

/* ─── Page ──────────────────────────────────── */

/* ─── Hero 右側：攤開的真實內頁（學測生物精華筆記） ── */
function HeroVisual() {
  const page = (src: string, side: 'l' | 'r') => (
    <div
      className="relative overflow-hidden bg-white"
      style={{
        width: 220, height: 311,
        boxShadow: side === 'l'
          ? 'inset -14px 0 18px -12px rgba(0,0,0,0.25)'
          : 'inset 14px 0 18px -12px rgba(0,0,0,0.25)',
      }}
    >
      <Image src={src} alt="" fill className="object-cover object-top" sizes="220px" />
      <div
        className="absolute inset-y-0 w-6"
        style={{
          [side === 'l' ? 'right' : 'left']: 0,
          background: side === 'l'
            ? 'linear-gradient(to left, rgba(0,0,0,0.16), transparent)'
            : 'linear-gradient(to right, rgba(0,0,0,0.16), transparent)',
        }}
      />
    </div>
  );
  return (
    <div
      className="hidden xl:flex absolute top-1/2 -translate-y-1/2 pointer-events-none flex-col items-center"
      style={{ right: 'max(48px, calc((100vw - 80rem) / 2 + 48px))' }}
      aria-hidden="true"
    >
      <div className="absolute -inset-16" style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(232,144,39,0.14) 0%, transparent 65%)' }} />
      <div
        className="relative flex p-2"
        style={{
          background: '#f4efe6',
          transform: 'rotate(-3deg)',
          boxShadow: '0 30px 60px rgba(0,0,0,0.45), 0 8px 18px rgba(0,0,0,0.25)',
        }}
      >
        {page('/notes-hero/bio-left.jpg', 'l')}
        {page('/notes-hero/bio-right.jpg', 'r')}
        <span className="absolute -top-1 right-12 w-3 h-20" style={{ background: 'var(--accent)', clipPath: 'polygon(0 0,100% 0,100% 100%,50% 82%,0 100%)' }} />
      </div>
      <p className="relative mt-6 text-xs tracking-[0.15em]" style={{ color: 'rgba(255,255,255,0.45)' }}>實際內頁・學測生物精華筆記</p>
    </div>
  );
}

export default async function NotesPage() {
  const notes: SanityNote[] = await sanityClient.fetch(
    `*[_type == "note" && isAvailable == true] | order(coalesce(sortOrder, 999) asc, _createdAt desc) {
      _id, title, slug, cover, subject, tagline, category, pages, trialKeyword, level, price, purchaseUrl, shopeeSold, shopeeRating
    }`
  );

  return (
    <div>
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '首頁', item: 'https://www.minghuiedu.com' },
          { '@type': 'ListItem', position: 2, name: '學霸筆記商城', item: 'https://www.minghuiedu.com/notes' },
        ],
      }} />

      {/* ── Hero ──────────────────────────────── */}
      <section className="relative overflow-hidden py-12 md:py-16" style={{ background: 'var(--navy)' }}>
        <div className="dot-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <HeroVisual />
        <div className={`relative ${inner}`}>
          <SectionLabel light>明慧教育｜學測筆記商城</SectionLabel>
          <h1
            className="font-display font-bold leading-[1.15] mb-4"
            style={{ color: '#FFFFFF', fontSize: 'clamp(2rem, 5vw, 3.2rem)' }}
          >
            學測前，先補你最卡的一科
          </h1>
          <p className="text-base md:text-lg leading-relaxed max-w-2xl mb-6" style={{ color: 'rgba(255,255,255,0.7)' }}>
            用歷屆學測試卷整理的重點筆記：作文模板、英文單字、國文、數學到自然科。多本可以先免費試讀，看過再買。
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="#notes" className="hero-cta-primary inline-flex items-center gap-2 px-6 py-3.5 font-semibold text-sm">
              <BookOpen aria-hidden="true" size={16} />
              看全部筆記
            </a>
            <TrackedLink
              href="https://lin.ee/OPD3JbH"
              ga={{ event: 'line_click', location: 'notes_hero', name: '免費試讀' }}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 font-semibold text-sm"
              style={{ border: '1px solid rgba(255,255,255,0.35)', color: '#FFFFFF' }}
            >
              <FileText aria-hidden="true" size={16} />
              免費試讀（LINE 輸入「試閱」）
            </TrackedLink>
          </div>
          <p className="mt-5 text-sm flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/which-note" data-track="cta_click" data-cta-location="notes_hero" data-item-name="which_note" className="underline underline-offset-4" style={{ color: 'var(--accent-light)' }}>
              不知道買哪本？看選書表
            </Link>
            <Link href="/try" data-track="cta_click" data-cta-location="notes_hero" data-item-name="try" className="underline underline-offset-4" style={{ color: 'var(--accent-light)' }}>
              先試一題真題，再決定
            </Link>
          </p>
          <ul className="mt-8 grid gap-2 max-w-3xl">
            {trustPoints.map((t) => (
              <li key={t} className="text-sm flex gap-2" style={{ color: 'rgba(255,255,255,0.6)' }}>
                <span style={{ color: 'var(--accent)' }} aria-hidden="true">✓</span>{t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── 分類導覽 ───────────────────────────── */}
      <nav className="sticky top-16 z-20 border-b" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }} aria-label="筆記分類">
        <div className={`${inner} flex gap-2 overflow-x-auto py-3`}>
          {CATEGORIES.filter((c) => notes.some((n) => n.category === c.key)).map((c) => (
            <a
              key={c.key}
              href={`#cat-${c.key}`}
              className="shrink-0 text-sm font-medium px-4 py-2 rounded-full"
              style={{ background: 'rgba(11,10,63,0.06)', color: 'var(--navy)' }}
            >
              {c.label}
            </a>
          ))}
        </div>
      </nav>

      {/* ── 筆記商城 ───────────────────────────── */}
      <section id="notes" className="py-12 md:py-16" style={{ background: 'var(--cream)' }}>
        <div className={`${inner} space-y-14`}>
          {notes.length === 0 && (
            <p className="text-center py-16 text-sm" style={{ color: 'var(--muted)' }}>商品上架中，敬請期待。</p>
          )}
          {[...CATEGORIES, { key: '__other', label: '其他筆記', desc: '' }].map((cat) => {
            const items = cat.key === '__other'
              ? notes.filter((n) => !CATEGORIES.some((c) => c.key === n.category))
              : notes.filter((n) => n.category === cat.key);
            if (items.length === 0) return null;
            // 商城只在自然、社會分類放合購卡（2026-12-12 方案）
            const bundle = cat.key === '自然' || cat.key === '社會' ? bundleForCategory(cat.key) : null;
            const bundleItems = bundle ? notes.filter((n) => bundle.slugs.includes(n.slug.current)) : [];
            const bundleOriginal = bundleItems.reduce((sum, n) => sum + (n.price ?? 0), 0);
            return (
              <div key={cat.key} id={`cat-${cat.key}`} className="scroll-mt-32">
                <div className="mb-6">
                  <h2 className="font-display font-bold text-2xl md:text-3xl" style={{ color: 'var(--navy)' }}>{cat.label}</h2>
                  {cat.desc && <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>{cat.desc}</p>}
                </div>
                {bundle && bundleItems.length === bundle.slugs.length && (
                  <div
                    className="mb-6 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white"
                    style={{ border: '2px solid var(--accent)' }}
                  >
                    <div>
                      <p className="font-bold text-base" style={{ color: 'var(--navy)' }}>
                        {bundle.name} NT$ {bundle.price.toLocaleString()}
                      </p>
                      <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
                        {bundleItems.map((n) => n.subject).join('、')}一次帶走。分開買 NT$ {bundleOriginal.toLocaleString()}，合購省 {(bundleOriginal - bundle.price).toLocaleString()} 元
                      </p>
                    </div>
                    <TrackedLink
                      href={bundle.url!}
                      ga={{ event: 'note_purchase_click', location: 'store_bundle', name: bundle.id }}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 text-center text-sm font-semibold px-6 py-3 hover:opacity-85 inline-flex items-center justify-center gap-1"
                      style={{ background: 'var(--accent)', color: 'var(--navy)' }}
                    >
                      <ShoppingCart aria-hidden="true" size={14} />
                      合購購買
                    </TrackedLink>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {items.map((item) => (
                    <article key={item._id} className="bg-white flex flex-col" style={{ border: '1px solid var(--border)' }}>
                      <Link href={`/notes/${item.slug.current}`} className="relative overflow-hidden block" style={{ aspectRatio: '1/1', background: 'rgba(11,10,63,0.05)' }}>
                        {item.cover ? (
                          <Image
                            src={urlFor(item.cover).width(720).height(720).fit('crop').url()}
                            alt={item.title}
                            fill
                            className="object-cover transition-transform duration-300 hover:scale-[1.03]"
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          />
                        ) : (
                          <span className="absolute inset-0 flex items-center justify-center font-display font-bold text-5xl" style={{ color: 'var(--navy)', opacity: 0.1 }}>
                            {item.subject?.[0] ?? '筆'}
                          </span>
                        )}
                        {/* 熱門：只有後台填了蝦皮售出數的筆記才標 */}
                        {item.shopeeSold && (
                          <span className="absolute bottom-3 left-3 text-sm font-bold px-3 py-1" style={{ background: 'var(--accent)', color: 'var(--navy)' }}>
                            熱門筆記
                          </span>
                        )}
                      </Link>
                      <div className="p-5 flex flex-col flex-grow">
                        <div className="flex flex-wrap gap-2 mb-2 text-[11px] font-medium">
                          {item.subject && <span style={{ color: 'var(--accent)' }}>{item.subject}</span>}
                          {item.pages && <span style={{ color: 'var(--muted)' }}>PDF・{item.pages} 頁</span>}
                        </div>
                        <h3 className="font-bold text-base leading-snug mb-2" style={{ color: 'var(--navy)' }}>
                          <Link href={`/notes/${item.slug.current}`}>{item.title}</Link>
                        </h3>
                        {item.shopeeSold && (
                          <p className="text-sm font-semibold mb-2" style={{ color: 'var(--navy)' }}>
                            蝦皮已售出 {item.shopeeSold} 本
                            {item.shopeeRating != null && <>・<span aria-hidden="true" style={{ color: 'var(--accent)' }}>★</span> {item.shopeeRating} 星</>}
                          </p>
                        )}
                        {item.tagline && <p className="text-sm leading-relaxed flex-grow mb-4" style={{ color: 'var(--muted)' }}>{item.tagline}</p>}
                        <div className="flex items-end justify-between gap-3 mt-auto mb-4">
                          <div className="font-display font-bold text-2xl" style={{ color: 'var(--accent)' }}>
                            {item.price != null ? `NT$ ${item.price.toLocaleString()}` : '洽詢價格'}
                          </div>
                          {item.trialKeyword && (
                            <span className="text-[11px] text-right" style={{ color: 'var(--muted)' }}>可免費試讀</span>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <Link
                            href={`/notes/${item.slug.current}`}
                            className="text-center text-sm font-semibold py-3 hover:bg-gray-50"
                            style={{ border: '1px solid var(--border)', color: 'var(--navy)' }}
                          >
                            看內容
                          </Link>
                          <TrackedLink
                            href={item.purchaseUrl ?? `/notes/${item.slug.current}`}
                            ga={{ event: 'note_purchase_click', location: 'card', name: item.title }}
                            data-content-id={item.slug.current}
                            target={item.purchaseUrl ? '_blank' : undefined}
                            rel={item.purchaseUrl ? 'noopener noreferrer' : undefined}
                            className="text-center text-sm font-semibold py-3 hover:opacity-85 inline-flex items-center justify-center gap-1"
                            style={{ background: 'var(--accent)', color: 'var(--navy)' }}
                          >
                            <ShoppingCart aria-hidden="true" size={14} />
                            立即購買
                          </TrackedLink>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── 購買流程 ───────────────────────────── */}
      <section className="py-12 md:py-16" style={{ background: 'var(--surface)' }}>
        <div className={inner}>
          <SectionLabel>怎麼買</SectionLabel>
          <h2 className="font-display font-bold text-2xl md:text-3xl mb-8" style={{ color: 'var(--navy)' }}>三步拿到筆記</h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {[
              ['先看內容', '每本都有目錄和內頁預覽，多本可以在官方 LINE 先免費試讀。'],
              ['付款', '按「立即購買」線上付款；也可以加官方 LINE 輸入「購買」，用匯款下單。'],
              ['收到 PDF', '付款後到官方 LINE 輸入「已付款」，留下訂單資訊和 Email，我們會寄送 PDF。'],
            ].map(([t, d], i) => (
              <li key={t} className="p-6" style={{ background: 'var(--cream)', border: '1px solid var(--border)' }}>
                <div className="font-display font-bold text-3xl mb-2" style={{ color: 'var(--accent)' }}>{i + 1}</div>
                <h3 className="font-bold mb-1" style={{ color: 'var(--navy)' }}>{t}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── FAQ ───────────────────────────────── */}
      <FaqSection items={[
        { q: '筆記是電子檔還是紙本？', a: '官網販售 PDF 電子檔，電腦、平板、手機都能讀，也可以自行列印成冊。' },
        { q: '付款後怎麼拿到筆記？', a: '付款後到官方 LINE @minghuiedu 輸入「已付款」，留下訂單資訊、買的是哪一本和 Email，我們會寄送 PDF 檔案。' },
        { q: '可以先看內容再決定嗎？', a: '可以。每本商品頁都有目錄和內頁預覽；作文、單字等多本筆記也可以在官方 LINE 輸入關鍵字，免費試讀。' },
        { q: '不知道該買哪一本？', a: '加入官方 LINE，輸入「英文」或「國文」，會有真人協助你依目前的程度和時間選書。' },
        { q: '購買後可以退款嗎？', a: '筆記是數位商品，寄出檔案後無法退款。建議先看商品頁的目錄、預覽和試讀，有問題可以先在 LINE 詢問。' },
      ]} />

      {/* ── YouTube 影片 ───────────────────────── */}
      <section className="py-12 md:py-16" style={{ background: 'var(--cream)' }}>
        <div className={inner}>
          <div className="flex items-end justify-between mb-8 gap-4">
            <div>
              <SectionLabel>免費資源</SectionLabel>
              <h2 className="font-display font-bold text-2xl md:text-3xl" style={{ color: 'var(--navy)' }}>奎哥的讀書方法影片</h2>
            </div>
            <TrackedLink href="https://www.youtube.com/@gotontu4507" ga={{ event: 'social_click', location: 'page', name: 'YouTube' }} target="_blank" rel="noopener noreferrer" className="about-link hidden sm:inline-flex items-center gap-1 text-sm font-medium shrink-0">
              前往頻道看更多 <ChevronRight aria-hidden="true" size={14} />
            </TrackedLink>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {videos.map((v) => (
              <div key={v.id}>
                <YouTubeLiteEmbed videoId={v.id} title={v.title} />
                <h3 className="mt-3 text-sm font-medium leading-snug line-clamp-2" style={{ color: 'var(--navy)' }}>{v.title}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
