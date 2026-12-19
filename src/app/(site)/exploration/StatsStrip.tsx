'use client';

import { useState } from 'react';
import { CountUp } from '@/components/ui/CountUp';
import { track } from '@/lib/analytics';

export type Stat = {
  value: string;
  unit: string;
  label: string;
  /** 有名單的格子：滑鼠經過（手機點一下）展開學校名單 */
  list?: { key: string; title: string; names: string[] };
};

export default function StatsStrip({ stats }: { stats: Stat[] }) {
  const [active, setActive] = useState<string | null>(null);
  const current = stats.find((s) => s.list?.key === active)?.list;

  const open = (key: string) => {
    if (active !== key) track('stat_list_open', { cta_location: 'exploration_stats', item_name: key });
    setActive(key);
  };

  return (
    <div onMouseLeave={() => setActive(null)}>
      <div
        className="mt-16 pt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-px"
        style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}
      >
        {stats.map(({ value, unit, label, list }) => {
          const inner = (
            <>
              <div
                className="font-display font-bold leading-none mb-2 whitespace-nowrap"
                style={{ color: '#FFFFFF', fontSize: 'clamp(2.1rem, 4.2vw, 3.25rem)' }}
              >
                <CountUp value={value} />
                <span style={{ color: 'var(--accent)', fontSize: '0.5em' }}>{unit}</span>
              </div>
              <div className="text-xs sm:text-sm tracking-wide" style={{ color: 'rgba(255,255,255,0.6)' }}>
                {label}
                {list && (
                  <span className="ml-1 underline underline-offset-4 whitespace-nowrap" style={{ color: 'var(--accent-light)' }}>
                    看名單
                  </span>
                )}
              </div>
            </>
          );
          return list ? (
            <button
              key={label}
              type="button"
              onMouseEnter={() => open(list.key)}
              onFocus={() => open(list.key)}
              onClick={() => (active === list.key ? setActive(null) : open(list.key))}
              aria-expanded={active === list.key}
              className="py-6 pr-4 sm:pr-8 text-left cursor-pointer"
            >
              {inner}
            </button>
          ) : (
            <div key={label} className="py-6 pr-4 sm:pr-8" onMouseEnter={() => setActive(null)}>
              {inner}
            </div>
          );
        })}
      </div>

      {current && (
        <div
          className="mt-2 p-5 backdrop-blur-md"
          style={{ background: 'rgba(12,16,54,0.88)', border: '1px solid rgba(255,255,255,0.14)' }}
        >
          <div className="flex items-baseline justify-between gap-4 mb-3">
            <p className="text-sm font-semibold" style={{ color: 'var(--accent-light)' }}>
              {current.title}（{current.names.length} 所）
            </p>
            <button
              type="button"
              onClick={() => setActive(null)}
              className="text-xs shrink-0"
              style={{ color: 'rgba(255,255,255,0.5)' }}
            >
              收起
            </button>
          </div>
          <p
            className="text-xs sm:text-[13px] leading-loose max-h-56 overflow-y-auto"
            style={{ color: 'rgba(255,255,255,0.75)' }}
          >
            {current.names.join('・')}
          </p>
        </div>
      )}
    </div>
  );
}
