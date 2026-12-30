import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

type Action = { label: string; href: string; item: string; style: 'primary' | 'secondary' | 'line' };
type ActionBlock = { eyebrow: string; title: string; desc: string; actions: Action[] };
/** front：第一個大標題之前；mid：文字開頭等於 before 的大標題之前（找不到就不顯示） */
export type ArticleActionPlan = { front: ActionBlock; mid?: ActionBlock & { before: string } };

const LINE_URL = 'https://lin.ee/OPD3JbH';
const FREE_115 = {
  a: { label: '數A 免費下載', href: 'https://drive.google.com/file/d/1j6sKExv_LGw2iEd0vxdc-Jdsuvf39pEW/view', item: 'free_115_matha' },
  b: { label: '數B 免費下載', href: 'https://drive.google.com/file/d/1SAy7hHViOTPx-nadpVim3rwQOtX3m4Yt/view', item: 'free_115_mathb' },
};
const PAID_5YR = {
  a: { label: '看數A 五年真題拆解', href: '/notes/gsat_matha_5yr', item: 'gsat_matha_5yr' },
  b: { label: '看數B 五年真題拆解', href: '/notes/gsat_mathb_5yr', item: 'gsat_mathb_5yr' },
};
const QUIZ: Action = { label: '先做科系測驗', href: '/major-quiz', item: 'major-quiz', style: 'primary' };

/** 115 免費整冊：文章是哪一科，那一科的按鈕就排前面 */
function free115(first: 'a' | 'b'): ActionBlock {
  const second = first === 'a' ? 'b' : 'a';
  return {
    eyebrow: '免費下載',
    title: '115 學測數學真題拆解，整冊免費',
    desc: '20 題逐題寫解題路線，選擇題每個選項逐一看，附大考中心答對率。PDF 點開就能看。',
    actions: [
      { ...FREE_115[first], style: 'primary' },
      { ...FREE_115[second], style: 'secondary' },
    ],
  };
}

/** 指定文章的前段與文中按鈕（2026-12-25）；有設定的文章，前段推薦卡由這裡取代 */
export function getArticleActions(slug: string): ArticleActionPlan | null {
  if (slug === 'star-plan-guide') {
    return {
      front: {
        eyebrow: '免費科系測驗',
        title: '不知道選哪個校系？',
        desc: '約 3 分鐘，看看 18 個學群裡你比較適合哪幾個。',
        actions: [QUIZ, { label: '加 LINE 問升學問題', href: LINE_URL, item: 'line', style: 'line' }],
      },
      mid: {
        before: '今天可以先做的三件事',
        eyebrow: '免費科系測驗',
        title: '還不確定想讀什麼？',
        desc: '先用科系測驗找出有興趣的學群，再回來排候選校系。',
        actions: [QUIZ],
      },
    };
  }
  if (slug === 'gsat-score-standards') {
    return {
      front: {
        eyebrow: '免費落點工具',
        title: '你的級分過得了哪些校系的檢定？',
        desc: '填入學測或模考級分，比對 40 所大學 115 學年度個人申請的檢定標準與第一階段門檻。',
        actions: [{ label: '填級分，看校系落點', href: '/gsat-check', item: 'gsat-check', style: 'primary' }],
      },
    };
  }
  if (slug === 'gsat-math-topic-ranking') {
    return {
      front: free115('a'),
      mid: {
        before: '各年度詳解看哪裡',
        eyebrow: '五年完整版',
        title: '111～115 每一題的完整拆解',
        desc: '數A、數B 各 100 題，PDF 電子檔，可以先看目錄和內頁。',
        actions: [{ ...PAID_5YR.a, style: 'primary' }, { ...PAID_5YR.b, style: 'secondary' }],
      },
    };
  }
  const solution = slug.match(/^gsat-11[1-5]-math-([ab])-solutions$/);
  if (solution) {
    const subject = solution[1] as 'a' | 'b';
    return {
      front: free115(subject),
      mid: {
        before: '怎麼用這份詳解複習',
        eyebrow: '五年完整版',
        title: `學測數學${subject.toUpperCase()} 五年真題拆解`,
        desc: '111～115 共 100 題，每一題都有完整詳解，PDF 電子檔，可以先看目錄和內頁。',
        actions: [{ ...PAID_5YR[subject], style: 'primary' }],
      },
    };
  }
  return null;
}

