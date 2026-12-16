import type { Metadata } from 'next';
import Link from 'next/link';
import { sanityClient } from '@/lib/sanity/client';
import { NOTE_BUNDLES, lineMessageUrl } from '@/lib/noteBundles';
import ViewEvent from './ViewEvent';

export const metadata: Metadata = {
  title: '付款後到 LINE 領筆記',
  robots: { index: false, follow: false },
};

type Item = { id: string; name: string; price: number | null };

/** item 可以是筆記 slug（biology_note）或合購 id（science_bundle） */
async function findItem(item: string | undefined): Promise<Item | null> {
  if (!item || !/^[a-z0-9_]{2,40}$/.test(item)) return null;
  const bundle = NOTE_BUNDLES.find((b) => b.id === item);
  if (bundle) return { id: bundle.id, name: bundle.name, price: bundle.price };
  if (item === 'mock_full_set') return { id: item, name: '學測數學A模擬考 付費全套 8 份', price: 799 };
  const note: { title: string; price?: number } | null = await sanityClient.fetch(
    `*[_type == "note" && slug.current == $item && !(_id in path("drafts.**"))][0]{ title, price }`,
    { item },
  );
  return note ? { id: item, name: note.title, price: note.price ?? null } : null;
}

export default async function ThanksPage({ searchParams }: { searchParams: Promise<{ item?: string }> }) {
  const { item } = await searchParams;
  const found = await findItem(item);
  const lineHref = lineMessageUrl('已付款');

  return (
    <section className="relative overflow-hidden py-20 md:py-28" style={{ background: 'var(--navy)' }}>
      <div className="dot-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
      <div className="relative max-w-xl mx-auto px-4 sm:px-6 text-center">
        <p className="text-xs font-semibold tracking-[0.15em] mb-3" style={{ color: 'var(--accent-light)' }}>付款之後</p>
        <h1 className="font-display font-bold leading-[1.25] mb-4" style={{ color: '#fff', fontSize: 'clamp(1.8rem, 5vw, 2.6rem)' }}>
          付款完成的話，到 LINE 領筆記
        </h1>
        {found && (
          <p className="text-lg mb-2" style={{ color: 'var(--accent-light)' }}>{found.name}</p>
        )}
        <p className="leading-relaxed mb-8" style={{ color: 'rgba(255,255,255,0.75)' }}>
          到明慧官方 LINE 輸入「已付款」，告訴我們付款人姓名或訂單編號、買了哪一本、要收檔案的 Email，一天內寄出 PDF。
        </p>
        <a
          href={lineHref}
          target="_blank"
          rel="noopener noreferrer"
          data-track="thanks_line_click"
          data-cta-location="thanks"
          data-item-name={found?.id ?? 'unknown'}
          data-line-keyword="已付款"
          className="inline-flex items-center justify-center px-8 py-4 font-semibold text-white"
          style={{ background: '#06C755' }}
        >
          點這裡到 LINE 領筆記
        </a>
        <p className="text-xs mt-6 leading-relaxed" style={{ color: 'rgba(255,255,255,0.5)' }}>
          選超商代碼或 ATM 的話，要繳費完成才算付款成功。
          <br />
          LINE 打不開時，搜尋 @minghuiedu 加好友再輸入「已付款」。
        </p>
        <div className="mt-8 p-5 text-left text-sm leading-relaxed" style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.75)' }}>
          <p className="font-semibold mb-1" style={{ color: '#fff' }}>刷卡沒有成功？</p>
          <p>
            回到筆記頁重新付款，改選超商代碼或 ATM；或到{' '}
            <a
              href={lineMessageUrl('筆記')}
              target="_blank"
              rel="noopener noreferrer"
              data-track="line_click"
              data-cta-location="thanks_failed"
              data-item-name={found?.id ?? 'unknown'}
              data-line-keyword="筆記"
              className="underline underline-offset-2"
              style={{ color: '#fff' }}
            >
              LINE 輸入「筆記」
            </a>
            ，傳書名用匯款。用 FB、IG、LINE 開網頁刷卡容易失敗，建議改用瀏覽器開啟。
          </p>
        </div>
        <Link href="/notes" className="inline-block mt-8 text-sm underline underline-offset-4" style={{ color: 'rgba(255,255,255,0.7)' }}>
          回筆記商城
        </Link>
        <ViewEvent itemId={found?.id ?? 'unknown'} />
      </div>
    </section>
  );
}
