import type { Metadata } from 'next';
import Redirect from './Redirect';

/**
 * 電子報連結的計數跳轉頁：/go/vocab?utm_source=email&utm_medium=newsletter&utm_campaign=…
 * GA4 記一次 resource_open 後，自動打開雲端檔案。
 * 目的地寫死在這張表，不接受網址參數，避免被拿去轉址到別的網站。
 * 要加新連結就在表裡加一行。已經寄出去的代號不能刪，舊信會壞掉。
 */
const LINKS: Record<string, { name: string; url: string }> = {
  vocab: {
    name: '單字筆記試讀版',
    url: 'https://drive.google.com/file/d/1za6uP_1ByyAsU7mdz9zZkcd_8wRTRrLD/view?usp=sharing',
  },
  english: {
    name: '英文作文試讀版',
    url: 'https://drive.google.com/file/d/1qmes0SXCICnSc4kZVAGE4Vz9EPavAqam/view?usp=sharing',
  },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(LINKS).map((id) => ({ id }));
}

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return {
    title: LINKS[id].name,
    robots: { index: false, follow: false },
    alternates: { canonical: `https://www.minghuiedu.com/go/${id}` },
  };
}

export default async function GoPage({ params }: Props) {
  const { id } = await params;
  const { name, url } = LINKS[id];
  return (
    <main
      id="main-content"
      className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center"
      style={{ color: 'var(--navy)' }}
    >
      <p className="text-lg">正在打開{name}…</p>
      <a href={url} className="rounded border-2 px-6 py-3 font-bold" style={{ borderColor: 'var(--navy)' }}>
        沒有自動打開的話，點這裡
      </a>
      <Redirect id={id} name={name} url={url} />
    </main>
  );
}
