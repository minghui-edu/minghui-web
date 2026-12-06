import type { Metadata } from 'next';
import Link from 'next/link';
import { TOOLS, subjectOf, bookLabel } from '@/lib/tools/defs';

const inner = 'max-w-6xl mx-auto px-4 sm:px-6 lg:px-8';

export const metadata: Metadata = {
  title: '互動圖解｜高中數學、物理、化學、生物、地科經典範例，拉一下就懂',
  description:
    '照高中課本章節排的免費互動圖解：拉桿改數值，圖形馬上跟著變。數學有單位圓、相關係數、捷徑走法、矩陣、貝氏定理，物理有 v-t 圖，化學有 pH 與指示劑，生物有遺傳棋盤方格，地科有太陽周日運動，老師可投影、分享或嵌入上課使用。',
  openGraph: {
    title: '互動圖解 | 明慧教育',
    description: '高中數學、自然科經典範例的免費互動圖解，老師可投影、分享或嵌入上課使用。',
    url: 'https://www.minghuiedu.com/tools',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  alternates: { canonical: 'https://www.minghuiedu.com/tools' },
};

export default function ToolsIndex() {
  const groups = Array.from(new Set(TOOLS.map((t) => `${subjectOf(t)}|${bookLabel(t)}`)));
  return (
    <div>
      <section className="relative overflow-hidden py-16" style={{ background: 'var(--navy)' }}>
        <div className="dot-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className={`relative ${inner}`}>
          <p className="text-xs font-semibold tracking-[0.15em] mb-3" style={{ color: 'var(--accent-light)' }}>互動圖解</p>
          <h1 className="font-display font-bold leading-[1.2] mb-4" style={{ color: '#fff', fontSize: 'clamp(1.9rem, 5vw, 3rem)' }}>
            拉一下，圖就動給你看
          </h1>
          <p className="text-lg leading-relaxed max-w-2xl" style={{ color: 'rgba(255,255,255,0.65)' }}>
            照高中數學與自然科課本章節，挑出每一章的經典範例。老師上課投影，學生自己拉著看，靜態圖講不清楚的地方一動就懂。全部免費。
          </p>
        </div>
      </section>
      <section style={{ background: 'var(--cream)' }}>
        <div className={`${inner} py-12 flex flex-col gap-10`}>
          {groups.map((g) => {
            const [subject, label] = g.split('|');
            const items = TOOLS.filter((t) => subjectOf(t) === subject && bookLabel(t) === label);
            return (
            <div key={g}>
              <h2 className="font-display font-bold text-2xl mb-4" style={{ color: 'var(--navy)' }}>{subject === '數學' ? `數學・${label.replace('高中數學', '')}` : `${subject}・${label}`}</h2>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((t) => (
                  <li key={t.slug}>
                    <Link href={`/tools/${t.slug}`} className="flex h-full flex-col rounded-2xl bg-white p-5 border hover:shadow-md transition-shadow" style={{ borderColor: 'var(--border)' }}>
                      <span className="text-xs font-semibold mb-1" style={{ color: 'var(--accent)' }}>{t.chapter}・{t.track}</span>
                      <span className="font-bold text-lg mb-2" style={{ color: 'var(--navy)' }}>{t.title}</span>
                      <span className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{t.short}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            );
          })}
          <p className="text-sm" style={{ color: 'var(--muted)' }}>
            其他章節陸續新增。老師上課可以免費使用，引用時請註明「明慧教育 互動圖解」並附上網址。
          </p>
        </div>
      </section>
    </div>
  );
}
