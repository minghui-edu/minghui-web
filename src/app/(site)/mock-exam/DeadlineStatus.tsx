'use client';

import { useEffect, useState } from 'react';

/** 第 2 回截止：2026-12-27 23:59（台北）；第 1 回已結束、前三名已公布 */
const DEADLINE2 = new Date('2026-12-27T23:59:59+08:00').getTime();

/** 依使用者當下時間顯示截止狀態；伺服器端先顯示截止日 */
export default function DeadlineStatus() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => setNow(Date.now()), []);

  const closed = now !== null && now > DEADLINE2;
  const daysLeft = now === null ? null : Math.ceil((DEADLINE2 - now) / 86400000);

  return (
    <div className="mt-2 flex flex-col items-start gap-2">
      <p
        className="inline-block px-4 py-2 text-sm font-semibold"
        style={closed
          ? { background: 'rgba(255,255,255,0.12)', color: '#fff' }
          : { background: 'var(--accent)', color: 'var(--navy)' }}
      >
        {closed
          ? '第 2 回已截止收件，12/29（二）寄報告、公布前三名'
          : `第 2 回 12/27（日）23:59 截止寄回${daysLeft !== null && daysLeft > 0 ? `｜還剩 ${daysLeft} 天` : ''}`}
      </p>
      <a href="#top3" className="text-sm font-semibold underline underline-offset-4" style={{ color: '#fff' }}>
        第 1 回前三名已公布
      </a>
    </div>
  );
}
