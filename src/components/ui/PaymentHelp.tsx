'use client';

import { useEffect, useState } from 'react';

const LINE_NOTES = `https://line.me/R/oaMessage/%40minghuiedu/?${encodeURIComponent('筆記')}`;

/** FB、IG、LINE、Messenger 的 App 內建瀏覽器 */
function isInAppBrowser(ua: string) {
  return /FBAN|FBAV|FB_IAB|Instagram|Line\/|Messenger/i.test(ua);
}

/**
 * 購買按鈕下方的付款說明：刷卡失敗的替代方式、商店名稱、App 內建瀏覽器提示。
 * tone=dark 用在深藍底區塊。
 */
export default function PaymentHelp({ align = 'left', location }: { align?: 'left' | 'right' | 'center'; location: string }) {
  const [inApp, setInApp] = useState(false);
  useEffect(() => setInApp(isInAppBrowser(navigator.userAgent)), []);

  const alignCls = align === 'right' ? 'md:text-right' : align === 'center' ? 'text-center' : '';

  return (
    <div className={`text-xs lg:text-sm leading-relaxed space-y-1.5 max-w-[22rem] ${alignCls}`} style={{ color: 'rgba(255,255,255,0.75)' }}>
      {inApp && (
        <p className="px-3 py-2 font-semibold" style={{ background: 'rgba(232,144,39,0.18)', color: 'var(--accent-light)' }}>
          你正在 App 內開啟網頁。建議點右上角「⋯」選「用瀏覽器開啟」再付款，比較不會刷卡失敗。
        </p>
      )}
      <p>付款頁的商店名稱是「我要上台大」，是明慧教育的收款帳戶。</p>
      <p>
        刷卡不成功？付款頁可以改選超商代碼或 ATM，也可以到{' '}
        <a
          href={LINE_NOTES}
          target="_blank"
          rel="noopener noreferrer"
          data-track="line_click"
          data-cta-location={location}
          data-item-name="payment_help"
          data-line-keyword="筆記"
          className="underline underline-offset-2"
          style={{ color: '#fff' }}
        >
          LINE 輸入「筆記」
        </a>
        ，傳書名用匯款。
      </p>
    </div>
  );
}
