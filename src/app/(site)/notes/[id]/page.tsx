import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, ShoppingCart, BookOpen, List, Package, Users, Star, UserRound } from 'lucide-react';
import { sanityClient } from '@/lib/sanity/client';
import { urlFor } from '@/lib/sanity/image';
import { CoverZoom, TocList } from './NoteClickables';
import NoteCarousel, { type CarouselEndCard } from '@/components/ui/NoteCarousel';
import PaymentHelp from '@/components/ui/PaymentHelp';
import { JsonLd } from '@/components/JsonLd';
import { bundleForNote, lineMessageUrl } from '@/lib/noteBundles';
import { demoForNote } from '@/lib/noteDemos';
import NoteDemoQuiz from '@/components/notes/NoteDemoQuiz';

/* ─── Shared layout token ───────────────────── */
/* 這幾本的第一張預覽是短目錄或書名頁，幾乎空白；改由有內容的那一頁開場（數字是後台圖片的索引，從 0 起算） */
const PREVIEW_LEAD: Record<string, number> = {
  biology_note: 2, chemistry_note: 2, earth_science_note: 2, physics_note: 2,
  civics_note: 4, history_note: 2, geography_note: 2,
  huikao_biology_note: 2, huikao_physchem_note: 2, vocab337_note: 3,
};

const inner = 'max-w-6xl mx-auto px-4 sm:px-6 lg:px-8';

export const revalidate = 86400; // 一天重新產生一次；後台改內容時由 /api/revalidate 立即更新

/* ─── Types ─────────────────────────────────── */

