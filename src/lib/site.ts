import type { Metadata } from 'next';
import type { Locale } from '@/i18n/config';
import { defaultLocale, localePath, locales, localeTags, ogLocales } from '@/i18n/config';

/** Site-wide constants — one source of truth for SEO and contact details. */
export const site = {
  name: 'ZbudujKompa',
  shortName: 'ZbudujKompa',
  /** Production address — matches the CNAME file used by GitHub Pages. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://zbudujkompa.dawidolko.pl',
  email: 'kontakt@zbudujkompa.pl',
  /** Repository, linked from the footer and the humans-readable metadata. */
  repository: 'https://github.com/dawidolko/ZbudujKompa',
  author: 'Dawid Olko',
  authorUrl: 'https://dawidolko.pl',
  /** GitHub Sponsors page, linked from the footer and the header support panel. */
  sponsorUrl: 'https://github.com/sponsors/dawidolko',
  /** Buy Coffee page, the one-time alternative next to GitHub Sponsors. */
  coffeeUrl: 'https://buycoffee.to/dawidolko',
  locale: 'pl-PL',
} as const;

/**
 * Where to reach the person behind the site, for the build help page.
 *
 * Separate from `site` above, which is about the site itself: this is personal
 * contact detail, and keeping the two apart makes it obvious which is which.
 * No phone number by choice — email and social reach the same person without
 * publishing a number that cannot be unpublished.
 */
export const contact = {
  email: 'dawid_olko@outlook.com',
  portfolio: 'https://dawidolko.pl',
  workstation: 'https://workstation.dawidolko.pl',
  instagram: 'https://instagram.com/dawid_olko',
  instagramHandle: '@dawid_olko',
  facebook: 'https://www.facebook.com/olkodawid/',
} as const;

