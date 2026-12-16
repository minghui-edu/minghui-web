'use client';

import { useEffect, useState } from 'react';

/** 第 1 回截止：2026-12-20 23:59（台北） */
const DEADLINE = new Date('2026-12-20T23:59:59+08:00').getTime();

/** 依使用者當下時間顯示截止狀態；伺服器端先顯示截止日 */
export default function DeadlineStatus() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => setNow(Date.now()), []);

  const closed = now !== null && now > DEADLINE;
  const daysLeft = now === null ? null : Math.ceil((DEADLINE - now) / 86400000);

  return (
    <div className="mt-6 flex flex-col items-start gap-2">
    <p
      className="inline-block px-4 py-2 text-sm font-semibold"
      style={closed
        ? { background: 'rgba(255,255,255,0.12)', color: '#fff' }
        : { background: 'var(--accent)', color: 'var(--navy)' }}
    >
      {closed
        ? '第 1 回已截止收件，12/22（二）寄送報告並公布前三名'
        : `12/20（日）23:59 截止寄回${daysLeft !== null && daysLeft > 0 ? `｜還剩 ${daysLeft} 天` : ''}`}
    </p>
    {!closed && (
      <p className="inline-block px-4 py-2 text-sm font-semibold" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff' }}>
        12/22（二）寄個人報告與完整詳解、公布成績與前三名
      </p>
    )}
    </div>
  );
}
