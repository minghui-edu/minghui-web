import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { sanityClient } from '@/lib/sanity/client';
import { NOTE_DEMOS, demoNoteName, getDemo } from '@/lib/noteDemos';
import { lineMessageUrl } from '@/lib/noteBundles';
import { getTool } from '@/lib/tools/defs';
import NoteDemoQuiz from '@/components/notes/NoteDemoQuiz';
import ToolFrame from '@/components/notes/ToolFrame';

const inner = 'max-w-6xl mx-auto px-4 sm:px-6 lg:px-8';

export const revalidate = 86400;
export const dynamicParams = false;

export function generateStaticParams() {
  return NOTE_DEMOS.map((d) => ({ id: d.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const d = getDemo(id);
  if (!d) return {};
  return {
    title: `${d.label ?? `${d.exam}${d.subject}`}試一題：${d.section.replace(/^\d+-\d+\s*/, '')}`,
    description: `${d.source}免費練習：對照《${demoNoteName(d)}》${d.pages ?? '內頁'}${d.essay ? '，看怎麼審題和下筆' : '作答，選完看每個選項的理由'}。不用登入。`,
    alternates: { canonical: `https://www.minghuiedu.com/try/${d.id}` },
  };
}

type Note = { title: string; price?: number; pages?: number; trialKeyword?: string; trialPages?: number };

function Heading({ children }: { children: React.ReactNode }) {
  return <h2 className="font-display font-bold text-xl mb-2" style={{ color: 'var(--navy)' }}>{children}</h2>;
}

export default async function TryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = getDemo(id);
  if (!d) notFound();
  const tool = d.toolSlug ? getTool(d.toolSlug) : undefined;

  const note: Note | null = await sanityClient.fetch(
    `*[_type == "note" && slug.current == $slug][0]{ title, price, pages, trialKeyword, trialPages }`,
    { slug: d.noteSlug },
  );

  return (
    <>
      <section className="py-8 md:py-10" style={{ background: 'var(--navy)' }}>
        <div className={inner}>
          <Link href="/try" className="text-sm underline underline-offset-4" style={{ color: 'rgba(255,255,255,0.7)' }}>換一題</Link>
          <h1 className="font-display font-bold leading-[1.2] mt-4 mb-3" style={{ color: '#fff', fontSize: 'clamp(1.7rem, 4.5vw, 2.5rem)' }}>
            用《{demoNoteName(d)}》{d.essay ? '寫一題真題' : '解一題真題'}
          </h1>
          <p className="text-base leading-relaxed" style={{ color: 'rgba(255,255,255,0.75)' }}>
            先{d.essay ? '想' : '寫'}題目，再對照筆記內頁。免費，不用登入。
          </p>
        </div>
      </section>

      <section className="py-8 md:py-12" style={{ background: 'var(--cream)' }}>
        <div className={`${inner} space-y-12`}>
          <NoteDemoQuiz demoId={d.id} location="try_page" split />

          {note && (
            <div>
              <Heading>覺得有用，再看整本</Heading>
              <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--muted)' }}>
                {note.title}{note.pages ? `，PDF 共 ${note.pages} 頁` : ''}{note.price != null ? `，NT$ ${note.price}` : ''}。
              </p>
              <div className="flex flex-wrap gap-3">
                {note.trialKeyword && (
                  <a
                    href={lineMessageUrl(note.trialKeyword)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-track="note_trial_click"
                    data-cta-location="try_page"
                    data-item-name={d.noteSlug}
                    data-line-keyword={note.trialKeyword}
                    className="inline-flex items-center px-6 py-3 text-sm font-semibold text-white"
                    style={{ background: '#067a3a' }}
                  >
                    到 LINE 免費領{note.trialPages ? ` ${note.trialPages} 頁` : ''}試讀
                  </a>
                )}
                <Link
                  href={`/notes/${d.noteSlug}`}
                  data-track="cta_click"
                  data-cta-location="try_page"
                  data-item-name={d.noteSlug}
                  className="inline-flex items-center px-6 py-3 text-sm font-semibold"
                  style={{ background: 'var(--accent)', color: 'var(--navy)' }}
                >
                  看整本目錄和內頁
                </Link>
              </div>
            </div>
          )}

          {tool && d.toolSlug && <div className="max-w-4xl">
            <Heading>還是不懂？玩這支圖解</Heading>
            <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--muted)' }}>{d.toolTask}</p>
            <ToolFrame slug={d.toolSlug} title={tool.title} />
          </div>}
        </div>
      </section>
    </>
  );
}
