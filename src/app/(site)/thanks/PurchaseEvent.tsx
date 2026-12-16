'use client';

import { useEffect } from 'react';

const ONCE_MS = 30 * 60 * 1000;

/**
 * 付款完成導回時送一次 GA4 purchase。
 * 同一個商品 30 分鐘內重新整理或再開，不重複送（存在 localStorage）。
 * GA 腳本比頁面晚載入，所以最多等 10 秒，送出後才記錄。
 */
export default function PurchaseEvent({ itemId, itemName, value }: { itemId: string; itemName: string; value: number }) {
  useEffect(() => {
    const key = `mh_purchase_${itemId}`;
    try {
      if (Date.now() - Number(localStorage.getItem(key) ?? 0) < ONCE_MS) return;
    } catch {
      /* 無痕模式讀不到就照送 */
    }
    let tries = 0;
    const timer = window.setInterval(() => {
      const { gtag } = window as unknown as { gtag?: (...args: unknown[]) => void };
      if (typeof gtag !== 'function') {
        if (++tries > 40) window.clearInterval(timer);
        return;
      }
      window.clearInterval(timer);
      gtag('event', 'purchase', {
        transaction_id: `${itemId}_${Date.now()}`,
        value,
        currency: 'TWD',
        item_name: itemName,
        page_type: 'thanks',
        items: [{ item_id: itemId, item_name: itemName, price: value, quantity: 1 }],
      });
      try {
        localStorage.setItem(key, String(Date.now()));
      } catch {
        /* 忽略 */
      }
    }, 250);
    return () => window.clearInterval(timer);
  }, [itemId, itemName, value]);
  return null;
}
