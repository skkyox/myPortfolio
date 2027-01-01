/** @type {import('next').NextConfig} */
const nextConfig = {
  i18n: {
    locales: ['en', 'fr'],
    defaultLocale: 'en',
    localeDetection: false,
  },
  // L'ancienne page des réalisations est devenue le marché du village.
  async redirects() {
    return [
      { source: '/realisations', destination: '/', permanent: true },
      // Page en français seulement. /en/ désigne ici l'adresse sans préfixe (langue par défaut).
      { source: '/en/developpeur-react-native-lyon', destination: '/fr/developpeur-react-native-lyon', locale: false, permanent: true },
    ];
  },
};

module.exports = nextConfig;
