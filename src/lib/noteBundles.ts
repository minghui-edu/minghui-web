/**
 * 筆記合購方案（2026-12-12 Timy 拍板：學測前不另外打折，合購價就是優惠）。
 * url 是綠界付款連結；還沒建好就留 null，頁面不會顯示該合購區塊。
 */
export type NoteBundle = {
  id: 'science_bundle' | 'social_bundle' | 'composition_bundle';
  name: string;
  category: string; // 對應筆記商城分類
  slugs: string[];
  price: number;
  url: string | null;
};

export const NOTE_BUNDLES: NoteBundle[] = [
  {
    id: 'science_bundle',
    name: '自然四本合購',
    category: '自然',
    slugs: ['biology_note', 'physics_note', 'chemistry_note', 'earth_science_note'],
    price: 999,
    url: 'https://p.ecpay.com.tw/D63326D',
  },
  {
    id: 'social_bundle',
    name: '社會三本合購',
    category: '社會',
    slugs: ['civics_note', 'history_note', 'geography_note'],
    price: 799,
    url: 'https://p.ecpay.com.tw/9D7BD7F',
  },
  {
    id: 'composition_bundle',
    name: '作文兩本合購',
    category: '作文',
    slugs: ['english_note', 'chinese_note'],
    price: 650,
    url: 'https://p.ecpay.com.tw/5693979',
  },
];

export function bundleForNote(slug: string) {
  return NOTE_BUNDLES.find((b) => b.url && b.slugs.includes(slug)) ?? null;
}

export function bundleForCategory(category: string) {
  return NOTE_BUNDLES.find((b) => b.url && b.category === category) ?? null;
}

export function lineMessageUrl(text: string) {
  return `https://line.me/R/oaMessage/%40minghuiedu/?${encodeURIComponent(text)}`;
}
