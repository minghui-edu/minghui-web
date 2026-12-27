import type { Metadata } from 'next';
import Link from 'next/link';
import { sanityClient } from '@/lib/sanity/client';
import { NOTE_BUNDLES, type NoteBundle } from '@/lib/noteBundles';

const inner = 'max-w-4xl mx-auto px-4 sm:px-6 lg:px-8';

export const revalidate = 86400;

export const metadata: Metadata = {
  title: '我該買哪本筆記？依你卡住的地方選',
  description: '學測、會考筆記選書表：英文作文寫不完、單字背不完、數學看不懂詳解、自然只弱一科，各對到一本，附價格與已買過的下一本建議。',
  alternates: { canonical: 'https://www.minghuiedu.com/which-note' },
};

type Pick = { when: string; slugs: string[]; why: string };

const GROUPS: { title: string; picks: Pick[] }[] = [
  {
    title: '學測英文、國文',
    picks: [
      { when: '英文作文不知道怎麼開頭，或 40 分鐘寫不完', slugs: ['english_note'], why: '照段落模板寫，附近年真題範文。' },
      { when: '英文作文用字一直重複', slugs: ['englishword_note'], why: '88 組替換詞，依五年真題出現頻率分級。' },
      { when: '單字背不完，只想先背最常考的', slugs: ['vocab337_note'], why: '五份學測真題統計，337 字依出現年數排序。' },
      { when: '還有時間，想分主題補單字', slugs: ['englishword_note2'], why: '908 字分 20 個主題，附搭配和例句。' },
      { when: '國寫沒有架構，寫到一半沒內容', slugs: ['chinese_note'], why: '20 組句庫，8 篇範文逐句拆解。' },
      { when: '國學常識、文學史常常搞混', slugs: ['chinese_knowledge_note'], why: '6 部 46 單元，依文體和時代整理。' },
    ],
  },
  {
    title: '學測數學',
    picks: [
      { when: '真題會卡住，看詳解也看不懂', slugs: ['gsat_matha_5yr', 'gsat_mathb_5yr'], why: '五年 100 題，一步一步寫解題路線。依你考的數A或數B選一本。' },
      { when: '會算，但多選常被扣分', slugs: ['math_strategy_note'], why: '多選題怎麼畫、哪些答案要重算，依五年真題答案統計。' },
    ],
  },
  {
    title: '學測自然、社會',
    picks: [
      { when: '自然只有一、兩科特別弱', slugs: ['biology_note', 'physics_note', 'chemistry_note', 'earth_science_note'], why: '挑最弱的那科就好，只整理五年考過的觀念。' },
      { when: '物理、化學觀念懂，題目不會解', slugs: ['gsat_physics_5yr', 'gsat_chemistry_5yr'], why: '五年真題逐題拆解，選擇題每個選項都看過。' },
      { when: '社會要補一科', slugs: ['civics_note', 'history_note', 'geography_note'], why: '考點、比較表和常見陷阱，依五年學測整理。' },
    ],
  },
  {
    title: '國中會考',
    picks: [
      { when: '理化題目一換情境就不會', slugs: ['huikao_physchem_note'], why: '六卷會考 162 題，每個觀念標出處題號。' },
      { when: '生物圖表題、實驗題常錯', slugs: ['huikao_biology_note'], why: '六卷會考 79 題，每節整理讀圖步驟。' },
      { when: '會考作文沒有素材', slugs: ['huikao_composition_note'], why: '十四年題目拆解，附句庫、素材卡和範文。' },
    ],
  },
  {
    title: '其他',
    picks: [
      { when: '準備分科數甲、數乙，或大一微積分先修', slugs: ['calculus_note'], why: '數甲、數乙分流整理。' },
      { when: '準備 AMC 8', slugs: ['amc8_note'], why: '四大專題，例題中英對照。' },
    ],
  },
];

type NextPick = { have: string; slugs?: string[]; href?: string; hrefLabel?: string; why: string };

const NEXT: NextPick[] = [
  { have: '英文作文筆記', slugs: ['englishword_note', 'vocab337_note'], why: '架構有了，接著補用字。只剩幾週就選 337 字那本。' },
  { have: '國寫筆記', slugs: ['english_note'], why: '兩科作文都能靠練寫進步，接著練英文作文。' },
  { have: '物理或化學精華筆記', slugs: ['gsat_physics_5yr', 'gsat_chemistry_5yr'], why: '觀念看完，換同一科的五年真題拆解練手。' },
  { have: '數A真題拆解', href: '/mock-exam', hrefLabel: '數學A模擬考', why: '歷屆寫完，用沒看過的題目計時練一回。' },
  { have: '會考理化筆記', slugs: ['huikao_biology_note'], why: '會考自然科，理化之後題數最多的是生物。' },
  { have: '會考生物筆記', slugs: ['huikao_physchem_note'], why: '五年會考自然科，理化占了一半以上的題目。' },
];

const money = (n: number) => `NT$ ${n.toLocaleString()}`;

