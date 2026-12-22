import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import ProjectModal from './components/ProjectModal';
import {
  HeroOrbCanvas,
  ParticleSphereCanvas,
  ShowcasePanelCanvas,
  StarSculptureCanvas,
} from './components/ThreeScenes';
import { CAPABILITIES, PROJECTS } from './data/projects';

function FourPointStar({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M32 2C33.8 20.4 43.6 30.2 62 32C43.6 33.8 33.8 43.6 32 62C30.2 43.6 20.4 33.8 2 32C20.4 30.2 30.2 20.4 32 2Z" />
    </svg>
  );
}

function useScrollReveal(enabled) {
  useEffect(() => {
    const elements = document.querySelectorAll('.reveal-block');
    if (!enabled) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.12 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [enabled]);
}

export default function App() {
  const [motionEnabled] = useState(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [introDone, setIntroDone] = useState(() => !motionEnabled);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDeckIndex, setActiveDeckIndex] = useState(1);
  const [selectedProject, setSelectedProject] = useState(null);
  const [openCapability, setOpenCapability] = useState(CAPABILITIES[0].id);

  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [formState, setFormState] = useState({ status: 'idle', feedback: '' });

  const scrollProgressRef = useRef(0);

  useScrollReveal(motionEnabled);

  useEffect(() => {
    if (!motionEnabled) {
      setIntroDone(true);
      return undefined;
    }
    const timer = window.setTimeout(() => setIntroDone(true), 850);
    return () => window.clearTimeout(timer);
  }, [motionEnabled]);

  useEffect(() => {
    const sections = document.querySelectorAll('[data-scroll-section]');

    const updateScrollProgress = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      scrollProgressRef.current = maxScroll > 0 ? window.scrollY / maxScroll : 0;

      // Update per-section normalized progress (--p: 0..1) at 60fps for smooth parallax & transitions
      const vh = window.innerHeight || 1;
      sections.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
        sec.style.setProperty('--p', progress.toFixed(4));
      });
    };

    updateScrollProgress();
    window.addEventListener('scroll', updateScrollProgress, { passive: true });

    let lenis = null;
    let rafId = null;

    if (motionEnabled) {
      lenis = new Lenis({
        duration: 1.25,
        easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
        smoothWheel: true,
      });

      const raf = (time) => {
        lenis.raf(time);
        updateScrollProgress();
        rafId = window.requestAnimationFrame(raf);
      };
      rafId = window.requestAnimationFrame(raf);
    }

    return () => {
      window.removeEventListener('scroll', updateScrollProgress);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (lenis) lenis.destroy();
    };
  }, [motionEnabled]);

  const handleFormSubmit = (event) => {
    event.preventDefault();
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedMessage = formData.message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setFormState({
        status: 'error',
        feedback: 'Mohon lengkapi nama, email, dan pesan sebelum mengirim.',
      });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormState({
        status: 'error',
        feedback: 'Format email belum valid. Periksa kembali alamat email Anda.',
      });
      return;
    }

    setFormState({ status: 'loading', feedback: 'Menyiapkan pesan Anda...' });

    window.setTimeout(() => {
      setFormState({
        status: 'success',
        feedback:
          'Pesan siap dikirim. Karena situs ini berjalan tanpa backend, silakan lanjutkan melalui tautan email langsung jika ingin mengirim segera.',
      });
      setFormData({ name: '', email: '', message: '' });
    }, 350);
  };

  const stepDeck = (delta) => {
    setActiveDeckIndex((prev) => (prev + delta + PROJECTS.length) % PROJECTS.length);
  };

  return (
    <>
      {!introDone && (
        <div className="intro-curtain" aria-hidden="true">
          <div className="intro-glow" />
          <FourPointStar className="intro-star" />
        </div>
      )}

      <a href="#konten-utama" className="skip-link">
        Lewati ke konten utama
      </a>

      <header className="site-header">
        <div className="container header-inner">
          <a href="#beranda" className="brand-link">
            <FourPointStar className="brand-star" />
            <span>Mutiara Dewanda</span>
          </a>

          <nav className="desktop-nav" aria-label="Navigasi utama">
            <a href="#karya" className="nav-link">
              Karya
            </a>
            <a href="#tentang" className="nav-link">
              Tentang
            </a>
            <a href="#kontak" className="nav-link">
              Kontak
            </a>
          </nav>

          <div className="header-controls">
            <a href="#kontak" className="header-cta">
              Hubungi
            </a>
            <button
              type="button"
              className="menu-toggle"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? 'Tutup' : 'Menu'}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav id="mobile-menu" className="mobile-drawer" aria-label="Navigasi seluler">
            <ul className="mobile-nav-list">
              <li>
                <a
                  href="#karya"
                  className="mobile-nav-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Karya
                </a>
              </li>
              <li>
                <a
                  href="#tentang"
                  className="mobile-nav-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Tentang
                </a>
              </li>
              <li>
                <a
                  href="#kontak"
                  className="mobile-nav-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Kontak
                </a>
              </li>
            </ul>
          </nav>
        )}
      </header>

      <main id="konten-utama">
        {/* SECTION 1: LIGHT HERO SPLIT (Matches video 00:01.000) */}
        <section id="beranda" data-scroll-section className="light-hero-section">
          <div className="container hero-split-grid reveal-block">
            <div className="hero-copy-col">
              <h1 className="hero-headline">
                <span className="hero-line-mask">
                  <span className="hero-line-inner">Karya yang</span>
                </span>
                <span className="hero-line-mask">
                  <span className="hero-line-inner delay-1">hidup di 3D.</span>
                </span>
              </h1>
              <p className="hero-subtitle">
                Saya Mutiara Dewanda, pengembang web yang menggabungkan antarmuka bersih dengan
                grafika Three.js real-time dan transisi yang halus.
              </p>
              <div className="hero-btn-row">
                <a href="#karya" className="btn-outline-dark">
                  Lihat Karya
                </a>
                <a href="#kontak" className="btn-indigo">
                  Mulai Diskusi
                </a>
              </div>
            </div>

            <div className="hero-visual-card" aria-hidden="true">
              <div className="hero-visual-aura" />
              <HeroOrbCanvas scrollProgressRef={scrollProgressRef} motionEnabled={motionEnabled} />
              <FourPointStar className="hero-card-star" />
            </div>
          </div>
        </section>

        {/* SECTION 2: MARQUEE + 3D INTERACTIVE CARD DECK (Matches video 00:01.500 - 00:03.000) */}
        <section id="karya" data-scroll-section className="light-deck-section">
          <div className="marquee-track" aria-hidden="true">
            <div className="marquee-inner">
              <span>Design</span>
              <span className="marquee-dot" />
              <span>SoalKu</span>
              <span className="marquee-dot" />
              <span>CampusFlow</span>
              <span className="marquee-dot" />
              <span>JagaRuang</span>
              <span className="marquee-dot" />
              <span>Speed</span>
              <span className="marquee-dot" />
              <span>Design</span>
              <span className="marquee-dot" />
              <span>SoalKu</span>
              <span className="marquee-dot" />
              <span>CampusFlow</span>
              <span className="marquee-dot" />
              <span>JagaRuang</span>
              <span className="marquee-dot" />
            </div>
          </div>

          <div className="container deck-stage reveal-block">
            <div className="deck-3d-wrapper">
              {PROJECTS.map((project, idx) => {
                let offset = idx - activeDeckIndex;
                if (offset > 1) offset -= PROJECTS.length;
                if (offset < -1) offset += PROJECTS.length;

                const isCenter = offset === 0;
                const cardTheme =
                  idx === 0 ? 'deck-card-dark' : idx === 1 ? 'deck-card-indigo' : 'deck-card-slate';

                return (
                  <article
                    key={project.id}
                    className={`deck-card ${cardTheme} ${isCenter ? 'is-center' : ''}`}
                    style={{
                      transform: `translateX(${offset * 52}%) translateZ(${
                        isCenter ? 0 : -140
                      }px) rotateY(${offset * -18}deg) scale(${isCenter ? 1 : 0.86})`,
                      zIndex: isCenter ? 3 : 2 - Math.abs(offset),
                      opacity: isCenter ? 1 : 0.84,
                    }}
                  >
                    <div className="deck-card-top">
                      <span className="deck-code">
                        {project.code} / {project.category}
                      </span>
                      <FourPointStar className="deck-star" />
                    </div>

                    <div className="deck-card-body">
                      <h2 className="deck-title">{project.title}</h2>
                      <p className="deck-summary">{project.summary}</p>
                    </div>

                    <div className="deck-card-actions">
                      {isCenter ? (
                        <button
                          type="button"
                          className="btn-deck-primary"
                          onClick={() => setSelectedProject(project)}
                        >
                          Buka Detail Proyek
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn-deck-ghost"
                          onClick={() => setActiveDeckIndex(idx)}
                        >
                          Pilih Kartu
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="deck-controls">
              <button
                type="button"
                className="btn-outline-dark"
                onClick={() => stepDeck(-1)}
                aria-label="Proyek sebelumnya"
              >
                Sebelumnya
              </button>
              <button
                type="button"
                className="btn-dark-solid"
                onClick={() => setSelectedProject(PROJECTS[activeDeckIndex])}
              >
                Jelajahi {PROJECTS[activeDeckIndex].title.split(':')[0]}
              </button>
              <button
                type="button"
                className="btn-outline-dark"
                onClick={() => stepDeck(1)}
                aria-label="Proyek berikutnya"
              >
                Berikutnya
              </button>
            </div>
          </div>
        </section>

        {/* SECTION 3: DARK 3D PARTICLE SPHERE + DIAGONAL ABOUT (Matches video 00:03.500 - 00:04.000) */}
        <section id="tentang" data-scroll-section className="dark-sphere-section">
          <div className="sphere-stage" aria-hidden="true">
            <div className="sphere-aura" />
            <ParticleSphereCanvas
              scrollProgressRef={scrollProgressRef}
              motionEnabled={motionEnabled}
            />
            <FourPointStar className="sphere-center-star" />
          </div>

          <div className="container beyond-layout reveal-block">
            <div className="beyond-top">
              <h2 className="beyond-word beyond-parallax-left">Melampaui</h2>
            </div>

            <div className="beyond-bottom">
              <div className="beyond-bio-col">
                <p className="beyond-lead">
                  Mutiara Dewanda merancang aplikasi web interaktif dengan fokus pada performa,
                  kejelasan tipografi, dan pengalaman 3D yang mulus di peramban modern.
                </p>

                <div className="accordion-list">
                  {CAPABILITIES.map((item) => {
                    const isOpen = openCapability === item.id;
                    return (
                      <div key={item.id} className="accordion-item">
                        <button
                          type="button"
                          className="accordion-trigger"
                          aria-expanded={isOpen}
                          aria-controls={`panel-${item.id}`}
                          onClick={() => setOpenCapability(isOpen ? '' : item.id)}
                        >
                          <span>{item.title}</span>
                          <span aria-hidden="true">{isOpen ? '−' : '+'}</span>
                        </button>

                        {isOpen && (
                          <div id={`panel-${item.id}`} className="accordion-panel">
                            <p>{item.description}</p>
                            <ul className="tag-list">
                              {item.tools.map((tool) => (
                                <li key={tool} className="tag-item">
                                  {tool}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="beyond-right-word beyond-parallax-right" aria-hidden="true">
                <span className="beyond-word-sub">batas</span>
                <span className="beyond-word">layar</span>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: FULL-BLEED SPLIT 3D SHOWCASE PANELS (Matches video 00:04.500 - 00:05.000) */}
        <section data-scroll-section className="split-showcase-section" aria-label="Pratinjau 3D Karya">
          <div className="split-panels-grid">
            {PROJECTS.map((project, idx) => (
              <button
                key={project.id}
                type="button"
                className="split-panel-card"
                onClick={() => setSelectedProject(project)}
              >
                <div className="split-panel-canvas" aria-hidden="true">
                  <ShowcasePanelCanvas variant={idx} motionEnabled={motionEnabled} />
                </div>
                <div className="split-panel-overlay">
                  <span className="split-panel-meta">
                    {project.code} / {project.year}
                  </span>
                  <span className="split-panel-title">{project.title.split(':')[0]}</span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* SECTION 5: 3D STAR SCULPTURE + FLOATING DEPTH TILES + CONTACT (Matches video 00:05.500 - 00:06.500) */}
        <section id="kontak" data-scroll-section className="dark-contact-section">
          <div className="contact-aura" aria-hidden="true" />
          <div className="floating-depth-tiles" aria-hidden="true">
            <div className="depth-tile tile-1">SoalKu</div>
            <div className="depth-tile tile-2">CampusFlow</div>
            <div className="depth-tile tile-3">JagaRuang</div>
          </div>
          <div className="container contact-showcase-grid reveal-block">
            <div className="star-sculpture-col">
              <div className="star-canvas-frame" aria-hidden="true">
                <StarSculptureCanvas
                  scrollProgressRef={scrollProgressRef}
                  motionEnabled={motionEnabled}
                />
              </div>
              <h2 className="contact-heading">Mari Berkolaborasi</h2>
              <p className="contact-subcopy">
                Terbuka untuk proyek pengembangan web, antarmuka 3D interaktif, dan kolaborasi
                produk digital.
              </p>
              <ul className="contact-links">
                <li>
                  <a href="mailto:mutiaradewanda02@gmail.com" className="contact-link">
                    mutiaradewanda02@gmail.com
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/mutiaradewanda"
                    target="_blank"
                    rel="noreferrer"
                    className="contact-link"
                  >
                    github.com/mutiaradewanda
                  </a>
                </li>
              </ul>
            </div>

            <form className="contact-form" onSubmit={handleFormSubmit} noValidate>
              <div className="field-group">
                <label htmlFor="contact-name" className="field-label">
                  Nama
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  className="field-input"
                  placeholder="Nama Anda"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="field-group">
                <label htmlFor="contact-email" className="field-label">
                  Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  className="field-input"
                  placeholder="email@contoh.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div className="field-group">
                <label htmlFor="contact-message" className="field-label">
                  Pesan
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  className="field-textarea"
                  placeholder="Tuliskan detail proyek atau pesan Anda..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  required
                />
              </div>

              {formState.feedback && (
                <p
                  role="status"
                  className={`form-feedback ${
                    formState.status === 'error' ? 'is-error' : 'is-success'
                  }`}
                >
                  {formState.feedback}
                </p>
              )}

              <button
                type="submit"
                className="btn-indigo"
                disabled={formState.status === 'loading'}
              >
                {formState.status === 'loading' ? 'Memproses...' : 'Kirim Pesan'}
              </button>
            </form>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p>2026 Mutiara Dewanda</p>
          <a href="#beranda" className="footer-top-link">
            Kembali ke atas
          </a>
        </div>
      </footer>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </>
  );
}
