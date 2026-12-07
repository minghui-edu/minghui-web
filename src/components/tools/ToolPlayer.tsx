'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { getTool } from '@/lib/tools/defs';
import MathText from './MathText';
import type { Param, Values } from '@/lib/tools/types';
import { Maximize2, Minimize2, Share2, Code2, Download, RotateCcw, Check, Play, Pause, Eye, X as XIcon } from 'lucide-react';

const SITE = 'https://www.minghuiedu.com';
const C_GREEN = '#2e8b57';
const C_RED = '#d2453b';

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n));
}

function snap(n: number, p: Param, v: Values) {
  const hi = p.maxFn ? p.maxFn(v) : p.max;
  const s = Math.round((n - p.min) / p.step) * p.step + p.min;
  return clamp(Number(s.toFixed(6)), p.min, hi);
}

function defaults(params: Param[]): Values {
  const v: Values = {};
  for (const p of params) v[p.key] = p.min;
  return v;
}


const NICE = [1, 2, 5];
/** 自動刻度：挑 1、2、5 乘 10 的次方，讓整條最多約 10 格 */
function autoStep(range: number) {
  const raw = range / 10;
  const mag = 10 ** Math.floor(Math.log10(raw));
  for (const n of NICE) if (n * mag >= raw - 1e-9) return n * mag;
  return 10 * mag;
}

function ticksFor(p: Param, hi: number) {
  const lo = p.min;
  const plain = !!(p.ticks || p.tickLabel);
  if (p.ticks) {
    return p.ticks.map((x) => ({ x, pct: hi === lo ? 0 : ((x - lo) / (hi - lo)) * 100, zero: false, label: true, text: p.tickLabel ? p.tickLabel(x) : tickText(x) }));
  }
  const step = p.tickStep ?? autoStep(hi - lo);
  const vals: number[] = [];
  for (let x = Math.ceil(lo / step - 1e-9) * step; x <= hi + 1e-9; x += step) vals.push(Number(x.toFixed(6)));
  let lab = p.labelStep ?? step;
  if (!p.labelStep && vals.length > 7) lab = step * 2;
  return vals.map((x) => ({
    x,
    pct: hi === lo ? 0 : ((x - lo) / (hi - lo)) * 100,
    zero: !plain && Math.abs(x) < 1e-9,
    label: Math.abs(x / lab - Math.round(x / lab)) < 1e-6 || (!plain && Math.abs(x) < 1e-9),
    text: p.tickLabel ? p.tickLabel(x) : tickText(x),
  }));
}

/** 拉桿已填色的範圍：0 在範圍內就從 0 填到目前值，否則從最左邊填 */
function trackFill(p: Param, hi: number, val: number) {
  const span = hi - p.min || 1;
  const at = (x: number) => ((x - p.min) / span) * 100;
  const base = p.min <= 0 && hi >= 0 ? at(0) : 0;
  const a = Math.min(base, at(val));
  const b = Math.max(base, at(val));
  return `linear-gradient(to right, #ddd9d0 ${a}%, #e89027 ${a}%, #e89027 ${b}%, #ddd9d0 ${b}%)`;
}

const tickText = (x: number) => String(Number(x.toFixed(3))).replace('-', '−');

function fmtParam(p: Param, n: number) {
  if (p.fmt) return p.fmt(n);
  return Number.isInteger(p.step) ? String(Math.round(n)) : String(Number(n.toFixed(3)));
}

