import { TrackedInternalLink } from '@/components/ui/TrackedLink';

/** 116 學測第一天（台北時間） */
const EXAM_DAY = '2027-01-22';
/** 這天之後整條不顯示 */
const HIDE_AFTER = '2027-03-01';

type Phase = {
  /** 這個階段的最後一天（含），台北日期 */
  until: string;
  title: string;
  tip: string;
  links: { href: string; label: string }[];
};

const PHASES: Phase[] = [
  {
    until: '2026-12-13',
    title: '排好最後六週的週表',
    tip: '先決定每天寫哪一科的歷屆，模考卷穿插在週末，訂正時間要排進表裡。',
    links: [
      { href: '/articles/gsat-past-papers-vs-mock-exams', label: '歷屆和模考先寫哪個' },
      { href: '/articles/gsat-last-60-days-plan', label: '最後 60 天怎麼分配' },
    ],
  },
  {
    until: '2026-12-20',
    title: '先救最弱的一科',
    tip: '弱科拉一級分的成本最低，從五年都考的章節下手，冷門章節先放。',
    links: [
      { href: '/articles/gsat-math-comeback', label: '數學最後兩個月怎麼救' },
      { href: '/articles/gsat-science-level-up', label: '自然從 13 級衝 15 級' },
    ],
  },
  {
    until: '2026-12-27',
    title: '作文開始限時手寫',
    tip: '英文作文和國寫都要計時寫完整篇，寫完對照評分標準自己打分。',
    links: [
      { href: '/articles/gsat-english-essay-speed', label: '英文作文寫太慢怎麼辦' },
      { href: '/articles/gsat-chinese-writing-guide', label: '國寫 90 分鐘時間分配' },
    ],
  },
  {
    until: '2027-01-03',
    title: '模考後訂正，看懂分數',
    tip: '分數起伏先看是考卷變難還是自己退步，多選題的扣分規則也要算清楚。',
    links: [
      { href: '/articles/gsat-mock-exam-score-drop', label: '模考忽高忽低怎麼判斷' },
      { href: '/articles/gsat-multiple-choice-scoring', label: '多選題扣分怎麼算' },
    ],
  },
  {
    until: '2027-01-10',
    title: '回頭刷錯題與高頻單字',
    tip: '這週少寫新題，把錯題本和五年高頻單字各過一輪。',
    links: [
      { href: '/articles/gsat-english-vocabulary-guide', label: '五年考題先背這些字' },
      { href: '/articles/gsat-past-papers-download', label: '歷屆試題與答案下載' },
    ],
  },
  {
    until: '2027-01-21',
    title: '調作息，確認考場規則',
    tip: '起床時間對齊考試時間，准考證、文具和考場規則提前確認。',
    links: [
      { href: '/articles/gsat-final-week', label: '學測前一週清單' },
      { href: '/articles/gsat-exam-day-rules', label: '考場規則與入場時間' },
    ],
  },
  {
    until: '2027-01-24',
    title: '考試進行中',
    tip: '考完一科就放下，不在考場外對答案，休息時間看下一科的重點。',
    links: [
      { href: '/articles/gsat-exam-day-rules', label: '考場規則與入場時間' },
      { href: '/gsat-answers', label: '學測對答案與級分換算' },
    ],
  },
  {
    until: '2027-02-28',
    title: '對答案、估級分、等成績',
    tip: '大考中心公布答案後先估級分，再開始看科系與備審。',
    links: [
      { href: '/gsat-answers', label: '學測對答案與級分換算' },
      { href: '/articles/gsat-score-release', label: '成績公布時間與複查' },
    ],
  },
];

function taipeiToday(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date());
}

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

/** 首頁學測倒數條（伺服器端算日期，首頁 revalidate 會自動更新） */
export default function ExamCountdown() {
  const today = taipeiToday();
  if (today > HIDE_AFTER) return null;
  const phase = PHASES.find((p) => today <= p.until);
  if (!phase) return null;
  const days = daysBetween(today, EXAM_DAY);

  return (
    <div
      className="mb-8 md:mb-10 grid gap-3 p-4 md:p-6 lg:px-10 md:grid-cols-[auto_1fr] lg:grid-cols-[auto_1fr_auto] md:items-center md:gap-x-10"
      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)' }}
    >
      <div className="flex items-baseline gap-2">
        {days > 0 ? (
          <>
            <span className="text-sm md:text-base font-semibold" style={{ color: 'rgba(255,255,255,0.75)' }}>距離 116 學測</span>
            <span className="font-display font-bold leading-none text-[2.75rem] md:text-[3.75rem]" style={{ color: 'var(--accent)' }}>{days}</span>
            <span className="text-sm md:text-base font-semibold" style={{ color: 'rgba(255,255,255,0.75)' }}>天</span>
          </>
        ) : (
          <span className="font-display font-bold text-2xl md:text-3xl" style={{ color: '#fff' }}>
            {days >= -2 ? '116 學測進行中' : '116 學測已結束'}
          </span>
        )}
      </div>
      <div className="md:pl-10 md:border-l" style={{ borderColor: 'rgba(255,255,255,0.12)' }}>
        <div className="text-xs md:text-sm tracking-wide mb-1" style={{ color: 'var(--accent-light)' }}>這週該做什麼</div>
        <div className="font-display font-bold text-lg md:text-2xl mb-2 md:mb-1" style={{ color: '#fff' }}>{phase.title}</div>
        <p className="hidden md:block text-base leading-relaxed" style={{ color: 'rgba(255,255,255,0.6)' }}>{phase.tip}</p>
      </div>
      <div className="flex flex-wrap gap-2 md:col-start-2 lg:col-start-auto md:pl-10 lg:pl-0 lg:flex-col lg:items-stretch">
        {phase.links.map((l, i) => (
          <TrackedInternalLink
            key={l.href + l.label}
            href={l.href}
            ga={{ event: 'home_cta_click', location: 'home_exam_countdown', name: l.label }}
            className={`text-sm md:text-base font-semibold px-4 py-2 ${i > 0 ? 'hidden md:inline-block' : ''}`}
            style={{ color: '#fff', border: '1px solid rgba(255,255,255,0.3)' }}
          >
            {l.label} →
          </TrackedInternalLink>
        ))}
      </div>
    </div>
  );
}
