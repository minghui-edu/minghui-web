// 營隊頁開頭大圖右側的主打活動卡（2026-12-21 依 Timy 指示：主打營隊一打開就看得到，不用往下滑）
// 主打活動的挑法與下方「熱烈報名中」相同：先找報名中，沒有就找 featured。
import Image from 'next/image';
import { ChevronRight } from 'lucide-react';
import { TrackedInternalLink } from '@/components/ui/TrackedLink';
import { urlFor } from '@/lib/sanity/image';
import type { SanityActivity } from './ActivitiesGrid';

export function pickFeaturedActivity(activities: SanityActivity[]) {
  return activities.find((a) => a.status === '報名中') ?? activities.find((a) => a.featured);
}

export default function HeroFeaturedCard({ act }: { act: SanityActivity }) {
  const open = act.status === '報名中';
  const imageUrl = act.image ? urlFor(act.image).width(720).url() : null;
  // 海報本身已有營隊名稱與日期，卡片只放完整海報與報名按鈕

  return (
    <TrackedInternalLink
      href={`/exploration/${act.slug}`}
      ga={{ event: 'cta_click', location: 'exploration_hero_card', name: act.slug }}
      className="group block bg-white overflow-hidden shadow-2xl"
      style={{ borderTop: '3px solid var(--accent)' }}
    >
      {imageUrl && (
        <div className="relative aspect-[3/4]" style={{ background: '#FFFFFF' }}>
          <Image
            src={imageUrl}
            alt={act.title}
            fill
            priority
            sizes="(min-width:1024px) 320px, 90vw"
            className="object-contain"
          />
        </div>
      )}
      <div className="p-3">
        <p className="text-center text-xs font-bold tracking-wide mb-2" style={{ color: 'var(--accent)' }}>
          {open ? '主打活動・報名中' : '主打活動'}
        </p>
        <span
          className="flex items-center justify-center gap-1.5 py-3 text-sm font-semibold transition-opacity group-hover:opacity-90"
          style={{ background: 'var(--accent)', color: 'var(--navy)' }}
        >
          {open ? '查看簡章 / 立即報名' : '查看活動'}
          <ChevronRight aria-hidden="true" size={15} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </TrackedInternalLink>
  );
}
