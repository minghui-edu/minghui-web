import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { TOOLS, getTool, bookLabel } from '@/lib/tools/defs';
import ToolPlayer from '@/components/tools/ToolPlayer';
import MathText, { plainMath } from '@/components/tools/MathText';

const BASE = 'https://www.minghuiedu.com';
const inner = 'max-w-6xl mx-auto px-4 sm:px-6 lg:px-8';

export function generateStaticParams() {
  return TOOLS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const t = getTool(slug);
  if (!t) return {};
  const url = `${BASE}/tools/${t.slug}`;
  return {
    title: t.seoTitle,
    description: t.seoDescription,
    openGraph: { title: `${t.seoTitle} | 明慧教育`, description: t.seoDescription, url, images: [{ url: '/og-image.png', width: 1200, height: 630 }] },
    alternates: { canonical: url },
  };
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = getTool(slug);
  if (!t) notFound();
  const url = `${BASE}/tools/${t.slug}`;
  const others = TOOLS.filter((o) => o.slug !== t.slug);

  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: t.title,
      headline: t.seoTitle,
      description: t.seoDescription,
      url,
      inLanguage: 'zh-TW',
      learningResourceType: '互動圖解',
      educationalLevel: '高中',
      teaches: `${bookLabel(t)}・${t.chapter}`,
      isAccessibleForFree: true,
      publisher: { '@type': 'Organization', name: '明慧教育', url: BASE },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: t.faq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plainMath(a) } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: '首頁', item: BASE },
        { '@type': 'ListItem', position: 2, name: '互動圖解', item: `${BASE}/tools` },
        { '@type': 'ListItem', position: 3, name: t.title, item: url },
      ],
    },
  ];

  return (
    <div style={{ background: 'var(--cream)' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas).replace(/</g, '\\u003c') }} />
      <div className={`${inner} py-10`}>
        <nav aria-label="頁面路徑" className="text-xs mb-4" style={{ color: 'var(--muted)' }}>
          <Link href="/" className="hover:underline">首頁</Link>
          {' / '}
          <Link href="/tools" className="hover:underline">互動圖解</Link>
          {' / '}
          <span>{t.book}・{t.chapter}</span>
        </nav>
        <p className="text-xs font-semibold tracking-wide mb-2" style={{ color: 'var(--accent)' }}>
          {bookLabel(t)}・{t.chapter}（{t.track}）
        </p>
        <h1 className="font-display font-bold leading-tight mb-4" style={{ color: 'var(--navy)', fontSize: 'clamp(1.6rem, 4vw, 2.4rem)' }}>
          {t.title}
        </h1>
        <div className="rounded-xl border-l-4 bg-white px-4 py-3 mb-6" style={{ borderColor: 'var(--accent)' }}>
          <p className="text-xs font-semibold mb-1" style={{ color: 'var(--muted)' }}>範例</p>
          <p className="leading-relaxed" style={{ color: 'var(--navy)' }}><MathText>{t.question}</MathText></p>
        </div>

        <ToolPlayer slug={t.slug} />

        <div className="grid gap-6 mt-10 md:grid-cols-2">
          <section className="rounded-xl bg-white p-5 border" style={{ borderColor: 'var(--border)' }}>
            <h2 className="font-bold text-lg mb-3" style={{ color: 'var(--navy)' }}>常見錯誤</h2>
            <ul className="flex flex-col gap-3">
              {t.mistakes.map((m) => (
                <li key={m} className="text-sm leading-relaxed pl-4 relative" style={{ color: 'var(--navy)' }}>
                  <span className="absolute left-0 top-[0.55em] h-1.5 w-1.5 rounded-full" style={{ background: 'var(--accent)' }} aria-hidden="true" />
                  <MathText>{m}</MathText>
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-xl bg-white p-5 border" style={{ borderColor: 'var(--border)' }}>
            <h2 className="font-bold text-lg mb-3" style={{ color: 'var(--navy)' }}>老師上課怎麼用</h2>
            <ul className="flex flex-col gap-2 text-sm leading-relaxed" style={{ color: 'var(--navy)' }}>
              <li><b>投影模式</b>：放大成全畫面，照「一步一步看」依序按著講。</li>
              <li><b>分享這個畫面</b>：調好數值後複製網址傳給學生，打開就是同一個畫面。</li>
              <li><b>嵌入</b>：複製一行程式碼，貼進自己的教學網站或 Google 協作平台。</li>
              <li><b>下載圖片</b>：存成 PNG 放進講義或簡報。</li>
            </ul>
            <p className="text-xs mt-3" style={{ color: 'var(--muted)' }}>免費使用，引用時請註明「明慧教育 互動圖解」並附上本頁網址。</p>
          </section>
        </div>

        <section className="mt-10">
          <h2 className="font-bold text-lg mb-3" style={{ color: 'var(--navy)' }}>常見問題</h2>
          <div className="flex flex-col gap-3">
            {t.faq.map(({ q, a }) => (
              <details key={q} className="rounded-xl bg-white p-4 border" style={{ borderColor: 'var(--border)' }}>
                <summary className="font-semibold cursor-pointer" style={{ color: 'var(--navy)' }}>{q}</summary>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--navy)' }}><MathText>{a}</MathText></p>
              </details>
            ))}
          </div>
        </section>

        <section className="mt-10 rounded-2xl p-6" style={{ background: 'var(--navy)' }}>
          <p className="font-bold text-lg mb-2" style={{ color: '#fff' }}>整章的重點和題型，都整理在明慧筆記裡</p>
          <p className="text-sm mb-4" style={{ color: 'rgba(255,255,255,0.7)' }}>
            每一章挑出最常考的觀念與經典題，考前翻一遍就能抓回重點。
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/notes" className="rounded-lg px-4 py-2 text-sm font-semibold" style={{ background: 'var(--accent)', color: '#fff' }}>
              看高分筆記
            </Link>
            <a href="https://line.me/R/oaMessage/%40minghuiedu/?%E7%AD%86%E8%A8%98" target="_blank" rel="noopener noreferrer" className="rounded-lg px-4 py-2 text-sm font-semibold border" style={{ borderColor: 'rgba(255,255,255,0.4)', color: '#fff' }}>
              LINE 輸入「筆記」看試讀
            </a>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="font-bold text-lg mb-3" style={{ color: 'var(--navy)' }}>其他互動圖解</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/tools/${o.slug}`} className="block rounded-xl bg-white p-4 border hover:shadow-md transition-shadow" style={{ borderColor: 'var(--border)' }}>
                  <span className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>{o.book}・{o.chapter}</span>
                  <span className="block font-bold" style={{ color: 'var(--navy)' }}>{o.title}</span>
                  <span className="block text-sm mt-1" style={{ color: 'var(--muted)' }}>{o.short}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
