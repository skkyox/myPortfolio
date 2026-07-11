import Head from 'next/head';
import { useEffect, useState } from 'react';
import { useTranslation } from '../hooks/useTranslation';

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
  techTag: { fontFamily: SANS, fontSize: 11, letterSpacing: '0.05em', color: '#c4c4c9', border: '1px solid #3a3a3d', padding: '5px 12px', borderRadius: 4 },
  btnPrimary: { display: 'inline-flex', alignItems: 'center', gap: 8, background: '#f0c419', color: '#1c1c1e', fontFamily: SANS, fontSize: 13, fontWeight: 600, letterSpacing: '0.05em', padding: '14px 24px', textDecoration: 'none', transition: 'background 0.3s', borderRadius: 4 },
  btnDark: { display: 'inline-flex', alignItems: 'center', gap: 8, background: '#1c1c1e', color: '#f0c419', fontFamily: SANS, fontSize: 13, fontWeight: 600, letterSpacing: '0.05em', padding: '16px 28px', textDecoration: 'none', transition: 'background 0.3s', borderRadius: 4 },
  btnDarkOutline: { display: 'inline-flex', alignItems: 'center', gap: 8, background: 'transparent', color: '#1c1c1e', border: '1.5px solid #1c1c1e', fontFamily: SANS, fontSize: 13, fontWeight: 600, letterSpacing: '0.05em', padding: '16px 28px', textDecoration: 'none', transition: 'all 0.3s', borderRadius: 4 },
};

