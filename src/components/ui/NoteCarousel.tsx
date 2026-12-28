'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { track } from '@/lib/analytics';

/** ratio＝寬／高，框會跟著每張圖的比例走，內頁不裁切 */
type CarouselImage = { src: string; alt: string; ratio: number };

/** 輪播最後一張「看更多」卡片：試讀或購買 */
export type CarouselEndCard = {
  title: string;
  sub?: string;
  button: string;
  href: string;
  event: 'note_trial_click' | 'note_purchase_click';
  itemName: string;
  lineKeyword?: string;
};

type Props = { images: CarouselImage[]; endCard?: CarouselEndCard };

export default function NoteCarousel({ images, endCard }: Props) {
  const [current, setCurrent] = useState(0);
  const total = images.length + (endCard ? 1 : 0);
  const onEnd = !!endCard && current === images.length;
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [lbVisible, setLbVisible] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const lbScroll = useRef<HTMLDivElement>(null);
  const seenPages = useRef(new Set<number>([0]));

  // 翻頁追蹤：每一張第一次被看到時送一次（第 1 張不送）
  useEffect(() => {
    const page = lightbox ?? current;
    if (page >= images.length) return; // 結尾卡片不算預覽頁
    if (seenPages.current.has(page)) return;
    seenPages.current.add(page);
    track('note_preview_click', { cta_location: 'preview_page', preview_page: page + 1, item_name: images[page]?.alt });
  }, [current, lightbox, images]);

  const prev = useCallback(
    () => setCurrent((c) => (c - 1 + total) % total),
    [total],
  );
  const next = useCallback(
    () => setCurrent((c) => (c + 1) % total),
    [total],
  );

  // 手機左右滑動切換
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) next();
    else prev();
  };
  const onTouchEndLb = (e: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(t.clientY - start.y)) return;
    if (dx < 0) nextLb();
    else prevLb();
  };
  const prevLb = useCallback(
    () => setLightbox((l) => (l !== null ? (l - 1 + images.length) % images.length : null)),
    [images.length],
  );
  const nextLb = useCallback(
    () => setLightbox((l) => (l !== null ? (l + 1) % images.length : null)),
    [images.length],
  );

  const openLightbox = useCallback((idx: number) => {
    setLightbox(idx);
    // Next tick so CSS transition picks up from opacity:0
    requestAnimationFrame(() => setLbVisible(true));
  }, []);

  const closeLightbox = useCallback(() => {
    setLbVisible(false);
    setTimeout(() => {
      setLightbox(null);
      triggerRef.current?.focus();
    }, 200);
  }, []);

  // 頁面其他地方（封面圖）可以叫出預覽：window.dispatchEvent(new CustomEvent('note-preview', { detail: { index: 0, zoom: true } }))
  useEffect(() => {
    const onOpen = (e: Event) => {
      const { index = 0, zoom = false } = (e as CustomEvent<{ index?: number; zoom?: boolean }>).detail ?? {};
      const i = Math.min(Math.max(index, 0), images.length - 1);
      setCurrent(i);
      if (zoom) openLightbox(i);
    };
    window.addEventListener('note-preview', onOpen);
    return () => window.removeEventListener('note-preview', onOpen);
  }, [images.length, openLightbox]);

  // 放大檢視換頁時回到頁首
  useEffect(() => { lbScroll.current?.scrollTo(0, 0); }, [lightbox]);

  useEffect(() => {
    if (lightbox === null) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') prevLb();
      if (e.key === 'ArrowRight') nextLb();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [lightbox, prevLb, nextLb, closeLightbox]);

  if (images.length === 0) return null;

  return (
    <>
      {/* ── Carousel ───────────────────────────── */}
      {/* 桌機：縮圖在左、大圖在右；手機：大圖在上、縮圖在下 */}
      <div className="select-none flex flex-col lg:flex-row-reverse lg:justify-center lg:items-start gap-3 lg:gap-6">
        <div className="relative w-full lg:max-w-[760px]" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {onEnd && endCard ? (
          <div
            className="relative w-full aspect-square lg:aspect-[4/3] flex flex-col items-center justify-center text-center px-6"
            style={{ background: 'var(--navy)', border: '1px solid var(--border)' }}
          >
            <p className="font-display font-bold text-xl mb-2" style={{ color: '#fff' }}>{endCard.title}</p>
            {endCard.sub && (
              <p className="text-sm leading-relaxed mb-5" style={{ color: 'rgba(255,255,255,0.7)' }}>{endCard.sub}</p>
            )}
            {endCard.lineKeyword && (
              <p className="text-sm leading-relaxed -mt-4 mb-5" style={{ color: 'rgba(255,255,255,0.7)' }}>
                開 LINE 輸入「<span className="whitespace-nowrap">{endCard.lineKeyword}</span>」就會收到
              </p>
            )}
            <a
              href={endCard.href}
              target="_blank"
              rel="noopener noreferrer"
              data-track={endCard.event}
              data-cta-location="preview_end"
              data-item-name={endCard.itemName}
              {...(endCard.lineKeyword ? { 'data-line-keyword': endCard.lineKeyword } : {})}
              className="inline-flex items-center justify-center px-6 py-3 font-semibold text-sm text-white"
              style={{ background: endCard.event === 'note_trial_click' ? '#06C755' : 'var(--accent)' }}
            >
              {endCard.button}
            </a>
            <button
              type="button"
              onClick={next}
              aria-label="回到第 1 張"
              className="absolute bottom-3 left-3 text-[11px] font-medium px-2 py-1"
              style={{ background: 'rgba(255,255,255,0.12)', color: '#fff' }}
            >
              {total} / {total}
            </button>
          </div>
        ) : (
        <button
          ref={triggerRef}
          type="button"
          className="relative w-full overflow-hidden cursor-zoom-in focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 active:brightness-90"
          style={{
            aspectRatio: images[current].ratio,
            background: 'rgba(11,10,63,0.04)',
            border: '1px solid var(--border)',
            touchAction: 'manipulation',
            WebkitTapHighlightColor: 'transparent',
            outlineColor: 'var(--accent)',
            transition: 'filter 100ms ease',
          }}
          onClick={() => openLightbox(current)}
          data-track="note_preview_click"
          aria-label={`查看第 ${current + 1} 張圖片（點擊放大）`}
        >
          <Image
            src={images[current].src}
            alt={images[current].alt}
            fill
            className="object-contain"
            sizes="(max-width: 1024px) 100vw, 760px"
            priority={current === 0}
          />
          <div
            className="absolute bottom-3 right-3 flex items-center gap-1 px-2 py-1 text-[11px] lg:text-sm font-medium pointer-events-none"
            style={{ background: 'rgba(0,0,0,0.48)', color: '#fff' }}
          >
            <ZoomIn size={11} aria-hidden="true" />
            點擊放大
          </div>
          {images.length > 1 && (
            <span
              aria-hidden="true"
              onClick={(e) => { e.stopPropagation(); next(); }}
              className="absolute bottom-3 left-3 text-[11px] lg:text-sm font-medium px-2 py-1 cursor-pointer"
              style={{ background: 'rgba(0,0,0,0.48)', color: '#fff' }}
            >
              {current + 1} / {total} ›
            </span>
          )}
        </button>
        )}

        {/* Prev / Next — padded to 44px touch target */}
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              className="absolute left-0 top-[min(50%,320px)] -translate-y-1/2 flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-white hover:brightness-125 active:scale-90"
              style={{
                width: '44px',
                height: '44px',
                background: 'rgba(0,0,0,0.4)',
                color: '#fff',
                touchAction: 'manipulation',
                WebkitTapHighlightColor: 'transparent',
                transition: 'filter 100ms ease, transform 100ms ease',
              }}
              aria-label="上一張"
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={next}
              className="absolute right-0 top-[min(50%,320px)] -translate-y-1/2 flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-white hover:brightness-125 active:scale-90"
              style={{
                width: '44px',
                height: '44px',
                background: 'rgba(0,0,0,0.4)',
                color: '#fff',
                touchAction: 'manipulation',
                WebkitTapHighlightColor: 'transparent',
                transition: 'filter 100ms ease, transform 100ms ease',
              }}
              aria-label="下一張"
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </>
        )}

        </div>

        {/* Thumbnails */}
        {total > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1 lg:grid lg:grid-cols-2 lg:gap-3 lg:shrink-0 lg:overflow-visible lg:pb-0">
            {images.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setCurrent(i)}
                aria-label={`第 ${i + 1} 張`}
                aria-pressed={i === current}
                className="relative shrink-0 w-[60px] h-[84px] lg:w-[92px] lg:h-[130px] overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 hover:opacity-80 active:scale-95"
                style={{
                  border: i === current ? '2px solid var(--accent)' : '2px solid var(--border)',
                  background: 'rgba(11,10,63,0.04)',
                  opacity: i === current ? 1 : 0.7,
                  touchAction: 'manipulation',
                  WebkitTapHighlightColor: 'transparent',
                  transition: 'opacity 150ms ease, border-color 150ms ease, transform 100ms ease',
                  outlineColor: 'var(--accent)',
                }}
              >
                <Image src={img.src} alt={img.alt} fill className="object-cover object-top" sizes="92px" />
              </button>
            ))}
            {endCard && (
              <button
                type="button"
                onClick={() => setCurrent(images.length)}
                aria-label="看更多"
                aria-pressed={onEnd}
                className="shrink-0 w-[60px] h-[84px] lg:w-[92px] lg:h-[130px] flex items-center justify-center text-[11px] lg:text-sm font-semibold leading-tight text-center"
                style={{
                  background: 'var(--navy)',
                  color: '#fff',
                  border: onEnd ? '2px solid var(--accent)' : '2px solid transparent',
                  opacity: onEnd ? 1 : 0.7,
                }}
              >
                看更多
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Lightbox ───────────────────────────── */}
      {lightbox !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="筆記預覽放大"
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{
            background: 'rgba(0,0,0,0.92)',
            overscrollBehavior: 'contain',
            opacity: lbVisible ? 1 : 0,
            transition: 'opacity 200ms ease',
          }}
          onClick={closeLightbox}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEndLb}
        >
          {/* Image：整頁照寬度放大，超過螢幕高度就上下捲動 */}
          <div ref={lbScroll} className="absolute inset-0 overflow-y-auto flex py-6 sm:py-10" style={{ overscrollBehavior: 'contain' }}>
          <div
            className="relative m-auto shrink-0 bg-white"
            style={{
              width: 'min(94vw, 1000px)',
              aspectRatio: images[lightbox].ratio,
              transform: lbVisible ? 'scale(1)' : 'scale(0.95)',
              transition: 'transform 200ms ease',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={images[lightbox].src}
              alt={images[lightbox].alt}
              fill
              className="object-contain"
              sizes="94vw"
            />
          </div>
          </div>

          {/* Counter */}
          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); nextLb(); }}
              aria-label="下一張"
              className="absolute bottom-6 left-1/2 -translate-x-1/2 text-xs font-medium px-3 py-1"
              style={{ background: 'rgba(0,0,0,0.6)', color: '#fff' }}
            >
              {lightbox + 1} / {images.length} ›
            </button>
          )}

          {/* Close — 48px target */}
          <button
            type="button"
            onClick={closeLightbox}
            className="absolute top-4 right-4 flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-white hover:brightness-150 active:scale-90"
            style={{
              width: '48px',
              height: '48px',
              background: 'rgba(0,0,0,0.55)',
              color: '#fff',
              touchAction: 'manipulation',
              WebkitTapHighlightColor: 'transparent',
              transition: 'filter 100ms ease, transform 100ms ease',
            }}
            aria-label="關閉"
          >
            <X size={20} aria-hidden="true" />
          </button>

          {/* Prev / Next — 48px target */}
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); prevLb(); }}
                className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-white hover:brightness-150 active:scale-90"
                style={{
                  width: '48px',
                  height: '48px',
                  background: 'rgba(0,0,0,0.55)',
                  color: '#fff',
                  touchAction: 'manipulation',
                  WebkitTapHighlightColor: 'transparent',
                  transition: 'filter 100ms ease, transform 100ms ease',
                }}
                aria-label="上一張"
              >
                <ChevronLeft size={22} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); nextLb(); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-white hover:brightness-150 active:scale-90"
                style={{
                  width: '48px',
                  height: '48px',
                  background: 'rgba(0,0,0,0.55)',
                  color: '#fff',
                  touchAction: 'manipulation',
                  WebkitTapHighlightColor: 'transparent',
                  transition: 'filter 100ms ease, transform 100ms ease',
                }}
                aria-label="下一張"
              >
                <ChevronRight size={22} aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}
