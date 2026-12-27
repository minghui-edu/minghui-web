'use client';

import { useState } from 'react';
import Image from 'next/image';
import { getDemo } from '@/lib/noteDemos';

const GREEN = '#2e7d4f';
const RED = '#c0392b';

/** 先作答，再看每個選項的理由和筆記那一節。split：左邊題目、右邊筆記內頁，一開始就看得到筆記 */
export default function NoteDemoQuiz({ demoId, location, split = false }: { demoId: string; location: string; split?: boolean }) {
  const [picked, setPicked] = useState<string | null>(null);
  const d = getDemo(demoId);
  if (!d) return null;
  const mine = d.options.find((o) => o.key === picked);
  const right = picked === d.answer;

  const page = (
    <figure>
      <a href={d.image.src} target="_blank" rel="noopener noreferrer" data-track="note_demo_zoom" data-cta-location={location} data-item-name={d.noteSlug}>
        <Image
          src={d.image.src}
          width={d.image.width}
          height={d.image.height}
          alt={d.image.alt}
          className="w-full h-auto bg-white"
          style={{ border: '1px solid var(--border)' }}
        />
      </a>
      <figcaption className="text-xs mt-2" style={{ color: 'var(--muted)' }}>
        筆記內頁：{d.section}（{d.pages}，節錄）。點圖可以放大。
      </figcaption>
    </figure>
  );

  const quiz = (
    <div>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-3 text-sm font-bold" style={{ color: 'var(--navy)' }}>
        <span className="px-2 py-0.5 text-xs text-white" style={{ background: 'var(--navy)' }}>歷屆試題</span>
        {d.source}（單選）
      </p>
      <p className="text-base leading-relaxed mb-4" style={{ color: 'var(--navy)' }}>{d.stem}</p>

      <div className="grid gap-2">
        {d.options.map((o) => {
          const isAnswer = picked !== null && o.key === d.answer;
          const isMiss = picked === o.key && !right;
          return (
            <button
              key={o.key}
              type="button"
              disabled={picked !== null}
              onClick={() => setPicked(o.key)}
              data-track="note_demo_answer"
              data-cta-location={location}
              data-item-name={d.noteSlug}
              data-filter-value={o.key}
              className="w-full text-left px-4 py-3 text-sm leading-relaxed bg-white enabled:hover:bg-gray-50 enabled:cursor-pointer"
              style={{
                color: 'var(--navy)',
                border: `1px solid ${isAnswer ? GREEN : isMiss ? RED : 'var(--border)'}`,
                background: isAnswer ? '#eef7f1' : isMiss ? '#fdf0ee' : '#fff',
              }}
            >
              <span className="flex gap-2">
                <span className="font-semibold shrink-0">({o.key})</span>
                <span>
                  {o.text}
                  {picked !== null && (
                    <span className="block mt-1" style={{ color: 'var(--muted)' }}>
                      {isAnswer && <strong style={{ color: GREEN }}>正確答案。</strong>}
                      {isMiss && <strong style={{ color: RED }}>你選的。</strong>}
                      {o.why}
                    </span>
                  )}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div aria-live="polite">
        {mine ? (
          <p className="mt-4 text-sm leading-relaxed" style={{ color: 'var(--navy)' }}>
            <strong style={{ color: right ? GREEN : RED }}>{right ? '答對了。' : `答案是 ${d.answer}。`}</strong>
            {d.rate}
            <button type="button" onClick={() => setPicked(null)} className="ml-2 underline underline-offset-4 cursor-pointer" style={{ color: 'var(--muted)' }}>
              重選一次
            </button>
          </p>
        ) : (
          <p className="mt-4 text-sm" style={{ color: 'var(--muted)' }}>{split ? '可以看著筆記作答。選完會看到每個選項的理由。' : '選一個答案，就會看到每個選項的理由，還有這題在筆記哪一頁。'}</p>
        )}
      </div>

      {picked !== null && (
        <div className="mt-8">
          <h3 className="font-bold text-base mb-4" style={{ color: 'var(--navy)' }}>用筆記再走一次這題</h3>
          <ol className={`grid gap-4 ${split ? '' : 'sm:grid-cols-3 mb-5'}`}>
            {([['讀題', d.read], ['找筆記', d.find], ['回題目', d.back]] as const).map(([t, s]) => (
              <li key={t} className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                <strong className="block mb-1" style={{ color: 'var(--navy)' }}>{t}</strong>
                {s}
              </li>
            ))}
          </ol>
          {!split && page}
        </div>
      )}
    </div>
  );

  if (!split) return quiz;
  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-10 items-start">
      <div className="bg-white p-5 sm:p-7" style={{ border: '1px solid var(--border)' }}>{quiz}</div>
      <div className="lg:sticky lg:top-24">
        <p className="font-bold text-base mb-3" style={{ color: 'var(--navy)' }}>這題可以用筆記這一頁解</p>
        {page}
      </div>
    </div>
  );
}
