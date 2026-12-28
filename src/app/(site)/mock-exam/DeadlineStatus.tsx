'use client';

import { useEffect, useState } from 'react';

/** 第 3 次（考前衝刺卷）截止：2027-01-01 23:59（台北）；第 1、2 回已結束、前三名已公布 */
const DEADLINE3 = new Date('2027-01-01T23:59:59+08:00').getTime();

/** 依使用者當下時間顯示截止狀態；伺服器端先顯示截止日 */
export default function DeadlineStatus() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => setNow(Date.now()), []);

  const closed = now !== null && now > DEADLINE3;
  const daysLeft = now === null ? null : Math.ceil((DEADLINE3 - now) / 86400000);

  return (
    <div className="mt-2 flex flex-col items-start gap-2">
      <p
        className="inline-block px-4 py-2 text-sm font-semibold"
        style={closed
          ? { background: 'rgba(255,255,255,0.12)', color: '#fff' }
          : { background: 'var(--accent)', color: 'var(--navy)' }}
      >
        {closed
          ? '第 3 次已截止收件，1/3（日）寄報告、公布前三名'
          : `第 3 次 1/1（五）23:59 截止寄回${daysLeft !== null && daysLeft > 0 ? `｜還剩 ${daysLeft} 天` : ''}`}
      </p>
      <a href="#top3" className="text-sm font-semibold underline underline-offset-4" style={{ color: '#fff' }}>
        第 2 回前三名已公布
      </a>
    </div>
  );
}