/** Builds an absolute URL — required in Open Graph tags and structured data. */
export function absoluteUrl(path = '/'): string {
  const base = site.url.replace(/\/$/, '');
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalized}`;
}

/** Absolute URL for a locale-prefixed route. */
export function absoluteLocaleUrl(locale: Locale, path = '/'): string {
  return absoluteUrl(localePath(locale, path));
}

/**
 * Canonical URL of a localized page.
 *
 * Each language variant is canonical to itself. Pointing every locale at the
 * default one would tell search engines the other language is a duplicate and
 * keep it out of the index — the opposite of what hreflang is for.
 */
export function canonicalUrl(locale: Locale, path = '/'): string {
  return absoluteLocaleUrl(locale, path);
}

/** Canonical URL for pages outside the locale segments (e.g. the root). */
export function defaultCanonicalUrl(path = '/'): string {
  return absoluteLocaleUrl(defaultLocale, path);
}

/** The shared social card. The file is 1200x630, the size Open Graph consumers expect. */
export const ogImage = {
  url: absoluteUrl('/og-default.png'),
  width: 1200,
  height: 630,
  alt: 'Strona główna ZbudujKompa: hasło Złóż komputer bez zgadywania obok rysunku płyty głównej',
};

/**
 * Generic middle parts for a title that is too short on its own. A page can pass
 * its own, more specific hints first; these are the fallback.
 */
const titleHints: Record<Locale, string[]> = {
  pl: [
    'poradnik składania PC',
    'poradnik składania komputera',
    'jak złożyć komputer krok po kroku',
  ],
  en: ['PC building guide', 'a guide to building your own PC', 'how to build a PC step by step'],
};

/** Shortest and longest title a search result shows in full. */
const TITLE_MIN = 50;
const TITLE_MAX = 60;

/**
 * Builds a <title> of 50-60 characters: the page label first, the brand last.
 *
 * A short label gets a middle part, the page's own `hints` first and the generic
 * ones after, and the first candidate that lands in range wins. When none does,
 * the longest one that still fits is used; a label too long for the brand is
 * shown alone, since the label is what the reader searched for.
 */
export function seoTitle(
  label: string,
  locale: Locale,
  hints: string[] = [],
): { absolute: string } {
  const brand = ` — ${site.name}`;
  const candidates = [
    label,
    ...[...hints, ...titleHints[locale]].map((hint) => `${label} — ${hint}`),
  ].map((candidate) => `${candidate}${brand}`);
  const inRange = candidates.find((c) => c.length >= TITLE_MIN && c.length <= TITLE_MAX);
  if (inRange) return { absolute: inRange };
  const fitting = candidates
    .filter((c) => c.length <= TITLE_MAX)
    .sort((a, b) => b.length - a.length)[0];
  return { absolute: fitting ?? label };
}

/** Closing calls to action, short to long, so one can be picked to fit the length. */
const callsToAction: Record<Locale, string[]> = {
  pl: [
    'Sprawdź.',
    'Sprawdź szczegóły.',
    'Zobacz, co wybrać.',
    'Przeczytaj, zanim kupisz.',
    'Sprawdź, zanim kupisz części.',
    'Przeczytaj i złóż komputer bez zgadywania.',
  ],
  en: [
    'Take a look.',
    'See the details.',
    'Read before you buy.',
    'See what to choose and why.',
    'Read it before you buy parts.',
    'Read on and build your PC with confidence.',
  ],
};

const DESCRIPTION_MIN = 140;
const DESCRIPTION_MAX = 160;

const sentencesOf = (text: string): string[] => {
  const clean = text
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/([^.!?])$/, '$1.');
  /* Split only where whitespace follows the punctuation, so "G.Skill" or "3.1"
     stay inside their sentence. */
  return clean ? clean.split(/(?<=[.!?])\s+/) : [];
};

/**
 * Builds a meta description of 140-160 characters that ends with a call to action.
 *
 * The page text comes first, then `extra` (a sentence that adds what the page
 * covers), cut at a sentence end. A call to action is chosen from the page's own
 * `cta` list and then the generic one, so that the total lands in range. Only
 * when no combination does is the longest one that fits used.
 */
export function seoDescription(
  text: string,
  extra = '',
  locale: Locale = defaultLocale,
  cta: string[] = [],
): string {
  const sentences = [...sentencesOf(text), ...sentencesOf(extra)];
  const actions = [...cta, ...callsToAction[locale]];
  /* Every text with a call to action first, the bare texts after, so a closing
     call to action wins whenever some combination fits. */
  const bases = sentences.map((_, index) => sentences.slice(0, sentences.length - index).join(' '));
  const candidates = [
    ...bases.flatMap((base) => actions.map((action) => `${base} ${action}`)),
    ...bases,
  ];
  const inRange = candidates.find(
    (c) => c.length >= DESCRIPTION_MIN && c.length <= DESCRIPTION_MAX,
  );
  if (inRange) return inRange;
  const fitting = candidates
    .filter((c) => c.length <= DESCRIPTION_MAX)
    .sort((a, b) => b.length - a.length)[0];
  if (fitting) return fitting;
  const first = sentences[0] ?? '';
  return `${first.slice(0, DESCRIPTION_MAX - 3).replace(/\s+\S*$/, '')}...`;
}

/**
 * Everything a page's metadata needs, from one call.
 *
 * Next.js replaces a parent's `openGraph` and `twitter` objects instead of merging
 * them, so a page that sets only `og:url` loses the site name, the locale and the
 * card text. Building the whole set here keeps every page complete: a 50-60
 * character title, a 140-160 character description, a self-referencing canonical,
 * reciprocal hreflang with x-default, and matching Open Graph and Twitter tags.
 */
export function pageMetadata({
  locale,
  path,
  label,
  description,
  descriptionExtra = '',
  titleHints: hints = [],
  cta = [],
  absoluteTitle,
  ogTitle,
  type = 'website',
  publishedTime,
  modifiedTime,
  authors,
  robots,
}: {
  locale: Locale;
  /** Route relative to the locale segment, e.g. `/platformy/am5`. */
  path: string;
  /** The page's own name; the title is built around it. */
  label: string;
  description: string;
  descriptionExtra?: string;
  titleHints?: string[];
  cta?: string[];
  /** A finished title, used as is instead of one built from `label`. */
  absoluteTitle?: string;
  ogTitle?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  robots?: Metadata['robots'];
}): Metadata {
  const title = absoluteTitle ? { absolute: absoluteTitle } : seoTitle(label, locale, hints);
  const text = seoDescription(description, descriptionExtra, locale, cta);
  const url = canonicalUrl(locale, path);
  const socialTitle = ogTitle ?? title.absolute;

  return {
    title,
    description: text,
    alternates: {
      canonical: url,
      languages: {
        ...Object.fromEntries(
          locales.map((code) => [localeTags[code], absoluteLocaleUrl(code, path)]),
        ),
        'x-default': absoluteLocaleUrl(defaultLocale, path),
      },
    },
    openGraph: {
      type,
      locale: ogLocales[locale],
      alternateLocale: locales.filter((code) => code !== locale).map((code) => ogLocales[code]),
      siteName: site.name,
      title: socialTitle,
      description: text,
      url,
      images: [ogImage],
      ...(type === 'article' && publishedTime ? { publishedTime } : {}),
      ...(type === 'article' && modifiedTime ? { modifiedTime } : {}),
      ...(type === 'article' && authors ? { authors } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description: text,
      images: [ogImage.url],
    },
    ...(robots ? { robots } : {}),
  };
}
