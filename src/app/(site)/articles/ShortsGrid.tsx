'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Play, X } from 'lucide-react';
import { urlFor } from '@/lib/sanity/image';

export type ShortVideo = {
  _id: string;
  title: string;
  platform: 'instagram' | 'youtube';
  code: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  cover: any;
};

const embedUrl = (v: ShortVideo) =>
  v.platform === 'youtube'
    ? `https://www.youtube.com/embed/${v.code}?autoplay=1&rel=0`
    : `https://www.instagram.com/reel/${v.code}/embed`;

const sourceUrl = (v: ShortVideo) =>
  v.platform === 'youtube' ? `https://www.youtube.com/shorts/${v.code}` : `https://www.instagram.com/reel/${v.code}/`;

/** 直式短影片卡片；點了開視窗播放，不先載入 IG／YouTube 的程式，頁面維持輕量 */
export default function ShortsGrid({ videos, compact = false }: { videos: ShortVideo[]; compact?: boolean }) {
  const [playing, setPlaying] = useState<ShortVideo | null>(null);

  useEffect(() => {
    if (!playing) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPlaying(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [playing]);

  return (
    <>
      <ul
        className={
          compact
            ? 'flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory md:grid md:grid-cols-6 md:overflow-visible'
            : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6'
        }
      >
        {videos.map((v) => (
          <li key={v._id} className={compact ? 'shrink-0 w-[42%] sm:w-[30%] md:w-auto snap-start' : ''}>
            <button
              type="button"
              onClick={() => setPlaying(v)}
              data-track="short_video_play"
              data-item-name={v.title}
              data-content-id={v.code}
              className="group block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <div className="relative overflow-hidden rounded-lg" style={{ aspectRatio: '9 / 16', background: 'var(--navy)' }}>
                <Image
                  src={urlFor(v.cover).width(360).height(640).fit('crop').url()}
                  alt={v.title}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:group-hover:scale-100"
                  sizes="(max-width: 768px) 45vw, 16vw"
                />
                <span
                  className="absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full shadow-lg"
                  style={{ background: 'var(--accent)', color: 'var(--navy)' }}
                  aria-hidden="true"
                >
                  <Play size={16} fill="currentColor" />
                </span>
              </div>
              <p className="mt-2 text-sm font-semibold leading-snug line-clamp-2" style={{ color: 'var(--navy)' }}>
                {v.title}
              </p>
            </button>
          </li>
        ))}
      </ul>

      {playing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(11,10,63,0.8)' }}
          role="dialog"
          aria-modal="true"
          aria-label={playing.title}
          onClick={() => setPlaying(null)}
        >
          <div className="relative w-full max-w-[400px]" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setPlaying(null)}
              className="absolute -top-11 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-white"
              aria-label="關閉影片"
            >
              <X size={18} />
            </button>
            <div className="relative overflow-hidden rounded-lg bg-white" style={{ height: 'min(80vh, 720px)' }}>
              <span className="absolute inset-0 flex items-center justify-center text-sm" style={{ color: 'var(--muted)' }}>
                影片載入中…
              </span>
              <iframe
                src={embedUrl(playing)}
                title={playing.title}
                className="relative h-full w-full border-0"
                allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
                allowFullScreen
              />
            </div>
            <a
              href={sourceUrl(playing)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 block text-center text-sm underline underline-offset-4"
              style={{ color: '#fff' }}
            >
              {playing.platform === 'youtube' ? '到 YouTube 看' : '到明慧教育 Instagram 看更多'}
            </a>
          </div>
        </div>
      )}
    </>
  );
}
