import type { WeddingConfig } from '@/lib/wedding-schema';
import type { Metadata } from 'next';

// Optional canonical origin (e.g. https://invites.example.com). Without it,
// relative OG image URLs cannot be resolved to absolute URLs by crawlers.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export function getMetadataBase(): URL | undefined {
  return siteUrl ? new URL(siteUrl) : undefined;
}

export function buildWeddingMetadata(wedding: WeddingConfig, path = `/${wedding.slug}`): Metadata {
  const { title, description, ogImage } = wedding.invitation;

  return {
    title,
    description,
    alternates: siteUrl ? { canonical: path } : undefined,
    openGraph: {
      type: 'website',
      title,
      description,
      url: path,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  };
}
