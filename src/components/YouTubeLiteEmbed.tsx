'use client';

import { useEffect, useRef, useState } from 'react';
import { Play, Youtube } from 'lucide-react';
import { track } from '@/lib/analytics';

const MARKS = [25, 50, 75, 100];

type Props = { videoId: string; title: string };

export default function YouTubeLiteEmbed({ videoId, title }: Props) {
  const [active, setActive] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);

  // video_progress：透過 YouTube iframe 的 postMessage 讀播放進度，25／50／75／100% 各送一次
  useEffect(() => {
    if (!active) return;
    const sent = new Set<number>();
    let duration = 0;
    const onMessage = (e: MessageEvent) => {
      if (!/youtube(-nocookie)?\.com$/.test(new URL(e.origin).hostname)) return;
      if (e.source !== frameRef.current?.contentWindow) return;
      let data: { event?: string; info?: { currentTime?: number; duration?: number; playerState?: number } };
      try { data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
      const info = data?.info;
      if (!info) return;
      if (info.duration) duration = info.duration;
      let pct = duration && info.currentTime != null ? (info.currentTime / duration) * 100 : 0;
      if (info.playerState === 0) pct = 100;
      for (const m of MARKS) {
        if (!sent.has(m) && pct >= (m === 100 ? 99 : m)) {
          sent.add(m);
          track('video_progress', { item_name: title, content_id: videoId, percent: m });
        }
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [active, title, videoId]);

  const listen = () => {
    frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: videoId }), '*');
  };

  return (
    <div className="relative aspect-video w-full overflow-hidden" style={{ background: '#000' }}>
      {active ? (
        <iframe
          ref={frameRef}
          onLoad={listen}
          src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&enablejsapi=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 w-full h-full border-0"
        />
      ) : (
        <button
          onClick={() => setActive(true)}
          data-track="video_play"
          data-item-name={title}
          data-content-id={videoId}
          className="group absolute inset-0 w-full h-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--accent)] focus-visible:ring-inset"
          aria-label={`播放影片：${title}`}
          style={{ touchAction: 'manipulation' }}
        >
          {/* Thumbnail from YouTube */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover"
          />
          {/* Overlay */}
          <div
            className="absolute inset-0 transition-colors duration-150 group-hover:bg-black/10"
            style={{ background: 'rgba(11,10,63,0.35)' }}
            aria-hidden="true"
          />
          {/* dot-grid texture */}
          <div className="dot-grid absolute inset-0 pointer-events-none opacity-40" aria-hidden="true" />
          {/* Play button */}
          <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
            <div
              className="w-14 h-14 flex items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-110 motion-reduce:group-hover:scale-100"
              style={{ background: 'var(--accent)', boxShadow: '0 0 0 8px rgba(232,144,39,0.18)' }}
            >
              <Play size={22} style={{ color: 'var(--navy)', marginLeft: '2px' }} />
            </div>
          </div>
          {/* YouTube badge */}
          <span
            className="absolute top-3 left-3 flex items-center gap-1.5 text-[10px] font-semibold px-2 py-1 pointer-events-none"
            style={{ background: 'rgba(255,0,0,0.88)', color: '#fff' }}
            aria-hidden="true"
          >
            <Youtube size={11} /> YouTube
          </span>
        </button>
      )}
    </div>
  );
}
