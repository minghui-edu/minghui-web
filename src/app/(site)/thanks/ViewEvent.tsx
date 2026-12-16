'use client';

import { useEffect } from 'react';
import { track } from '@/lib/analytics';

/**
 * 綠界收款連結的「返回商店」按鈕：付款成功、失敗、超商代碼待繳都會顯示，
 * 所以這裡只記「回到官網」（thanks_view），不能當成交。
 * GA 腳本比頁面晚載入，最多等 10 秒。
 */
export default function ViewEvent({ itemId }: { itemId: string }) {
  useEffect(() => {
    let tries = 0;
    const timer = window.setInterval(() => {
      const { gtag } = window as unknown as { gtag?: unknown };
      if (typeof gtag !== 'function') {
        if (++tries > 40) window.clearInterval(timer);
        return;
      }
      window.clearInterval(timer);
      track('thanks_view', { cta_location: 'thanks', item_name: itemId });
    }, 250);
    return () => window.clearInterval(timer);
  }, [itemId]);
  return null;
}
