'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { track } from '@/lib/analytics';

const SCROLL_MARKS = [25, 50, 75, 100];
const TIME_MARKS = [10, 30, 60, 180];
const SECTION_DWELL_MS = 1000;

/**
 * 全站停留追蹤（每頁每個值只送一次）：
 * - scroll_depth：捲到 25／50／75／100%
 * - engaged_time：頁面在前景累積 10／30／60／180 秒
 * - section_view：加了 data-section="id" 的區塊進入畫面一半以上並停 1 秒
 * - tool_use／tool_interact：/tools/* 第一次操作，以及每種操作類型第一次
 */
export function EngagementTracker() {
  const pathname = usePathname();

  useEffect(() => {
    const sentScroll = new Set<number>();
    const sentTime = new Set<number>();
    const sentSection = new Set<string>();
    const observed = new WeakSet<Element>();
    const timers = new Map<Element, number>();

    // ── scroll_depth ──
    let ticking = false;
    const checkScroll = () => {
      ticking = false;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      const pct = (window.scrollY / max) * 100;
      for (const m of SCROLL_MARKS) {
        if (!sentScroll.has(m) && pct >= (m === 100 ? 98 : m)) {
          sentScroll.add(m);
          track('scroll_depth', { percent: m });
        }
      }
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(checkScroll);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    // ── engaged_time（只算前景） ──
    let seconds = 0;
    const clock = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      seconds += 1;
      for (const m of TIME_MARKS) {
        if (seconds >= m && !sentTime.has(m)) {
          sentTime.add(m);
          track('engaged_time', { seconds: m });
        }
      }
    }, 1000);

    // ── section_view ──
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          const id = el.dataset.section;
          if (!id || sentSection.has(id)) continue;
          const vh = entry.rootBounds?.height ?? window.innerHeight;
          const visible = entry.isIntersecting && (entry.intersectionRatio >= 0.5 || entry.intersectionRect.height >= vh * 0.5);
          if (visible && !timers.has(el)) {
            timers.set(
              el,
              window.setTimeout(() => {
                timers.delete(el);
                if (sentSection.has(id)) return;
                sentSection.add(id);
                track('section_view', { section_id: id });
                io.unobserve(el);
              }, SECTION_DWELL_MS),
            );
          } else if (!visible && timers.has(el)) {
            window.clearTimeout(timers.get(el));
            timers.delete(el);
          }
        }
      },
      { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
    );
    const observeAll = () => {
      document.querySelectorAll<HTMLElement>('[data-section]').forEach((el) => {
        if (!observed.has(el)) {
          observed.add(el);
          io.observe(el);
        }
      });
    };
    observeAll();
    const mo = new MutationObserver(observeAll);
    mo.observe(document.body, { childList: true, subtree: true });

    // ── 互動圖解 ──
    const toolSlug = pathname.startsWith('/tools/') ? pathname.split('/')[2] : '';
    const sentTool = new Set<string>();
    const toolAction = (action: string) => {
      if (!toolSlug) return;
      if (sentTool.size === 0) track('tool_use', { tool_name: toolSlug, action });
      if (!sentTool.has(action)) {
        sentTool.add(action);
        track('tool_interact', { tool_name: toolSlug, action });
      }
    };
    const inTool = (t: EventTarget | null): t is Element =>
      t instanceof Element && !!t.closest('main') && !t.closest('a, header, footer, [data-section="faq"], [data-tool-toolbar], [role="dialog"]');
    const onInput = (e: Event) => {
      if (!inTool(e.target)) return;
      const input = e.target as HTMLInputElement;
      toolAction(input.type === 'range' ? 'slider' : input.type === 'checkbox' || input.type === 'radio' ? 'toggle' : 'input');
    };
    const onPointer = (e: PointerEvent) => {
      if (!inTool(e.target)) return;
      if (e.target.closest('svg, canvas')) toolAction('drag');
      else if (e.target.closest('button')) toolAction('button');
    };
    if (toolSlug) {
      document.addEventListener('input', onInput, true);
      document.addEventListener('pointerdown', onPointer, true);
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearInterval(clock);
      io.disconnect();
      mo.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
      document.removeEventListener('input', onInput, true);
      document.removeEventListener('pointerdown', onPointer, true);
    };
  }, [pathname]);

  return null;
}
