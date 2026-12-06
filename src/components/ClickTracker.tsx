'use client';

import { useEffect } from 'react';
import { pageParams, track, type TrackParams } from '@/lib/analytics';

const LINE_HOST = /(^|\.)(lin\.ee|line\.me)$/;

function isLineLink(el: Element) {
  return el instanceof HTMLAnchorElement && LINE_HOST.test(el.hostname);
}

function defaultLocation(el: Element) {
  if (el.closest('#mobile-menu')) return 'mobile_menu';
  if (el.closest('footer')) return 'footer';
  if (el.closest('header')) return 'header';
  return 'page';
}

function itemText(el: HTMLElement) {
  const heading = el.querySelector<HTMLElement>('h2, h3, h4');
  return (el.getAttribute('aria-label') || heading?.innerText || el.innerText || '').replace(/\s+/g, ' ').replace(/^[\s·•|★→]+|[\s·•|★→]+$/g, '').slice(0, 80);
}

/**
 * 沒有 data-track 的連結，依位置自動判斷事件：
 * 頂部／手機選單 → nav_click；頁尾 → footer_click；外部網站 → outbound_click；
 * 文章列表的文章卡 → article_card_click；營隊列表的營隊卡 → camp_card_click；
 * 其他在 data-section 區塊裡的站內連結 → cta_click（cta_location＝區塊 id）
 */
function autoEvent(el: HTMLElement): { event: string; extra: TrackParams } | null {
  if (!(el instanceof HTMLAnchorElement) || !el.href) return null;
  const url = new URL(el.href, window.location.href);
  const path = window.location.pathname;
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  if (url.host !== window.location.host) {
    return { event: 'outbound_click', extra: { link_domain: url.hostname.replace(/^www\./, '') } };
  }
  if (el.closest('header') || el.closest('#mobile-menu')) return { event: 'nav_click', extra: {} };
  if (el.closest('footer')) return { event: 'footer_click', extra: {} };
  const [, section, slug] = url.pathname.split('/');
  if (path === '/articles' && section === 'articles' && slug) {
    return { event: 'article_card_click', extra: { content_id: decodeURIComponent(slug) } };
  }
  if (path === '/exploration' && section === 'exploration' && slug) {
    return { event: 'camp_card_click', extra: { content_id: decodeURIComponent(slug) } };
  }
  const block = el.closest<HTMLElement>('[data-section]')?.dataset.section;
  if (block) return { event: 'cta_click', extra: { cta_location: block } };
  return null;
}

/**
 * 全站點擊追蹤：在按鈕或連結加上 data-track="事件名稱" 就會送 GA4 事件。
 * 連到 LINE 的連結不用加，一律送 line_click；同時有 data-track 時兩個事件都送。
 * 沒有 data-track 的連結由 autoEvent 判斷（LINE 不另送 outbound_click）。
 */
export function ClickTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!(e.target instanceof Element)) return;
      const el = e.target.closest<HTMLElement>('a, button');
      if (!el) return;

      const { track: tagged, ctaLocation, itemName, itemCategory, contentId, lineKeyword, filterValue, previewPage } = el.dataset;
      const isLine = isLineLink(el);
      const auto = !tagged && !isLine ? autoEvent(el) : null;
      const event = tagged ?? auto?.event;
      if (!event && !isLine) return;

      const params: TrackParams = {
        ...pageParams(window.location.pathname),
        cta_location: ctaLocation ?? defaultLocation(el),
        item_name: itemName ?? itemText(el),
        ...(itemCategory && { item_category: itemCategory }),
        ...(contentId && { content_id: contentId }),
        ...(lineKeyword && { line_keyword: lineKeyword }),
        ...(filterValue && { filter_value: filterValue }),
        ...(previewPage && { preview_page: Number(previewPage) }),
        ...auto?.extra,
      };
      if (isLine) track('line_click', params);
      if (event && event !== 'line_click') track(event, params);
    };

    // capture：元件內有 stopPropagation 時也收得到
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return null;
}
