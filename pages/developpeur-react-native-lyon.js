import Head from 'next/head';
import Seo, { SITE_URL } from '../components/Seo';

const PATH = '/developpeur-react-native-lyon';
const URL = `${SITE_URL}/fr${PATH}`;
const TITLE = 'Développeur React Native à Lyon | Théo Le Sommier';
const DESCRIPTION = "Près de trois ans sur une même appli React Native, d'Expo 42 à Expo 51\u00a0: messagerie, marque blanche, iOS et Android. Disponible à Lyon, en CDI ou en freelance.";

// De la plus récente à la plus ancienne : la dernière ligne est le pied de la tour.
const VERSIONS = [
  ['Mai 2024', '51', '0.74'],
  ['Mars 2024', '50', '0.73'],
  ['Août 2023', '49', '0.72'],
  ['Fév. 2023', '47', '0.70'],
  ['Juil. 2022', '45', '0.68'],
  ['Mai 2022', '43', '0.64'],
  ['Sept. 2021', '42', '0.63'],
];

const SERVICES = [
  ['Reprendre une appli existante', 'Je lis le code, je remets les dépendances à jour et je corrige ce qui bloque avant d\'ajouter quoi que ce soit.'],
  ['Ajouter une fonctionnalité', 'Messagerie, notifications, événements, parcours d\'inscription\u00a0: des sujets que j\'ai déjà traités sur une appli publiée.'],
  ['Créer une première version', 'Avec Expo, pour iOS et Android. Je peux aussi faire le site et le serveur qui vont avec, en Next.js et Supabase.'],
  ['Rejoindre votre équipe', 'En CDI, à Lyon ou aux alentours. Je travaille aussi en React et en Next.js côté web.'],
];

const QUESTIONS = [
  ['React Native ou deux applis natives\u00a0?', "Avec React Native, l'essentiel du code est écrit une seule fois pour iOS et Android. Je le conseille pour une appli de contenu, de messagerie, de réservation ou de vente. Pour un jeu en 3D ou une appli très liée au matériel du téléphone, le natif reste un meilleur choix."],
  ['Avec ou sans Expo\u00a0?', "Avec, dans presque tous les cas. La documentation de React Native recommande de partir d'un framework comme Expo pour une nouvelle appli, et c'est ce que j'ai utilisé chez SuperConnectr."],
  ["Mon appli est sur une vieille version d'Expo. C'est grave\u00a0?", "Ça le devient avec le temps. Apple et Google relèvent régulièrement les versions minimales qu'ils acceptent, et une appli trop ancienne finit par ne plus pouvoir être mise à jour. Je monte une ou deux versions à la fois\u00a0: c'est plus sûr que de tout rattraper d'un coup."],
  ['Vous travaillez à distance\u00a0?', 'Oui. Je suis basé à Lyon 7e et je me déplace dans la région.'],
];

