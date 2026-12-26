/**
 * Supported locales.
 *
 * Polish is first and is the default: the site is written for a Polish
 * audience, and the ordering here also drives the language switcher, so the
 * primary language should lead there too.
 * localePath: Builds a locale-prefixed path. Every route lives under a locale segment, so links never have to
 * special-case the default language.
 * switchLocaleInPath: Swaps the locale segment of a pathname, keeping the rest intact. Used by the language
 * switcher to stay on the same page across languages.
 */
export const locales = ['pl', 'en'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'pl';

export const localeNames: Record<Locale, string> = {
  pl: 'Polski',
  en: 'English',
};

export const localeTags: Record<Locale, string> = {
  en: 'en',
  pl: 'pl-PL',
};

export const ogLocales: Record<Locale, string> = {
  en: 'en_US',
  pl: 'pl_PL',
};

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function localePath(locale: Locale, path = '/'): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const clean = normalized === '/' ? '' : normalized.replace(/\/$/, '');
  return `/${locale}${clean}/`;
}

export function switchLocaleInPath(pathname: string, nextLocale: Locale): string {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length > 0 && isLocale(segments[0]!)) {
    segments[0] = nextLocale;
    return `/${segments.join('/')}/`;
  }
  return localePath(nextLocale, pathname);
}
