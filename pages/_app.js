import Head from 'next/head';
import { Analytics } from '@vercel/analytics/next';
import '../styles/village.css';
import '../styles/page.css';

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <meta name="google-site-verification" content="XAF8_f-KtcQ71011FwHOC3vo0xlVGFyh67Ylt2JD7No" />
        <link rel="icon" type="image/png" href="/logo.png" sizes="32x32" />
        <link rel="apple-touch-icon" href="/logo.png" sizes="180x180" />
        <meta name="theme-color" content="#1b1a20" />
      </Head>
      <Component {...pageProps} />
      <Analytics />
    </>
  );
}
