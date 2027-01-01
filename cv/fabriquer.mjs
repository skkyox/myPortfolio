// Fabrique les deux CV en PDF : node cv/fabriquer.mjs
// Il faut Chrome et une connexion, pour les polices Google Fonts.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const { LINKS } = createRequire(import.meta.url)('../public/village/content.js');
const SORTIE = fileURLToPath(new URL('../public/village/cv/', import.meta.url));

const CV = {
  fr: {
    fichier: 'CV-Theo-Le-Sommier.pdf',
    titre: 'CV de Théo Le Sommier, développeur React Native, React et Shopify',
    metier: 'Développeur React Native, React et Shopify',
    lieu: 'Lyon 7e',
    intro: "Développeur web et mobile depuis plus de six ans, dont près de trois sur une appli en React Native. J'ai l'habitude de mener un projet seul, de la conception à la mise en ligne. Je cherche un CDI à Lyon ou alentours.",
    experience: ['Expérience', [
      ['Développeur freelance', 'Deweto, Lyon', "Juin 2024 à aujourd'hui", [
        'Création de deux boutiques avec Shopify Hydrogen et React : bullehit-vape.fr, et plotsetterrasse.fr avec son design, son calculateur et ses campagnes Google Ads.',
        'Maintenance de plus de dix boutiques Shopify, souvent pour des agences.',
        'Sites vitrines et applications web en Next.js.',
      ]],
      ['Développeur React Native', 'SuperConnectr', 'Sept. 2021 à juin 2024', [
        "Appli iOS et Android pour des clubs d'affaires, avec Expo : plus de 1\u00a0000 commits et six montées de version, d'Expo 42 à Expo 51.",
        'Mise en place de la messagerie en temps réel avec SendBird.',
        'Une appli par client à partir du même code, dont Club CIC International.',
      ]],
      ['Développeur full stack freelance', 'Deweto', 'Fév. 2020 à sept. 2021', [
        'Sites e-commerce et vitrines, de la conception à la mise en ligne, avec WordPress et PrestaShop : catalogues, paiement, taux de conversion.',
      ]],
      ['Développeur web en alternance', 'NoShow, Park4night et Izypay', '2018 à 2020', [
        'Dans trois startups : Vue.js côté interface, Laravel et Symfony côté serveur.',
      ]],
    ]],
    projets: ['Projets personnels', [
      ['Tokima.', "Journal intime où l'IA pose des questions. Textes chiffrés en AES-256. Next.js, Supabase, Prisma."],
      ['BoostMyClass.', "Cours et exercices préparés par l'IA pour les profs, avec export en PDF. React, Express, Firebase."],
    ]],
    formation: ['Formation', [
      ['Mastère Expert en stratégie digitale', 'Digital Campus, Lyon', '2018 à 2020'],
      ['Bachelor Concepteur réalisateur web', 'Sciences U, Lyon', '2017 à 2018'],
      ['BTS Systèmes numériques', 'Lycée Saint-Michel, Annecy', '2017'],
    ]],
    competences: ['Compétences', [
      ['Mobile', 'React Native, Expo, React Native Paper, SendBird'],
      ['Web', 'React, Next.js, Vue.js, Nuxt, TypeScript, Tailwind CSS'],
      ['E-commerce', 'Shopify Liquid, Hydrogen, PrestaShop, WordPress'],
      ['Serveur', 'Laravel, Symfony, Supabase, Prisma'],
      ['IA', "Claude Code, produits qui intègrent de l'IA"],
    ]],
    langues: ['Langues', ['Français, langue maternelle', 'Anglais courant', 'Espagnol intermédiaire']],
    engagement: ['Engagement', 'Président de Virtual Syndrom', ['Structure e-sport, 4\u00a0ans', 'Six équipes sur cinq jeux', 'Recrutement, tournois, encadrement des admins']],
    loisirs: ["Centres d'intérêt", ['Handball, championnat de France moins de 18\u00a0ans', 'Échecs, cuisine']],
  },
  en: {
    fichier: 'Resume-Theo-Le-Sommier.pdf',
    titre: 'Résumé of Théo Le Sommier, React Native, React and Shopify developer',
    metier: 'React Native, React and Shopify developer',
    lieu: 'Lyon, France',
    intro: "Web and mobile developer for over six years, almost three of them on a React Native app. I'm used to running a project on my own, from design to launch. I'm looking for a permanent position in or around Lyon.",
    experience: ['Experience', [
      ['Freelance developer', 'Deweto, Lyon', 'June 2024 to today', [
        'Built two stores with Shopify Hydrogen and React: bullehit-vape.fr, and plotsetterrasse.fr with its design, calculator and Google Ads campaigns.',
        'Maintain more than ten Shopify stores, often for agencies.',
        'Showcase sites and web apps with Next.js.',
      ]],
      ['React Native developer', 'SuperConnectr', 'Sept 2021 to June 2024', [
        'iOS and Android app for business clubs, with Expo: more than 1,000 commits and six version upgrades, from Expo 42 to Expo 51.',
        'Set up its real-time messaging with SendBird.',
        'One app per client from the same code, including Club CIC International.',
      ]],
      ['Freelance full stack developer', 'Deweto', 'Feb 2020 to Sept 2021', [
        'E-commerce and showcase sites, from design to launch, with WordPress and PrestaShop: catalogues, payment, conversion rate.',
      ]],
      ['Web developer, work-study', 'NoShow, Park4night and Izypay', '2018 to 2020', [
        'At three startups: Vue.js interfaces, Laravel and Symfony back end.',
      ]],
    ]],
    projets: ['Personal projects', [
      ['Tokima.', 'A diary where AI asks the questions. Entries encrypted with AES-256. Next.js, Supabase, Prisma.'],
      ['BoostMyClass.', 'Lessons and exercises prepared by AI for teachers, with PDF export. React, Express, Firebase.'],
    ]],
    formation: ['Education', [
      ["Master's-level degree in digital strategy", 'Digital Campus, Lyon', '2018 to 2020'],
      ['Bachelor in web design and development', 'Sciences U, Lyon', '2017 to 2018'],
      ['BTS in digital systems (two-year degree)', 'Lycée Saint-Michel, Annecy', '2017'],
    ]],
    competences: ['Skills', [
      ['Mobile', 'React Native, Expo, React Native Paper, SendBird'],
      ['Web', 'React, Next.js, Vue.js, Nuxt, TypeScript, Tailwind CSS'],
      ['E-commerce', 'Shopify Liquid, Hydrogen, PrestaShop, WordPress'],
      ['Back end', 'Laravel, Symfony, Supabase, Prisma'],
      ['AI', 'Claude Code, products with AI built in'],
    ]],
    langues: ['Languages', ['French, native', 'English, fluent', 'Spanish, intermediate']],
    engagement: ['Leadership', 'President of Virtual Syndrom', ['E-sports, four years', 'Six teams, five games', 'Recruitment, tournaments, managing the admins']],
    loisirs: ['Interests', ['Handball, in the French national under-18 league', 'Chess, cooking']],
  },
};

