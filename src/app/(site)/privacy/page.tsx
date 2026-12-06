import type { Metadata } from 'next';
import { CLARITY_ID } from '@/components/Clarity';

const inner = 'max-w-3xl mx-auto px-4 sm:px-6 lg:px-8';

export const metadata: Metadata = {
  title: '隱私權說明',
  description: '明慧教育官網蒐集哪些資料、用在哪裡，以及你可以怎麼選擇。',
  alternates: { canonical: 'https://www.minghuiedu.com/privacy' },
};

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="font-display font-bold text-xl mt-10 mb-3" style={{ color: 'var(--navy)' }}>{children}</h2>;
}

export default function PrivacyPage() {
  const clarityOn = Boolean(CLARITY_ID);
  return (
    <div style={{ background: 'var(--cream)' }}>
      <div className={`${inner} py-16 text-sm leading-relaxed`} style={{ color: 'var(--foreground)' }}>
        <h1 className="font-display font-bold text-3xl mb-2" style={{ color: 'var(--navy)' }}>隱私權說明</h1>
        <p style={{ color: 'var(--muted)' }}>最後更新：2026 年 12 月 7 日</p>

        <p className="mt-6">
          本說明適用於明慧教育官網 www.minghuiedu.com。我們只蒐集經營網站和提供服務需要的資料，不會出售你的個人資料。
        </p>

        <H2>網站使用分析</H2>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Google Analytics 4</strong>：記錄匿名的瀏覽行為，例如看了哪些頁面、點了哪些按鈕、捲動到哪裡、停留多久，用來改善網站內容。我們不會把姓名、電話、Email、成績或作答內容送進 Google Analytics。
          </li>
          <li>
            <strong>Vercel Analytics</strong>：網站主機提供的造訪統計，只看整體流量與頁面效能。
          </li>
          {clarityOn && (
            <li>
              <strong>Microsoft Clarity</strong>：產生匿名的點擊熱點圖、捲動熱圖與瀏覽錄影，讓我們看出哪些地方不好用。輸入框內容一律遮蔽不記錄，科系測驗、級分換算與電子報訂閱區塊也另外設定遮蔽。資料由 Microsoft 處理，詳見 Microsoft 隱私權聲明。
            </li>
          )}
        </ul>
        <p className="mt-3">
          這些工具會使用 Cookie 或類似技術。你可以在瀏覽器設定封鎖或刪除 Cookie，網站的主要功能仍可使用。
        </p>

        <H2>電子報訂閱</H2>
        <p>
          訂閱電子報時，我們會保存你填寫的 Email、身分（學生或家長）、年級與訂閱來源頁面，只用來寄送電子報與升學資訊。想取消訂閱，來信或在官方 LINE 告訴我們即可。
        </p>

        <H2>科系測驗、級分換算與互動工具</H2>
        <p>
          科系羅盤測驗、級分換算與互動圖解都在你的瀏覽器裡計算。測驗填寫的成績只暫存在目前的瀏覽器分頁，關閉分頁後就清除，不會傳到我們的伺服器；你自己分享結果連結時除外。
        </p>

        <H2>外部服務</H2>
        <p>
          官網上的 LINE 官方帳號、綠界付款、蝦皮賣場、YouTube 影片、Instagram 影片與 Google 表單都由各服務自行處理資料，請參考各服務的隱私權政策。
        </p>

        <H2>聯絡我們</H2>
        <p>
          對本說明或你的資料有任何問題，請來信 <a href="mailto:timy@minghuiedu.com" className="underline">timy@minghuiedu.com</a>，或在明慧教育官方 LINE（@minghuiedu）留言。
        </p>
      </div>
    </div>
  );
}
