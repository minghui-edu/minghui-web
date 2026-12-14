import { MapPin, Clock, Send } from 'lucide-react';
import { lineMsg } from './lineLink';

export type TutorCase = {
  code: string;
  title: string;
  goal?: string;
  mode?: string;
  area?: string;
  schedule?: string;
  need?: string;
  budget?: string;
  minTier?: 'JR' | 'A' | 'S' | 'SS';
  status?: 'open' | 'matching' | 'closed';
};

const tierLabel: Record<string, { label: string; color: string; bg: string }> = {
  JR: { label: '學長姐級以上', color: '#3B6D11', bg: 'rgba(99,153,34,0.12)' },
  A: { label: 'A 級以上', color: '#1E56A0', bg: 'rgba(30,86,160,0.1)' },
  S: { label: 'S 級以上', color: '#534AB7', bg: 'rgba(83,74,183,0.1)' },
  SS: { label: 'SS 級', color: '#B86B0E', bg: 'rgba(232,144,39,0.14)' },
};

const statusLabel = { open: '徵求中', matching: '媒合中', closed: '已成交' } as const;

export default function CaseBoard({ cases }: { cases: TutorCase[] }) {
  if (cases.length === 0) {
    return (
      <p className="text-center py-10 text-sm" style={{ color: 'var(--muted)' }}>
        目前沒有公開的家教案件。先填老師報名表，有適合的案子會優先通知你。
      </p>
    );
  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {cases.map((c) => {
        const status = c.status ?? 'open';
        const closed = status === 'closed';
        const tier = c.minTier ? tierLabel[c.minTier] : null;
        return (
          <div key={c.code} className="bg-white flex flex-col p-6" style={{ border: '1px solid var(--border)', opacity: closed ? 0.7 : 1 }}>
            <div className="flex items-start justify-between gap-3 mb-3">
              <h3 className="font-bold text-base leading-tight" style={{ color: 'var(--navy)' }}>
                <span className="text-xs font-semibold mr-2" style={{ color: 'var(--muted)' }}>{c.code}</span>
                {c.title}
              </h3>
              <span
                className="text-[11px] font-semibold px-2 py-0.5 shrink-0"
                style={closed
                  ? { background: 'rgba(11,10,63,0.06)', color: 'var(--muted)' }
                  : { background: 'rgba(15,81,50,0.1)', color: '#0F5132' }}
              >
                {statusLabel[status]}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {tier && (
                <span className="text-[11px] font-semibold px-2 py-0.5" style={{ background: tier.bg, color: tier.color }}>{tier.label}</span>
              )}
              {c.goal && (
                <span className="text-[11px] px-2 py-0.5" style={{ background: 'rgba(11,10,63,0.05)', color: 'var(--navy)' }}>{c.goal}</span>
              )}
              {(c.mode || c.area) && (
                <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5" style={{ background: 'rgba(30,86,160,0.07)', color: '#1E56A0' }}>
                  <MapPin aria-hidden="true" size={10} />
                  {[c.mode, c.area].filter(Boolean).join(' ')}
                </span>
              )}
            </div>
            {c.schedule && (
              <p className="inline-flex items-center gap-1.5 text-sm mb-2" style={{ color: 'var(--navy)' }}>
                <Clock aria-hidden="true" size={14} />
                {c.schedule}
              </p>
            )}
            {c.need && (closed ? (
              <p className="text-sm leading-relaxed mb-3 flex-grow" style={{ color: 'var(--muted)' }}>{c.need}</p>
            ) : (
              <a
                href={lineMsg(`應徵 ${c.code}`)}
                target="_blank"
                rel="noopener noreferrer"
                data-track="tutor_case_apply_click"
                data-cta-location="case_text"
                data-item-name={c.code}
                data-item-category="tutor_case"
                title={`老師點這裡應徵 ${c.code}`}
                className="block text-sm leading-relaxed mb-3 flex-grow hover:underline underline-offset-4"
                style={{ color: 'var(--muted)' }}
              >
                {c.need}
              </a>
            ))}
            {c.budget && <p className="text-sm font-bold mb-4" style={{ color: 'var(--navy)' }}>預算時薪 {c.budget}</p>}
            {closed ? (
              <span className="mt-auto text-center py-2.5 text-sm font-semibold" style={{ background: 'rgba(11,10,63,0.05)', color: 'var(--muted)' }}>已成交</span>
            ) : (
              <a
                href={lineMsg(`應徵 ${c.code}`)}
                target="_blank"
                rel="noopener noreferrer"
                data-track="tutor_case_apply_click"
                data-cta-location="case_card"
                data-item-name={c.code}
                data-item-category="tutor_case"
                className="mt-auto inline-flex items-center justify-center gap-2 py-2.5 text-sm font-semibold"
                style={{ background: '#00B900', color: '#FFFFFF' }}
              >
                <Send aria-hidden="true" size={15} />
                我要應徵 {c.code}
              </a>
            )}
          </div>
        );
      })}
    </div>
  );
}