const CSS = `
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{width:210mm;height:297mm;overflow:hidden;display:grid;grid-template:206px 1fr/571px 1fr;font:400 10.3pt/1.42 'Hanken Grotesk',sans-serif;color:#1c1c1e;-webkit-print-color-adjust:exact;print-color-adjust:exact}
h1,h2,h3,b{font-family:Gabarito,sans-serif;font-weight:700}
header{grid-column:1/-1;background:#f0c419;padding:44px 15mm 0}
h1{font-size:36pt;line-height:1;font-weight:800;letter-spacing:-.01em}
.metier{font:600 15.5pt/1 Gabarito,sans-serif;margin-top:13px}
.liens{display:flex;gap:24px;margin-top:23px;font-weight:600}
.liens a{color:inherit;text-decoration:none;border-bottom:1.5px solid;padding-bottom:3px}
main{padding:33px 9mm 0 15mm}
aside{background:#1c1c1e;color:#fff;padding:29px 7mm 0 8.7mm}
h2{font-size:14.5pt;line-height:1.2}
main h2{margin:21px 0 5px}
h3{font-size:11.3pt;line-height:1.2}
.poste+.poste{margin-top:12px}
.ligne{display:flex;justify-content:space-between;gap:12px}
.gris{color:#55555a}
ul{list-style:none}
li{position:relative;padding-left:4mm;margin-top:3px}
.poste ul{margin-top:4.5px}
li::before{content:'';position:absolute;left:0;top:7px;width:6px;height:6px;background:#f0c419}
.ecole{margin-top:3.5px}
aside h2{color:#f0c419;margin-bottom:6px}
aside section+section{margin-top:27px}
aside h3{margin-top:12px}
aside h2+h3{margin-top:0}
aside p+p{margin-top:3px}
aside h3+p{margin-top:0}
`;

