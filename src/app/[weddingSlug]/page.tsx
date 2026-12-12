import { WeddingExperience } from '@/components/experience/WeddingExperience';
import { getAllWeddings, getHomeWedding, getWeddingBySlug } from '@/data/weddings';
import { buildWeddingMetadata } from '@/lib/metadata';
import { notFound } from 'next/navigation';

// Only slugs returned by generateStaticParams exist (static export).
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllWeddings().map((wedding) => ({ weddingSlug: wedding.slug }));
}

export async function generateMetadata({ params }: PageProps<'/[weddingSlug]'>) {
  const { weddingSlug } = await params;
  const wedding = getWeddingBySlug(weddingSlug);
  if (!wedding) return {};
  // When this invitation is also served at the root, the root is the canonical address.
  return buildWeddingMetadata(wedding, getHomeWedding()?.slug === wedding.slug ? '/' : undefined);
}

export default async function WeddingPage({ params }: PageProps<'/[weddingSlug]'>) {
  const { weddingSlug } = await params;
  const wedding = getWeddingBySlug(weddingSlug);
  if (!wedding) notFound();

  return <WeddingExperience wedding={wedding} />;
}
