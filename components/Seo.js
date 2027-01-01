import Head from 'next/head';
import { useRouter } from 'next/router';

export const SITE_URL = 'https://theo-lesommier.com';
const DEFAULT_LOCALE = 'en';

// Central SEO tags: title, description, canonical, hreflang, Open Graph,
// Twitter Card and optional JSON-LD structured data.
export default function Seo({
  title,
  description,
  path = '/',
  image = '/profile.jpg',
  type = 'website',
  locales = ['en', 'fr'],
  jsonLd,
}) {
  const { locale } = useRouter();
  const cleanPath = path === '/' ? '' : path;
  const localePrefix = locale === DEFAULT_LOCALE ? '' : `/${locale}`;

  const canonicalPath = `${localePrefix}${cleanPath}`;
  const canonical = canonicalPath ? `${SITE_URL}${canonicalPath}` : `${SITE_URL}/`;
  const enUrl = cleanPath ? `${SITE_URL}${cleanPath}` : `${SITE_URL}/`;
  const frUrl = `${SITE_URL}/fr${cleanPath}`;
  const ogImage = image.startsWith('http') ? image : `${SITE_URL}${image}`;
  const ogLocale = locale === 'fr' ? 'fr_FR' : 'en_US';

  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />

      {/* hreflang : seulement si la page existe dans les deux langues. */}
      {locales.length > 1 && <link rel="alternate" hrefLang="en" href={enUrl} />}
      {locales.length > 1 && <link rel="alternate" hrefLang="fr" href={frUrl} />}
      {locales.length > 1 && <link rel="alternate" hrefLang="x-default" href={enUrl} />}

      {/* Open Graph */}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content="Théo Le Sommier" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:locale" content={ogLocale} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
    </Head>
  );
}
