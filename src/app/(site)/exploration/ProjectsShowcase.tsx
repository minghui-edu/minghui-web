'use client';

import { useState } from 'react';
import Image from 'next/image';
import { track } from '@/lib/analytics';
import { campProjects, projectFields, type CampProject, type ProjectField } from './campProjects';

function ProjectCard({ p }: { p: CampProject }) {
  return (
    <div className="bg-white flex flex-col h-full" style={{ border: '1px solid var(--border)' }}>
      <div className="relative aspect-[16/9] overflow-hidden" style={{ background: 'var(--cream)', borderBottom: '1px solid var(--border-light)' }}>
        <Image
          src={`/exploration/projects/${p.slug}.jpg`}
          alt={`${p.title} 專題封面`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover"
        />
      </div>
      <div className="p-5 flex flex-col gap-2 flex-1">
        <span
          className="self-start text-[11px] font-semibold px-2.5 py-0.5"
          style={{ background: 'var(--accent-dim)', color: '#a4600f' }}
        >
          {p.dept}
        </span>
        <h3 className="font-bold text-base leading-snug" style={{ color: 'var(--navy)' }}>{p.title}</h3>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{p.desc}</p>
      </div>
    </div>
  );
}

export default function ProjectsShowcase() {
  const [field, setField] = useState<ProjectField | 'all'>('all');
  const featured = campProjects.filter((p) => p.featured);
  const list = campProjects.filter((p) => field === 'all' || p.field === field);
  const keys = ['all', ...(Object.keys(projectFields) as ProjectField[])] as const;
  const count = (k: ProjectField | 'all') => campProjects.filter((p) => k === 'all' || p.field === k).length;

  const pick = (k: ProjectField | 'all') => {
    setField(k);
    track('camp_projects_filter', { cta_location: 'exploration_projects', item_name: k });
  };

  return (
    <>
      <div className="mb-16">
        <h3 className="font-bold text-lg mb-6" style={{ color: 'var(--navy)' }}>精選作品</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((p) => <ProjectCard key={p.slug} p={p} />)}
        </div>
      </div>

      <div>
        <h3 className="font-bold text-lg mb-5" style={{ color: 'var(--navy)' }}>全部作品</h3>
        <div className="flex flex-wrap gap-2 mb-7" role="group" aria-label="依領域篩選作品">
          {keys.map((k) => {
            const on = k === field;
            return (
              <button
                key={k}
                type="button"
                onClick={() => pick(k)}
                aria-pressed={on}
                className="text-sm px-4 py-1.5 transition-colors"
                style={{
                  border: `1px solid ${on ? 'var(--navy)' : 'var(--border)'}`,
                  background: on ? 'var(--navy)' : '#fff',
                  color: on ? '#fff' : 'var(--navy)',
                }}
              >
                {k === 'all' ? '全部領域' : projectFields[k]}
                <span className="ml-1 text-xs opacity-60">{count(k)}</span>
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {list.map((p) => <ProjectCard key={p.slug} p={p} />)}
        </div>
      </div>
    </>
  );
}