// Ces mots ne doivent pas être coupés à leur trait d'union.
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/AES-256|bullehit-vape\.fr/g, '<span style="white-space:nowrap">$&</span>');
const paras = (list) => list.map((t) => `<p>${esc(t)}</p>`).join('');
const page = (c, lang) => `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><title>${esc(c.titre)}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gabarito:wght@600;700;800&family=Hanken+Grotesk:wght@400;600&display=block">
<style>${CSS}</style></head><body>
<header><h1>Théo Le Sommier</h1><p class="metier">${esc(c.metier)}</p>
<p class="liens"><span>${esc(c.lieu)}</span><a href="${LINKS.telHref}">${LINKS.tel}</a><a href="mailto:${LINKS.mail}">${LINKS.mail}</a><a href="https://theo-lesommier.com/">theo-lesommier.com</a><a href="${LINKS.linkedin}">LinkedIn</a></p></header>
<main><p>${esc(c.intro)}</p>
<h2>${c.experience[0]}</h2>${c.experience[1].map(([poste, ou, quand, points]) => `<div class="poste"><h3>${esc(poste)}</h3><p class="ligne gris"><span>${esc(ou)}</span><span>${esc(quand)}</span></p><ul>${points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>`).join('')}
<h2>${c.projets[0]}</h2><ul>${c.projets[1].map(([nom, texte]) => `<li><b>${nom}</b> ${esc(texte)}</li>`).join('')}</ul>
<h2>${c.formation[0]}</h2>${c.formation[1].map(([diplome, ou, quand]) => `<p class="ligne ecole"><span><b>${esc(diplome)}</b>, ${esc(ou)}</span><span class="gris">${quand}</span></p>`).join('')}
</main>
<aside><section><h2>${c.competences[0]}</h2>${c.competences[1].map(([nom, liste]) => `<h3>${nom}</h3><p>${esc(liste)}</p>`).join('')}</section>
<section><h2>${c.langues[0]}</h2>${paras(c.langues[1])}</section>
<section><h2>${c.engagement[0]}</h2><h3>${c.engagement[1]}</h3>${paras(c.engagement[2])}</section>
<section><h2>${c.loisirs[0]}</h2>${paras(c.loisirs[1])}</section></aside>
</body></html>`;

const chrome = [
  process.env.CHROME,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].find((p) => p && existsSync(p));
if (!chrome) throw new Error('Chrome introuvable : indiquez son chemin dans la variable CHROME.');

const tmp = mkdtempSync(join(tmpdir(), 'cv-'));
for (const [lang, c] of Object.entries(CV)) {
  const html = join(tmp, `${lang}.html`);
  writeFileSync(html, page(c, lang));
  execFileSync(chrome, ['--headless', '--disable-gpu', `--user-data-dir=${join(tmp, 'profil')}`, '--no-pdf-header-footer', '--virtual-time-budget=10000', `--print-to-pdf=${join(process.env.CV_SORTIE || SORTIE, c.fichier)}`, pathToFileURL(html).href], { stdio: 'ignore' });
  console.log(c.fichier);
}
