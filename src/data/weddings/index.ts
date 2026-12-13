import { parseWeddingConfig, type WeddingConfig } from '@/lib/wedding-schema';
import { keerthiAjayWedding } from './keerthi-ajay-wedding';

// Register new invitations here. Configs are validated when this module is
// loaded, so an invalid config fails `next build` rather than shipping.
const weddings: WeddingConfig[] = [keerthiAjayWedding].map(parseWeddingConfig);

export function getAllWeddings(): WeddingConfig[] {
  return weddings;
}

export function getWeddingBySlug(slug: string): WeddingConfig | undefined {
  return weddings.find((wedding) => wedding.slug === slug);
}

/** With exactly one invitation configured, it is served at the site root (`/`) as well as at `/<slug>`. */
export function getHomeWedding(): WeddingConfig | undefined {
  return weddings.length === 1 ? weddings[0] : undefined;
}