export default function ToolPlayer({ slug, embed = false }: { slug: string; embed?: boolean }) {
  const def = getTool(slug)!;
  const first = def.steps[0]?.values ?? defaults(def.params);
  const [v, setV] = useState<Values>(first);
  const [active, setActive] = useState<number | null>(0);
  const [present, setPresent] = useState(false);
  const [dialog, setDialog] = useState<null | 'embed' | 'share'>(null);
  const [copied, setCopied] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const anim = useRef<number | null>(null);
  const dragging = useRef(false);
  const [playing, setPlaying] = useState<string | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  const playRef = useRef<number | null>(null);
  const stopPlay = () => {
    if (playRef.current) cancelAnimationFrame(playRef.current);
    playRef.current = null;
    setPlaying(null);
  };
  useEffect(() => () => {
    if (playRef.current) cancelAnimationFrame(playRef.current);
  }, []);
  const startPlay = (p: Param) => {
    if (anim.current) cancelAnimationFrame(anim.current);
    if (playRef.current) cancelAnimationFrame(playRef.current);
    setActive(null);
    setPlaying(p.key);
    const hi0 = p.maxFn ? p.maxFn(v) : p.max;
    // 已經在最右邊就從頭播
    let cur = v[p.key] >= hi0 - 1e-9 ? p.min : v[p.key];
    const speed = (hi0 - p.min) / (p.play ?? 4);
    let last = performance.now();
    const tick = (t: number) => {
      cur = Math.min(hi0, cur + ((t - last) / 1000) * speed);
      last = t;
      const val = cur;
      setV((old) => {
        const next = { ...old, [p.key]: p.smooth === false ? snap(val, p, old) : val };
        return next;
      });
      if (cur < hi0) playRef.current = requestAnimationFrame(tick);
      else {
        playRef.current = null;
        setPlaying(null);
        setV((old) => ({ ...old, [p.key]: snap(hi0, p, old) }));
      }
    };
    playRef.current = requestAnimationFrame(tick);
  };

  // 網址帶參數時，打開就是那個畫面
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    let found = false;
    const next: Values = { ...first };
    for (const p of def.params) {
      const raw = q.get(p.key);
      if (raw != null && raw !== '' && !Number.isNaN(Number(raw))) {
        next[p.key] = Number(raw);
        found = true;
      }
    }
    if (found) {
      for (const p of def.params) next[p.key] = snap(next[p.key], p, next);
      setV(next);
      setActive(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!present) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPresent(false);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [present]);

  const setParam = (key: string, n: number) => {
    if (anim.current) cancelAnimationFrame(anim.current);
    stopPlay();
    setActive(null);
    setV((old) => {
      const next = { ...old, [key]: n };
      // 其他參數的上限可能跟著變
      for (const p of def.params) next[p.key] = snap(next[p.key], p, next);
      return next;
    });
  };

  const goStep = (i: number) => {
    const target = def.steps[i].values;
    setActive(i);
    if (def.guess && target[def.guess.reveal] === 0) setPick(null);
    stopPlay();
    if (anim.current) cancelAnimationFrame(anim.current);
    const from = { ...v };
    const t0 = performance.now();
    const dur = 650;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const next: Values = {};
      for (const p of def.params) {
        const a = from[p.key] ?? target[p.key];
        const b = target[p.key] ?? a;
        // 不能有小數的參數（格數、開關）直接跳到終點，其餘平滑過渡
        const smooth = p.kind !== 'toggle' && p.smooth !== false;
        next[p.key] = smooth ? a + (b - a) * e : k < 1 ? a : b;
      }
      if (k === 1) {
        for (const p of def.params) next[p.key] = snap(target[p.key] ?? next[p.key], p, next);
      }
      setV(next);
      if (k < 1) anim.current = requestAnimationFrame(tick);
    };
    anim.current = requestAnimationFrame(tick);
  };

  const reset = () => goStep(0);

  const shareUrl = useCallback(() => {
    const q = new URLSearchParams();
    for (const p of def.params) q.set(p.key, fmtParam({ ...p, fmt: undefined }, v[p.key]));
    return `${SITE}/tools/${def.slug}?${q.toString()}`;
  }, [def, v]);

  const embedCode = `<iframe src="${SITE}/embed/tools/${def.slug}" title="${def.title}｜明慧教育數學互動圖解" width="100%" height="640" style="border:0;max-width:960px" loading="lazy" allowfullscreen></iframe>`;

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const download = () => {
    const svg = svgRef.current;
    if (!svg) return;
    const [w, h] = def.viewBox;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', String(w));
    clone.setAttribute('height', String(h + 28));
    clone.setAttribute('viewBox', `0 0 ${w} ${h + 28}`);
    const ns = 'http://www.w3.org/2000/svg';
    const bg = document.createElementNS(ns, 'rect');
    bg.setAttribute('width', String(w));
    bg.setAttribute('height', String(h + 28));
    bg.setAttribute('fill', '#ffffff');
    clone.insertBefore(bg, clone.firstChild);
    const mark = document.createElementNS(ns, 'text');
    mark.setAttribute('x', String(w - 8));
    mark.setAttribute('y', String(h + 19));
    mark.setAttribute('text-anchor', 'end');
    mark.setAttribute('font-size', '12');
    mark.setAttribute('fill', '#8a8aa3');
    mark.setAttribute('font-family', 'system-ui, sans-serif');
    mark.textContent = `明慧教育 數學互動圖解 minghuiedu.com/tools/${def.slug}`;
    clone.appendChild(mark);
    const data = new XMLSerializer().serializeToString(clone);
    const img = new Image();
    img.onload = () => {
      const scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = w * scale;
      canvas.height = (h + 28) * scale;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0);
      const a = document.createElement('a');
      a.download = `明慧數學圖解_${def.slug}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(data);
  };

  const toSvg = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current!;
    const r = svg.getBoundingClientRect();
    const [w, h] = def.viewBox;
    // viewBox 等比例置中（preserveAspectRatio 預設）
    const s = Math.min(r.width / w, r.height / h);
    const ox = (r.width - w * s) / 2;
    const oy = (r.height - h * s) / 2;
    return [(e.clientX - r.left - ox) / s, (e.clientY - r.top - oy) / s] as const;
  };

  const onPointer = (e: React.PointerEvent<SVGSVGElement>, kind: 'down' | 'move' | 'up') => {
    if (!def.onDrag) return;
    if (kind === 'down') {
      stopPlay();
      dragging.current = true;
      (e.target as Element).setPointerCapture?.(e.pointerId);
    }
    if (kind === 'up') {
      dragging.current = false;
      return;
    }
    if (!dragging.current) return;
    const [x, y] = toSvg(e);
    const next = def.onDrag(x, y, v, kind === 'down');
    if (!next) return;
    if (anim.current) cancelAnimationFrame(anim.current);
    setActive(null);
    setV((old) => {
      const merged = { ...old, ...next };
      for (const p of def.params) merged[p.key] = snap(merged[p.key], p, merged);
      return merged;
    });
  };

  const readouts = def.readout(v);
  const g = def.guess;
  const revealed = g ? v[g.reveal] === 1 : false;
  const answer = g ? (typeof g.answer === 'function' ? g.answer(v) : g.answer) : -1;
  const thumb = present ? 28 : 20;
  const btn =
    'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors hover:bg-[var(--accent-dim)]';

  return (
    <div
      className={
        present
          ? 'fixed inset-0 z-[70] overflow-auto bg-white p-4 sm:p-8'
          : embed
            ? 'bg-white p-3 sm:p-4'
            : 'rounded-2xl border bg-white p-4 sm:p-6 shadow-sm'
      }
      style={{ borderColor: 'var(--border)' }}
    >
      {/* 工具列 */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {(present || embed) && (
          <p className="mr-auto font-bold" style={{ color: 'var(--navy)', fontSize: present ? '1.5rem' : '1rem' }}>
            {def.title}
          </p>
        )}
        <div data-tool-toolbar className={`flex flex-wrap gap-2 ${present || embed ? '' : 'ml-auto'}`}>
          <button type="button" className={btn} style={{ borderColor: 'var(--border)', color: 'var(--navy)' }} onClick={() => setPresent((p) => !p)}>
            {present ? <Minimize2 size={16} aria-hidden="true" /> : <Maximize2 size={16} aria-hidden="true" />}
            {present ? '結束投影' : '投影模式'}
          </button>
          {!present && (
            <>
              <button type="button" className={btn} style={{ borderColor: 'var(--border)', color: 'var(--navy)' }} onClick={() => { setDialog('share'); setCopied(false); }}>
                <Share2 size={16} aria-hidden="true" />
                分享這個畫面
              </button>
              {!embed && (
                <button type="button" className={btn} style={{ borderColor: 'var(--border)', color: 'var(--navy)' }} onClick={() => { setDialog('embed'); setCopied(false); }}>
                  <Code2 size={16} aria-hidden="true" />
                  嵌入
                </button>
              )}
              <button type="button" className={btn} style={{ borderColor: 'var(--border)', color: 'var(--navy)' }} onClick={download}>
                <Download size={16} aria-hidden="true" />
                下載圖片
              </button>
            </>
          )}
        </div>
      </div>

      {dialog && !present && (
        <div className="mb-4 rounded-xl border p-4" style={{ borderColor: 'var(--accent)', background: 'var(--accent-dim)' }}>
          <p className="text-sm mb-2" style={{ color: 'var(--navy)' }}>
            {dialog === 'share'
              ? '複製這個網址傳給學生，打開就是你現在調好的畫面。'
              : '把這段程式碼貼進部落格、Google 協作平台或教學網站，就能直接放這個互動圖解。'}
          </p>
          <textarea
            readOnly
            value={dialog === 'share' ? shareUrl() : embedCode}
            className="w-full rounded-lg border bg-white p-2 text-xs font-mono"
            style={{ borderColor: 'var(--border)', color: 'var(--navy)' }}
            rows={dialog === 'share' ? 2 : 3}
            onFocus={(e) => e.currentTarget.select()}
          />
          <div className="mt-2 flex gap-2">
            <button type="button" className={btn} style={{ borderColor: 'var(--accent)', color: 'var(--navy)', background: '#fff' }} onClick={() => copy(dialog === 'share' ? shareUrl() : embedCode)}>
              {copied ? <Check size={16} aria-hidden="true" /> : null}
              {copied ? '已複製' : '複製'}
            </button>
            <button type="button" className="text-sm underline" style={{ color: 'var(--muted)' }} onClick={() => setDialog(null)}>
              關閉
            </button>
          </div>
        </div>
      )}

      <div className={`grid gap-5 ${present ? 'lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]' : 'lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]'}`}>
        {/* 圖 */}
        <div>
          <svg
            ref={svgRef}
            viewBox={`0 0 ${def.viewBox[0]} ${def.viewBox[1]}`}
            className="w-full h-auto select-none"
            style={{ maxHeight: present ? '78vh' : '560px', touchAction: def.onDrag ? 'none' : 'auto', fontFamily: 'system-ui, -apple-system, "PingFang TC", "Noto Sans TC", sans-serif' }}
            role="img"
            aria-label={`${def.title}互動圖`}
            onPointerDown={(e) => onPointer(e, 'down')}
            onPointerMove={(e) => onPointer(e, 'move')}
            onPointerUp={(e) => onPointer(e, 'up')}
            onPointerCancel={(e) => onPointer(e, 'up')}
          >
            {def.render(v)}
          </svg>
          {def.onDrag && (
            <p className="mt-1 text-xs text-center" style={{ color: 'var(--muted)' }}>
              {def.dragHint ?? '可以直接在圖上拖曳橘色的點'}
            </p>
          )}
        </div>

        {/* 數值、拉桿、步驟 */}
        <div className="flex flex-col gap-4">
          {g && (
            <div className="rounded-xl border p-3" style={{ borderColor: 'var(--accent)', background: '#fffaf2' }}>
              <p className="text-xs font-bold mb-1" style={{ color: 'var(--accent)' }}>先猜猜看</p>
              <p className="font-semibold mb-2 leading-relaxed" style={{ color: 'var(--navy)', fontSize: present ? '1.15rem' : '0.95rem' }}>
                <MathText>{g.prompt}</MathText>
              </p>
              <div className="grid grid-cols-2 gap-2">
                {g.options.map((o, i) => {
                  const right = revealed && i === answer;
                  const wrong = revealed && i === pick && i !== answer;
                  const chosen = pick === i;
                  return (
                    <button
                      key={o}
                      type="button"
                      disabled={revealed}
                      onClick={() => setPick(i)}
                      aria-pressed={chosen}
                      className="rounded-lg border px-2 py-2 text-sm font-semibold transition-colors inline-flex items-center justify-center gap-1"
                      style={{
                        borderColor: right ? C_GREEN : wrong ? C_RED : chosen ? 'var(--accent)' : 'var(--border)',
                        background: right ? 'rgba(46,139,87,0.12)' : wrong ? 'rgba(210,69,59,0.1)' : chosen ? 'var(--accent-dim)' : '#fff',
                        color: 'var(--navy)',
                        fontSize: present ? '1.05rem' : undefined,
                      }}
                    >
                      {right && <Check size={14} aria-hidden="true" color={C_GREEN} />}
                      {wrong && <XIcon size={14} aria-hidden="true" color={C_RED} />}
                      <MathText>{o}</MathText>
                    </button>
                  );
                })}
              </div>
              <div className="mt-2 flex items-center gap-3">
                {!revealed ? (
                  <button
                    type="button"
                    disabled={pick === null}
                    onClick={() => setParam(g.reveal, 1)}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-bold text-white disabled:opacity-40"
                    style={{ background: 'var(--accent)' }}
                  >
                    <Eye size={14} aria-hidden="true" />
                    揭曉答案
                  </button>
                ) : (
                  <>
                    <span className="text-sm font-bold" style={{ color: pick === answer ? C_GREEN : 'var(--navy)' }}>
                      {pick === null ? '答案揭曉' : pick === answer ? '猜對了！' : '再看看圖，想想為什麼'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPick(null);
                        setParam(g.reveal, 0);
                      }}
                      className="text-xs underline"
                      style={{ color: 'var(--muted)' }}
                    >
                      再猜一次
                    </button>
                  </>
                )}
                {!revealed && pick === null && <span className="text-xs" style={{ color: 'var(--muted)' }}>先選一個答案</span>}
              </div>
            </div>
          )}
          <dl className="grid grid-cols-2 gap-2">
            {readouts.map((r) => (
              <div
                key={r.label}
                className={`rounded-lg px-3 py-2 ${r.strong ? 'col-span-2' : ''}`}
                style={{ background: r.strong ? 'var(--accent-dim)' : 'var(--cream)' }}
              >
                <dt className="text-xs" style={{ color: 'var(--muted)' }}>{r.label}</dt>
                <dd className="font-semibold tabular-nums" style={{ color: 'var(--navy)', fontSize: present ? '1.35rem' : r.strong ? '1.15rem' : '1rem' }}>
                  <MathText>{r.value}</MathText>
                </dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-col gap-3">
            {def.params.filter((p) => !p.hidden).map((p) => {
              const hi = p.maxFn ? p.maxFn(v) : p.max;
              const id = `${def.slug}-${p.key}`;
              if (p.kind === 'toggle') {
                return (
                  <label key={p.key} htmlFor={id} className="flex items-center gap-2 text-sm font-medium" style={{ color: 'var(--navy)' }}>
                    <input id={id} type="checkbox" checked={v[p.key] === 1} onChange={(e) => setParam(p.key, e.target.checked ? 1 : 0)} className="h-4 w-4 accent-[#e89027]" />
                    {p.label}
                  </label>
                );
              }
              return (
                <div key={p.key}>
                  <label htmlFor={id} className="flex justify-between text-sm font-medium mb-1" style={{ color: 'var(--navy)' }}>
                    <span className="inline-flex items-center gap-2">
                      {p.label}
                      {p.play && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            if (playing === p.key) stopPlay();
                            else startPlay(p);
                          }}
                          className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
                          style={{ background: 'var(--accent)' }}
                          aria-label={playing === p.key ? `暫停${p.label}` : `播放${p.label}`}
                        >
                          {playing === p.key ? <Pause size={12} aria-hidden="true" /> : <Play size={12} aria-hidden="true" />}
                          {playing === p.key ? '暫停' : '播放'}
                        </button>
                      )}
                    </span>
                    <span className="tabular-nums" style={{ color: 'var(--accent)' }}>{fmtParam(p, v[p.key])}</span>
                  </label>
                  <input
                    id={id}
                    type="range"
                    min={p.min}
                    max={hi}
                    step={p.step}
                    value={v[p.key]}
                    onChange={(e) => setParam(p.key, Number(e.target.value))}
                    className="tool-range"
                    style={{ '--thumb': `${thumb}px`, '--track': trackFill(p, hi, v[p.key]) } as CSSProperties}
                  />
                  <div className="relative h-6" style={{ marginInline: thumb / 2 }} aria-hidden="true">
                    {ticksFor(p, hi).map((t) => (
                      <span key={t.x} className="absolute top-0 flex -translate-x-1/2 flex-col items-center" style={{ left: `${t.pct}%` }}>
                        <span style={{ width: t.zero ? 2 : 1, height: t.zero ? 9 : t.label ? 6 : 4, background: t.zero ? 'var(--navy)' : '#a7a4b8' }} />
                        {t.label && (
                          <span className="tabular-nums leading-none mt-0.5 whitespace-nowrap" style={{ fontSize: present ? 13 : 11, color: t.zero ? 'var(--navy)' : 'var(--muted)', fontWeight: t.zero ? 700 : 400 }}>
                            {t.text}
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-bold" style={{ color: 'var(--navy)' }}>一步一步看</p>
              <button type="button" onClick={reset} className="inline-flex items-center gap-1 text-xs" style={{ color: 'var(--muted)' }}>
                <RotateCcw size={13} aria-hidden="true" />
                回到第一步
              </button>
            </div>
            <ol className="flex flex-col gap-2">
              {def.steps.map((s, i) => (
                <li key={s.title}>
                  <button
                    type="button"
                    onClick={() => goStep(i)}
                    aria-pressed={active === i}
                    className="w-full text-left rounded-lg border px-3 py-2 transition-colors"
                    style={{
                      borderColor: active === i ? 'var(--accent)' : 'var(--border)',
                      background: active === i ? 'var(--accent-dim)' : '#fff',
                    }}
                  >
                    <span className="block font-semibold" style={{ color: 'var(--navy)', fontSize: present ? '1.1rem' : '0.95rem' }}>
                      {i + 1}. {s.title}
                    </span>
                    {active === i && (
                      <span className="block mt-1 leading-relaxed" style={{ color: 'var(--navy)', fontSize: present ? '1.05rem' : '0.875rem' }}>
                        <MathText>{s.text}</MathText>
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {embed && (
        <p className="mt-3 text-right text-xs" style={{ color: 'var(--muted)' }}>
          <a href={`${SITE}/tools/${def.slug}`} target="_blank" rel="noopener" className="underline">
            明慧教育 數學互動圖解
          </a>
        </p>
      )}
    </div>
  );
}
