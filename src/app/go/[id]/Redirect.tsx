'use client';

import { useEffect } from 'react';

/** GA4 記完就跳轉；GA4 被擋或太慢時，最多等 2.5 秒也照樣跳，不讓學生卡住 */
export default function Redirect({ id, name, url }: { id: string; name: string; url: string }) {
  useEffect(() => {
    let left = false;
    const go = () => {
      if (left) return;
      left = true;
      window.location.replace(url);
    };
    const giveUp = window.setTimeout(go, 2500);
    const poll = window.setInterval(() => {
      const { gtag } = window as unknown as { gtag?: (...args: unknown[]) => void };
      if (typeof gtag !== 'function') return;
      window.clearInterval(poll);
      gtag('event', 'resource_open', {
        page_type: 'go',
        content_id: id,
        item_name: name,
        event_callback: () => window.setTimeout(go, 200),
      });
    }, 50);
    return () => {
      window.clearTimeout(giveUp);
      window.clearInterval(poll);
    };
  }, [id, name, url]);
  return null;
}
