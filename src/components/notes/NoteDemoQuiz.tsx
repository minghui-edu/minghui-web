'use client';

import { useState } from 'react';
import Image from 'next/image';
import { getDemo } from '@/lib/noteDemos';

const GREEN = '#2e7d4f';
const RED = '#c0392b';

/** 先作答，再看每個選項的理由和筆記那一節。split：左邊題目、右邊筆記內頁，一開始就看得到筆記 */
export default function NoteDemoQuiz({ demoId, location, split = false }: { demoId: string; location: string; split?: boolean }) {
  const [picked, setPicked] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const d = getDemo(demoId);
  if (!d) return null;
  const multi = d.answer.length > 1;
  const done = d.essay || multi ? submitted : picked !== '';
  const right = picked === d.answer;
  const choose = (key: string) =>
    setPicked(multi ? d.options.map((o) => o.key).filter((k) => (k === key) !== picked.includes(k)).join('') : key);
  const reset = () => {
    setPicked('');
    setSubmitted(false);
  };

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
        筆記內頁：{d.section}（{d.pages ? `${d.pages}，` : ''}節錄）。點圖可以放大。
      </figcaption>
    </figure>
  );

  const quiz = (
    <div>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-3 text-sm font-bold" style={{ color: 'var(--navy)' }}>
        <span className="px-2 py-0.5 text-xs text-white" style={{ background: 'var(--navy)' }}>歷屆試題</span>
        {d.source}{!d.essay && (multi ? '（多選）' : '（單選）')}
      </p>
      {d.stem && <p className="text-base leading-relaxed mb-4 whitespace-pre-line" style={{ color: 'var(--navy)' }}>{d.stem}</p>}
      {d.stemImage && (
        <Image src={d.stemImage.src} width={d.stemImage.width} height={d.stemImage.height} alt={d.stemImage.alt} className="w-full max-w-xl h-auto mb-4" />
      )}
      {d.stemNote && <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--muted)' }}>{d.stemNote}</p>}
      {d.ask && <p className="text-base leading-relaxed font-semibold mb-4" style={{ color: 'var(--navy)' }}>{d.ask}</p>}

      <div className="grid gap-2">
        {d.options.map((o) => {
          const isPicked = picked.includes(o.key);
          const isAnswer = done && d.answer.includes(o.key);
          const isMiss = done && isPicked && !isAnswer;
          return (
            <button
              key={o.key}
              type="button"
              disabled={done}
              aria-pressed={isPicked}
              onClick={() => choose(o.key)}
              data-track="note_demo_answer"
              data-cta-location={location}
              data-item-name={d.noteSlug}
              data-filter-value={o.key}
              className="w-full text-left px-4 py-3 text-sm leading-relaxed bg-white enabled:hover:bg-gray-50 enabled:cursor-pointer"
              style={{
                color: 'var(--navy)',
                border: `1px solid ${isAnswer ? GREEN : isMiss ? RED : isPicked ? 'var(--navy)' : 'var(--border)'}`,
                background: isAnswer ? '#eef7f1' : isMiss ? '#fdf0ee' : isPicked ? '#f1f1f7' : '#fff',
              }}
            >
              <span className="flex gap-2">
                <span className="font-semibold shrink-0">({o.key})</span>
                <span>
                  {o.text}
                  {done && (
                    <span className="block mt-1" style={{ color: 'var(--muted)' }}>
                      {isAnswer && <strong style={{ color: GREEN }}>{multi ? (isPicked ? '正確，你有選。' : '正確，你漏了這個。') : '正確答案。'}</strong>}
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

      {(multi || d.essay) && !done && (
        <button
          type="button"
          disabled={multi && !picked}
          onClick={() => setSubmitted(true)}
          data-track="note_demo_answer"
          data-cta-location={location}
          data-item-name={d.noteSlug}
          data-filter-value={d.essay ? 'essay' : picked}
          className="mt-4 px-6 py-3 text-sm font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ background: 'var(--accent)', color: 'var(--navy)' }}
        >
          {d.essay ? '想好了，看筆記怎麼用' : '選好了，看答案'}
        </button>
      )}

      {!d.essay && (
        <div aria-live="polite">
          {done ? (
            <p className="mt-4 text-sm leading-relaxed" style={{ color: 'var(--navy)' }}>
              <strong style={{ color: right ? GREEN : RED }}>{right ? '答對了。' : `答案是 ${[...d.answer].join('、')}。`}</strong>
              {d.rate}
              <button type="button" onClick={reset} className="ml-2 underline underline-offset-4 cursor-pointer" style={{ color: 'var(--muted)' }}>
                重選一次
              </button>
            </p>
          ) : (
            <p className="mt-4 text-sm" style={{ color: 'var(--muted)' }}>
              {multi && '這題是多選，把你覺得對的都選起來。'}
              {split && !d.spoiler ? '可以看著筆記作答。選完會看到每個選項的理由。' : '選完會看到每個選項的理由，還有筆記怎麼解這題。'}
            </p>
          )}
        </div>
      )}

      {done && (
        <div className="mt-8">
          <h3 className="font-bold text-base mb-4" style={{ color: 'var(--navy)' }}>{d.essay ? '用筆記寫這題' : '用筆記再走一次這題'}</h3>
          <ol className={`grid gap-4 ${split ? '' : 'sm:grid-cols-3 mb-5'}`}>
            {([['讀題', d.read], ['找筆記', d.find], [d.essay ? '動筆' : '回題目', d.back]] as const).map(([t, s]) => (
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
        <p className="font-bold text-base mb-3" style={{ color: 'var(--navy)' }}>
          {d.spoiler ? '書裡怎麼講這一題' : d.essay ? '這題可以用筆記這幾段寫' : '這題可以用筆記這裡解'}
        </p>
        {d.spoiler && !done ? (
          <p className="p-6 text-sm leading-relaxed bg-white" style={{ border: '1px solid var(--border)', color: 'var(--muted)' }}>
            這本書寫的就是這一題的詳解。先選答案，選完這裡會出現書的內頁。
          </p>
        ) : (
          page
        )}
      </div>
    </div>
  );
}
