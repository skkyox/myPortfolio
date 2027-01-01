import { memo, useEffect } from 'react';
import Head from 'next/head';
import Seo, { SITE_URL } from '../components/Seo';

const SEO = {
  fr: {
    title: 'Théo Le Sommier — Développeur Web & Mobile à Lyon',
    description: 'Développeur React Native, Next.js et Shopify à Lyon, disponible en CDI ou en freelance. Son portfolio est un village en pixel art à visiter.',
  },
  en: {
    title: 'Théo Le Sommier — Web & Mobile Developer in Lyon',
    description: 'React Native, Next.js and Shopify developer in Lyon, France, open to permanent and freelance work. His portfolio is a pixel art village you can walk around.',
  },
};

// Le jeu est en JavaScript simple, dans public/village. L'ordre compte.
const SCRIPTS = ['art', 'content', 'world', 'game'].map((name) => `/village/${name}.js`);

export default function Village({ locale, ui, sections, links }) {
  useEffect(() => {
    if (window.villageLang) return;
    // Changement de langue depuis le jeu : l'adresse et le cookie suivent, sans recharger.
    window.villageLang = (lang) => {
      document.cookie = `NEXT_LOCALE=${lang};path=/;max-age=31536000`;
      window.history.replaceState(window.history.state, '', lang === 'fr' ? '/fr' : '/');
      document.title = SEO[lang].title;
    };
    for (const src of SCRIPTS) {
      const script = document.createElement('script');
      script.src = src;
      script.async = false;
      document.body.appendChild(script);
    }
  }, []);

  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: ui.title,
    jobTitle: sections[0].cards[0].sub,
    description: sections[0].cards[0].lines.join(' '),
    url: SITE_URL,
    image: `${SITE_URL}/profile.jpg`,
    email: `mailto:${links.mail}`,
    sameAs: [links.linkedin, 'https://github.com/skkyox'],
    worksFor: { '@type': 'Organization', name: 'Deweto', url: 'https://deweto-agency.com/' },
    address: { '@type': 'PostalAddress', addressLocality: 'Lyon', postalCode: '69007', addressCountry: 'FR' },
    knowsAbout: ['React', 'React Native', 'Next.js', 'Vue.js', 'Shopify', 'Shopify Liquid', 'Headless commerce'],
  };

  return (
    <>
      <Seo title={SEO[locale].title} description={SEO[locale].description} path="/" image={`/village/apercu-${locale}.jpg`} jsonLd={personJsonLd} />
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <link rel="preload" as="font" type="font/woff2" href="/village/fonts/jacquard-24.woff2" crossOrigin="anonymous" />
        <link rel="preload" as="font" type="font/woff2" href="/village/fonts/jersey-20.woff2" crossOrigin="anonymous" />
      </Head>
      <noscript>
        <style>{'html,body{overflow:auto!important}#title,#game{display:none!important}.texte{position:static!important;width:auto!important;height:auto!important;clip-path:none!important;white-space:normal!important;max-width:720px;margin:auto;padding:24px}.texte a{color:#f0c419}'}</style>
      </noscript>
      <Game ui={ui} />
      <TextVersion ui={ui} sections={sections} links={links} locale={locale} />
    </>
  );
}

