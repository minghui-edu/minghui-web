'use client';

import { useEffect, useRef } from 'react';
import './major-quiz.css';
// 直接打包進頁面，點進來時已隨頁面預先載入，不用等第二次下載（原本 dynamic import 會卡一下）
import { mountQuiz } from './quizEngine';

export default function MajorQuiz() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const cleanup: (() => void) | undefined = mountQuiz(ref.current);
    return () => {
      cleanup?.();
    };
  }, []);

  return (
    <div className="mq" data-clarity-mask="true">
      <div className="wrap">
        <section ref={ref} aria-live="polite">
          <p className="note" style={{ padding: '48px 16px', textAlign: 'center' }}>測驗載入中⋯</p>
        </section>
      </div>
    </div>
  );
}
