import type { Metadata } from 'next';
import { NOTE_BUNDLES, lineMessageUrl } from '@/lib/noteBundles';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { PortableText, type PortableTextComponents } from 'next-sanity';
import { sanityClient } from '@/lib/sanity/client';
import { urlFor } from '@/lib/sanity/image';
import { categories, formatDate } from '@/lib/articleMeta';
import { getArticle, getRelatedArticles } from '@/lib/articles';
import { notesForArticle } from '@/lib/subjectNotes';
import { ArticleCardItem } from '../ArticlesGrid';
import { ArticleReadTracker } from './ArticleReadTracker';
import { ArticleStickyCta } from './ArticleStickyCta';
import { ARTICLE_BUY_NOTES, ArticleActions, getArticleActions, splitForActions, type ArticleBuy } from './ArticleActions';
import { NewsletterSignup } from '@/components/NewsletterSignup';
import { JsonLd } from '@/components/JsonLd';
import { COLUMNS, INTERVIEW_OUTLETS, founderSchema, mediaForArticle } from '@/lib/media';
import { ORG_ID, organizationSchema } from '@/lib/org';

export const revalidate = 86400; // 一天重新產生一次；後台改內容時由 /api/revalidate 立即更新

const BASE_URL = 'https://www.minghuiedu.com';
const inner = 'max-w-3xl mx-auto px-4 sm:px-6 lg:px-8';
/** 2027 寒假營開營時間（台北 1/30 00:00），之後底部按鈕自動改回營隊總覽 */
const CAMP_START = Date.parse('2027-01-30T00:00:00+08:00');