/** 前段免費按鈕下方另放購買連結的文章 → 筆記 slug；書名、價格與綠界連結都從後台帶 */
export const ARTICLE_BUY_NOTES: Record<string, { note: string; label: string }> = {
  'gsat-115-math-b-solutions': { note: 'gsat_mathb_5yr', label: '數B 五年真題拆解（111～115）' },
};
export type ArticleBuy = { label: string; title: string; price: number; href: string };

/* eslint-disable-next-line @typescript-eslint/no-explicit-any */
export function splitForActions(body: any[], before?: string): { intro: any[]; middle: any[]; rest: any[] } {
  const isH2 = (b: { _type?: string; style?: string }) => b?._type === 'block' && b.style === 'h2';
  const text = (b: { children?: { text?: string }[] }) => (b?.children ?? []).map((c) => c?.text ?? '').join('').trim();
  const blocks = body ?? [];
  const front = Math.max(1, blocks.findIndex(isH2));
  const mid = before ? blocks.findIndex((b, i) => i > front && isH2(b) && text(b).startsWith(before)) : -1;
  return mid < 0
    ? { intro: blocks.slice(0, front), middle: blocks.slice(front), rest: [] }
    : { intro: blocks.slice(0, front), middle: blocks.slice(front, mid), rest: blocks.slice(mid) };
}

/** 文章按鈕區塊。GA4 送 article_cta_click（LINE 另送 line_click），cta_location：前段 article_top、文中 article_mid */
export function ArticleActions({ block, location, slug, buy }: { block: ActionBlock; location: 'article_top' | 'article_mid'; slug: string; buy?: ArticleBuy | null }) {
  return (
    <div
      className="not-prose my-8 p-5 sm:p-6"
      style={{ background: 'var(--cream)', border: '1px solid var(--border)', borderLeft: '4px solid var(--accent)' }}
    >
      <p className="text-xs font-semibold mb-1" style={{ color: 'var(--accent)' }}>{block.eyebrow}</p>
      <p className="font-bold text-lg leading-snug mb-1" style={{ color: 'var(--navy)' }}>{block.title}</p>
      <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--muted)' }}>{block.desc}</p>
      <div className="flex flex-col sm:flex-row gap-3">
        {block.actions.map((a) => {
          const props = {
            'data-track': 'article_cta_click',
            'data-cta-location': location,
            'data-item-name': a.item,
            'data-content-id': slug,
            className: `${a.style === 'primary' ? 'hero-cta-primary ' : ''}inline-flex items-center justify-center gap-1 px-5 py-3 text-sm font-semibold`,
            style:
              a.style === 'line'
                ? { background: '#06C755', color: '#fff', textDecoration: 'none' }
                : a.style === 'secondary'
                  ? { background: '#fff', color: 'var(--navy)', border: '1px solid var(--navy)', textDecoration: 'none' }
                  : { textDecoration: 'none' },
          };
          const inner = <>{a.label}<ChevronRight aria-hidden="true" size={15} /></>;
          return a.href.startsWith('/') ? (
            <Link key={a.item} href={a.href} {...props}>{inner}</Link>
          ) : (
            <a key={a.item} href={a.href} target="_blank" rel="noopener noreferrer" {...props}>{inner}</a>
          );
        })}
      </div>
      {buy && (
        <p className="mt-4 pt-4 text-sm leading-relaxed" style={{ borderTop: '1px solid var(--border)', color: 'var(--muted)' }}>
          想把五年的題目一次練完：
          <a
            href={buy.href}
            target="_blank"
            rel="noopener noreferrer"
            data-track="note_purchase_click"
            data-cta-location="article_solution_buy"
            data-item-name={buy.title}
            data-content-id={slug}
            className="inline-flex items-center gap-1 py-2 font-semibold underline underline-offset-4"
            style={{ color: 'var(--navy)' }}
          >
            {buy.label}NT$ {buy.price}
            <ChevronRight aria-hidden="true" size={15} />
          </a>
        </p>
      )}
    </div>
  );
}
