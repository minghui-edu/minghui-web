import type { Metadata } from 'next';
import { NewsletterSignup } from '@/components/NewsletterSignup';

export const metadata: Metadata = {
  title: '明慧學習電子報｜免費學測考點地圖，每週一封讀書方法',
  description:
    '訂閱明慧學習電子報，免費拿學測自然五年考點地圖、國寫九年考題地圖。每週四一封，講一個讀書方法或學測考點；家長另有升學資訊版。',
  openGraph: {
    title: '明慧學習電子報｜免費學測考點地圖',
    description: '填 Email 免費拿學測自然考點地圖、國寫考題地圖，之後每週一封讀書方法。',
    url: 'https://www.minghuiedu.com/newsletter',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  alternates: { canonical: 'https://www.minghuiedu.com/newsletter' },
};

const POINTS = [
  { t: '學生版', d: '每封一個讀書方法或學測考點，五分鐘讀得完。內容來自我們逐題整理的歷屆考題。' },
  { t: '家長版', d: '升學時程、考試制度的變化，還有在家怎麼陪孩子準備，不用自己到處找。' },
  { t: '每週四晚上一封', d: '不會天天寄。每封信最下面都有取消訂閱，按一次就停。' },
];

export default function NewsletterPage() {
  return (
    <div style={{ background: 'var(--surface)' }}>
      <section style={{ background: 'var(--navy)' }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
          <p className="text-xs font-semibold mb-3" style={{ color: 'var(--accent)' }}>免費・每週一封</p>
          <h1 className="font-display font-bold text-white leading-[1.3] mb-4" style={{ fontSize: 'clamp(1.75rem, 4.5vw, 2.5rem)' }}>
            明慧學習電子報
          </h1>
          <p className="text-base leading-relaxed" style={{ color: '#CBD5E1' }}>
            我們把近年學測考題一題一題整理過。訂閱就先送你兩份考點地圖，之後每週把整理出來的東西寄給你。
          </p>
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 grid gap-10">
        <NewsletterSignup source="newsletter_page" variant="page" />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {POINTS.map((p) => (
            <div key={p.t} className="p-5 bg-white" style={{ border: '1px solid var(--border)' }}>
              <p className="font-bold mb-1" style={{ color: 'var(--navy)' }}>{p.t}</p>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{p.d}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
