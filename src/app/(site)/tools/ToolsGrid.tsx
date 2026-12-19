'use client';

import Link from 'next/link';
import { useState } from 'react';
import { POPULAR_ORDER, POPULAR_TOP, popularRank } from '@/lib/tools/popular';

export type ToolCard = { slug: string; title: string; short: string; chapter: string; track: string; subject: string; book: string };

const SUBJECTS = ['數學', '物理', '化學', '生物', '地科'] as const;
/** 有分冊的科目才顯示冊別列 */
const BOOKS: Record<string, readonly string[]> = {
  數學: ['第一冊', '第二冊', '第三冊', '第四冊', '選修數甲上', '選修數甲下', '選修數乙上', '選修數乙下'],
  物理: ['基礎物理', '選修物理Ⅰ', '選修物理Ⅱ', '選修物理Ⅲ', '選修物理Ⅳ', '選修物理Ⅴ'],
  化學: ['基礎化學', '選修化學Ⅰ', '選修化學Ⅱ', '選修化學Ⅲ', '選修化學Ⅳ', '選修化學Ⅴ'],
  地科: ['基礎地球科學', '選修地球科學'],
  生物: ['基礎生物', '選修生物Ⅰ', '選修生物Ⅱ', '選修生物Ⅲ', '選修生物Ⅳ'],
};
/** 同一冊裡照課本章節排（順序同數學筆記） */
const CHAPTERS = ['數與式', '多項式函數', '指數與對數', '直線與圓', '三角比', '數列與級數', '數據分析', '排列組合', '三角函數', '指數與對數函數', '平面向量', '矩陣', '機率', '空間向量', '平面與直線', '空間概念', '圓錐曲線', '數列的極限', '函數的極限', '微分', '函數性質的判定', '積分', '隨機變數', '二項分布與幾何分布', '複數', '多項式方程式', '線性規劃', '宇宙與天文', '固體地球', '大氣與天氣', '海洋', '物體的運動', '物質與基本交互作用', '電磁現象', '波動與光', '量子現象', '平面運動', '牛頓運動定律', '圓周運動', '萬有引力', '動量與碰撞', '簡諧運動', '靜力平衡', '熱學', '波動', '聲波', '幾何光學', '物理光學', '電場', '電流與電路', '電流的磁效應與磁力', '電磁感應', '物質的組成', '原子結構與週期表', '化學反應', '酸鹼', '氧化還原', '氣體', '液體與溶液', '化學反應熱', '原子構造', '化學鍵與分子形狀', '反應速率', '化學平衡', '酸鹼平衡', '溶解平衡', '氧化還原與電化學', '有機化合物', '有機反應', '聚合物', '細胞', '細胞的能量', '遺傳', '分子遺傳', '演化', '生態', '植物的構造與功能', '植物的生殖與發育', '神經與肌肉', '循環', '內分泌與恆定', '免疫'];
const chapterRank = (c: string) => {
  const i = CHAPTERS.indexOf(c);
  return i < 0 ? CHAPTERS.length : i;
};

