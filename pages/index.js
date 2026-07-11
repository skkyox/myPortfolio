import Head from 'next/head';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from '../hooks/useTranslation';
import Seo, { SITE_URL } from '../components/Seo';

/* ─── Skills (langue-neutre, aligné sur le design) ─── */
const SKILLS = [
  { name: 'React & React Native', tag: 'Front-end' },
  { name: 'VueJS & NuxtJS', tag: 'Front-end' },
  { name: 'Next.js', tag: 'Framework' },
  { name: 'Shopify Liquid & Headless', tag: 'E-commerce' },
  { name: 'Mobile (Expo)', tag: 'Mobile' },
];

const EMAIL = 'theo@deweto-agency.com';
const LINKEDIN = 'https://www.linkedin.com/in/th%C3%A9o-le-sommier-39a8ba116/';

const SANS = "'Work Sans', sans-serif";
const DISPLAY = "'Big Shoulders Display', sans-serif";

const S = {
  nav: { position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50, background: '#1c1c1ee6', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', borderBottom: '1px solid #3a3a3d80' },
  navLink: { fontFamily: SANS, fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#d4d4d8', textDecoration: 'none' },
  seal: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 34, height: 34, borderRadius: 8, background: '#f0c419', color: '#1c1c1e', fontFamily: DISPLAY, fontWeight: 800, fontSize: 15, textDecoration: 'none', transform: 'rotate(-3deg)' },
  statLabel: { fontFamily: SANS, fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#8b8b8f', marginTop: 6 },
  eyebrow: { fontFamily: SANS, fontSize: 11, letterSpacing: '0.28em', textTransform: 'uppercase', color: '#f0c419', margin: '0 0 8px' },
  h2: { fontFamily: DISPLAY, fontWeight: 800, fontSize: 'clamp(2.2rem,4vw,3.4rem)', color: '#f6efe9', margin: 0, textTransform: 'uppercase' },
  num: { fontFamily: DISPLAY, fontWeight: 700, fontSize: 26, color: '#f0c419' },
  labelSmall: { fontFamily: SANS, fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#a3a3a8', margin: '0 0 16px' },
  btnPrimary: { display: 'inline-flex', alignItems: 'center', gap: 8, background: '#f0c419', color: '#1c1c1e', fontFamily: SANS, fontSize: 13, fontWeight: 600, letterSpacing: '0.05em', padding: '16px 28px', textDecoration: 'none', transition: 'background 0.3s', borderRadius: 4 },
  btnOutline: { display: 'inline-flex', alignItems: 'center', gap: 8, background: 'transparent', color: '#f6efe9', border: '1px solid #52525a', fontFamily: SANS, fontSize: 13, fontWeight: 500, letterSpacing: '0.05em', padding: '16px 28px', textDecoration: 'none', transition: 'all 0.3s', borderRadius: 4 },
  btnDark: { display: 'inline-flex', alignItems: 'center', gap: 8, background: '#1c1c1e', color: '#f0c419', fontFamily: SANS, fontSize: 13, fontWeight: 600, letterSpacing: '0.05em', padding: '16px 28px', textDecoration: 'none', transition: 'background 0.3s', borderRadius: 4 },
  btnDarkOutline: { display: 'inline-flex', alignItems: 'center', gap: 8, background: 'transparent', color: '#1c1c1e', border: '1.5px solid #1c1c1e', fontFamily: SANS, fontSize: 13, fontWeight: 600, letterSpacing: '0.05em', padding: '16px 28px', textDecoration: 'none', transition: 'all 0.3s', borderRadius: 4 },
};

export default function Portfolio() {
  const { t, locale, switchLocale } = useTranslation();
  const [revealed, setRevealed] = useState({});
  const [menuOpen, setMenuOpen] = useState(false);
  const observerRef = useRef(null);

  useEffect(() => {
    const ids = ['stack', 'experience', 'education', 'contact'];
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setRevealed((s) => ({ ...s, [entry.target.id]: true }));
          }
        });
      },
      { threshold: 0.15 }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observerRef.current.observe(el);
    });
    return () => observerRef.current && observerRef.current.disconnect();
  }, []);

  const reveal = (id) => {
    const on = !!revealed[id];
    return {
      opacity: on ? 1 : 0,
      transform: `translateY(${on ? 0 : 22}px)`,
      transition: 'opacity 0.9s cubic-bezier(0.16,1,0.3,1), transform 0.9s cubic-bezier(0.16,1,0.3,1)',
    };
  };

  const year = new Date().getFullYear();

  const experiences = [
    { ...t.experience.roles.freelance, tech: ['Hydrogen', 'Shopify', 'Next.js', 'React Native', 'SaaS'] },
    { ...t.experience.roles.superconnectr, tech: ['React Native', 'Expo', 'RNPaper', 'SendBird'] },
    { ...t.experience.roles.deweto, tech: ['WordPress', 'PrestaShop', 'Dev From Scratch'] },
    { ...t.experience.roles.alternance, tech: ['VueJS', 'Laravel', 'PHP', 'jQuery', 'Symfony'] },
  ];

  const education = [
    { degree: t.education.degrees.master, school: 'Digital Campus, Lyon', year: '2018—2020' },
    { degree: t.education.degrees.bachelor, school: 'Sciences U, Lyon', year: '2017—2018' },
    { degree: t.education.degrees.bts, school: 'Lycée Saint Michel, Annecy', year: '2017' },
  ];

  const languages = [
    { name: t.interests.langFr, level: t.interests.langFrLevel },
    { name: t.interests.langEn, level: t.interests.langEnLevel },
    { name: t.interests.langEs, level: t.interests.langEsLevel },
  ];

  const hobbies = [
    { name: t.interests.handball, desc: t.interests.handballDesc },
    { name: t.interests.esport, desc: t.interests.esportDesc },
    { name: t.interests.chess, desc: t.interests.chessDesc },
  ];

  const navLinks = [
    { href: '#stack', label: t.nav.stack },
    { href: '#experience', label: t.nav.experience },
    { href: '#education', label: t.nav.education },
    { href: '/realisations', label: t.nav.realisations },
    { href: '#contact', label: t.nav.contact },
  ];

  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Théo Le Sommier',
    jobTitle: t.hero.title,
    description: t.seo.homeDescription,
    url: SITE_URL,
    image: `${SITE_URL}/profile.jpg`,
    email: `mailto:${EMAIL}`,
    sameAs: [LINKEDIN],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Lyon',
      postalCode: '69007',
      addressCountry: 'FR',
    },
    knowsAbout: ['React', 'React Native', 'Next.js', 'Vue.js', 'Shopify', 'Shopify Liquid', 'Headless commerce'],
  };

  const LangToggle = ({ size = 12 }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <button
        onClick={() => switchLocale('fr')}
        style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontFamily: SANS, fontSize: size, letterSpacing: '0.06em', color: locale === 'fr' ? '#f6efe9' : '#8b8b8f', fontWeight: locale === 'fr' ? 600 : 400 }}
      >
        FR
      </button>
      <span style={{ color: '#52525a' }}>/</span>
      <button
        onClick={() => switchLocale('en')}
        style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontFamily: SANS, fontSize: size, letterSpacing: '0.06em', color: locale === 'en' ? '#f6efe9' : '#8b8b8f', fontWeight: locale === 'en' ? 600 : 400 }}
      >
        EN
      </button>
    </div>
  );

  return (
    <div style={{ background: '#1c1c1e', minHeight: '100vh', fontFamily: SANS }}>
      <Seo
        title={t.seo.homeTitle}
        description={t.seo.homeDescription}
        path="/"
        jsonLd={personJsonLd}
      />
      <Head>
        <link
          href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@600;700;800&family=Work+Sans:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </Head>

      {/* ═══ NAV ═══ */}
      <nav style={S.nav}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '20px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <a href="#hero" style={S.seal}>TS</a>

          <div className="nav-desktop" style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} style={S.navLink} className="nav-link">{link.label}</a>
            ))}
            <div style={{ marginLeft: 8 }}><LangToggle /></div>
          </div>

          <button
            className="nav-burger"
            onClick={() => setMenuOpen(true)}
            aria-label="Menu"
            style={{ display: 'none', background: 'none', border: 'none', cursor: 'pointer', padding: 6 }}
          >
            <span style={{ display: 'block', width: 24, height: 2, background: '#f6efe9', margin: '5px 0', borderRadius: 2 }} />
            <span style={{ display: 'block', width: 24, height: 2, background: '#f6efe9', margin: '5px 0', borderRadius: 2 }} />
            <span style={{ display: 'block', width: 24, height: 2, background: '#f6efe9', margin: '5px 0', borderRadius: 2 }} />
          </button>
        </div>
      </nav>

      {/* ═══ MOBILE MENU ═══ */}
      {menuOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 60, background: '#1c1c1e', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 28 }}>
          <button
            onClick={() => setMenuOpen(false)}
            aria-label="Fermer"
            style={{ position: 'absolute', top: 24, right: 28, background: 'none', border: 'none', cursor: 'pointer', color: '#f6efe9', fontSize: 30, lineHeight: 1, fontFamily: SANS }}
          >
            ×
          </button>
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 30, letterSpacing: '0.04em', textTransform: 'uppercase', color: '#f6efe9', textDecoration: 'none' }}
            >
              {link.label}
            </a>
          ))}
          <div style={{ marginTop: 12 }}><LangToggle size={16} /></div>
        </div>
      )}

      {/* ═══ HERO ═══ */}
      <section id="hero" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', position: 'relative', paddingTop: 96, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-10%', right: '-6%', width: 640, height: 640, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%,#f0c419,#e0ab0a 70%)', opacity: 0.16, filter: 'blur(2px)' }} />

        <div className="hero-grid" style={{ maxWidth: 1180, margin: '0 auto', padding: '48px 32px', width: '100%', display: 'grid', gridTemplateColumns: '1.35fr 0.65fr', gap: 64, alignItems: 'center', position: 'relative', zIndex: 1 }}>
          <div>
            <p style={{ fontFamily: SANS, fontSize: 12, letterSpacing: '0.32em', textTransform: 'uppercase', color: '#f0c419', margin: '0 0 22px' }}>{t.hero.subtitle} — Lyon</p>

            <h1 style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 'clamp(3.4rem,9vw,8rem)', lineHeight: 0.86, color: '#f6efe9', margin: '0 0 28px', letterSpacing: '-0.01em', textTransform: 'uppercase' }}>
              Théo<br /><span style={{ color: '#f0c419' }}>Le Sommier</span>
            </h1>

            <p style={{ fontFamily: SANS, fontSize: 14, letterSpacing: '0.05em', color: '#a8a8ad', margin: '0 0 30px', textTransform: 'uppercase' }}>{t.hero.title}</p>

            <p style={{ fontFamily: SANS, fontSize: 17, lineHeight: 1.7, color: '#d4d4d8', maxWidth: 520, margin: '0 0 44px' }}>{t.hero.bio}</p>

            <div style={{ display: 'flex', gap: 48, marginBottom: 44, flexWrap: 'wrap' }}>
              {[['6+', t.hero.yearsXp], ['20+', t.hero.projects], ['10+', t.hero.shops], ['3', t.hero.startups]].map(([value, label]) => (
                <div key={label}>
                  <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 46, color: '#f0c419', lineHeight: 1 }}>{value}</div>
                  <div style={S.statLabel}>{label}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 40 }}>
              <a href={`mailto:${EMAIL}`} style={S.btnPrimary} className="btn-primary">{t.hero.contactMe} →</a>
              <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" style={S.btnOutline} className="btn-outline">LinkedIn</a>
            </div>

            <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap', fontFamily: SANS, fontSize: 13, color: '#a3a3a8' }}>
              <span>Lyon, 69007</span>
              <a href={`mailto:${EMAIL}`} style={{ color: '#a3a3a8', textDecoration: 'none', borderBottom: '1px solid #52525a' }} className="link-underline">{EMAIL}</a>
              <span>07-86-45-16-43</span>
            </div>
          </div>

          <div>
            <div style={{ position: 'relative', width: '100%', maxWidth: 280, margin: '0 auto' }}>
              <div style={{ position: 'absolute', inset: -16, borderRadius: '50%', background: '#f0c419', opacity: 0.9, zIndex: 0 }} />
              <img src="/profile.jpg" alt="Théo Le Sommier" style={{ position: 'relative', zIndex: 1, width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: '50%', border: '3px solid #1c1c1e', display: 'block', filter: 'contrast(1.03)' }} />
              <div style={{ position: 'absolute', zIndex: 2, bottom: 6, right: -8, background: '#1c1c1e', border: '2px solid #f0c419', color: '#f0c419', fontFamily: DISPLAY, fontWeight: 700, fontSize: 14, letterSpacing: '0.08em', padding: '8px 14px', borderRadius: 6, transform: 'rotate(-4deg)', textTransform: 'uppercase' }}>Dev</div>
            </div>
          </div>
        </div>

        <div className="hero-scroll" style={{ position: 'absolute', bottom: 36, left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, zIndex: 1 }}>
          <span style={{ fontFamily: SANS, fontSize: 10, letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8b8b8f' }}>{t.hero.scroll}</span>
          <div style={{ width: 1, height: 34, background: 'linear-gradient(#f0c41980,transparent)' }} />
        </div>
      </section>

      {/* ═══ STACK ═══ */}
      <section id="stack" style={{ padding: '120px 32px' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto' }}>
          <div style={{ ...reveal('stack'), display: 'flex', alignItems: 'baseline', gap: 20, marginBottom: 56 }}>
            <span style={S.num}>01</span>
            <div>
              <p style={S.eyebrow}>{t.skills.subtitle}</p>
              <h2 style={S.h2}>{t.skills.title}</h2>
            </div>
          </div>

          <div style={reveal('stack')}>
            {SKILLS.map((skill) => (
              <div key={skill.name} style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', padding: '26px 4px', borderBottom: '1px solid #3a3a3d' }}>
                <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 32, color: '#f6efe9', textTransform: 'uppercase' }}>{skill.name}</span>
                <span style={{ fontFamily: SANS, fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#8b8b8f' }}>{skill.tag}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ EXPERIENCE ═══ */}
      <section id="experience" style={{ padding: '60px 32px 120px' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto' }}>
          <div style={{ ...reveal('experience'), display: 'flex', alignItems: 'baseline', gap: 20, marginBottom: 64 }}>
            <span style={S.num}>02</span>
            <div>
              <p style={S.eyebrow}>{t.experience.subtitle}</p>
              <h2 style={S.h2}>{t.experience.title}</h2>
            </div>
          </div>

          <div style={{ ...reveal('experience'), display: 'flex', flexDirection: 'column' }}>
            {experiences.map((exp) => (
              <div key={exp.role + exp.period} className="exp-row" style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: 28, padding: '40px 0', borderTop: '1px solid #3a3a3d' }}>
                <div style={{ fontFamily: SANS, fontSize: 13, color: '#8b8b8f', letterSpacing: '0.05em', paddingTop: 4 }}>{exp.period}</div>
                <div>
                  <h3 style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 32, color: '#f6efe9', margin: '0 0 6px', textTransform: 'uppercase' }}>{exp.role}</h3>
                  <p style={{ fontFamily: SANS, fontSize: 13, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#f0c419', margin: '0 0 16px' }}>{exp.company}</p>
                  <p style={{ fontFamily: SANS, fontSize: 15, lineHeight: 1.7, color: '#d4d4d8', maxWidth: 640, margin: '0 0 20px' }}>{exp.desc}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    {exp.tech.map((tech) => (
                      <span key={tech} style={{ fontFamily: SANS, fontSize: 11, letterSpacing: '0.05em', color: '#c4c4c9', border: '1px solid #3a3a3d', padding: '5px 12px', borderRadius: 4 }}>{tech}</span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ EDUCATION & INTERESTS ═══ */}
      <section id="education" style={{ padding: '60px 32px 120px' }}>
        <div className="edu-grid" style={{ maxWidth: 1180, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80 }}>
          <div>
            <div style={{ ...reveal('education'), display: 'flex', alignItems: 'baseline', gap: 20, marginBottom: 48 }}>
              <span style={S.num}>03</span>
              <div>
                <p style={S.eyebrow}>{t.education.subtitle}</p>
                <h2 style={S.h2}>{t.education.title}</h2>
              </div>
            </div>

            <div style={reveal('education')}>
              {education.map((edu) => (
                <div key={edu.degree} style={{ padding: '22px 0', borderTop: '1px solid #3a3a3d' }}>
                  <h4 style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 22, color: '#f6efe9', margin: '0 0 6px', textTransform: 'uppercase' }}>{edu.degree}</h4>
                  <p style={{ fontFamily: SANS, fontSize: 13, color: '#a3a3a8', margin: '0 0 6px' }}>{edu.school}</p>
                  <span style={{ fontFamily: SANS, fontSize: 12, letterSpacing: '0.05em', color: '#f0c419' }}>{edu.year}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div style={{ ...reveal('education'), display: 'flex', alignItems: 'baseline', gap: 20, marginBottom: 48 }}>
              <span style={S.num}>&amp;</span>
              <div>
                <p style={S.eyebrow}>{t.interests.subtitle}</p>
                <h2 style={S.h2}>{t.interests.title}</h2>
              </div>
            </div>

            <div style={{ ...reveal('education'), marginBottom: 36 }}>
              <p style={S.labelSmall}>{t.interests.languages}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                {languages.map((l) => (
                  <div key={l.name} style={{ border: '1px solid #3a3a3d', padding: '10px 18px', display: 'flex', alignItems: 'baseline', gap: 8, borderRadius: 4 }}>
                    <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 17, color: '#f6efe9' }}>{l.name}</span>
                    <span style={{ fontFamily: SANS, fontSize: 11, color: '#8b8b8f' }}>{l.level}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={reveal('education')}>
              <p style={S.labelSmall}>{t.interests.passions}</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {hobbies.map((h) => (
                  <div key={h.name} style={{ padding: '16px 0', borderTop: '1px solid #3a3a3d', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 20, color: '#f6efe9', textTransform: 'uppercase' }}>{h.name}</span>
                    <span style={{ fontFamily: SANS, fontSize: 13, color: '#a3a3a8' }}>{h.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ CONTACT / FOOTER ═══ */}
      <footer id="contact" style={{ padding: '120px 32px 48px', background: '#f0c419', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', bottom: '-20%', left: '-8%', width: 500, height: 500, borderRadius: '50%', background: '#1c1c1e', opacity: 0.06 }} />

        <div style={{ ...reveal('contact'), maxWidth: 900, margin: '0 auto', textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <p style={{ fontFamily: SANS, fontSize: 11, letterSpacing: '0.28em', textTransform: 'uppercase', color: '#3a3a1e', margin: '0 0 8px' }}>{t.contact.subtitle}</p>
          <h2 style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 'clamp(2.8rem,6.5vw,5.6rem)', lineHeight: 0.92, color: '#1c1c1e', margin: '0 0 28px', textTransform: 'uppercase' }}>
            {t.contact.title1} <span style={{ color: '#f6efe9', WebkitTextStroke: '1.5px #1c1c1e' }}>{t.contact.title2}</span>
          </h2>
          <p style={{ fontFamily: SANS, fontSize: 16, lineHeight: 1.7, color: '#3a3a1e', maxWidth: 460, margin: '0 auto 48px' }}>{t.contact.description}</p>

          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 96 }}>
            <a href={`mailto:${EMAIL}`} style={S.btnDark} className="btn-dark">{EMAIL} →</a>
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" style={S.btnDarkOutline} className="btn-dark-outline">LinkedIn</a>
          </div>
        </div>

        <div style={{ maxWidth: 1180, margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <div style={{ height: 1, background: '#1c1c1e30', marginBottom: 24 }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, fontFamily: SANS, fontSize: 12, color: '#3a3a1e' }}>
            <span>© {year} Théo Le Sommier</span>
            <span style={{ letterSpacing: '0.15em', textTransform: 'uppercase' }}>{t.contact.footer} • Lyon</span>
          </div>
        </div>
      </footer>

      <style jsx global>{`
        ::selection { background: #f0c419; color: #1c1c1e; }
        .nav-link:hover { color: #f0c419; }
        .btn-primary:hover { background: #f7db66; }
        .btn-outline:hover { background: #f6efe9; color: #1c1c1e; border-color: #f6efe9; }
        .link-underline:hover { color: #f0c419; }
        .btn-dark:hover { background: #0f0f10; }
        .btn-dark-outline:hover { background: #1c1c1e; color: #f0c419; }
        @media (max-width: 900px) {
          .hero-grid { grid-template-columns: 1fr !important; gap: 40px !important; }
          .edu-grid { grid-template-columns: 1fr !important; gap: 56px !important; }
          .nav-desktop { display: none !important; }
          .nav-burger { display: block !important; }
          .hero-scroll { display: none !important; }
        }
        @media (max-width: 640px) {
          .exp-row { grid-template-columns: 1fr !important; gap: 12px !important; }
        }
      `}</style>
    </div>
  );
}
