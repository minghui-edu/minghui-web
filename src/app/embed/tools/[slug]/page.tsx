import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TOOLS, getTool } from '@/lib/tools/defs';
import ToolPlayer from '@/components/tools/ToolPlayer';

export function generateStaticParams() {
  return TOOLS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const t = getTool(slug);
  if (!t) return {};
  return {
    title: t.title,
    // 嵌入版不收錄，權重留給正式頁
    robots: { index: false, follow: true },
    alternates: { canonical: `https://www.minghuiedu.com/tools/${t.slug}` },
  };
}

export default async function EmbedToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!getTool(slug)) notFound();
  return (
    <main id="main-content" style={{ background: '#fff', color: 'var(--navy)' }}>
      <ToolPlayer slug={slug} embed />
    </main>
  );
}