export default function ReactNativeLyon({ links, colin }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': URL,
        url: URL,
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: 'fr',
        about: {
          '@type': 'Person',
          name: 'Théo Le Sommier',
          jobTitle: 'Développeur React Native',
          url: SITE_URL,
          sameAs: [links.linkedin, 'https://github.com/skkyox'],
          address: { '@type': 'PostalAddress', addressLocality: 'Lyon', postalCode: '69007', addressCountry: 'FR' },
          knowsAbout: ['React Native', 'Expo', 'SendBird', 'React', 'Next.js'],
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Théo Le Sommier', item: `${SITE_URL}/fr` },
          { '@type': 'ListItem', position: 2, name: 'Développeur React Native à Lyon', item: URL },
        ],
      },
    ],
  };

  return (
    <div className="pg">
      <Seo title={TITLE} description={DESCRIPTION} path={PATH} image="/village/apercu-react-native.jpg" locales={['fr']} jsonLd={jsonLd} />
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <link rel="preload" as="font" type="font/woff2" href="/village/fonts/jacquard-24.woff2" crossOrigin="anonymous" />
        <link rel="preload" as="font" type="font/woff2" href="/village/fonts/jersey-20.woff2" crossOrigin="anonymous" />
      </Head>

      {/* Liens simples : le jeu a besoin d'un vrai chargement de page pour démarrer. */}
      <header className="pg-top pg-in">
        <a className="key" href="/fr">Théo Le Sommier</a>
        <a className="key" href="#contact">Contact</a>
      </header>

      <main>
        <div className="pg-hero pg-in">
          <div>
            <h1>Développeur React Native à&nbsp;Lyon</h1>
            <p className="pg-lead">Je m'appelle Théo Le Sommier. J'ai développé pendant près de trois ans l'appli mobile de SuperConnectr, une entreprise lyonnaise qui équipe des clubs d'affaires et des réseaux professionnels.</p>
            <p>Je cherche un CDI ou des missions en freelance, à Lyon et alentours.</p>
            <div className="row">
              <a className="btn" href={`mailto:${links.mail}`}>M'écrire</a>
              <a className="btn line" href={links.cv.fr} download>Télécharger le CV</a>
            </div>
          </div>
          <figure className="pg-scene">
            <div><img src="/village/img/tour-des-messagers.webp" width="528" height="464" alt="En pixel art, Théo et Colin le messager au pied d'une tour de pierre entourée de pigeons" fetchPriority="high" /></div>
            <figcaption><b>{colin.name}</b><span>{colin.say[0]}</span></figcaption>
          </figure>
        </div>

        <section className="pg-in">
          <h2>Près de trois ans sur une même appli</h2>
          <div className="pg-split">
            <div className="pg-text">
              <p>De septembre 2021 à juin 2024, j'ai travaillé sur une appli iOS et Android en React Native et Expo. J'y ai fait plus de 1&nbsp;000 commits.</p>
              <h3>Six montées de version</h3>
              <p>À mon arrivée, l'appli était sur Expo 42. À mon départ, elle était sur Expo 51. J'ai fait les six montées de version entre les deux, et l'appli est passée de React Native 0.63 à 0.74.</p>
              <h3>Une messagerie en temps réel</h3>
              <p>En juin 2023, j'ai intégré SendBird pour que les membres discutent entre eux dans l'appli.</p>
              <h3>Un seul code, plusieurs applis</h3>
              <p>SuperConnectr publie une appli par client à partir du même code. Chacune a son nom, son icône, ses textes et ses réglages. J'ai préparé celles de <a href="https://apps.apple.com/fr/app/club-cic-international/id6474674065" target="_blank" rel="noopener">Club CIC International</a> et de <a href="https://apps.apple.com/fr/app/setam-com/id6476964873" target="_blank" rel="noopener">SETAM COM'</a>, toutes deux sur l'App Store.</p>
              <h3>Le quotidien</h3>
              <p>L'inscription, les événements, l'ajout au calendrier, les notifications, les traductions, et les bugs.</p>
            </div>
            <div className="pg-tower">
              <table>
                <caption>L'appli SuperConnectr, de mon arrivée à mon départ</caption>
                <thead><tr><th scope="col">Date</th><th scope="col">Expo</th><th scope="col">React Native</th></tr></thead>
                <tbody>
                  {VERSIONS.map(([date, expo, rn]) => <tr key={expo}><th scope="row">{date}</th><td>{expo}</td><td>{rn}</td></tr>)}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="pg-gold">
          <div className="pg-in">
            <h2>Ce que je peux faire pour vous</h2>
            <dl>{SERVICES.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
          </div>
        </section>

        <section className="pg-in pg-faq">
          <h2>Questions fréquentes</h2>
          <div>{QUESTIONS.map(([question, answer]) => <div key={question}><h3>{question}</h3><p>{answer}</p></div>)}</div>
        </section>

        <section className="pg-in pg-contact" id="contact">
          <h2>On en parle&nbsp;?</h2>
          <p>Un poste, une mission ou une simple question&nbsp;: écrivez-moi ou appelez-moi.</p>
          <div className="row">
            <a className="btn" href={`mailto:${links.mail}`}>{links.mail}</a>
            <a className="btn line" href={links.telHref}>{links.tel}</a>
            <a className="btn line" href={links.linkedin} target="_blank" rel="noopener">LinkedIn</a>
          </div>
        </section>
      </main>

      <footer className="pg-in pg-foot">
        <p>Le reste de mon parcours se visite&nbsp;: <a href="/fr">entrer dans le village</a>.</p>
        <p>Pour une boutique Shopify, c'est chez <a href="https://deweto-agency.com/">Deweto</a>.</p>
      </footer>
    </div>
  );
}

// Page en français seulement : pas de version anglaise à cette adresse.
export async function getStaticProps({ locale }) {
  if (locale !== 'fr') return { notFound: true };
  const { LINKS, TXT } = require('../public/village/content.js');
  const { name, say } = TXT.fr.npc.tour;
  return { props: { links: LINKS, colin: { name, say } } };
}
