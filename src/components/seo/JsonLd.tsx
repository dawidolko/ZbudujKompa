import { serializeJsonLd } from '@/lib/json-ld';

/**
 * Renders a JSON-LD structured data block.
 *
 * The payload goes through `serializeJsonLd`, which escapes `<`, `>`, `&` and
 * the two Unicode line separators. Without that escape a string containing "</script>" would close the
 * tag early and inject markup into the page — the standard XSS vector for
 * inline JSON. All data here is authored in the repository rather than
 * user-supplied, but the escape costs nothing and makes the component safe to
 * reuse with any input.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: serializeJsonLd(data),
      }}
    />
  );
}

/**
 * WebApplication structured data for an interactive tool page.
 *
 * Describes what the page visibly is: a free tool that runs in the browser.
 * The price is zero because the site is free; no rating is claimed, since the
 * site collects none.
 */
export function ToolJsonLd({
  name,
  description,
  url,
  inLanguage,
}: {
  name: string;
  description: string;
  url: string;
  inLanguage: string;
}) {
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name,
        description,
        url,
        inLanguage,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'PLN' },
      }}
    />
  );
}
