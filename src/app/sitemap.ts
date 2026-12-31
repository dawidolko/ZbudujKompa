/* dynamic: Required under `output: 'export'` — the sitemap is generated once at build time rather than served by
   a running route handler.
   sitemap: Sitemap. Routes come from `allContentRoutes`, the same list that builds the navigation, so a new
   page cannot appear in the menu while being missing from the sitemap. Every entry carries
   `alternates.languages`, which is how hreflang is expressed in a sitemap. Without it each language variant
   looks like an unrelated page and search engines may treat one as a duplicate of the other.
   lastModified: A fixed date rather than `new Date()`. Stamping the build time would mark every page as
   modified on every deploy, which trains crawlers to ignore the field. This is bumped when the content
   actually changes.
   dated: Articles and guides carry their own dates, and so does a page newer than the site-wide one, so their entries tell a crawler exactly which pages
   changed instead of sharing the site-wide date. */
import type { MetadataRoute } from 'next';
import { defaultLocale, locales, localeTags } from '@/i18n/config';
import { articles } from '@/lib/blog';
import { guides } from '@/lib/guides';
import { allContentRoutes } from '@/lib/navigation';
import { absoluteLocaleUrl } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = allContentRoutes();

  const lastModified = new Date('2026-08-01');

  const dated = new Map<string, Date>([
    ['/skladanie-3d', new Date('2026-12-31')],
    ...articles.map((a) => [`/artykuly/${a.slug}`, new Date(a.updated ?? a.published)] as const),
    ...guides.map((g) => [`/poradniki/${g.slug}`, new Date(g.updated)] as const),
  ]);

  return locales.flatMap((locale) =>
    routes.map((route) => ({
      url: absoluteLocaleUrl(locale, route),
      lastModified: dated.get(route) ?? lastModified,
      changeFrequency: 'monthly' as const,
      priority: route === '/' ? 1 : route.split('/').filter(Boolean).length === 1 ? 0.8 : 0.6,
      alternates: {
        languages: {
          ...Object.fromEntries(
            locales.map((code) => [localeTags[code], absoluteLocaleUrl(code, route)]),
          ),
          'x-default': absoluteLocaleUrl(defaultLocale, route),
        },
      },
    })),
  );
}
