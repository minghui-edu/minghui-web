'use client';

import { useEffect, useRef } from 'react';

/** 嵌入站內互動圖解；高度跟著內容走，手機上不會出現框中框的捲軸 */
export default function ToolFrame({ slug, title }: { slug: string; title: string }) {
  const ref = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    // 圖解載入時機不固定（lazy、先於 hydration 都有可能），用定時量高度，不靠 load 事件
    const fit = () => {
      const frame = ref.current;
      const main = frame?.contentDocument?.querySelector('main');
      if (!frame || !main) return;
      const h = `${Math.ceil(main.getBoundingClientRect().bottom + (frame.contentWindow?.scrollY ?? 0)) + 2}px`;
      if (frame.style.height !== h) frame.style.height = h;
    };
    const timer = window.setInterval(fit, 400);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <iframe
      ref={ref}
      src={`/embed/tools/${slug}`}
      title={title}
      loading="lazy"
      className="block w-full bg-white h-[1200px] md:h-[1400px]"
      style={{ border: '1px solid var(--border)' }}
    />
  );
}
