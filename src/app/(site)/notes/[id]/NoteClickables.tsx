'use client';

import { useState } from 'react';
import { ZoomIn } from 'lucide-react';

/** 封面主圖：點了打開預覽放大，從第 1 張開始 */
export function CoverZoom({ children, itemName }: { children: React.ReactNode; itemName: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent('note-preview', { detail: { index: 0, zoom: true } }))}
      data-track="note_preview_click"
      data-cta-location="cover"
      data-item-name={itemName}
      aria-label="打開筆記預覽"
      className="group absolute inset-0 cursor-zoom-in"
    >
      {children}
      <span
        className="absolute bottom-1.5 right-1.5 flex items-center gap-1 px-1.5 lg:px-2.5 py-0.5 lg:py-1 text-[10px] lg:text-sm font-medium"
        style={{ background: 'rgba(0,0,0,0.55)', color: '#fff' }}
      >
        <ZoomIn size={10} aria-hidden="true" />
        看預覽
      </span>
    </button>
  );
}

type TocCta = {
  href: string;
  label: string;
  event: 'note_trial_click' | 'note_purchase_click';
  itemName: string;
  lineKeyword?: string;
};

/** 目錄：每一項可點，點了展開「這章在完整版」提示與試讀按鈕 */
export function TocList({ items, cta, hint }: { items: string[]; cta: TocCta | null; hint: string }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <ol className="space-y-2">
      {items.map((item, idx) => (
        <li key={idx} className="text-sm" style={{ color: 'var(--muted)' }}>
          <button
            type="button"
            onClick={() => setOpen(open === idx ? null : idx)}
            aria-expanded={open === idx}
            className="flex items-start gap-3 text-left w-full hover:underline underline-offset-4"
            style={{ color: 'inherit' }}
          >
            <span className="shrink-0 font-bold text-xs mt-0.5 w-5 text-right" style={{ color: '#0F5132', opacity: 0.7 }}>
              {String(idx + 1).padStart(2, '0')}
            </span>
            <span>{item}</span>
          </button>
          {open === idx && (
            <div
              className="ml-8 mt-2 mb-1 p-3 flex flex-wrap items-center gap-3 text-xs"
              style={{ background: 'rgba(15,81,50,0.06)', color: 'var(--navy)' }}
            >
              <span>{hint}</span>
              {cta && (
                <a
                  href={cta.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track={cta.event}
                  data-cta-location="toc"
                  data-item-name={cta.itemName}
                  {...(cta.lineKeyword ? { 'data-line-keyword': cta.lineKeyword } : {})}
                  className="inline-flex items-center px-3 py-1.5 font-semibold text-white"
                  style={{ background: cta.event === 'note_trial_click' ? '#06C755' : 'var(--accent)' }}
                >
                  {cta.label}
                </a>
              )}
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}
