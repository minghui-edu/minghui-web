import Script from 'next/script';

/**
 * Microsoft Clarity（匿名熱點圖與瀏覽錄影）。
 * Timy 註冊後把專案 ID 填進 CLARITY_ID；空字串時完全不載入。
 * 只在 Vercel 正式站載入，本機與預覽部署不載入。
 * 輸入框由 Clarity 預設遮蔽；含成績或 Email 的區塊另加 data-clarity-mask="true"。
 */
export const CLARITY_ID = 'zoybgi2mvk';

export default function Clarity() {
  if (!CLARITY_ID || process.env.VERCEL_ENV !== 'production') return null;
  return (
    <Script id="ms-clarity" strategy="afterInteractive">
      {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");`}
    </Script>
  );
}