export default function Realisations() {
  const { t, locale, switchLocale } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add('dc-in');
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll('.dc-reveal').forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [locale]);

  const projects = [
    { id: 'plots-terrasse', name: 'Plots & Terrasse', subtitle: t.realisations.projects.plotsTerrasse.subtitle, description: t.realisations.projects.plotsTerrasse.description, image: '/realisations/plots-et-terrasse.png', tech: ['Shopify', 'Hydrogen', 'React'], year: '2026', type: t.realisations.projects.plotsTerrasse.type, url: 'https://plotsetterrasse.fr/' },
    { id: 'bullehit-vape', name: 'BulleHit Vape', subtitle: t.realisations.projects.bullehitVape.subtitle, description: t.realisations.projects.bullehitVape.description, image: '/realisations/bullehitvape.png', tech: ['Shopify', 'Hydrogen', 'React'], year: '2026', type: t.realisations.projects.bullehitVape.type, url: 'https://bullehit-vape.fr/' },
    { id: 'deweto-agency', name: 'Deweto Agency', subtitle: t.realisations.projects.dewetoAgency.subtitle, description: t.realisations.projects.dewetoAgency.description, image: '/realisations/deweto-agency.png', tech: ['Next.js', 'TailwindCSS', 'Framer Motion'], year: '2026', type: t.realisations.projects.dewetoAgency.type, url: 'https://deweto-agency.com/' },
    { id: 'tokima', name: 'Tokima', subtitle: t.realisations.projects.tokima.subtitle, description: t.realisations.projects.tokima.description, image: '/realisations/tokima.png', tech: ['Next.js', 'Supabase', 'Prisma', 'TailwindCSS'], year: '2026', type: t.realisations.projects.tokima.type },
    { id: 'callmemaybe', name: 'CallMeMaybe', subtitle: t.realisations.projects.callMeMaybe.subtitle, description: t.realisations.projects.callMeMaybe.description, image: '/realisations/callmemaybe.png', tech: ['Next.js', 'TailwindCSS'], year: '2026', type: t.realisations.projects.callMeMaybe.type, url: 'https://call-me-maybe-beta.vercel.app/' },
    { id: 'leadscraper', name: 'LeadScraper Pro', subtitle: t.realisations.projects.leadScraper.subtitle, description: t.realisations.projects.leadScraper.description, image: '/realisations/leadscraper.png', tech: ['Next.js', 'TailwindCSS'], year: '2026', type: t.realisations.projects.leadScraper.type },
    { id: 'boostmyclass', name: 'BoostMyClass', subtitle: t.realisations.projects.boostMyClass.subtitle, description: t.realisations.projects.boostMyClass.description, image: '/realisations/boostmyclass.png', tech: ['Next.js', 'Supabase', 'Prisma', 'TailwindCSS'], year: '2026', type: t.realisations.projects.boostMyClass.type },
  ];

  const navLinks = [
    { href: '/', label: t.realisations.nav.home },
    { href: '#projets', label: t.realisations.nav.projects },
    { href: '#contact', label: t.realisations.nav.contact },
  ];

  const LangToggle = ({ size = 12 }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <button onClick={() => switchLocale('fr')} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontFamily: SANS, fontSize: size, letterSpacing: '0.06em', color: locale === 'fr' ? '#f6efe9' : '#8b8b8f', fontWeight: locale === 'fr' ? 600 : 400 }}>FR</button>
      <span style={{ color: '#52525a' }}>/</span>
      <button onClick={() => switchLocale('en')} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontFamily: SANS, fontSize: size, letterSpacing: '0.06em', color: locale === 'en' ? '#f6efe9' : '#8b8b8f', fontWeight: locale === 'en' ? 600 : 400 }}>EN</button>
    </div>
  );

  return (
    <div style={{ background: '#1c1c1e', minHeight: '100vh', fontFamily: SANS }}>
      <Head>
        <title>{`${t.realisations.title2} — Théo Le Sommier`}</title>
        <meta name="description" content={t.realisations.description} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@600;700;800&family=Work+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
      </Head>

      {/* ═══ NAV ═══ */}
      <nav style={S.nav}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '20px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <a href="/" style={S.seal}>TS</a>

          <div className="nav-desktop" style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} style={S.navLink} className="nav-link">{link.label}</a>
            ))}
            <div style={{ marginLeft: 8 }}><LangToggle /></div>
          </div>

          <button className="nav-burger" onClick={() => setMenuOpen(true)} aria-label="Menu" style={{ display: 'none', background: 'none', border: 'none', cursor: 'pointer', padding: 6 }}>
            <span style={{ display: 'block', width: 24, height: 2, background: '#f6efe9', margin: '5px 0', borderRadius: 2 }} />
            <span style={{ display: 'block', width: 24, height: 2, background: '#f6efe9', margin: '5px 0', borderRadius: 2 }} />
            <span style={{ display: 'block', width: 24, height: 2, background: '#f6efe9', margin: '5px 0', borderRadius: 2 }} />
          </button>
        </div>
      </nav>

      {/* ═══ MOBILE MENU ═══ */}
      {menuOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 60, background: '#1c1c1e', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 28 }}>
          <button onClick={() => setMenuOpen(false)} aria-label="Fermer" style={{ position: 'absolute', top: 24, right: 28, background: 'none', border: 'none', cursor: 'pointer', color: '#f6efe9', fontSize: 30, lineHeight: 1, fontFamily: SANS }}>×</button>
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)} style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 30, letterSpacing: '0.04em', textTransform: 'uppercase', color: '#f6efe9', textDecoration: 'none' }}>{link.label}</a>
          ))}
          <div style={{ marginTop: 12 }}><LangToggle size={16} /></div>
        </div>
      )}

      {/* ═══ HERO ═══ */}
      <section style={{ position: 'relative', paddingTop: 150, paddingBottom: 40, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-14%', right: '-8%', width: 560, height: 560, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%,#f0c419,#e0ab0a 70%)', opacity: 0.14, filter: 'blur(2px)' }} />

        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '0 32px', position: 'relative', zIndex: 1 }}>
          <a href="/" className="dc-reveal back-link" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: SANS, fontSize: 12, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#f0c419', textDecoration: 'none', marginBottom: 32 }}>
            ← {t.realisations.backToPortfolio}
          </a>

          <div className="dc-reveal">
            <p style={S.eyebrow}>{t.realisations.subtitle}</p>
            <h1 style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 'clamp(3rem,8vw,7rem)', lineHeight: 0.88, color: '#f6efe9', margin: '0 0 28px', letterSpacing: '-0.01em', textTransform: 'uppercase' }}>
              {t.realisations.title1} <span style={{ color: '#f0c419' }}>{t.realisations.title2}</span>
            </h1>
          </div>

          <p className="dc-reveal" style={{ fontFamily: SANS, fontSize: 17, lineHeight: 1.7, color: '#d4d4d8', maxWidth: 560, margin: '0 0 44px' }}>{t.realisations.description}</p>

          <div className="dc-reveal" style={{ display: 'flex', gap: 48, flexWrap: 'wrap' }}>
            {[['7', t.realisations.projectsCount], ['2', t.realisations.ecommerce], ['4', t.realisations.saas]].map(([value, label]) => (
              <div key={label}>
                <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 46, color: '#f0c419', lineHeight: 1 }}>{value}</div>
                <div style={S.statLabel}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ PROJECTS ═══ */}
      <section id="projets" style={{ padding: '80px 32px 120px' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 100 }}>
          {projects.map((project, idx) => {
            const reversed = idx % 2 !== 0;
            return (
              <div key={project.id} className="dc-reveal project-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 56, alignItems: 'center' }}>
                {/* Screenshot */}
                <div className="project-media" style={{ order: reversed ? 2 : 1, position: 'relative' }}>
                  <span style={{ position: 'absolute', top: -46, left: -6, fontFamily: DISPLAY, fontWeight: 800, fontSize: 84, lineHeight: 1, color: '#f0c41926', zIndex: 0, pointerEvents: 'none' }}>{String(idx + 1).padStart(2, '0')}</span>
                  <div style={{ position: 'relative', zIndex: 1, border: '1px solid #3a3a3d', borderRadius: 10, overflow: 'hidden', background: '#141416', boxShadow: '0 24px 60px -30px rgba(0,0,0,0.8)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderBottom: '1px solid #2a2a2d', background: '#1c1c1e' }}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#ff5f57', display: 'block' }} />
                        <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#febc2e', display: 'block' }} />
                        <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#28c840', display: 'block' }} />
                      </div>
                      <span style={{ fontFamily: SANS, fontSize: 11, color: '#8b8b8f', letterSpacing: '0.03em' }}>
                        {project.url ? project.url.replace(/^https?:\/\//, '').replace(/\/$/, '') : project.name.toLowerCase().replace(/\s+/g, '')}
                      </span>
                    </div>
                    <div style={{ aspectRatio: '16 / 11', overflow: 'hidden' }}>
                      <img src={project.image} alt={project.name} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', display: 'block' }} />
                    </div>
                  </div>
                </div>

                {/* Info */}
                <div style={{ order: reversed ? 1 : 2 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                    <span style={{ fontFamily: SANS, fontSize: 11, fontWeight: 600, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#f0c419' }}>{project.type}</span>
                    <span style={{ width: 28, height: 1, background: '#3a3a3d' }} />
                    <span style={{ fontFamily: SANS, fontSize: 12, color: '#8b8b8f' }}>{project.year}</span>
                  </div>

                  <h2 style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 'clamp(2rem,3.4vw,2.8rem)', color: '#f6efe9', margin: '0 0 6px', textTransform: 'uppercase', lineHeight: 1 }}>{project.name}</h2>
                  <p style={{ fontFamily: SANS, fontSize: 13, fontWeight: 500, color: '#a3a3a8', margin: '0 0 20px' }}>{project.subtitle}</p>

                  <p style={{ fontFamily: SANS, fontSize: 15, lineHeight: 1.7, color: '#d4d4d8', maxWidth: 520, margin: '0 0 24px' }}>{project.description}</p>

                  <div style={{ marginBottom: 28 }}>
                    <p style={{ fontFamily: SANS, fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#8b8b8f', margin: '0 0 12px' }}>{t.realisations.technologies}</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                      {project.tech.map((tech) => (
                        <span key={tech} style={S.techTag}>{tech}</span>
                      ))}
                    </div>
                  </div>

                  {project.url && (
                    <a href={project.url} target="_blank" rel="noopener noreferrer" style={S.btnPrimary} className="btn-primary">
                      {t.realisations.visitSite} ↗
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ═══ TMA SHOPIFY ═══ */}
      <section style={{ padding: '0 32px 40px' }}>
        <div className="dc-reveal tma-card" style={{ maxWidth: 1180, margin: '0 auto', border: '1px solid #3a3a3d', borderRadius: 14, padding: 48, display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 56, alignItems: 'center', background: 'linear-gradient(135deg,#f0c4190f,transparent 55%)' }}>
          <div className="tma-stat" style={{ textAlign: 'center', borderRight: '1px solid #3a3a3d', paddingRight: 56 }}>
            <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 104, color: '#f0c419', lineHeight: 0.85 }}>{t.realisations.tma.statValue}</div>
            <div style={{ fontFamily: SANS, fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#8b8b8f', marginTop: 10 }}>{t.realisations.tma.statLabel}</div>
          </div>
          <div>
            <p style={S.eyebrow}>{t.realisations.tma.subtitle}</p>
            <h2 style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 'clamp(1.9rem,3vw,2.6rem)', color: '#f6efe9', margin: '0 0 16px', textTransform: 'uppercase', lineHeight: 1 }}>{t.realisations.tma.title}</h2>
            <p style={{ fontFamily: SANS, fontSize: 15, lineHeight: 1.7, color: '#d4d4d8', maxWidth: 640, margin: '0 0 22px' }}>{t.realisations.tma.description}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {['Shopify', 'Liquid', 'Headless', 'SEO / Perf', 'Support'].map((tech) => (
                <span key={tech} style={S.techTag}>{tech}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══ CONTACT / FOOTER ═══ */}
      <footer id="contact" style={{ padding: '120px 32px 48px', background: '#f0c419', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', bottom: '-20%', left: '-8%', width: 500, height: 500, borderRadius: '50%', background: '#1c1c1e', opacity: 0.06 }} />

        <div className="dc-reveal" style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <p style={{ fontFamily: SANS, fontSize: 11, letterSpacing: '0.28em', textTransform: 'uppercase', color: '#3a3a1e', margin: '0 0 8px' }}>{t.realisations.ctaSubtitle}</p>
          <h2 style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 'clamp(2.6rem,6vw,5rem)', lineHeight: 0.92, color: '#1c1c1e', margin: '0 0 28px', textTransform: 'uppercase' }}>
            {t.realisations.ctaTitle1} <span style={{ color: '#f6efe9', WebkitTextStroke: '1.5px #1c1c1e' }}>{t.realisations.ctaTitle2}</span>
          </h2>
          <p style={{ fontFamily: SANS, fontSize: 16, lineHeight: 1.7, color: '#3a3a1e', maxWidth: 460, margin: '0 auto 48px' }}>{t.realisations.ctaDescription}</p>

          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 96 }}>
            <a href={`mailto:${EMAIL}`} style={S.btnDark} className="btn-dark">{t.realisations.contactMe} →</a>
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" style={S.btnDarkOutline} className="btn-dark-outline">LinkedIn</a>
          </div>
        </div>

        <div style={{ maxWidth: 1180, margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <div style={{ height: 1, background: '#1c1c1e30', marginBottom: 24 }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, fontFamily: SANS, fontSize: 12, color: '#3a3a1e' }}>
            <span>© {new Date().getFullYear()} Théo Le Sommier</span>
            <span style={{ letterSpacing: '0.15em', textTransform: 'uppercase' }}>{t.realisations.footer} • Lyon</span>
          </div>
        </div>
      </footer>

      <style jsx global>{`
        ::selection { background: #f0c419; color: #1c1c1e; }
        .dc-reveal { opacity: 0; transform: translateY(22px); transition: opacity 0.9s cubic-bezier(0.16,1,0.3,1), transform 0.9s cubic-bezier(0.16,1,0.3,1); }
        .dc-reveal.dc-in { opacity: 1; transform: none; }
        .nav-link:hover { color: #f0c419; }
        .back-link:hover { color: #f7db66; }
        .btn-primary:hover { background: #f7db66; }
        .btn-dark:hover { background: #0f0f10; }
        .btn-dark-outline:hover { background: #1c1c1e; color: #f0c419; }
        @media (max-width: 900px) {
          .nav-desktop { display: none !important; }
          .nav-burger { display: block !important; }
          .project-grid { grid-template-columns: 1fr !important; gap: 28px !important; }
          .project-media { order: 1 !important; }
          .project-grid > div:last-child { order: 2 !important; }
          .tma-card { grid-template-columns: 1fr !important; gap: 28px !important; padding: 32px !important; }
          .tma-stat { border-right: none !important; border-bottom: 1px solid #3a3a3d; padding-right: 0 !important; padding-bottom: 24px; }
        }
      `}</style>
    </div>
  );
}
