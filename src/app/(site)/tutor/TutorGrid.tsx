'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronRight, MapPin, MessageCircle } from 'lucide-react';
import { urlFor } from '@/lib/sanity/image';
import { lineMsg } from './lineLink';

type TutorTier = 'JR' | 'A' | 'S' | 'SS';

type SanityTutor = {
  name: string;
  code?: string;
  slug: string;
  title?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  photo?: any;
  tags?: string[];
  locations?: string[];
  shortExp?: string;
  tier?: TutorTier;
};

const tierConfig: Record<TutorTier, { label: string; bg: string; color: string; border: string }> = {
  SS: { label: 'SS 級', bg: 'rgba(232,144,39,0.12)', color: 'var(--accent)',  border: 'rgba(232,144,39,0.4)' },
  S:  { label: 'S 級',  bg: 'rgba(148,163,184,0.12)', color: '#94A3B8',       border: 'rgba(148,163,184,0.4)' },
  A:  { label: 'A 級',  bg: 'rgba(30,86,160,0.1)',    color: '#1E56A0',        border: 'rgba(30,86,160,0.3)' },
  JR: { label: '學長姐級', bg: 'rgba(99,153,34,0.12)', color: '#3B6D11',        border: 'rgba(99,153,34,0.35)' },
};

/** 依老師的專長標籤分類；一位老師可以同時出現在多個分類 */
const TIER_FILTERS: { key: string; label: string }[] = [
  { key: 'all', label: '全部等級' },
  { key: 'JR', label: '學長姐級' },
  { key: 'A', label: 'A 級' },
  { key: 'S', label: 'S 級' },
  { key: 'SS', label: 'SS 級' },
];

const FILTERS: { key: string; label: string; match: (tag: string) => boolean }[] = [
  { key: 'senior', label: '高中學測', match: (t) => t.startsWith('高中') },
  { key: 'junior', label: '國中會考', match: (t) => t.startsWith('國中') },
  { key: 'intl', label: '國際課程（SAT、AP、IB）', match: (t) => /SAT|AP |IB |A Level|IGCSE|AMC/.test(t) },
  { key: 'art', label: '才藝與作品集', match: (t) => /作品集|書法|水墨|水彩|素描|設計|建模/.test(t) },
];