export default async function WhichNotePage() {
  const rows: { title: string; slug: string; price?: number }[] = await sanityClient.fetch(
    `*[_type == "note" && defined(slug.current) && !(_id in path("drafts.**"))]{ title, "slug": slug.current, price }`,
  );
  const bySlug = new Map(rows.map((r) => [r.slug, r]));
  const shortName = (t: string) => t.split('｜')[0].trim();
  const science = NOTE_BUNDLES.find((b) => b.id === 'science_bundle')!;
  const social = NOTE_BUNDLES.find((b) => b.id === 'social_bundle')!;
  const priceOf = (b: NoteBundle) => bySlug.get(b.slugs[0])?.price ?? 0;

  const NoteLinks = ({ slugs, location }: { slugs: string[]; location: string }) => (
    <span className="flex flex-col gap-1">
      {slugs.map((s) => {
        const n = bySlug.get(s);
        if (!n) return null;
        return (
          <Link
            key={s}
            href={`/notes/${s}`}
            data-track="cta_click"
            data-cta-location={location}
            data-item-name={s}
            className="inline-flex flex-wrap items-baseline gap-x-2 py-1 font-semibold underline underline-offset-4"
            style={{ color: 'var(--navy)' }}
          >
            {shortName(n.title)}
            {n.price != null && <span className="font-normal no-underline" style={{ color: 'var(--muted)' }}>{money(n.price)}</span>}
          </Link>
        );
      })}
    </span>
  );

  return (
    <>
      <section className="py-12 md:py-16" style={{ background: 'var(--navy)' }}>
        <div className={inner}>
          <h1 className="font-display font-bold leading-[1.2] mb-4" style={{ color: '#fff', fontSize: 'clamp(1.9rem, 5vw, 2.8rem)' }}>
            我該買哪本筆記？
          </h1>
          <p className="text-base leading-relaxed max-w-2xl" style={{ color: 'rgba(255,255,255,0.75)' }}>
            找出跟你最像的那一句，從那一本開始。一次先買一本，讀完再決定下一本。
          </p>
          <p className="mt-5 text-sm flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/try" className="underline underline-offset-4" style={{ color: 'var(--accent-light)' }}>還沒決定，先免費試一題</Link>
            <a href="#next" className="underline underline-offset-4" style={{ color: 'var(--accent-light)' }}>已經買過，看下一本</a>
          </p>
        </div>
      </section>

      <section className="py-12" style={{ background: 'var(--cream)' }}>
        <div className={`${inner} space-y-12`}>
          {GROUPS.map((g) => (
            <div key={g.title}>
              <h2 className="font-display font-bold text-xl mb-3" style={{ color: 'var(--navy)' }}>{g.title}</h2>
              <ul className="bg-white" style={{ border: '1px solid var(--border)' }}>
                {g.picks.map((p, i) => (
                  <li key={p.when} className="grid gap-2 md:grid-cols-2 md:gap-8 p-5" style={{ borderTop: i ? '1px solid var(--border)' : undefined }}>
                    <div>
                      <p className="font-semibold leading-relaxed" style={{ color: 'var(--navy)' }}>{p.when}</p>
                      <p className="text-sm leading-relaxed mt-1" style={{ color: 'var(--muted)' }}>{p.why}</p>
                    </div>
                    <div className="text-sm"><NoteLinks slugs={p.slugs} location="which_note" /></div>
                  </li>
                ))}
              </ul>
              {g.title === '學測自然、社會' && (
                <p className="text-sm leading-relaxed mt-3" style={{ color: 'var(--muted)' }}>
                  要補三科以上自然，買<a href={science.url!} target="_blank" rel="noopener noreferrer" data-track="note_purchase_click" data-cta-location="which_note" data-item-name={science.id} className="underline underline-offset-4 font-semibold" style={{ color: 'var(--navy)' }}>四本合購 {money(science.price)}</a>
                  比較划算（單買三本是 {money(priceOf(science) * 3)}）。社會三科都要補，買<a href={social.url!} target="_blank" rel="noopener noreferrer" data-track="note_purchase_click" data-cta-location="which_note" data-item-name={social.id} className="underline underline-offset-4 font-semibold" style={{ color: 'var(--navy)' }}>三本合購 {money(social.price)}</a>
                  （單買三本是 {money(priceOf(social) * 3)}）。
                </p>
              )}
            </div>
          ))}

          <div id="next" className="scroll-mt-24">
            <h2 className="font-display font-bold text-xl mb-3" style={{ color: 'var(--navy)' }}>已經買過，下一本看什麼？</h2>
            <ul className="bg-white" style={{ border: '1px solid var(--border)' }}>
              {NEXT.map((p, i) => (
                <li key={p.have} className="grid gap-2 md:grid-cols-2 md:gap-8 p-5" style={{ borderTop: i ? '1px solid var(--border)' : undefined }}>
                  <div>
                    <p className="font-semibold" style={{ color: 'var(--navy)' }}>有{p.have}</p>
                    <p className="text-sm leading-relaxed mt-1" style={{ color: 'var(--muted)' }}>{p.why}</p>
                  </div>
                  <div className="text-sm">
                    {p.slugs && <NoteLinks slugs={p.slugs} location="which_note_next" />}
                    {p.href && (
                      <Link href={p.href} data-track="cta_click" data-cta-location="which_note_next" data-item-name={p.href} className="inline-flex py-1 font-semibold underline underline-offset-4" style={{ color: 'var(--navy)' }}>{p.hrefLabel}</Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
            想先不花錢，可以用<Link href="/tools" className="underline underline-offset-4" style={{ color: 'var(--navy)' }}>互動圖解</Link>和<Link href="/free-resources" className="underline underline-offset-4" style={{ color: 'var(--navy)' }}>免費資源</Link>。都是 PDF 電子檔，付款後一天內寄出，寄出後無法退款，建議先看試讀和目錄。
          </p>
        </div>
      </section>
    </>
  );
}
