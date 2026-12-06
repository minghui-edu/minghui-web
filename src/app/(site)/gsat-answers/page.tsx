import type { Metadata } from 'next';
import { TrackedInternalLink, TrackedLink } from '@/components/ui/TrackedLink';
import FaqSection, { type FaqItem } from '@/components/ui/FaqSection';
import LevelCalculator from './LevelCalculator';
import { GSAT_SUBJECTS, levelFloor } from './gsatData';

const inner = 'max-w-5xl mx-auto px-4 sm:px-6 lg:px-8';
const URL = 'https://www.minghuiedu.com/gsat-answers';

export const metadata: Metadata = {
  title: '116 學測對答案與級分換算｜各科答案、原始分數換級分、級距對照',
  description:
    '116 學測各科選擇題答案在大考中心公布後整理於此，並提供原始分數換級分試算：輸入國文、英文、數學A、數學B、社會、自然的分數，用 115 學測級距估算級分。附級分計算方式與級距對照表。',
  keywords: ['116學測答案', '學測對答案', '學測級分換算', '學測級距', '學測原始分數換級分', '115學測級距'],
  openGraph: {
    title: '116 學測對答案與級分換算 | 明慧教育',
    description: '各科答案公布後整理，原始分數換級分即時試算。',
    url: URL,
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  alternates: { canonical: URL },
};

const FAQ: FaqItem[] = [
  {
    q: '學測級分怎麼算？',
    a: '大考中心先算出每科到考考生中，原得總分前百分之一考生的平均分數，除以 15 得到級距。原始分數 0 分為 0 級分，超過 (n-1)×級距且不超過 n×級距就是 n 級分，最高 15 級分。',
  },
  {
    q: '116 學測的級距什麼時候公布？',
    a: '級距和成績一起公布。成績公布前只能用前一年的級距估算，這頁的換算工具使用 115 學測級距。',
  },
  {
    q: '自己對答案算出的分數準嗎？',
    a: '選擇題可以對得很準，非選擇題和國寫、英文作文要等閱卷，只能自己估。建議非選題用保守分數估，避免高估級分影響選填判斷。',
  },
  {
    q: '社會和自然的滿分不是 100 分？',
    a: '對。社會卷面滿分 144 分，自然卷面滿分 128 分，所以級距也比較大。換算工具會依科目自動套用。',
  },
];

function AnswerBlock({ name, answers }: { name: string; answers: string }) {
  const list = answers.trim() ? answers.trim().split(/\s+/) : [];
  return (
    <div className="rounded-2xl bg-white p-5 border" style={{ borderColor: 'var(--border)' }}>
      <div className="font-bold text-lg mb-3" style={{ color: 'var(--navy)' }}>{name}</div>
      {list.length === 0 ? (
        <p className="text-sm" style={{ color: 'var(--muted)' }}>大考中心公布後更新</p>
      ) : (
        <ol className="grid grid-cols-5 sm:grid-cols-10 gap-1 text-sm">
          {list.map((a, i) => (
            <li key={i} className="flex flex-col items-center py-1 border" style={{ borderColor: 'var(--border)' }}>
              <span className="text-[10px]" style={{ color: 'var(--muted)' }}>{i + 1}</span>
              <span className="font-semibold" style={{ color: 'var(--navy)' }}>{a}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default function GsatAnswersPage() {
  const anyPublished = GSAT_SUBJECTS.some((s) => s.answers116.trim());
  return (
    <div>
      <section className="relative overflow-hidden py-16" style={{ background: 'var(--navy)' }}>
        <div className="dot-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className={`relative ${inner}`}>
          <p className="text-xs font-semibold tracking-[0.15em] mb-3" style={{ color: 'var(--accent-light)' }}>116 學測・2027/1/22–1/24</p>
          <h1 className="font-display font-bold leading-[1.2] mb-4" style={{ color: '#fff', fontSize: 'clamp(1.9rem, 5vw, 3rem)' }}>
            116 學測對答案與級分換算
          </h1>
          <p className="text-lg leading-relaxed max-w-2xl" style={{ color: 'rgba(255,255,255,0.65)' }}>
            各科選擇題答案在大考中心公布後整理在這裡。先對答案算出原始分數，再用下面的工具換成級分。
          </p>
        </div>
      </section>

      <section style={{ background: 'var(--cream)' }}>
        <div className={`${inner} py-12`}>
          <h2 className="font-display font-bold text-2xl mb-2" style={{ color: 'var(--navy)' }}>原始分數換級分</h2>
          <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>選科目、輸入原始分數，馬上看到估算級分。</p>
          <div data-clarity-mask="true"><LevelCalculator /></div>
        </div>
      </section>

      <section id="answers" style={{ background: 'var(--surface)' }}>
        <div className={`${inner} py-12`}>
          <h2 className="font-display font-bold text-2xl mb-2" style={{ color: 'var(--navy)' }}>116 學測各科答案</h2>
          <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>
            {anyPublished
              ? '以下為大考中心公布的選擇題答案，非選擇題請以大考中心公告的評分原則為準。'
              : '考試結束、大考中心公布答案後會整理在這裡。想第一時間收到通知，可以先加入明慧教育官方 LINE。'}
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {GSAT_SUBJECTS.map((s) => (
              <AnswerBlock key={s.key} name={s.name} answers={s.answers116} />
            ))}
          </div>
        </div>
      </section>

      <section style={{ background: 'var(--cream)' }}>
        <div className={`${inner} py-12`}>
          <h2 className="font-display font-bold text-2xl mb-2" style={{ color: 'var(--navy)' }}>115 學測級距與 15 級分門檻</h2>
          <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>資料來源：大學入學考試中心 115 學年度學測原得總分與級分對照表。</p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm bg-white border" style={{ borderColor: 'var(--border)' }}>
              <thead>
                <tr style={{ background: 'var(--navy)', color: '#fff' }}>
                  <th className="px-4 py-2 text-left">科目</th>
                  <th className="px-4 py-2 text-right">卷面滿分</th>
                  <th className="px-4 py-2 text-right">115 級距</th>
                  <th className="px-4 py-2 text-right">15 級分（超過）</th>
                  <th className="px-4 py-2 text-right">12 級分（超過）</th>
                  <th className="px-4 py-2 text-right">10 級分（超過）</th>
                </tr>
              </thead>
              <tbody>
                {GSAT_SUBJECTS.map((s) => (
                  <tr key={s.key} className="border-t" style={{ borderColor: 'var(--border)' }}>
                    <td className="px-4 py-2 font-semibold" style={{ color: 'var(--navy)' }}>{s.name}</td>
                    <td className="px-4 py-2 text-right">{s.full}</td>
                    <td className="px-4 py-2 text-right">{s.step115}</td>
                    <td className="px-4 py-2 text-right">{levelFloor(15, s.step115)}</td>
                    <td className="px-4 py-2 text-right">{levelFloor(12, s.step115)}</td>
                    <td className="px-4 py-2 text-right">{levelFloor(10, s.step115)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section style={{ background: 'var(--surface)' }}>
        <div className={`${inner} py-12`}>
          <h2 className="font-display font-bold text-2xl mb-6" style={{ color: 'var(--navy)' }}>對完答案，接下來做什麼</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <TrackedInternalLink
              href="/major-quiz"
              ga={{ event: 'gsat_answers_cta', location: 'gsat_answers_next', name: '科系羅盤' }}
              className="flex flex-col rounded-2xl bg-white p-5 border hover:shadow-md transition-shadow"
              style={{ borderColor: 'var(--border)' }}
            >
              <span className="font-bold text-lg mb-2" style={{ color: 'var(--navy)' }}>科系羅盤免費測驗</span>
              <span className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>有了級分，再看 18 個學群裡哪幾個最適合你。</span>
            </TrackedInternalLink>
            <TrackedInternalLink
              href="/exploration"
              ga={{ event: 'gsat_answers_cta', location: 'gsat_answers_next', name: '科系營隊' }}
              className="flex flex-col rounded-2xl bg-white p-5 border hover:shadow-md transition-shadow"
              style={{ borderColor: 'var(--border)' }}
            >
              <span className="font-bold text-lg mb-2" style={{ color: 'var(--navy)' }}>科系探索營隊</span>
              <span className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>選系前先聽台大學長姐講科系實際在學什麼。</span>
            </TrackedInternalLink>
            <TrackedLink
              href="https://line.me/R/oaMessage/%40minghuiedu/?%E6%95%B8%E5%AD%B8%E8%AB%96%E6%96%87"
              target="_blank"
              rel="noopener noreferrer"
              ga={{ event: 'line_click', location: 'gsat_answers_next', name: '數學論文' }}
              className="flex flex-col rounded-2xl bg-white p-5 border hover:shadow-md transition-shadow"
              style={{ borderColor: 'var(--border)' }}
            >
              <span className="font-bold text-lg mb-2" style={{ color: 'var(--navy)' }}>歷屆數學答案分布論文</span>
              <span className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>加 LINE 傳「數學論文」免費領，看歷屆答案怎麼分布。</span>
            </TrackedLink>
          </div>
          <p className="text-sm mt-6" style={{ color: 'var(--muted)' }}>
            延伸閱讀：
            <TrackedInternalLink href="/articles/gsat-score-release" ga={{ event: 'gsat_answers_cta', location: 'gsat_answers_read', name: '成績公布' }} className="underline mx-1" style={{ color: 'var(--navy)' }}>116 學測成績公布時間與複查</TrackedInternalLink>
            、
            <TrackedInternalLink href="/articles/gsat-multiple-choice-scoring" ga={{ event: 'gsat_answers_cta', location: 'gsat_answers_read', name: '多選計分' }} className="underline mx-1" style={{ color: 'var(--navy)' }}>多選題扣分怎麼算</TrackedInternalLink>
            、
            <TrackedInternalLink href="/free-resources" ga={{ event: 'gsat_answers_cta', location: 'gsat_answers_read', name: '免費資源' }} className="underline mx-1" style={{ color: 'var(--navy)' }}>學測免費資源</TrackedInternalLink>
          </p>
        </div>
      </section>

      <FaqSection items={FAQ} />
    </div>
  );
}
