'use client';

import { useEffect, useState } from 'react';

/** 依台北時間算聯合模考狀態：開始前 3 天以上「準備開始」、3 天內「即將開始」、進行中、已結束 */
export default function PaperStatus({ start, end, always }: { start?: string; end?: string; always?: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => setNow(Date.now()), []);

  let label = always ?? '';
  let tone: 'on' | 'soon' | 'off' = 'on';
  if (!always && start && end) {
    const s = new Date(start).getTime();
    const e = new Date(end).getTime();
    const t = now ?? Date.now();
    if (t > e) { label = '已結束'; tone = 'off'; }
    else if (t >= s) { label = '進行中'; tone = 'on'; }
    else if (s - t <= 3 * 86400000) { label = '即將開始'; tone = 'soon'; }
    else { label = '準備開始'; tone = 'soon'; }
  }
  const style =
    tone === 'off' ? { background: '#ECEAE4', color: '#6B6B6B' }
    : tone === 'soon' ? { background: 'var(--accent)', color: 'var(--navy)' }
    : { background: '#1F6B4A', color: '#fff' };
  return <span suppressHydrationWarning className="text-xs font-semibold px-2 py-0.5 whitespace-nowrap" style={style}>{label}</span>;
}
