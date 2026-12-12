import { getAllWeddings, getWeddingBySlug } from '@/data/weddings';
import { buildIcs, canOfferCalendar } from '@/lib/calendar';

// Pre-rendered at build time so the invitation stays a static site.
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllWeddings()
    .filter(canOfferCalendar)
    .map((wedding) => ({ weddingSlug: wedding.slug }));
}

export async function GET(_request: Request, ctx: RouteContext<'/[weddingSlug]/calendar.ics'>) {
  const { weddingSlug } = await ctx.params;
  const wedding = getWeddingBySlug(weddingSlug);
  const body = wedding && canOfferCalendar(wedding) ? buildIcs(wedding) : null;
  if (!body) return new Response('Not found', { status: 404 });

  return new Response(body, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'inline; filename="wedding-invitation.ics"',
    },
  });
}
