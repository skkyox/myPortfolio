/** @type {import('next').NextConfig} */
const nextConfig = {
  i18n: {
    locales: ['en', 'fr'],
    defaultLocale: 'en',
    localeDetection: false,
  },
  // L'ancienne page des réalisations est devenue le marché du village.
  async redirects() {
    return [{ source: '/realisations', destination: '/', permanent: false }];
  },
};

module.exports = nextConfig;