function Pill({ active, label, value, location, onClick, small }: { active: boolean; label: string; value: string; location: string; onClick: () => void; small?: boolean }) {
  return (
    <button
      type="button"
      data-track="filter_click"
      data-filter-value={value}
      data-cta-location={location}
      onClick={onClick}
      aria-pressed={active}
      className={`${small ? 'px-3 py-1 text-xs' : 'px-4 py-1.5 text-sm'} font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]`}
      style={
        small
          ? { background: active ? 'var(--navy)' : '#fff', color: active ? '#fff' : 'var(--navy)', border: `1px solid ${active ? 'var(--navy)' : 'var(--border)'}`, borderRadius: '9999px' }
          : { background: active ? 'var(--accent)' : 'transparent', color: active ? 'var(--navy)' : 'var(--muted)', border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`, borderRadius: '9999px' }
      }
    >
      {label}
    </button>
  );
}

export function ToolsGrid({ tools }: { tools: ToolCard[] }) {
  const [subject, setSubject] = useState<string>('all');
  const [book, setBook] = useState<string>('all');

  const choose = (s: string, b: string) => {
    setSubject(s);
    setBook(b);
  };

  const count = (s: string, b?: string) => tools.filter((t) => t.subject === s && (!b || t.book === b)).length;
  const shown = tools.filter((t) => (subject === 'all' || t.subject === subject) && (book === 'all' || t.book === book));
  const groupKey = (t: ToolCard) => `${t.subject}|${t.book}`;
  const order = (k: string) => {
    const [s, b] = k.split('|');
    return SUBJECTS.indexOf(s as (typeof SUBJECTS)[number]) * 10 + Math.max(0, (BOOKS[s] ?? []).indexOf(b));
  };
  const groups = Array.from(new Set(shown.map(groupKey))).sort((a, b) => order(a) - order(b));
  const popular = POPULAR_ORDER.map((s) => tools.find((t) => t.slug === s)).filter((t): t is ToolCard => !!t).slice(0, POPULAR_TOP);

  return (
    <>
      {popular.length > 0 && (
        <section data-section="popular_tools" aria-labelledby="popular-tools-heading">
          <h2 id="popular-tools-heading" className="font-display font-bold text-2xl mb-1" style={{ color: 'var(--navy)' }}>熱門互動圖解</h2>
          <p className="text-sm mb-4" style={{ color: 'var(--muted)' }}>大家玩最久的 {popular.length} 支，每月更新</p>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {popular.map((t, i) => (
              <li key={t.slug}>
                <Link href={`/tools/${t.slug}`} data-item-name={t.slug} className="flex h-full gap-4 rounded-2xl bg-white p-5 border-2 hover:shadow-md transition-shadow" style={{ borderColor: 'var(--accent)' }}>
                  <span className="font-display font-bold text-3xl leading-none" style={{ color: 'var(--accent)' }} aria-hidden="true">{i + 1}</span>
                  <span className="flex flex-col">
                    <span className="text-xs font-semibold mb-1" style={{ color: 'var(--muted)' }}>{t.subject}・{t.book}・{t.chapter}</span>
                    <span className="font-bold text-lg mb-2" style={{ color: 'var(--navy)' }}>{t.title}</span>
                    <span className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{t.short}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}
      <div className={`flex flex-wrap gap-2 ${BOOKS[subject] ? 'mb-4' : 'mb-2'}`} role="group" aria-label="依科目篩選互動圖解">
        <Pill active={subject === 'all'} label={`全部（${tools.length}）`} value="all" location="tools_subject" onClick={() => choose('all', 'all')} />
        {SUBJECTS.filter((s) => count(s) > 0).map((s) => (
          <Pill key={s} active={subject === s} label={`${s}（${count(s)}）`} value={s} location="tools_subject" onClick={() => choose(s, 'all')} />
        ))}
      </div>
      {BOOKS[subject] && (
        <div className="flex flex-wrap items-center gap-2 mb-2" role="group" aria-label={`依冊別篩選${subject}圖解`}>
          <span className="text-xs font-semibold mr-1" style={{ color: 'var(--muted)' }}>冊別</span>
          <Pill small active={book === 'all'} label="全部" value={`${subject}_all`} location="tools_book" onClick={() => choose(subject, 'all')} />
          {BOOKS[subject].filter((b) => count(subject, b) > 0).map((b) => (
            <Pill key={b} small active={book === b} label={`${b}（${count(subject, b)}）`} value={`${subject}_${b}`} location="tools_book" onClick={() => choose(subject, b)} />
          ))}
        </div>
      )}
      {groups.map((g) => {
        const [s, b] = g.split('|');
        const items = shown.filter((t) => groupKey(t) === g).sort((x, y) => popularRank(x.slug) - popularRank(y.slug) || chapterRank(x.chapter) - chapterRank(y.chapter));
        return (
          <div key={g}>
            <h2 className="font-display font-bold text-2xl mb-4" style={{ color: 'var(--navy)' }}>{s === '數學' ? `數學・${b}` : `${s}・${b}`}</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((t) => (
                <li key={t.slug}>
                  <Link href={`/tools/${t.slug}`} className="flex h-full flex-col rounded-2xl bg-white p-5 border hover:shadow-md transition-shadow" style={{ borderColor: 'var(--border)' }}>
                    <span className="text-xs font-semibold mb-1" style={{ color: 'var(--accent)' }}>{t.chapter}・{t.track}</span>
                    <span className="font-bold text-lg mb-2" style={{ color: 'var(--navy)' }}>{t.title}</span>
                    <span className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{t.short}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </>
  );
}
