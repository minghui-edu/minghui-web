'use client';

import { useEffect, useState } from 'react';

/** 116 學測第一節（數學 A）開考：2027/1/22 09:20 台北時間 */
const TARGET = Date.parse('2027-01-22T09:20:00+08:00');

const pad = (n: number) => String(n).padStart(2, '0');

/** 每秒跳動的倒數：天、時、分、秒。伺服器先用 fallbackDays 顯示天數，載入後才開始跳秒 */
export default function LiveCountdown({ fallbackDays }: { fallbackDays: number }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  const left = now === null ? null : Math.max(0, TARGET - now);
  const days = left === null ? fallbackDays : Math.floor(left / 86_400_000);
  const parts =
    left === null
      ? null
      : [
          [Math.floor(left / 3_600_000) % 24, '時'],
          [Math.floor(left / 60_000) % 60, '分'],
          [Math.floor(left / 1000) % 60, '秒'],
        ] as const;

  const unit = 'text-sm md:text-base font-semibold';
  const unitStyle = { color: 'rgba(255,255,255,0.75)' };

  return (
    <div>
      <div className={`${unit} mb-1`} style={unitStyle}>距離 116 學測開考</div>
      <div className="flex items-baseline gap-1.5 md:gap-2 flex-wrap" style={{ fontVariantNumeric: 'tabular-nums' }} aria-live="off">
        <span className="font-display font-bold leading-none text-[2.75rem] md:text-[3.75rem]" style={{ color: 'var(--accent)' }}>{days}</span>
        <span className={unit} style={unitStyle}>天</span>
        {parts?.map(([v, u]) => (
          <span key={u} className="flex items-baseline gap-1">
            <span className="font-display font-bold leading-none text-[1.6rem] md:text-[2.25rem]" style={{ color: '#fff' }}>{pad(v)}</span>
            <span className={unit} style={unitStyle}>{u}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