export async function generateStaticParams() {
  const slugs: { slug: string }[] = await sanityClient
    .fetch(`*[_type == "article" && defined(slug.current)]{ "slug": slug.current }`)
    .catch(() => []);
  return slugs;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return {};
  const title = article.seoTitle ?? article.title;
  const description = article.seoDescription ?? article.summary;
  const url = `${BASE_URL}/articles/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      title: `${title} | 明慧教育`,
      description,
      url,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt ?? article.publishedAt,
      images: [{ url: urlFor(article.cover).width(1200).height(630).fit('crop').url(), width: 1200, height: 630 }],
    },
  };
}

/** 表格儲存格是純文字：把其中的 [文字](網址) 與 **粗體** 轉成連結和粗體 */
function CellText({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) => {
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (link) {
          const [, label, href] = link;
          return href.startsWith('/')
            ? <Link key={i} href={href}>{label}</Link>
            : <a key={i} href={href} target="_blank" rel="noopener noreferrer">{label}</a>;
        }
        const bold = part.match(/^\*\*([^*]+)\*\*$/);
        return bold ? <strong key={i}>{bold[1]}</strong> : <span key={i}>{part}</span>;
      })}
    </>
  );
}

const bodyComponents: PortableTextComponents = {
  types: {
    image: ({ value }) => (
      <figure>
        <Image
          src={urlFor(value).width(1200).url()}
          alt={value.alt ?? ''}
          width={1200}
          height={675}
          className="w-full h-auto"
          sizes="(max-width: 768px) 100vw, 720px"
        />
        {value.caption && <figcaption>{value.caption}</figcaption>}
      </figure>
    ),
    table: ({ value }) => {
      const [head, ...rows]: { cells?: string[] }[] = value.rows ?? [];
      return (
        <div className="article-table">
          <table>
            {head && <thead><tr>{head.cells?.map((cell, i) => <th key={i} scope="col"><CellText text={cell} /></th>)}</tr></thead>}
            <tbody>
              {rows.map((row, r) => <tr key={r}>{row.cells?.map((cell, i) => <td key={i}><CellText text={cell} /></td>)}</tr>)}
            </tbody>
          </table>
        </div>
      );
    },
  },
};

/** 內文連結：站內連結送 article_cta_click（cta_location=article_inline），content_id 帶文章 slug */
function bodyComponentsFor(slug: string): PortableTextComponents {
  return {
    ...bodyComponents,
    marks: {
      link: ({ value, children }) => {
        const href: string = value?.href ?? '#';
        return href.startsWith('/')
          ? <Link href={href} data-track="article_cta_click" data-cta-location="article_inline" data-item-name={href.split('/').filter(Boolean).pop() ?? href} data-content-id={slug}>{children}</Link>
          : <a href={href} target="_blank" rel="noopener noreferrer" data-cta-location="article_inline" data-content-id={slug}>{children}</a>;
      },
    },
  };
}

/* 文末「常見問題」：## 常見問題 之後，每個 ### 是問題，到下一個標題前的段落是答案 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractFaq(body: any[]): { q: string; a: string }[] {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const text = (b: any) => (b?.children ?? []).map((c: any) => c?.text ?? '').join('').trim();
  const out: { q: string; a: string }[] = [];
  let inFaq = false;
  let cur: { q: string; a: string[] } | null = null;
  const flush = () => { if (cur && cur.a.length) out.push({ q: cur.q, a: cur.a.join(' ') }); cur = null; };
  for (const b of body ?? []) {
    if (b?._type !== 'block') { continue; }
    if (b.style === 'h2') { flush(); inFaq = /常見問題/.test(text(b)); continue; }
    if (!inFaq) continue;
    if (b.style === 'h3') { flush(); cur = { q: text(b), a: [] }; continue; }
    if (cur && text(b)) cur.a.push(text(b));
  }
  flush();
  return out;
}

/** 前段推薦卡插在第二個大標題之前（約文章 25% 處）；大標題不到兩個就插在全文約 25% 的段落後 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function splitForTopCta(body: any[]): [any[], any[]] {
  const h2 = (body ?? []).map((b, i) => (b?._type === 'block' && b.style === 'h2' ? i : -1)).filter((i) => i > 0);
  const at = h2.length >= 2 ? h2[1] : Math.max(1, Math.round((body?.length ?? 0) * 0.25));
  return [body.slice(0, at), body.slice(at)];
}

const TRIAL_FIRST_NOTES = NOTE_BUNDLES.filter((b) => b.id !== 'composition_bundle').flatMap((b) => b.slugs);

type TopCta = { href: string; item: string; eyebrow: string; title: string; desc: string; button: string; lineKeyword?: string };

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  const related = await getRelatedArticles(article.category, slug);
  const noteSlugs = article.category === 'study' ? notesForArticle(article.subject, slug) : [];
  const subjectNotes = noteSlugs.length
    ? (
        await sanityClient
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .fetch<{ title: string; slug: string; price?: number; cover?: any; subject?: string; trialKeyword?: string; trialPages?: number }[]>(
            `*[_type == "note" && isActive != false && slug.current in $slugs]{ title, "slug": slug.current, price, cover, subject, trialKeyword, trialPages }`,
            { slugs: noteSlugs },
            { next: { revalidate: 86400 } }
          )
          .catch(() => [])
      ).sort((a, b) => noteSlugs.indexOf(a.slug) - noteSlugs.indexOf(b.slug))
    : [];
  const campOpen = (await sanityClient
    .fetch<{ status?: string } | null>(`*[_type == "activity" && slug.current == "delc_2027_W"][0]{ status }`)
    .catch(() => null))?.status === '報名中';
  // eslint-disable-next-line react-hooks/purity -- ISR 每 60 秒重算，開營後自動切換
  const campStarted = Date.now() >= CAMP_START;
  const category = categories[article.category];
  const url = `${BASE_URL}/articles/${slug}`;
  const modified = article.updatedAt ?? article.publishedAt;
  const authorUrl = article.author?.id ? `/tutor/${article.author.id}` : undefined;
  const isFounder = article.author?.name === '賴森奎';
  const relatedMedia = isFounder ? mediaForArticle(slug) : undefined;
  const faq = extractFaq(article.body);
  // 指定文章用自己的前段與文中按鈕，取代前段推薦卡
  const actions = getArticleActions(slug);
  const buyNote = ARTICLE_BUY_NOTES[slug];
  const buyDoc = buyNote
    ? await sanityClient
        .fetch<{ title: string; price?: number; purchaseUrl?: string } | null>(
          `*[_type == "note" && isActive != false && slug.current == $note][0]{ title, price, purchaseUrl }`,
          { note: buyNote.note },
          { next: { revalidate: 86400 } }
        )
        .catch(() => null)
    : null;
  // 後台缺價格或購買連結時不顯示
  const buy: ArticleBuy | null =
    buyNote && buyDoc?.price && buyDoc.purchaseUrl
      ? { label: buyNote.label, title: buyDoc.title, price: buyDoc.price, href: buyDoc.purchaseUrl }
      : null;
  const parts = actions ? splitForActions(article.body, actions.mid?.before) : null;
  const [bodyTop, bodyRest] = parts ? [parts.intro, parts.middle] : splitForTopCta(article.body);
  const firstNote = subjectNotes[0];
  const topCta: TopCta =
    article.category === 'exploration'
      ? campOpen && !campStarted
        ? { href: '/exploration/delc_2027_W', item: 'delc_2027_W', eyebrow: '寒假營隊・報名中', title: '2027 寒假台大科系探索營', desc: '1/30～31 在台大，兩天一夜，一次認識多個科系。', button: '看營隊內容' }
        : { href: '/exploration', item: 'exploration', eyebrow: '科系營隊', title: '到台大實際體驗科系', desc: '真人圖書館、模擬面試、專題實作。', button: '看科系營隊' }
      : article.category === 'study'
        ? firstNote
          ? { href: `/notes/${firstNote.slug}`, item: firstNote.slug, eyebrow: '這一科的重點筆記', title: firstNote.title, desc: '依近五年學測考題整理，可以先看試讀。', button: '看內容與試讀' }
          : { href: '/notes', item: 'notes', eyebrow: '學霸筆記', title: '學測高分筆記', desc: '依歷屆考題整理重點，先看目錄和試讀。', button: '看學霸筆記' }
        : article.category === 'tutor'
          ? { href: 'https://lin.ee/OPD3JbH', item: 'line', eyebrow: '家教諮詢', title: '想找適合的家教老師？', desc: '加入明慧教育官方 LINE，輸入「家教」就能免費諮詢。', button: '加 LINE 諮詢', lineKeyword: '家教' }
          : { href: 'https://lin.ee/OPD3JbH', item: 'line', eyebrow: '海外遊學諮詢', title: '想帶孩子走進海外名校？', desc: '加入明慧教育官方 LINE，輸入「海外遊學」就能免費諮詢。', button: '加 LINE 諮詢', lineKeyword: '海外遊學' };
  // 自然、社會筆記有 LINE 試讀關鍵字時，文章前段改成先領試讀（2026-12-12 方案）
  const trialNote =
    article.category === 'study' && firstNote?.trialKeyword && TRIAL_FIRST_NOTES.includes(firstNote.slug) ? firstNote : null;
  // 2026-12-19 Timy：每篇升學文章都要有免費鉤子。讀書類文章沒有試讀關鍵字時，前段依科目放免費資源
  type FreeHook = { title: string; desc: string; button: string; item: string; keyword?: string; href?: string };
  const freeHook: FreeHook | null =
    article.category !== 'study' || trialNote
      ? null
      : article.subject === 'math'
        ? { item: 'free_gsat_solution', title: '115 學測數學 A／B 真題拆解（整冊免費）', desc: '每題寫解題路線、每個選項逐一看，附大考中心答對率。開 LINE 輸入「真題拆解」就會收到。', button: '免費領真題拆解（加 LINE）', keyword: '真題拆解' }
        : article.subject === 'science'
          ? { item: 'free_gsat_solution', title: '115 學測物理、化學真題拆解（整冊免費）', desc: '逐題寫解題路線和每個選項的判斷。開 LINE 輸入「真題拆解」就會收到。', button: '免費領真題拆解（加 LINE）', keyword: '真題拆解' }
          : article.subject === 'english' && /essay|writing/.test(slug)
            ? { item: 'free_writing_trial', title: '英文作文筆記試閱 13 頁', desc: '題型整理與範文拆解。開 LINE 輸入「英作」就會收到。', button: '免費領英作試閱（加 LINE）', keyword: '英作' }
          : article.subject === 'english'
            ? { item: 'free_vocab_trial', title: '近五年學測高頻單字筆記試讀', desc: '依五年考卷出現次數整理，試讀版 11 頁。開 LINE 輸入「單字」就會收到。', button: '免費領單字試讀（加 LINE）', keyword: '單字' }
            : article.subject === 'chinese'
              ? { item: 'free_writing_trial', title: '國寫筆記試閱 12 頁', desc: '題型整理與範文拆解。開 LINE 輸入「國寫」就會收到。', button: '免費領國寫試閱（加 LINE）', keyword: '國寫' }
              : { item: 'free_resources', title: '學測免費資源一次看', desc: '真題拆解、筆記試讀、免費模考、科系測驗、互動圖解，全部整理在同一頁。', button: '看免費資源', href: '/free-resources' };
  const topCtaProps = {
    'data-track': 'article_cta_click',
    'data-cta-location': 'article_top',
    'data-item-name': topCta.item,
    'data-content-id': slug,
    ...(topCta.lineKeyword && { 'data-line-keyword': topCta.lineKeyword }),
    className: 'not-prose group my-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6',
    style: { background: 'var(--cream)', border: '1px solid var(--border)', borderLeft: '4px solid var(--accent)', textDecoration: 'none' },
  };
  const topCtaInner = (
    <>
      <span className="block min-w-0">
        <span className="block text-xs font-semibold mb-1" style={{ color: 'var(--accent)' }}>{topCta.eyebrow}</span>
        <span className="block font-bold text-lg leading-snug mb-1" style={{ color: 'var(--navy)' }}>{topCta.title}</span>
        <span className="block text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{topCta.desc}</span>
      </span>
      <span className="inline-flex items-center gap-1 shrink-0 px-5 py-2.5 text-sm font-semibold" style={topCta.lineKeyword ? { background: '#06C755', color: '#fff' } : { background: 'var(--navy)', color: '#fff' }}>
        {topCta.button}
        <ChevronRight aria-hidden="true" size={15} />
      </span>
    </>
  );

  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.title,
      description: article.seoDescription ?? article.summary,
      image: urlFor(article.cover).width(1200).height(630).fit('crop').url(),
      datePublished: article.publishedAt,
      dateModified: modified,
      author: {
        '@type': 'Person',
        name: article.author?.name,
        ...(article.author?.title && { description: article.author.title }),
        ...(authorUrl && { url: `${BASE_URL}${authorUrl}` }),
        ...(isFounder && founderSchema),
      },
      publisher: { '@type': 'Organization', '@id': ORG_ID, name: '明慧教育', url: BASE_URL, logo: organizationSchema.logo },
      inLanguage: 'zh-TW',
      mainEntityOfPage: url,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: '首頁', item: BASE_URL },
        { '@type': 'ListItem', position: 2, name: '升學資源', item: `${BASE_URL}/articles` },
        { '@type': 'ListItem', position: 3, name: article.title, item: url },
      ],
    },
    ...(faq.length > 0 ? [{
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    }] : []),
  ];

  return (
    <div style={{ background: 'var(--surface)' }}>
      <JsonLd data={schemas} />
      <article className={`${inner} py-12`}>
        <nav aria-label="頁面路徑" className="text-xs mb-6" style={{ color: 'var(--muted)' }}>
          <Link href="/" className="hover:underline">首頁</Link>
          {' / '}
          <Link href="/articles" className="hover:underline">升學資源</Link>
          {' / '}
          <span>{category?.label}</span>
        </nav>

        <h1 className="font-display font-bold leading-[1.3] mb-4" style={{ color: 'var(--navy)', fontSize: 'clamp(1.75rem, 4.5vw, 2.5rem)' }}>
          {article.title}
        </h1>
        <p className="text-sm mb-8" style={{ color: 'var(--muted)' }}>
          {article.author?.name} · 最後更新 {formatDate(modified)} · 閱讀 {article.readingMinutes} 分鐘
        </p>

        <div className="relative mb-8" style={{ aspectRatio: '16 / 9', background: 'var(--border-light)' }}>
          <Image
            src={urlFor(article.cover).width(1440).height(810).fit('crop').url()}
            alt={article.cover?.alt ?? article.title}
            fill
            priority
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 720px"
          />
        </div>

        <aside className="p-6 mb-10" style={{ background: 'var(--cream)', borderLeft: '4px solid var(--accent)' }}>
          <p className="font-semibold text-sm mb-2" style={{ color: 'var(--navy)' }}>本文重點</p>
          {article.keyPoints?.length ? (
            <ul className="space-y-2">
              {article.keyPoints.map((k) => (
                <li key={k} className="flex gap-2 text-base leading-relaxed" style={{ color: 'var(--navy)' }}>
                  <span aria-hidden="true" className="mt-[0.6em] w-1.5 h-1.5 shrink-0 rounded-full" style={{ background: 'var(--accent)' }} />
                  <span>{k}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-base leading-relaxed" style={{ color: 'var(--navy)' }}>{article.summary}</p>
          )}
        </aside>

        <ArticleReadTracker slug={slug} title={article.title} />
        <div className="article-body">
          <PortableText value={bodyTop} components={bodyComponentsFor(slug)} />
        </div>
        {actions ? (
          <ArticleActions block={actions.front} location="article_top" slug={slug} buy={buy} />
        ) : trialNote ? (
          <div
            className="not-prose my-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6"
            style={{ background: 'var(--cream)', border: '1px solid var(--border)', borderLeft: '4px solid #06C755' }}
          >
            <span className="block min-w-0">
              <span className="block text-xs font-semibold mb-1" style={{ color: '#06A045' }}>免費試讀</span>
              <span className="block font-bold text-lg leading-snug mb-1" style={{ color: 'var(--navy)' }}>{trialNote.title}</span>
              <span className="block text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                {trialNote.trialPages ? `先看 ${trialNote.trialPages} 頁試讀，` : '先看試讀，'}開 LINE 輸入「{trialNote.trialKeyword}」就會收到。
              </span>
            </span>
            <span className="flex flex-col items-start sm:items-end gap-2 shrink-0">
              <a
                href={lineMessageUrl(trialNote.trialKeyword!)}
                target="_blank"
                rel="noopener noreferrer"
                data-track="note_trial_click"
                data-cta-location="article_top"
                data-item-name={trialNote.slug}
                data-content-id={slug}
                data-line-keyword={trialNote.trialKeyword}
                className="inline-flex items-center gap-1 px-5 py-2.5 text-sm font-semibold"
                style={{ background: '#06C755', color: '#fff', textDecoration: 'none' }}
              >
                免費領{trialNote.subject ?? ''}筆記試讀（加 LINE）
                <ChevronRight aria-hidden="true" size={15} />
              </a>
              <Link
                href={`/notes/${trialNote.slug}`}
                data-track="article_cta_click"
                data-cta-location="article_top"
                data-item-name={trialNote.slug}
                data-content-id={slug}
                className="text-xs hover:underline"
                style={{ color: 'var(--muted)' }}
              >
                直接看筆記 →
              </Link>
            </span>
          </div>
        ) : freeHook ? (
          <div
            className="not-prose my-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6"
            style={{ background: 'var(--cream)', border: '1px solid var(--border)', borderLeft: `4px solid ${freeHook.keyword ? '#06C755' : 'var(--accent)'}` }}
          >
            <span className="block min-w-0">
              <span className="block text-xs font-semibold mb-1" style={{ color: freeHook.keyword ? '#06A045' : 'var(--accent)' }}>免費資源</span>
              <span className="block font-bold text-lg leading-snug mb-1" style={{ color: 'var(--navy)' }}>{freeHook.title}</span>
              <span className="block text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{freeHook.desc}</span>
            </span>
            <span className="flex flex-col items-start sm:items-end gap-2 shrink-0">
              {freeHook.keyword ? (
                <a
                  href={lineMessageUrl(freeHook.keyword)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track="article_cta_click"
                  data-cta-location="article_free_hook"
                  data-item-name={freeHook.item}
                  data-content-id={slug}
                  data-line-keyword={freeHook.keyword}
                  className="inline-flex items-center gap-1 px-5 py-2.5 text-sm font-semibold"
                  style={{ background: '#06C755', color: '#fff', textDecoration: 'none' }}
                >
                  {freeHook.button}
                  <ChevronRight aria-hidden="true" size={15} />
                </a>
              ) : (
                <Link
                  href={freeHook.href!}
                  data-track="article_cta_click"
                  data-cta-location="article_free_hook"
                  data-item-name={freeHook.item}
                  data-content-id={slug}
                  className="hero-cta-primary inline-flex items-center gap-1 px-5 py-2.5 text-sm font-semibold"
                >
                  {freeHook.button}
                  <ChevronRight aria-hidden="true" size={15} />
                </Link>
              )}
              <Link
                href={topCta.href}
                data-track="article_cta_click"
                data-cta-location="article_top"
                data-item-name={topCta.item}
                data-content-id={slug}
                className="text-xs hover:underline"
                style={{ color: 'var(--muted)' }}
              >
                {topCta.button} →
              </Link>
            </span>
          </div>
        ) : topCta.href.startsWith('http') ? (
          <a href={topCta.href} target="_blank" rel="noopener noreferrer" {...topCtaProps}>{topCtaInner}</a>
        ) : (
          <Link href={topCta.href} {...topCtaProps}>{topCtaInner}</Link>
        )}
        <div className="article-body">
          <PortableText value={bodyRest} components={bodyComponentsFor(slug)} />
        </div>
        {actions?.mid && parts && parts.rest.length > 0 && (
          <>
            <ArticleActions block={actions.mid} location="article_mid" slug={slug} />
            <div className="article-body">
              <PortableText value={parts.rest} components={bodyComponentsFor(slug)} />
            </div>
          </>
        )}

        {subjectNotes.length > 0 && (
          <section data-section="article_notes" className="mt-12" aria-labelledby="subject-notes-heading">
            <h2 id="subject-notes-heading" className="font-display font-bold text-xl mb-1" style={{ color: 'var(--navy)' }}>
              這一科的重點筆記
            </h2>
            <p className="text-sm mb-5" style={{ color: 'var(--muted)' }}>依近五年學測考題整理，PDF 電子檔，可先看試讀再決定。</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {subjectNotes.map((n) => (
                <Link
                  key={n.slug}
                  href={`/notes/${n.slug}`}
                  data-track="article_cta_click"
                  data-cta-location="article_subject_notes"
                  data-item-name={n.slug}
                  data-content-id={slug}
                  className="group bg-white flex sm:flex-col gap-3 p-3 card-lift"
                  style={{ border: '1px solid var(--border)' }}
                >
                  <div className="relative shrink-0 w-24 sm:w-full overflow-hidden" style={{ aspectRatio: '1 / 1', background: 'rgba(11,10,63,0.05)' }}>
                    {n.cover && (
                      <Image src={urlFor(n.cover).width(400).height(400).fit('crop').url()} alt={n.title} fill className="object-cover" sizes="(max-width: 640px) 96px, 220px" />
                    )}
                  </div>
                  <div className="flex flex-col">
                    <p className="text-sm font-bold leading-snug mb-2" style={{ color: 'var(--navy)' }}>{n.title}</p>
                    {n.price != null && <p className="text-sm font-semibold" style={{ color: 'var(--accent)' }}>官網價 NT${n.price}</p>}
                    <p className="text-xs mt-1 underline underline-offset-4" style={{ color: 'var(--navy)' }}>看內容與試讀</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {category && (
          <div className="mt-12 p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4" style={{ background: 'var(--navy)' }}>
            <p className="font-display font-bold text-xl text-white">{category.ctaText}</p>
            <Link href={category.ctaHref} data-track="article_cta_click" data-cta-location="article_cta" data-item-name={category.ctaHref} className="hero-cta-primary inline-flex items-center gap-2 px-6 py-3 font-semibold text-sm shrink-0">
              了解更多
              <ChevronRight aria-hidden="true" size={15} />
            </Link>
          </div>
        )}

        <NewsletterSignup source={`article:${slug}`} />

        {/* 文章底部推薦卡片：讀完給下一步 */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            ...(campOpen
              ? [{ href: '/exploration/delc_2027_W', item: 'delc_2027_W', eyebrow: '寒假營隊・報名中', title: '2027 寒假台大科系探索營', desc: '1/30～31 兩天一夜，真人圖書館聽學長姐講科系。' }]
              : [{ href: '/exploration', item: '科系營隊', eyebrow: '科系營隊', title: '到台大實際體驗科系', desc: '真人圖書館、模擬面試、專題實作。' }]),
            { href: '/major-quiz', item: '科系測驗', eyebrow: '免費測驗', title: '3 分鐘科系測驗', desc: '看看 18 個學群裡，你最適合哪幾個。' },
            { href: '/notes', item: '高分筆記', eyebrow: '學霸筆記', title: '學測高分筆記', desc: '依歷屆考題整理重點，先看目錄和試讀。' },
          ].map((c) => (
            <Link
              key={c.href}
              href={c.href}
              data-track="article_cta_click"
              data-cta-location="article_card"
              data-item-name={c.item}
              data-content-id={slug}
              className="group block p-5 bg-white card-lift"
              style={{ border: '1px solid var(--border)', borderTop: '3px solid var(--accent)' }}
            >
              <p className="text-xs font-semibold mb-2" style={{ color: 'var(--accent)' }}>{c.eyebrow}</p>
              <p className="font-bold mb-1 group-hover:underline" style={{ color: 'var(--navy)' }}>{c.title}</p>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{c.desc}</p>
            </Link>
          ))}
        </div>

        {article.author && (
          <div className="mt-10 pt-8 flex items-center gap-4" style={{ borderTop: '1px solid var(--border-light)' }}>
            <div className="w-16 h-16 rounded-full shrink-0 overflow-hidden flex items-center justify-center font-display font-bold" style={{ background: 'rgba(11,10,63,0.07)', color: 'var(--navy)' }}>
              {article.author.photo ? (
                <Image src={urlFor(article.author.photo).width(128).height(128).fit('crop').url()} alt={article.author.name} width={64} height={64} className="object-cover w-full h-full" />
              ) : (
                <span aria-hidden="true">{article.author.name[0]}</span>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs mb-1" style={{ color: 'var(--muted)' }}>關於作者</p>
              {authorUrl ? (
                <Link href={authorUrl} className="font-bold hover:underline" style={{ color: 'var(--navy)' }}>{article.author.name}</Link>
              ) : (
                <p className="font-bold" style={{ color: 'var(--navy)' }}>{article.author.name}</p>
              )}
              {article.author.title && <p className="text-sm" style={{ color: 'var(--muted)' }}>{article.author.title}</p>}
              {article.author.shortExp && <p className="text-sm" style={{ color: 'var(--muted)' }}>{article.author.shortExp}</p>}
              {isFounder && (
                <p className="text-sm mt-1 leading-relaxed" style={{ color: 'var(--muted)' }}>
                  專文刊登：{COLUMNS.map((m) => m.outlet).join('、')}。受訪與報導：{INTERVIEW_OUTLETS.join('、')}。
                </p>
              )}
            </div>
          </div>
        )}
        {relatedMedia && (
          <p className="mt-5 p-4 text-sm leading-relaxed" style={{ background: 'var(--cream)', borderLeft: '4px solid var(--accent)', color: 'var(--navy)' }}>
            作者在{relatedMedia.outlet}的相關專文：
            <a
              href={relatedMedia.href}
              target="_blank"
              rel="noopener"
              data-track="media_click"
              data-cta-location="article_author"
              data-item-name={relatedMedia.outlet}
              data-content-id={slug}
              className="font-semibold underline underline-offset-4"
            >
              {relatedMedia.title}
            </a>
          </p>
        )}
      </article>

      <ArticleStickyCta
        slug={slug}
        {...(article.category === 'exploration'
          ? campOpen && !campStarted
            ? { href: '/exploration/delc_2027_W', item: 'delc_2027_W', label: '2027 寒假營報名中', sub: '1/30～31 台大科系探索營' }
            : { href: '/exploration', item: 'exploration', label: '看科系營隊', sub: '到台大實際體驗科系' }
          : article.category === 'study'
            ? { href: '/notes', item: 'notes', label: '看學霸筆記', sub: '依歷屆考題整理，先看試讀' }
            : article.category === 'tutor'
              ? { href: 'https://lin.ee/OPD3JbH', item: 'line', label: '加 LINE 免費諮詢', sub: '加入後輸入「家教」', lineKeyword: '家教' }
              : { href: 'https://lin.ee/OPD3JbH', item: 'line', label: '加 LINE 免費諮詢', sub: '加入後輸入「海外遊學」', lineKeyword: '海外遊學' })}
      />

      {related.length > 0 && (
        <section data-section="article_cards" style={{ background: 'var(--cream)' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
            <h2 className="font-display font-bold text-2xl mb-8" style={{ color: 'var(--navy)' }}>相關文章</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((item) => <ArticleCardItem key={item.slug} article={item} />)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
