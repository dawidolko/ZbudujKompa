import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import localFont from 'next/font/local';
import '../globals.css';
import { themeInitScript } from '@/lib/theme';
import { a11yInitScript } from '@/lib/accessibility';
import { priceAgeScript } from '@/lib/parts/pricing';
import { ThemeScript } from '@/components/layout/ThemeScript';
import { AccessibilityPanel } from '@/components/layout/AccessibilityPanel';
import { A11yScript } from '@/components/layout/A11yScript';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ChatWidget } from '@/components/chat/ChatWidget';
import { JsonLd } from '@/components/seo/JsonLd';
import { absoluteLocaleUrl, canonicalUrl, ogImage, site } from '@/lib/site';
import { CONTENT_SECURITY_POLICY } from '@/lib/csp';
import { asset } from '@/lib/utils';
import { getDictionary } from '@/i18n';
import {
  defaultLocale,
  isLocale,
  locales,
  localeTags,
  ogLocales,
  type Locale,
} from '@/i18n/config';

/* Both faces are subsets cut for this site: Latin with the Polish letters, and
   only the weights in use. next/font serves them from this origin and inlines
   fallback metrics, so the swap moves nothing. */
const sofiaSans = localFont({
  src: '../../fonts/sofia-sans-wght.woff2',
  weight: '400 800',
  variable: '--font-sofia',
  display: 'swap',
});

const martianMono = localFont({
  src: '../../fonts/martian-mono-wght.woff2',
  weight: '400 700',
  variable: '--font-martian',
  display: 'swap',
  adjustFontFallback: false,
  fallback: ['ui-monospace', 'Menlo', 'Consolas', 'monospace'],
});

const fontVariables = `${sofiaSans.variable} ${martianMono.variable}`;

type LayoutParams = { locale: string };

export function generateStaticParams(): LayoutParams[] {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<LayoutParams>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);

  return {
    title: {
      default: dict.meta.siteTitle,
      template: `%s — ${site.name}`,
    },
    description: dict.meta.siteDescription,
    keywords: [...dict.meta.keywords],
    manifest: asset(locale === 'en' ? '/manifest-en.webmanifest' : '/manifest.webmanifest'),
    alternates: {
      canonical: canonicalUrl(locale, '/'),
      languages: {
        ...Object.fromEntries(
          locales.map((code) => [localeTags[code], absoluteLocaleUrl(code, '/')]),
        ),
        /* x-default tells search engines which variant to serve when none of
           the visitor's languages match one we publish. It follows
           defaultLocale rather than being hard-coded, so changing the default
           language cannot leave this pointing at the old one. */
        'x-default': absoluteLocaleUrl(defaultLocale, '/'),
      },
    },
    openGraph: {
      type: 'website',
      locale: ogLocales[locale],
      alternateLocale: locales.filter((code) => code !== locale).map((code) => ogLocales[code]),
      siteName: site.name,
      title: dict.meta.siteTitle,
      description: dict.meta.siteDescription,
      url: absoluteLocaleUrl(locale, '/'),
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: dict.meta.siteTitle,
      description: dict.meta.siteDescription,
      images: [ogImage.url],
    },
    referrer: 'strict-origin-when-cross-origin',
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
    },
  };
}

/**
 * Locale segment layout.
 *
 * The document shell lives here rather than in the root layout, because this
 * is the only place that knows the active locale and can therefore put the
 * right value into the `lang` attribute of the served HTML. Setting it
 * client-side would leave crawlers and assistive technology reading the page
 * in the wrong language.
 *
 * Each language links its own web app manifest through generateMetadata, and
 * the head loads the shared floating support button and public/pwa.js, which
 * registers the service worker and drives the footer install button.
 */
export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<LayoutParams>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const typedLocale: Locale = locale;
  const dict = getDictionary(typedLocale);

  return (
    <html lang={localeTags[typedLocale]} className={fontVariables} suppressHydrationWarning>
      <head>
        <meta httpEquiv="Content-Security-Policy" content={CONTENT_SECURITY_POLICY} />
        {/* Runs before first paint and sets data-theme on <html>. It is what
            keeps the chosen theme stable across the full document swap the
            language switcher performs. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {/* Applies stored accessibility preferences before first paint, so a
            reader who has enlarged the text never sees it at the default size
            first — the flash matters most to exactly those readers. */}
        <script dangerouslySetInnerHTML={{ __html: a11yInitScript }} />
        {/* Hides prices past their age limit before anything is painted. */}
        <script dangerouslySetInnerHTML={{ __html: priceAgeScript() }} />
        <script src="/support/support-button.js" defer></script>
        <script src="/pwa.js" defer></script>
      </head>
      <body className="flex min-h-dvh flex-col">
        {/* Re-applies the theme after a client-side navigation, which is where
            the <head> script above does not run. */}
        <ThemeScript />
        <A11yScript />

        <a href="#main-content" className="skip-link">
          {dict.nav.skipToContent}
        </a>

        <Header locale={typedLocale} />

        <main id="main-content" tabIndex={-1} className="flex-1">
          {children}
        </main>

        <Footer locale={typedLocale} dict={dict} />
        <ChatWidget locale={typedLocale} />
        <AccessibilityPanel locale={typedLocale} />

        {/* Site-level identity, emitted once rather than per page. */}
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: site.name,
            url: absoluteLocaleUrl(typedLocale, '/'),
            inLanguage: localeTags[typedLocale],
            description: dict.meta.siteDescription,
            publisher: {
              '@type': 'Person',
              name: site.author,
              url: site.authorUrl,
            },
          }}
        />
      </body>
    </html>
  );
}
