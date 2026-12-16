import type { Metadata } from 'next';
import Link from 'next/link';
import { sanityClient } from '@/lib/sanity/client';
import { NOTE_BUNDLES, lineMessageUrl } from '@/lib/noteBundles';
import PurchaseEvent from './PurchaseEvent';

export const metadata: Metadata = {
  title: '付款完成｜到 LINE 領筆記',
  robots: { index: false, follow: false },
};

type Item = { id: string; name: string; price: number | null };

/** item 可以是筆記 slug（biology_note）或合購 id（science_bundle） */
async function findItem(item: string | undefined): Promise<Item | null> {
  if (!item || !/^[a-z0-9_]{2,40}$/.test(item)) return null;
  const bundle = NOTE_BUNDLES.find((b) => b.id === item);
  if (bundle) return { id: bundle.id, name: bundle.name, price: bundle.price };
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
        <p className="text-xs font-semibold tracking-[0.15em] mb-3" style={{ color: 'var(--accent-light)' }}>付款完成</p>
        <h1 className="font-display font-bold leading-[1.25] mb-4" style={{ color: '#fff', fontSize: 'clamp(1.8rem, 5vw, 2.6rem)' }}>
          謝謝你的購買
        </h1>
        {found && (
          <p className="text-lg mb-2" style={{ color: 'var(--accent-light)' }}>{found.name}</p>
        )}
        <p className="leading-relaxed mb-8" style={{ color: 'rgba(255,255,255,0.75)' }}>
          最後一步：到明慧官方 LINE 輸入「已付款」，告訴我們付款人姓名或訂單編號、買了哪一本、要收檔案的 Email，一天內寄出 PDF。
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
          用超商代碼或 ATM 的話，要繳費完成才算付款成功。
          <br />
          LINE 打不開時，搜尋 @minghuiedu 加好友再輸入「已付款」。
        </p>
        <Link href="/notes" className="inline-block mt-8 text-sm underline underline-offset-4" style={{ color: 'rgba(255,255,255,0.7)' }}>
          回筆記商城
        </Link>
        {found && found.price != null && <PurchaseEvent itemId={found.id} itemName={found.name} value={found.price} />}
      </div>
    </section>
  );
}
