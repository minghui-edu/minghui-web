'use client';

import { useState } from 'react';
import { GSAT_SUBJECTS, levelFloor, toLevel } from './gsatData';

export default function LevelCalculator() {
  const [key, setKey] = useState(GSAT_SUBJECTS[0].key);
  const [raw, setRaw] = useState('');
  const subject = GSAT_SUBJECTS.find((s) => s.key === key) ?? GSAT_SUBJECTS[0];
  const score = Number(raw);
  const valid = raw !== '' && Number.isFinite(score) && score >= 0 && score <= subject.full;
  const level = valid ? toLevel(score, subject.step115) : null;

  return (
    <div className="rounded-2xl bg-white p-6 border" style={{ borderColor: 'var(--border)' }}>
      <div className="flex flex-wrap gap-2 mb-5">
        {GSAT_SUBJECTS.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setKey(s.key)}
            className="px-3 py-1.5 text-sm font-semibold border"
            style={
              s.key === key
                ? { background: 'var(--navy)', color: '#fff', borderColor: 'var(--navy)' }
                : { background: '#fff', color: 'var(--navy)', borderColor: 'var(--border)' }
            }
          >
            {s.name}
          </button>
        ))}
      </div>
      <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--navy)' }} htmlFor="raw-score">
        {subject.name}原始分數（滿分 {subject.full}）
      </label>
      <input
        id="raw-score"
        type="number"
        inputMode="decimal"
        min={0}
        max={subject.full}
        step="0.01"
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        placeholder="例如 72.5"
        className="w-full max-w-xs px-4 py-3 text-lg border"
        style={{ borderColor: 'var(--border)' }}
      />
      {raw !== '' && !valid && (
        <p className="text-sm mt-2" style={{ color: '#c0392b' }}>請輸入 0 到 {subject.full} 之間的分數。</p>
      )}
      {level !== null && (
        <div className="mt-6 flex flex-wrap items-end gap-6">
          <div>
            <div className="text-xs mb-1" style={{ color: 'var(--muted)' }}>用 115 學測級距估算</div>
            <div className="font-display font-bold leading-none" style={{ color: 'var(--accent)', fontSize: '3rem' }}>
              {level}
              <span className="text-lg ml-1" style={{ color: 'var(--navy)' }}>級分</span>
            </div>
          </div>
          <div className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
            {level < 15 ? (
              <>原始分數超過 {levelFloor(level + 1, subject.step115)} 分就是 {level + 1} 級分</>
            ) : (
              <>已經是滿級分</>
            )}
            <br />
            {subject.name} 115 級距 {subject.step115}
          </div>
        </div>
      )}
      <p className="text-xs mt-6 leading-relaxed" style={{ color: 'var(--muted)' }}>
        116 學測的級距要等成績公布當天由大考中心公告，每年會小幅變動，這裡的結果只能當估算。
      </p>
    </div>
  );
}
