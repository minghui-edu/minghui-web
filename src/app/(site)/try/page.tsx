import type { Metadata } from 'next';
import Link from 'next/link';
import { DEMO_GROUPS, NOTE_DEMOS } from '@/lib/noteDemos';

const inner = 'max-w-4xl mx-auto px-4 sm:px-6 lg:px-8';

export const metadata: Metadata = {
  title: '免費試一題：用筆記解一題真題',
  description: '學測國文、英文、數學、自然、社會和會考，每本筆記挑一題歷屆試題。對照筆記內頁作答，看每個選項的理由，不用登入。',
  alternates: { canonical: 'https://www.minghuiedu.com/try' },
};

export default function TryIndexPage() {
  return (
    <>
      <section className="py-12 md:py-16" style={{ background: 'var(--navy)' }}>
        <div className={inner}>
          <h1 className="font-display font-bold leading-[1.2] mb-4" style={{ color: '#fff', fontSize: 'clamp(1.9rem, 5vw, 2.8rem)' }}>
            先試一題，再看要不要買
          </h1>
          <p className="text-base leading-relaxed max-w-2xl" style={{ color: 'rgba(255,255,255,0.75)' }}>
            每本筆記一題歷屆試題，配上能解這題的筆記內頁。看完覺得有用，再買整本。免費，不用登入。
          </p>
        </div>
      </section>
      <section className="py-12" style={{ background: 'var(--cream)' }}>
        <div className={`${inner} space-y-10`}>
          {DEMO_GROUPS.map((group) => (
            <div key={group}>
              <h2 className="font-display font-bold text-xl mb-4" style={{ color: 'var(--navy)' }}>{group === '會考' ? '會考' : `學測${group}`}</h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {NOTE_DEMOS.filter((d) => d.group === group).map((d) => (
                  <li key={d.id}>
                    <Link
                      href={`/try/${d.id}`}
                      data-track="cta_click"
                      data-cta-location="try_index"
                      data-item-name={d.id}
                      className="block h-full bg-white p-5 hover:shadow-md transition-shadow"
                      style={{ border: '1px solid var(--border)' }}
                    >
                      <span className="block font-bold text-lg mb-2" style={{ color: 'var(--navy)' }}>{d.label ?? (d.exam === '分科' ? `${d.subject}（分科）` : `${d.exam}${d.subject}`)}</span>
                      <span className="flex flex-wrap items-center gap-2 text-sm font-semibold mb-1" style={{ color: 'var(--navy)' }}>
                        <span className="px-2 py-0.5 text-xs text-white" style={{ background: 'var(--navy)' }}>歷屆試題</span>
                        {d.source}
                      </span>
                      <span className="block text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                        {d.spoiler || d.essay ? '內容：' : '考點：'}{d.section.replace(/^\d+-\d+\s*/, '')}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