type SanityNote = {
  _id: string;
  title: string;
  slug: { current: string };
  cover?: { asset: { _ref: string } };
  subject?: string;
  tagline?: string;
  trialKeyword?: string;
  trialPages?: number;
  level?: string;
  author?: string;
  pages?: number;
  price?: number;
  description?: string;
  targetAudience?: string;
  features?: string;
  aboutAuthor?: string;
  contents?: string[];
  includes?: string[];
  tags?: string[];
  purchaseUrl?: string;
  paperUrl?: string;
  paperPrice?: number;
  paperNote?: string;
  shopeeUrl?: string;
  shopeeSold?: string;
  shopeeRating?: number;
  excerpt?: { _key: string; title?: string; body?: string }[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  previewImages?: any[];
  category?: string;
};

/* ─── Static params ─────────────────────────── */

export async function generateStaticParams() {
  const slugs: { slug: { current: string } }[] = await sanityClient.fetch(
    `*[_type == "note" && defined(slug.current)]{ slug }`
  );
  return slugs.map((s) => ({ id: s.slug.current }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const note: Pick<SanityNote, 'title' | 'description' | 'targetAudience' | 'tagline'> | null = await sanityClient.fetch(
    `*[_type == "note" && slug.current == $slug][0]{ title, description, targetAudience, tagline }`,
    { slug: id }
  );
  if (!note) return {};
  return {
    title: `${note.title} — 高分筆記`,
    description: (note.tagline ? `${note.tagline}。` : '') + ((note.targetAudience ?? note.description)?.replace(/[・\n]+/g, ' ').slice(0, 90) ?? ''),
    alternates: { canonical: `https://www.minghuiedu.com/notes/${id}` },
  };
}

/* ─── Page ──────────────────────────────────── */

// 後台文字欄位用 **粗體** 標記，這裡轉成 <strong>，避免畫面出現星號
function renderBold(text: string) {
  return text.split(/(\*\*[^*\n]+?\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
      <strong key={i} style={{ color: 'var(--navy)', fontWeight: 700 }}>{part.slice(2, -2)}</strong>
    ) : (
      part
    ),
  )
}

export default async function NoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const note: SanityNote | null = await sanityClient.fetch(
    `*[_type == "note" && slug.current == $slug][0]{
      _id, title, slug, cover, subject, tagline, trialKeyword, trialPages, level, author, pages,
      price, description, targetAudience, features, aboutAuthor,
      contents, includes, tags, purchaseUrl, paperUrl, paperPrice, paperNote, shopeeUrl, shopeeSold, shopeeRating, excerpt, previewImages, category
    }`,
    { slug: id }
  );

  if (!note) notFound();

  const priceLabel = note.price != null ? `NT$ ${note.price.toLocaleString()}` : '洽詢價格';
  const buyHref = note.purchaseUrl ?? '#';
  const trialHref = note.trialKeyword ? lineMessageUrl(note.trialKeyword) : null;
  const trialLabel = `免費試讀${note.trialPages ? ` ${note.trialPages} 頁` : ''}`;
  const bundle = bundleForNote(id);
  const demo = demoForNote(id);
  const bundleOriginal = bundle && note.price != null ? note.price * bundle.slugs.length : null;
  const paperLabel = note.paperPrice != null ? `購買紙本版 NT$ ${note.paperPrice.toLocaleString()}` : '購買紙本版';

  /* Preview images → carousel-ready array */
  /* 只指定寬度：同時給寬高時 Sanity 會把 A4 內頁裁成正方形，上下會被切掉 */
  const allPreviews = note.previewImages ?? [];
  const lead = allPreviews[PREVIEW_LEAD[id] ?? 0];
  const orderedPreviews = lead ? [lead, ...allPreviews.filter((img) => img !== lead)] : allPreviews;
  const carouselImages = orderedPreviews.map((img, i) => {
    const size = /-(\d+)x(\d+)-/.exec(img.asset?._ref ?? '');
    return {
      src: urlFor(img).width(1000).fit('max').url(),
      alt: `${note.title} 筆記預覽 ${i + 1}`,
      ratio: size ? Number(size[1]) / Number(size[2]) : 1,
    };
  });

  /* 輪播最後一張：有試讀就導試讀，沒有就導購買 */
  const endCard: CarouselEndCard | undefined = trialHref
    ? {
        title: '想看更多？',
        sub: `免費領 ${note.trialPages ? `${note.trialPages} 頁` : ''}試讀`,
        button: trialLabel,
        href: trialHref,
        event: 'note_trial_click',
        itemName: id,
        lineKeyword: note.trialKeyword,
      }
    : note.purchaseUrl
      ? {
          title: '想看完整內容？',
          sub: `${note.pages ? `PDF 電子檔共 ${note.pages} 頁，` : ''}付款後一天內寄出`,
          button: `購買 ${priceLabel}`,
          href: note.purchaseUrl,
          event: 'note_purchase_click',
          itemName: note.title,
        }
      : undefined;

  /* 標籤連到商城的分類區 */
  const catHref = note.category ? `/notes#cat-${note.category}` : '/notes';
  /* 目錄、摘錄結尾用的試讀（沒有試讀就導購買） */
  const moreCta = trialHref
    ? { href: trialHref, label: trialLabel, event: 'note_trial_click' as const, itemName: id, lineKeyword: note.trialKeyword }
    : note.purchaseUrl
      ? { href: note.purchaseUrl, label: `購買 ${priceLabel}`, event: 'note_purchase_click' as const, itemName: note.title }
      : null;
  const tocHint = trialHref
    ? `這章在完整版，先${trialLabel}看看寫法`
    : '這章在完整版';

  /* Whether new structured description fields are filled */
  const hasNewDesc = !!(note.targetAudience || note.features || note.aboutAuthor);

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: note.title,
    description: note.targetAudience ?? note.features ?? note.description,
    ...(note.cover && { image: urlFor(note.cover).width(800).height(800).fit('crop').url() }),
    brand: { '@type': 'Brand', name: '明慧教育' },
    url: `https://www.minghuiedu.com/notes/${id}`,
    ...(note.pages && { additionalProperty: { '@type': 'PropertyValue', name: '頁數', value: note.pages } }),
    ...(note.author && { author: { '@type': 'Person', name: note.author } }),
    ...(note.price != null && {
      offers: {
        '@type': 'Offer',
        price: note.price,
        priceCurrency: 'TWD',
        availability: 'https://schema.org/InStock',
        seller: { '@type': 'Organization', '@id': 'https://www.minghuiedu.com/#organization', name: '明慧教育' },
        url: `https://www.minghuiedu.com/notes/${id}`,
      },
    }),
    ...(note.subject && { category: note.subject }),
  };

  return (
    <div>
      <JsonLd data={productSchema} />

      {/* ── Header ────────────────────────────── */}
      <section className="relative overflow-hidden py-20 lg:py-16" style={{ background: 'var(--navy)' }}>
        <div className="dot-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className={`relative ${inner}`}>

          <Link
            href="/notes"
            className="inline-flex items-center gap-2 text-sm font-medium mb-10 transition-colors duration-150"
            style={{ color: 'rgba(255,255,255,0.45)' }}
          >
            <ArrowLeft aria-hidden="true" size={15} />
            返回筆記商城
          </Link>

          <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
            {/* Title block */}
            <div className="flex gap-6 lg:gap-8 items-start flex-1 min-w-0">
              {/* Cover thumbnail */}
              <div
                className="relative shrink-0 overflow-hidden w-28 h-28 md:w-56 md:h-56 lg:w-80 lg:h-80"
                style={{ border: '2px solid rgba(232,144,39,0.4)' }}
              >
                {note.cover && carouselImages.length > 0 ? (
                  <CoverZoom itemName={note.title}>
                    <Image
                      src={urlFor(note.cover).width(800).height(800).fit('crop').url()}
                      alt={note.title}
                      fill
                      className="object-cover"
                    />
                  </CoverZoom>
                ) : note.cover ? (
                  <Image
                    src={urlFor(note.cover).width(800).height(800).fit('crop').url()}
                    alt={note.title}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.05)' }}>
                    <span className="font-display font-bold text-3xl" style={{ color: 'rgba(255,255,255,0.2)' }}>
                      {note.subject?.[0] ?? '筆'}
                    </span>
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap gap-2 mb-3">
                  {note.subject && (
                    <Link
                      href={catHref}
                      data-track="filter_click"
                      data-filter-value={note.subject}
                      data-cta-location="note_tag"
                      className="text-[11px] lg:text-sm font-semibold tracking-wide px-2.5 lg:px-3 py-1 hover:brightness-125"
                      style={{ background: 'rgba(232,144,39,0.15)', color: 'var(--accent-light)', border: '1px solid rgba(232,144,39,0.3)' }}
                    >
                      {note.subject}
                    </Link>
                  )}
                  {note.level && (
                    <Link
                      href={catHref}
                      data-track="filter_click"
                      data-filter-value={note.level}
                      data-cta-location="note_tag"
                      className="text-[11px] lg:text-sm font-semibold tracking-wide px-2.5 lg:px-3 py-1 hover:brightness-125"
                      style={{ background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.12)' }}
                    >
                      {note.level}
                    </Link>
                  )}
                </div>
                <h1
                  className="font-display font-bold leading-tight mb-2"
                  style={{ color: '#FFFFFF', fontSize: 'clamp(1.25rem, 2.9vw, 2.25rem)' }}
                >
                  {note.title}
                </h1>
                {note.tagline && (
                  <p className="text-base lg:text-lg leading-relaxed mb-2 lg:mb-3" style={{ color: 'var(--accent-light)' }}>{note.tagline}</p>
                )}
                {(note.author || note.pages) && (
                  <p className="text-sm lg:text-base mb-3 lg:mb-4" style={{ color: 'rgba(255,255,255,0.7)' }}>
                    {[note.author, note.pages ? `PDF 電子檔 ${note.pages} 頁` : null, '可自行列印'].filter(Boolean).join(' · ')}
                  </p>
                )}
                {note.tags && note.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {note.tags.map((tag) => (
                      <Link
                        key={tag}
                        href={catHref}
                        data-track="filter_click"
                        data-filter-value={tag}
                        data-cta-location="note_tag"
                        className="text-[10px] lg:text-sm px-2 lg:px-2.5 py-0.5 lg:py-1 font-medium hover:brightness-150"
                        style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.1)' }}
                      >
                        {tag}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Price + CTA */}
            <div data-section="buy_box" className="shrink-0 flex flex-col items-start md:items-end gap-3">
              <div className="font-display font-bold text-[2rem] lg:text-[2.75rem] leading-tight" style={{ color: 'var(--accent-light)' }}>
                {priceLabel}
              </div>
              {note.shopeeUrl && (note.shopeeSold || note.shopeeRating != null) && (
                <a
                  href={note.shopeeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track="note_shopee_proof_click"
                  data-item-name={note.title}
                  className="inline-flex items-center gap-1.5 text-sm hover:underline"
                  style={{ color: 'rgba(255,255,255,0.8)' }}
                >
                  {note.shopeeSold && <span>蝦皮已售出 {note.shopeeSold} 本</span>}
                  {note.shopeeSold && note.shopeeRating != null && <span aria-hidden="true">・</span>}
                  {note.shopeeRating != null && (
                    <span>
                      <span aria-hidden="true" style={{ color: 'var(--accent-light)' }}>★</span> {note.shopeeRating} 星
                    </span>
                  )}
                </a>
              )}
              <a
                href={buyHref}
                target={note.purchaseUrl ? '_blank' : undefined}
                rel={note.purchaseUrl ? 'noopener noreferrer' : undefined}
                data-track={note.purchaseUrl ? 'note_purchase_click' : undefined}
                data-cta-location="hero"
                data-item-name={note.title}
                className="hero-cta-primary inline-flex items-center gap-2 px-7 lg:px-10 py-4 font-semibold text-sm lg:text-lg tracking-wide"
              >
                <ShoppingCart aria-hidden="true" size={19} />
                立即購買
              </a>
              {bundle && bundleOriginal != null && (
                <a
                  href={bundle.url!}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track="note_purchase_click"
                  data-cta-location="page_hero_bundle"
                  data-item-name={bundle.id}
                  className="inline-flex items-center py-1 text-sm lg:text-base font-semibold underline underline-offset-4 hover:no-underline md:text-right"
                  style={{ color: 'var(--accent-light)' }}
                >
                  {bundle.name} NT$ {bundle.price.toLocaleString()}，省 {(bundleOriginal - bundle.price).toLocaleString()} 元 →
                </a>
              )}
              <p className="text-xs lg:text-sm leading-relaxed md:text-right" style={{ color: 'rgba(255,255,255,0.75)' }}>
                付款後到官方 LINE 輸入「已付款」，一天內寄出 PDF
                <br />
                數位商品寄出後無法退款，建議先看目錄與試讀
              </p>
              {note.purchaseUrl && <PaymentHelp align="right" location="hero_payment_help" />}
              {note.paperUrl && (
                <a
                  href={note.paperUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track="note_paper_purchase_click"
                  data-cta-location="hero"
                  data-item-name={note.title}
                  className="hero-cta-secondary inline-flex flex-col items-start md:items-end max-w-[16rem] px-6 py-3 text-sm font-semibold md:text-right"
                >
                  <span>{paperLabel}</span>
                  {note.paperNote && (
                    <span className="text-xs font-normal mt-1 whitespace-normal" style={{ color: 'rgba(255,255,255,0.6)' }}>{note.paperNote}</span>
                  )}
                </a>
              )}
              {trialHref && (
                <a
                  href={trialHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track="note_trial_click"
                  data-cta-location="page_hero"
                  data-item-name={id}
                  data-line-keyword={note.trialKeyword}
                  className="hero-cta-secondary inline-flex flex-col items-start md:items-end px-6 py-3 text-sm font-semibold md:text-right"
                >
                  <span>{trialLabel}</span>
                  <span className="text-xs font-normal mt-1" style={{ color: 'rgba(255,255,255,0.6)' }}>
                    開 LINE 輸入「{note.trialKeyword}」就會收到
                  </span>
                </a>
              )}
            </div>
          </div>

          <div className="mt-10 h-px" style={{ background: 'rgba(255,255,255,0.08)' }} />
        </div>
      </section>

      {/* ── Content sections ──────────────────── */}
      <section className="py-16" style={{ background: 'var(--cream)' }}>
        <div className={inner}>
          <div className="space-y-6">

            {/* ① 筆記預覽（輪播） */}
            {carouselImages.length > 0 && (
              <div data-section="preview"
                className="p-4 sm:p-8"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderLeft: '4px solid var(--accent)' }}
              >
                <h2 className="font-display font-bold text-lg lg:text-xl mb-6" style={{ color: 'var(--navy)' }}>筆記預覽</h2>
                <NoteCarousel images={carouselImages} endCard={endCard} />
              </div>
            )}

            {/* 合購（放在預覽正下方） */}
            {bundle && bundleOriginal != null && (
              <a
                href={bundle.url!}
                target="_blank"
                rel="noopener noreferrer"
                data-track="note_purchase_click"
                data-cta-location="below_preview_bundle"
                data-item-name={bundle.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-6 transition-shadow hover:shadow-md"
                style={{ background: 'var(--navy)', color: '#fff', borderLeft: '4px solid var(--accent)' }}
              >
                <span>
                  <span className="block font-bold text-lg">{bundle.name} NT$ {bundle.price.toLocaleString()}</span>
                  <span className="block text-sm mt-1" style={{ color: 'rgba(255,255,255,0.7)' }}>
                    分開買 NT$ {bundleOriginal.toLocaleString()}，合購省 {(bundleOriginal - bundle.price).toLocaleString()} 元
                  </span>
                </span>
                <span className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold" style={{ background: 'var(--accent)', color: 'var(--navy)' }}>
                  <ShoppingCart aria-hidden="true" size={16} />
                  合購
                </span>
              </a>
            )}

            {/* 一題示範：先作答，再看筆記哪一節能解 */}
            {demo && (
              <div data-section="note_demo" id="demo"
                className="p-5 sm:p-8 scroll-mt-24"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderLeft: '4px solid var(--accent)' }}
              >
                <h2 className="font-display font-bold text-lg lg:text-xl mb-1" style={{ color: 'var(--navy)' }}>一題真題，看這本筆記怎麼用</h2>
                <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>{demo.essay ? '先自己想兩分鐘，再看筆記怎麼幫你下筆。' : '先自己選答案，再看筆記怎麼解這題。'}</p>
                <NoteDemoQuiz demoId={demo.id} location="note_page" />
              </div>
            )}

            {/* ② 新版結構化說明（三欄），若都未填則 fallback 顯示舊 description */}
            {hasNewDesc ? (
              <>
                {note.targetAudience && (
                  <div
                    className="p-8"
                    style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderLeft: '4px solid var(--navy)' }}
                  >
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-9 h-9 flex items-center justify-center shrink-0" style={{ background: 'rgba(11,10,63,0.06)' }}>
                        <Users aria-hidden="true" size={18} style={{ color: 'var(--navy)' }} />
                      </div>
                      <h2 className="font-display font-bold text-lg lg:text-xl" style={{ color: 'var(--navy)' }}>適合誰</h2>
                    </div>
                    <p className="text-sm lg:text-base leading-relaxed" style={{ color: 'var(--muted)', whiteSpace: 'pre-line' }}>{renderBold(note.targetAudience)}</p>
                  </div>
                )}

                {note.features && (
                  <div
                    className="p-8"
                    style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderLeft: '4px solid #1E56A0' }}
                  >
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-9 h-9 flex items-center justify-center shrink-0" style={{ background: 'rgba(30,86,160,0.06)' }}>
                        <Star aria-hidden="true" size={18} style={{ color: '#1E56A0' }} />
                      </div>
                      <h2 className="font-display font-bold text-lg lg:text-xl" style={{ color: 'var(--navy)' }}>筆記特色</h2>
                    </div>
                    <p className="text-sm lg:text-base leading-relaxed" style={{ color: 'var(--muted)', whiteSpace: 'pre-line' }}>{renderBold(note.features)}</p>
                  </div>
                )}

                {note.aboutAuthor && (
                  <div
                    className="p-8"
                    style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderLeft: '4px solid #0F5132' }}
                  >
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-9 h-9 flex items-center justify-center shrink-0" style={{ background: 'rgba(15,81,50,0.06)' }}>
                        <UserRound aria-hidden="true" size={18} style={{ color: '#0F5132' }} />
                      </div>
                      <h2 className="font-display font-bold text-lg lg:text-xl" style={{ color: 'var(--navy)' }}>關於作者</h2>
                    </div>
                    <p className="text-sm lg:text-base leading-relaxed" style={{ color: 'var(--muted)', whiteSpace: 'pre-line' }}>{renderBold(note.aboutAuthor)}</p>
                  </div>
                )}
              </>
            ) : note.description ? (
              <div
                className="p-8"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderLeft: '4px solid var(--navy)' }}
              >
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-9 h-9 flex items-center justify-center shrink-0" style={{ background: 'rgba(11,10,63,0.06)' }}>
                    <BookOpen aria-hidden="true" size={18} style={{ color: 'var(--navy)' }} />
                  </div>
                  <h2 className="font-display font-bold text-lg lg:text-xl" style={{ color: 'var(--navy)' }}>筆記簡介</h2>
                </div>
                <p className="text-sm lg:text-base leading-relaxed" style={{ color: 'var(--muted)', whiteSpace: 'pre-line' }}>{renderBold(note.description)}</p>
              </div>
            ) : null}

            {/* ②-b 試閱內容摘錄（文字版，AI 讀得到） */}
            {note.excerpt && note.excerpt.length > 0 && (
              <div
                className="p-8"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderLeft: '4px solid var(--accent)' }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-9 h-9 flex items-center justify-center shrink-0" style={{ background: 'rgba(201,162,39,0.08)' }}>
                    <BookOpen aria-hidden="true" size={18} style={{ color: 'var(--accent)' }} />
                  </div>
                  <h2 className="font-display font-bold text-lg lg:text-xl" style={{ color: 'var(--navy)' }}>免費試閱：書中內容摘錄</h2>
                </div>
                <p className="text-xs mb-6" style={{ color: 'var(--muted)' }}>以下節錄自完整版筆記，完整內容請見上方目錄。</p>
                <div className="space-y-7">
                  {note.excerpt.map((sec) => {
                    const lines = (sec.body ?? '').split('\n').map((l) => l.trim()).filter(Boolean);
                    return (
                      <div key={sec._key}>
                        {sec.title && (
                          <h3 className="font-bold text-base mb-3" style={{ color: 'var(--navy)' }}>{sec.title}</h3>
                        )}
                        <div className="space-y-2">
                          {lines.map((line, i) =>
                            line.startsWith('・') ? (
                              <p key={i} className="flex items-start gap-2 text-sm lg:text-base leading-relaxed" style={{ color: 'var(--muted)' }}>
                                <span className="shrink-0 mt-2 w-1.5 h-1.5 rounded-full" style={{ background: 'var(--accent)' }} aria-hidden="true" />
                                <span>{line.slice(1)}</span>
                              </p>
                            ) : (
                              <p key={i} className="text-sm lg:text-base leading-relaxed" style={{ color: 'var(--muted)' }}>{line}</p>
                            )
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
                {moreCta && (
                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <span className="text-sm font-semibold" style={{ color: 'var(--navy)' }}>想看更多？</span>
                    <a
                      href={moreCta.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-track={moreCta.event}
                      data-cta-location="excerpt_end"
                      data-item-name={moreCta.itemName}
                      {...(moreCta.lineKeyword ? { 'data-line-keyword': moreCta.lineKeyword } : {})}
                      className="inline-flex items-center px-5 py-2.5 text-sm font-semibold text-white"
                      style={{ background: moreCta.event === 'note_trial_click' ? '#06C755' : 'var(--accent)' }}
                    >
                      {moreCta.label}
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* ③ 內容目錄 */}
            {note.contents && note.contents.length > 0 && (
              <div data-section="toc"
                className="p-8"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderLeft: '4px solid #0F5132' }}
              >
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-9 h-9 flex items-center justify-center shrink-0" style={{ background: 'rgba(15,81,50,0.06)' }}>
                    <List aria-hidden="true" size={18} style={{ color: '#0F5132' }} />
                  </div>
                  <h2 className="font-display font-bold text-lg lg:text-xl" style={{ color: 'var(--navy)' }}>內容目錄</h2>
                </div>
                <TocList items={note.contents} cta={moreCta} hint={tocHint} />
              </div>
            )}

            {/* ④ 購買包含 */}
            {note.includes && note.includes.length > 0 && (
              <div
                className="p-8"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderLeft: '4px solid #1E56A0' }}
              >
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-9 h-9 flex items-center justify-center shrink-0" style={{ background: 'rgba(30,86,160,0.06)' }}>
                    <Package aria-hidden="true" size={18} style={{ color: '#1E56A0' }} />
                  </div>
                  <h2 className="font-display font-bold text-lg lg:text-xl" style={{ color: 'var(--navy)' }}>購買包含</h2>
                </div>
                <ul className="space-y-2.5">
                  {note.includes.map((item) => (
                    <li key={item} className="flex items-center gap-3 text-sm lg:text-base" style={{ color: 'var(--muted)' }}>
                      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: '#1E56A0' }} aria-hidden="true" />
                      {trialHref && item.includes('試讀') ? (
                        <a
                          href={trialHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-track="note_trial_click"
                          data-cta-location="includes"
                          data-item-name={id}
                          data-line-keyword={note.trialKeyword}
                          className="underline underline-offset-4 font-semibold"
                          style={{ color: '#06A54A' }}
                        >
                          {item}
                        </a>
                      ) : (
                        item
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

          </div>
        </div>
      </section>

      {/* ── Bottom CTA ────────────────────────── */}
      <section className="py-16" style={{ background: 'var(--navy)' }}>
        <div className={`${inner} text-center`}>
          <p className="font-display italic text-lg mb-2" style={{ color: 'rgba(255,255,255,0.6)' }}>
            {note.title}
          </p>
          <p className="font-display font-bold mb-8" style={{ color: 'var(--accent-light)', fontSize: '1.75rem' }}>
            {priceLabel}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a
              href={buyHref}
              target={note.purchaseUrl ? '_blank' : undefined}
              rel={note.purchaseUrl ? 'noopener noreferrer' : undefined}
              data-track={note.purchaseUrl ? 'note_purchase_click' : undefined}
              data-cta-location="page_bottom"
              data-item-name={note.title}
              className="hero-cta-primary inline-flex items-center gap-2 px-8 py-4 font-semibold text-sm tracking-wide"
            >
              <ShoppingCart aria-hidden="true" size={17} />
              立即購買
            </a>
            {note.paperUrl && (
              <a
                href={note.paperUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-track="note_paper_purchase_click"
                data-cta-location="page_bottom"
                data-item-name={note.title}
                className="hero-cta-secondary inline-flex items-center gap-2 px-8 py-4 font-semibold text-sm tracking-wide"
              >
                {paperLabel}
              </a>
            )}
            {trialHref && (
              <a
                href={trialHref}
                target="_blank"
                rel="noopener noreferrer"
                data-track="note_trial_click"
                data-cta-location="page_bottom"
                data-item-name={id}
                data-line-keyword={note.trialKeyword}
                className="hero-cta-secondary inline-flex items-center gap-2 px-8 py-4 font-semibold text-sm tracking-wide"
              >
                {trialLabel}（LINE 輸入「{note.trialKeyword}」）
              </a>
            )}
            <Link
              href="/notes"
              className="hero-cta-secondary inline-flex items-center gap-2 px-8 py-4 font-semibold text-sm tracking-wide"
            >
              返回商城
            </Link>
          </div>
          <p className="text-xs mt-5" style={{ color: 'rgba(255,255,255,0.55)' }}>
            PDF 電子檔，付款後由官方 LINE 寄送檔案。數位商品寄出後無法退款，建議先看目錄與試讀。
          </p>
          {note.purchaseUrl && (
            <div className="mt-4 flex justify-center">
              <PaymentHelp align="center" location="page_bottom_payment_help" />
            </div>
          )}
        </div>
      </section>

    </div>
  );
}
