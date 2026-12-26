/* Shop: Retailer links. A deliberate design note, because it constrains everything here: none of the Polish
   retailers publish a public product API, and Amazon's requires an approved affiliate account. A static site
   could not call them from the browser in any case — there is no CORS access and no server to proxy through.
   What does work, and what this builds, is a search deep link: a URL that opens the retailer with the part
   name already entered. That is a real, working route to buying the component, and it keeps working when a
   shop redesigns its catalogue — which a scraped product id would not. No link here is an affiliate link, and
   the site earns nothing from them.
   locales: Which markets the shop serves, so irrelevant ones can be hidden.
   Morele changed its search URL format: the old path with positional filters (/0/0/,,,,/1/) now returns 404.
   search: Proline handles search with the `s` parameter at the root, not at /szukaj.
   partQuery: The search query for a part. Taken from the table the price refresh uses, so a shop link and an
   automated search look for the same thing. Brand and model together otherwise, because a model name alone is
   ambiguous across manufacturers. */
import type { Locale } from '@/i18n/config';
import { priceQueries } from './parts/price-queries.ts';
import type { Part } from './parts/types.ts';

export type Shop = {
  id: string;
  name: string;
  locales: Locale[];
  search: (query: string) => string;
  note: Record<Locale, string>;
};

export const shops: Shop[] = [
  {
    id: 'xkom',
    name: 'x-kom',
    locales: ['pl'],
    search: (query) => `https://www.x-kom.pl/szukaj?q=${encodeURIComponent(query)}`,
    note: {
      pl: 'Duży wybór podzespołów, sklepy stacjonarne w większych miastach.',
      en: 'A wide component range, with physical stores in larger Polish cities.',
    },
  },
  {
    id: 'morele',
    name: 'Morele',
    locales: ['pl'],
    search: (query) => `https://www.morele.net/wyszukiwarka/?q=${encodeURIComponent(query)}`,
    note: {
      pl: 'Zwykle konkurencyjne ceny, częste promocje na zestawy.',
      en: 'Usually competitive pricing, with frequent bundle promotions.',
    },
  },
  {
    id: 'proline',
    name: 'Proline',
    locales: ['pl'],
    search: (query) => `https://www.proline.pl/?s=${encodeURIComponent(query)}`,
    note: {
      pl: 'Sklep skierowany do składających komputery, dobra dostępność części.',
      en: 'A shop aimed at builders, with good parts availability.',
    },
  },
  {
    id: 'ceneo',
    name: 'Ceneo',
    locales: ['pl', 'en'],
    search: (query) => `https://www.ceneo.pl/;szukaj-${encodeURIComponent(query)}`,
    note: {
      pl: 'Porównywarka cen — pokazuje tę samą część w wielu sklepach naraz.',
      en: 'A price comparison site — it shows the same part across many shops at once.',
    },
  },
  {
    id: 'allegro',
    name: 'Allegro',
    locales: ['pl', 'en'],
    search: (query) => `https://allegro.pl/listing?string=${encodeURIComponent(query)}`,
    note: {
      pl: 'Największy polski serwis z ofertami, także od mniejszych sprzedawców.',
      en: 'The largest Polish marketplace, including offers from smaller sellers.',
    },
  },
  {
    id: 'amazon',
    name: 'Amazon.pl',
    locales: ['pl', 'en'],
    search: (query) => `https://www.amazon.pl/s?k=${encodeURIComponent(query)}`,
    note: {
      pl: 'Międzynarodowa dostępność, przydatne przy częściach trudno dostępnych w Polsce.',
      en: 'International availability, useful for parts hard to find locally.',
    },
  },
  {
    id: 'pcpartpicker',
    name: 'PCPartPicker',
    locales: ['pl', 'en'],
    search: (query) => `https://pcpartpicker.com/search/?q=${encodeURIComponent(query)}`,
    note: {
      pl: 'Baza podzespołów z historią cen i sprawdzaniem zgodności.',
      en: 'A component database with price history and compatibility checking.',
    },
  },
];

export function shopsFor(locale: Locale): Shop[] {
  return shops.filter((shop) => shop.locales.includes(locale));
}

export function priceShops(): Shop[] {
  return shops.filter((shop) => ['ceneo', 'allegro', 'amazon'].includes(shop.id));
}

export function partQuery(part: Part): string {
  return priceQueries[part.id]?.q ?? `${part.brand} ${part.name}`;
}
