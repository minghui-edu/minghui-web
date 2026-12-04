'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronRight, MessageCircle } from 'lucide-react';

type Props = { slug: string; href: string; item: string; label: string; sub: string; lineKeyword?: string };

/**
 * 文章頁手機版底部固定按鈕（桌機不顯示）。
 * 讀到頁面約 30% 才出現，避免一進來就擋內容；GA4 送 article_cta_click，cta_location=sticky_bottom。
 */
export function ArticleStickyCta({ slug, href, item, label, sub, lineKeyword }: Props) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setShow(max > 0 && window.scrollY / max > 0.3);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isLine = href.startsWith('http');
  const common = {
    'data-track': 'article_cta_click',
    'data-cta-location': 'sticky_bottom',
    'data-item-name': item,
    'data-content-id': slug,
    ...(lineKeyword && { 'data-line-keyword': lineKeyword }),
    className: 'flex items-center justify-between gap-3 w-full px-4 py-3',
    style: isLine ? { background: '#00B900', color: '#FFFFFF' } : { background: 'var(--accent)', color: 'var(--navy)' },
  };
  const inner = (
    <>
      <span className="flex items-center gap-2 min-w-0">
        {isLine && <MessageCircle aria-hidden="true" size={18} className="shrink-0" />}
        <span className="min-w-0">
          <span className="block font-bold text-sm leading-tight">{label}</span>
          <span className="block text-xs leading-tight opacity-80 truncate">{sub}</span>
        </span>
      </span>
      <ChevronRight aria-hidden="true" size={18} className="shrink-0" />
    </>
  );

  return (
    <div
      className="md:hidden fixed bottom-0 inset-x-0 z-40 p-3 bg-white transition-transform duration-300"
      style={{ borderTop: '1px solid var(--border)', boxShadow: '0 -4px 16px rgba(11,10,63,0.08)', transform: show ? 'translateY(0)' : 'translateY(110%)' }}
      aria-hidden={!show}
    >
      {isLine ? (
        <a href={href} target="_blank" rel="noopener noreferrer" tabIndex={show ? 0 : -1} {...common}>{inner}</a>
      ) : (
        <Link href={href} tabIndex={show ? 0 : -1} {...common}>{inner}</Link>
      )}
    </div>
  );
}
