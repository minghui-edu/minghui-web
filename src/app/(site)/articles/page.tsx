import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getArticles } from '@/lib/articles';
import ArticlesGrid from './ArticlesGrid';
import { TrackedInternalLink } from '@/components/ui/TrackedLink';
import type { ShortVideo } from './ShortsGrid';
import { sanityClient } from '@/lib/sanity/client';

const SHORTS_QUERY = `*[_type == "shortVideo" && isActive != false && defined(cover.asset)] | order(sortOrder asc, views desc) { _id, title, platform, code, cover }`;

export const revalidate = 86400; // 一天重新產生一次；後台改內容時由 /api/revalidate 立即更新

const inner = 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8';

const OFFICIAL_LINKS: { tag: string; name: string; desc: string; url: string; internal?: boolean }[] = [
  { tag: '學測・分科・英聽', name: '大學入學考試中心', desc: '考試日期、簡章、歷屆試題與參考答案', url: 'https://www.ceec.edu.tw/' },
  { tag: '繁星・個人申請', name: '大學甄選入學委員會', desc: '甄選簡章、校系分則與重要日程', url: 'https://www.cac.edu.tw/' },
  { tag: '分科測驗登記分發', name: '大學分發入學委員會', desc: '分發簡章、採計科目與歷年錄取分數', url: 'https://www.uac.edu.tw/' },
  { tag: '數學A・免費', name: '明慧數學A免費模擬考 4 份', desc: '全範圍 2 回加分冊 2 回，寫完拿得分率與補強方向報告', url: '/mock-exam', internal: true },
  { tag: '科系探索', name: '明慧 3 分鐘科系測驗', desc: '找出適合的學群，再來台大科系探索營實際體驗', url: '/major-quiz', internal: true },
  { tag: '國中會考', name: '國中教育會考', desc: '會考日程、試務公告與歷屆試題', url: 'https://cap.rcpet.edu.tw/' },
];

export const metadata: Metadata = {
  title: '升學資源：升學文章、短影片與官方資訊入口',
  description: '給高中生與家長的升學資源：學測讀書方法、猜題統計短影片、科系探索、家教費用與海外升學文章，加上大考中心、甄選會等官方資訊入口，由明慧教育團隊整理。',
  openGraph: {
    title: '升學資源 | 明慧教育',
    description: '升學文章、短影片與官方資訊入口，給高中生與家長，由明慧教育團隊整理。',
    url: 'https://www.minghuiedu.com/articles',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  alternates: { canonical: 'https://www.minghuiedu.com/articles' },
};

export default async function ArticlesPage() {
  const [articles, shorts]: [Awaited<ReturnType<typeof getArticles>>, ShortVideo[]] = await Promise.all([
    getArticles(),
    sanityClient.fetch(SHORTS_QUERY, {}, { next: { revalidate: 86400 } }),
  ]);
  if (articles.length === 0) notFound();

  return (
    <div>
      <section className="relative overflow-hidden py-20" style={{ background: 'var(--navy)' }}>
        <div className="dot-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className={`relative ${inner} grid gap-10 lg:grid-cols-[1fr_380px] lg:items-center`}>
          <div>
          <p className="text-xs font-semibold tracking-[0.15em] mb-3 flex items-center gap-2" style={{ color: 'var(--accent-light)' }}>
            <span className="w-5 h-px shrink-0" style={{ background: 'currentColor' }} aria-hidden="true" />
            升學資源
          </p>
          <h1 className="font-display font-bold leading-[1.15] mb-4" style={{ color: '#fff', fontSize: 'clamp(2rem, 5vw, 3.25rem)' }}>
            升學路上的第一手資訊
          </h1>
          <p className="text-lg leading-relaxed max-w-2xl" style={{ color: 'rgba(255,255,255,0.62)' }}>
            讀書方法、短影片、科系探索與家教費用，寫給高中生和家長。
          </p>
          </div>
          <div className="rounded-2xl p-6 backdrop-blur-sm" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.14)' }}>
            <p className="text-xs font-semibold tracking-[0.15em] mb-2" style={{ color: 'var(--accent-light)' }}>免費資源</p>
            <p className="font-display font-bold text-2xl leading-snug mb-2" style={{ color: '#fff' }}>學測免費資源一次看</p>
            <p className="text-sm leading-relaxed mb-5" style={{ color: 'rgba(255,255,255,0.62)' }}>
              真題拆解、筆記試讀、答案分布研究、志願檢查表與面試題，全部免費。
            </p>
            <TrackedInternalLink
              href="/free-resources"
              ga={{ event: 'free_resource_click', location: 'articles_hero', name: '免費資源' }}
              className="block text-center px-5 py-3 font-semibold"
              style={{ background: 'var(--accent)', color: 'var(--navy)' }}
            >
              看全部免費資源 →
            </TrackedInternalLink>
            <TrackedInternalLink
              href="/after-gsat"
              ga={{ event: 'free_resource_click', location: 'articles_hero', name: '學測後升學服務' }}
              className="block text-center mt-3 text-sm underline underline-offset-4"
              style={{ color: 'rgba(255,255,255,0.8)' }}
            >
              學測後的選系、備審、面試 →
            </TrackedInternalLink>
          </div>
        </div>
      </section>
      <section style={{ background: 'var(--cream)' }} aria-labelledby="official-links-heading">
        <div className={`${inner} pt-12`}>
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <h2 id="official-links-heading" className="font-display font-bold text-xl" style={{ color: 'var(--navy)' }}>
              升學資訊入口
            </h2>
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              日期、簡章與規定以各單位最新公告為準・整理日期 2026/12/06
            </p>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {OFFICIAL_LINKS.map((l) => (
              <li key={l.url}>
                <a
                  href={l.url}
                  {...(l.internal ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                  className="group flex h-full flex-col rounded-xl border bg-white p-4 transition-shadow hover:shadow-md"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <span className="text-[11px] font-semibold tracking-wide mb-1" style={{ color: 'var(--accent)' }}>
                    {l.tag}
                  </span>
                  <span className="font-bold leading-snug mb-1" style={{ color: 'var(--navy)' }}>
                    {l.name}
                    <span className="ml-1 text-sm opacity-60 group-hover:opacity-100" aria-hidden="true">{l.internal ? '→' : '↗'}</span>
                    {!l.internal && <span className="sr-only">（另開分頁）</span>}
                  </span>
                  <span className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                    {l.desc}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section style={{ background: 'var(--cream)' }}>
        <div className={`${inner} py-12`}>
          <ArticlesGrid articles={articles} shorts={shorts} />
        </div>
      </section>
    </div>
  );
}