export default function TutorGrid({ tutors }: { tutors: SanityTutor[] }) {
  const [filter, setFilter] = useState('senior');
  const [tier, setTier] = useState('all');
  const rule = FILTERS.find((f) => f.key === filter);
  const byTag = rule ? tutors.filter((t) => (t.tags ?? []).some(rule.match)) : tutors;
  const shown = tier === 'all' ? byTag : byTag.filter((t) => t.tier === tier);
  const options = [...FILTERS.map(({ key, label }) => ({ key, label })), { key: 'all', label: '全部' }];

  return (
    <>
      <div className="flex flex-wrap gap-2 mb-8" role="group" aria-label="依課程篩選老師">
        {options.map(({ key, label }) => {
          const active = filter === key;
          return (
            <button
              key={key}
              onClick={() => setFilter(key)}
              aria-pressed={active}
              className="px-4 py-1.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              style={{
                background: active ? 'var(--accent)' : 'transparent',
                color: active ? 'var(--navy)' : 'var(--muted)',
                border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                borderRadius: '9999px',
              }}
            >
              {label}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-2 mb-8 -mt-4" role="group" aria-label="依師資等級篩選老師">
        {TIER_FILTERS.map(({ key, label }) => {
          const active = tier === key;
          return (
            <button
              key={key}
              onClick={() => setTier(key)}
              aria-pressed={active}
              className="px-3 py-1 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              style={{
                background: active ? 'var(--navy)' : 'transparent',
                color: active ? '#FFFFFF' : 'var(--muted)',
                border: `1px solid ${active ? 'var(--navy)' : 'var(--border)'}`,
                borderRadius: '9999px',
              }}
            >
              {label}
            </button>
          );
        })}
      </div>
      {shown.length === 0 ? (
        <p className="text-center py-12" style={{ color: 'var(--muted)' }}>這個分類的老師整理中，可以先看「全部」或加 LINE 詢問。</p>
      ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {shown.map((tutor) => {
              const photoUrl = tutor.photo
                ? urlFor(tutor.photo).width(112).height(112).fit('crop').url()
                : null;
              return (
                <div key={tutor.slug} className="bg-white flex flex-col card-lift relative" style={{ border: '1px solid var(--border)' }}>
                <Link
                  href={`/tutor/${tutor.slug}`}
                  className="group p-6 pb-4 flex flex-col flex-grow"
                >
                  {tutor.tier && tierConfig[tutor.tier] && (
                    <span
                      className="absolute top-4 right-4 text-[11px] font-display font-bold px-2 py-0.5"
                      style={{
                        background: tierConfig[tutor.tier].bg,
                        color: tierConfig[tutor.tier].color,
                        border: `1px solid ${tierConfig[tutor.tier].border}`,
                      }}
                    >
                      {tierConfig[tutor.tier].label}
                    </span>
                  )}
                  <div className="flex items-center gap-4 mb-5 pb-5" style={{ borderBottom: '1px solid var(--border-light)' }}>
                    {photoUrl ? (
                      <Image
                        src={photoUrl}
                        alt={tutor.name}
                        width={56}
                        height={56}
                        className="rounded-full shrink-0 object-cover"
                      />
                    ) : (
                      <div
                        className="w-14 h-14 rounded-full shrink-0 flex items-center justify-center font-display font-bold"
                        style={{ background: 'rgba(11,10,63,0.07)', color: 'var(--navy)', fontSize: '1.25rem' }}
                        aria-hidden="true"
                      >
                        {tutor.name[0]}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3
                        className="font-bold text-base leading-tight mb-1 transition-colors duration-150 text-[var(--navy)] group-hover:text-[var(--accent)]"
                      >
                        {tutor.name}
                        {tutor.code && <span className="ml-2 text-[11px] font-normal" style={{ color: 'var(--muted)' }}>{tutor.code}</span>}
                      </h3>
                      {tutor.title && (
                        <p className="text-xs leading-snug" style={{ color: 'var(--muted)' }}>{tutor.title}</p>
                      )}
                    </div>
                  </div>
                  {tutor.tags && tutor.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {tutor.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[11px] px-2 py-0.5 font-medium"
                          style={{ background: 'rgba(11,10,63,0.05)', color: 'var(--navy)', border: '1px solid rgba(11,10,63,0.1)' }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                  {tutor.locations && tutor.locations.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {tutor.locations.map((loc) => (
                        <span
                          key={loc}
                          className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 font-medium"
                          style={{ background: 'rgba(30,86,160,0.07)', color: '#1E56A0', border: '1px solid rgba(30,86,160,0.18)' }}
                        >
                          <MapPin aria-hidden="true" size={10} />
                          {loc}
                        </span>
                      ))}
                    </div>
                  )}
                  {tutor.shortExp && (
                    <p className="text-sm leading-relaxed flex-grow mb-4" style={{ color: 'var(--muted)' }}>
                      {tutor.shortExp}
                    </p>
                  )}
                  <span className="inline-flex items-center gap-1 text-xs font-semibold mt-auto" style={{ color: 'var(--accent)' }}>
                    查看完整介紹
                    <ChevronRight
                      aria-hidden="true"
                      size={13}
                      className="transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0"
                    />
                  </span>
                </Link>
                <a
                  href={lineMsg(`找老師 ${tutor.code ?? tutor.name}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track="tutor_contact_click"
                  data-cta-location="card"
                  data-line-keyword="找老師"
                  data-item-name={tutor.slug}
                  data-item-category="tutor"
                  data-content-id={tutor.slug}
                  className="mx-6 mb-6 inline-flex items-center justify-center gap-2 py-2.5 text-sm font-semibold"
                  style={{ border: '1px solid #00B900', color: '#00863A' }}
                >
                  <MessageCircle aria-hidden="true" size={15} />
                  想找這位老師
                </a>
                </div>
              );
            })}
          </div>
      )}
    </>
  );
}
