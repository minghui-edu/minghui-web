'use client';

import { useState } from 'react';
import Image from 'next/image';
import { CountUp } from '@/components/ui/CountUp';
import { track } from '@/lib/analytics';
import type { SchoolGroup } from '@/lib/delcSchools';

export type Stat = {
  value: string;
  unit: string;
  label: string;
  /** 有名單的格子：點「看名單」展開學校名單 */
  list?: { key: string; title: string; groups: SchoolGroup[] };
  /** 有作品的格子：點「看作品」展開作品封面 */
  gallery?: { key: string; title: string; items: { slug: string; title: string; dept: string }[] };
};

export default function StatsStrip({ stats }: { stats: Stat[] }) {
  const [active, setActive] = useState<string | null>(null);
  const current = stats.find((s) => s.list?.key === active)?.list;
  const gallery = stats.find((s) => s.gallery?.key === active)?.gallery;
  const total = current?.groups.reduce((n, g) => n + g.counties.reduce((m, c) => m + c.names.length, 0), 0) ?? 0;

  const open = (key: string) => {
    if (active !== key) track('stat_list_open', { cta_location: 'exploration_stats', item_name: key });
    setActive(key);
  };

  return (
    <div>
      <div
        className="mt-16 pt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-px"
        style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}
      >
        {stats.map(({ value, unit, label, list, gallery: g }) => {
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
                  <button
                    type="button"
                    onClick={() => (active === list.key ? setActive(null) : open(list.key))}
                    aria-expanded={active === list.key}
                    className="ml-1 underline underline-offset-4 whitespace-nowrap cursor-pointer"
                    style={{ color: 'var(--accent-light)' }}
                  >
                    {active === list.key ? '收起名單' : '看名單'}
                  </button>
                )}
                {g && (
                  <button
                    type="button"
                    onClick={() => (active === g.key ? setActive(null) : open(g.key))}
                    aria-expanded={active === g.key}
                    className="ml-1 underline underline-offset-4 whitespace-nowrap cursor-pointer"
                    style={{ color: 'var(--accent-light)' }}
                  >
                    {active === g.key ? '收起作品' : '看作品'}
                  </button>
                )}
              </div>
            </>
          );
          return (
            <div key={label} className="py-6 pr-4 sm:pr-8">
              {inner}
            </div>
          );
        })}
      </div>

      {gallery && (
        <div
          className="mt-2 p-5 backdrop-blur-md"
          style={{ background: 'rgba(12,16,54,0.88)', border: '1px solid rgba(255,255,255,0.14)' }}
        >
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <p className="text-sm font-semibold" style={{ color: 'var(--accent-light)' }}>
              {gallery.title}（{gallery.items.length} 件）
            </p>
            <div className="flex items-baseline gap-4 shrink-0">
              <a
                href="#student-projects"
                onClick={() => track('stat_gallery_more', { cta_location: 'exploration_stats', item_name: gallery.key })}
                className="text-xs underline underline-offset-4"
                style={{ color: 'rgba(255,255,255,0.75)' }}
              >
                看作品介紹與備審用法
              </a>
              <button
                type="button"
                onClick={() => setActive(null)}
                className="text-xs"
                style={{ color: 'rgba(255,255,255,0.5)' }}
              >
                收起
              </button>
            </div>
          </div>
          <div className="max-h-[26rem] overflow-y-auto pr-1 grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
            {gallery.items.map((p) => (
              <div key={p.slug}>
                <div className="relative aspect-video mb-2" style={{ border: '1px solid rgba(255,255,255,0.12)' }}>
                  <Image
                    src={`/exploration/projects/${p.slug}.jpg`}
                    alt={`${p.title} 專題封面`}
                    fill
                    sizes="(min-width:1024px) 16vw, (min-width:640px) 30vw, 45vw"
                    className="object-cover"
                  />
                </div>
                <p className="text-[11px] mb-0.5" style={{ color: 'var(--accent-light)' }}>{p.dept}</p>
                <p className="text-xs leading-snug" style={{ color: 'rgba(255,255,255,0.85)' }}>{p.title}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {current && (
        <div
          className="mt-2 p-5 backdrop-blur-md"
          style={{ background: 'rgba(12,16,54,0.88)', border: '1px solid rgba(255,255,255,0.14)' }}
        >
          <div className="flex items-baseline justify-between gap-4 mb-3">
            <p className="text-sm font-semibold" style={{ color: 'var(--accent-light)' }}>
              {current.title}（{total} 所）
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
          <div
            className={
              total > 30
                ? 'max-h-72 overflow-y-auto pr-1 space-y-4'
                : 'grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
            }
          >
            {current.groups.map((g) => {
              const n = g.counties.reduce((m, c) => m + c.names.length, 0);
              return (
                <div key={g.region}>
                  <p className="text-[13px] font-semibold mb-1.5" style={{ color: '#FFFFFF' }}>
                    {g.region}
                    <span className="ml-1.5 font-normal" style={{ color: 'rgba(255,255,255,0.5)' }}>{n} 所</span>
                  </p>
                  <div className="space-y-1">
                    {g.counties.map((c) => (
                      <p key={c.county || g.region} className="text-xs sm:text-[13px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.75)' }}>
                        {c.county && (
                          <span className="mr-2" style={{ color: 'var(--accent-light)' }}>{c.county}</span>
                        )}
                        {c.names.join('・')}
                      </p>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