// Coquille du jeu. React ne la redessine jamais : c'est game.js qui la fait vivre.
const Game = memo(function Game({ ui }) {
  return (
    <>
      <canvas id="game" tabIndex={0} aria-label="Village" />
      <header id="hud" hidden>
        <button id="btn-book" className="key">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2h5v1h2V2h5v11H9v1H7v-1H2zM3 3v9h4V4H6V3zm7 0v1H9v8h4V3z" /></svg>
          <span /><b id="count" />
        </button>
        <button id="btn-map" className="key">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 3h1V2h3v1h1v1h4V3h1V2h3v1h1v11h-1v-1h-3v1h-1v1H6v-1H5v-1H2v1H1zm4 1v8h1V4zm5 1v8h1V5z" /></svg>
          <span />
        </button>
        <i />
        <button id="btn-lang" className="key small" />
        <button id="btn-sound" className="key small">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M2 6h3V5h1V4h1V3h1v10H7v-1H6v-1H5v-1H2z" />
            <path className="on" d="M10 6h1v4h-1zM12 4h1v8h-1z" />
            <path className="off" d="M10 6h1v1h1v1h1V7h1V6h1v1h-1v1h-1v1h1v1h-1V9h-1v1h-1V9h1V8h-1V7h-1z" />
          </svg>
        </button>
      </header>

      <div id="zone" role="status" aria-live="polite"><strong /><span /></div>
      <p id="hint" hidden />
      <button id="act" className="btn" hidden />

      <main id="title">
        <div>
          <h1>{ui.title.replace('Le ', 'Le\u00a0')}</h1>
          <p className="job">{ui.job}</p>
          <p className="avail">{ui.avail}</p>
          <button id="start" className="btn">{ui.enter}</button>
        </div>
        <button id="title-lang" className="key">{ui.otherLang}</button>
      </main>

      <section id="dlg" role="dialog" aria-live="polite" hidden>
        <div className="who"><canvas id="face" width="18" height="17" /><div><h2 /><p id="say" /></div></div>
        <div id="card" />
        <div id="opts" className="row" />
      </section>

      <section id="panel" role="dialog" aria-modal="true" aria-labelledby="panel-title" hidden>
        <div className="bar"><h2 id="panel-title" /><button id="panel-close" className="btn line" /></div>
        <div id="panel-body" />
      </section>
      <div id="fade" />
    </>
  );
}, () => true);

function TextVersion({ ui, sections, links, locale }) {
  return (
    <article className="texte">
      <p>{ui.title}, {ui.job}. {ui.avail}.</p>
      {sections.map((section) => (
        <section key={section.title}>
          <h2>{section.title}</h2>
          {section.cards.map((card) => (
            <div key={card.title}>
              <h3>{card.title}</h3>
              {(card.sub || card.date) && <p>{[card.sub, card.date].filter(Boolean).join(', ')}</p>}
              {card.lines.map((line) => <p key={line}>{line}</p>)}
              {card.url && <p><a href={card.url} tabIndex={-1}>{card.url}</a></p>}
              {card.page && <p><a href={card.page.url} tabIndex={-1}>{card.page.t}</a></p>}
            </div>
          ))}
        </section>
      ))}
      <ul>
        <li><a href={`mailto:${links.mail}`} tabIndex={-1}>{links.mail}</a></li>
        <li><a href={links.telHref} tabIndex={-1}>{links.tel}</a></li>
        <li><a href={links.linkedin} tabIndex={-1}>LinkedIn</a></li>
        <li><a href={links.cv[locale]} tabIndex={-1}>{ui.cv}</a></li>
      </ul>
    </article>
  );
}

// Les textes viennent du jeu lui-même : une seule source pour les deux versions.
export async function getStaticProps({ locale }) {
  const { LINKS, PROJECTS, SECTIONS, TXT } = require('../public/village/content.js');
  const T = TXT[locale];
  const sections = SECTIONS.map(([key, ids]) => ({
    title: T.sections[key],
    cards: ids.map((id) => {
      const card = T.npc[id].card;
      const project = PROJECTS[id];
      const tags = project?.tags || card.tags;
      return {
        title: project?.name || card.t,
        sub: card.s || null,
        date: card.d || null,
        url: project?.url || null,
        page: card.page || null,
        lines: [
          ...(card.p || []),
          ...(card.l || []),
          ...(card.figs || []).map(([n, label]) => `${n} ${label}`),
          ...(card.rows || []).map(([name, ...rest]) => `${name} : ${rest.filter(Boolean).join(', ')}`),
          ...(card.groups || []).map(([name, list]) => `${name} : ${list.join(', ')}`),
          ...(tags ? [tags.join(', ')] : []),
        ],
      };
    }),
  }));
  const { title, job, avail, enter, cv } = T;
  return { props: { locale, sections, links: LINKS, ui: { title, job, avail, enter, cv, otherLang: locale === 'fr' ? 'English' : 'Français' } } };
}
