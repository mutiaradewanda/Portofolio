import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import Scene3D from './components/Scene3D';
import ProjectModal from './components/ProjectModal';
import { CAPABILITIES, PROJECTS } from './data/projects';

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
      { threshold: 0.14 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [enabled]);
}

function TiltProjectCard({ project, isFeatured, motionEnabled, onOpen }) {
  const cardRef = useRef(null);

  const handlePointerMove = (event) => {
    if (!motionEnabled || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * 9;
    const rotX = (0.5 - py) * 9;

    cardRef.current.style.setProperty('--rx', `${rotX.toFixed(2)}deg`);
    cardRef.current.style.setProperty('--ry', `${rotY.toFixed(2)}deg`);
    cardRef.current.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    cardRef.current.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  };

  const handlePointerLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.setProperty('--rx', '0deg');
    cardRef.current.style.setProperty('--ry', '0deg');
  };

  return (
    <article
      ref={cardRef}
      className={`project-item reveal-block ${isFeatured ? 'is-featured' : ''}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="project-main">
        <div className="project-meta-row">
          <span className="project-code" data-baby-perch="1">
            {project.code}
          </span>
          <span>
            {project.category} / {project.year}
          </span>
        </div>
        <h3 className="project-title">{project.title}</h3>
        <p className="project-summary">{project.summary}</p>
      </div>

      <div className="project-footer">
        <ul className="tag-list">
          {project.stack.map((tech) => (
            <li key={tech} className="tag-item">
              {tech}
            </li>
          ))}
        </ul>

        <button type="button" className="btn-secondary" onClick={() => onOpen(project)}>
          Buka Detail
        </button>
      </div>
    </article>
  );
}

export default function App() {
  const [motionEnabled] = useState(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [openCapability, setOpenCapability] = useState(CAPABILITIES[0].id);

  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [formState, setFormState] = useState({ status: 'idle', feedback: '' });

  const scrollProgressRef = useRef(0);
  const activePageRef = useRef(0);

  useScrollReveal(motionEnabled);

  useEffect(() => {
    const updateScrollProgress = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      scrollProgressRef.current = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    };

    const sectionIds = ['beranda', 'karya', 'tentang', 'kontak'];
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const pageIndex = sectionIds.indexOf(entry.target.id);
            if (pageIndex !== -1) {
              activePageRef.current = pageIndex;
            }
          }
        });
      },
      { threshold: 0.35 }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });

    updateScrollProgress();
    window.addEventListener('scroll', updateScrollProgress, { passive: true });

    let lenis = null;
    let rafId = null;

    if (motionEnabled) {
      lenis = new Lenis({
        duration: 1.15,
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
      sectionObserver.disconnect();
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
          'Pesan siap dikirim. Karena situs ini berjalan tanpa backend, silakan lanjutkan melalui tombol email langsung jika ingin mengirim segera.',
      });
      setFormData({ name: '', email: '', message: '' });
    }, 350);
  };

  return (
    <>
      <a href="#konten-utama" className="skip-link">
        Lewati ke konten utama
      </a>

      <Scene3D
        scrollProgressRef={scrollProgressRef}
        activePageRef={activePageRef}
        motionEnabled={motionEnabled}
      />

      <div className="page-shell">
        <header className="site-header">
          <div className="container header-inner">
            <a href="#beranda" className="brand-link">
              Mutiara Dewanda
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
          <section id="beranda" className="hero-section">
            <div className="container hero-layout reveal-block">
              <p className="hero-role">
                Web &amp; 3D <span data-baby-perch="0">I</span>nteractive Developer
              </p>
              <h1 className="hero-title">
                <span data-baby-perch="0">M</span>embangun <span data-baby-perch="0">p</span>engalaman web{' '}
                <span data-baby-perch="0">3D</span> yang <span data-baby-perch="0">i</span>nteraktif{' '}
                <span data-baby-perch="0">d</span>an teruku<span data-perch="0">r</span>.
              </h1>
              <p className="hero-lead">
                Saya Mutiara Dewanda. Portofolio ini menampilkan karya pengembangan aplikasi web,
                eksplorasi grafika 3D real-time, dan antarmuka yang responsif di desktop maupun
                perangkat seluler.
              </p>
              <div className="hero-actions">
                <a href="#karya" className="btn-primary">
                  Lihat Karya Terpilih
                </a>
                <a href="#kontak" className="btn-secondary">
                  Hubungi via Email
                </a>
              </div>
            </div>
          </section>

          <section id="karya" className="section-block">
            <div className="container">
              <div className="section-header-split reveal-block">
                <div>
                  <p className="section-kicker">
                    <span data-baby-perch="1">A</span>rsip <span data-baby-perch="1">P</span>royek
                  </p>
                  <h2 className="section-title">
                    <span data-baby-perch="1">K</span>arya <span data-baby-perch="1">T</span>erpili
                    <span data-perch="1">h</span>
                  </h2>
                </div>
              </div>

              <div className="projects-stack">
                {PROJECTS.map((project, index) => (
                  <TiltProjectCard
                    key={project.id}
                    project={project}
                    isFeatured={project.featured && index === 0}
                    motionEnabled={motionEnabled}
                    onOpen={setSelectedProject}
                  />
                ))}
              </div>
            </div>
          </section>

          <section id="tentang" className="section-block">
            <div className="container about-grid">
              <div className="reveal-block">
                <p className="section-kicker">
                  <span data-baby-perch="2">P</span>rofil &amp; <span data-baby-perch="2">P</span>endekatan
                </p>
                <h2 className="section-title">
                  <span data-baby-perch="2">T</span>entang <span data-baby-perch="2">S</span>ay
                  <span data-perch="2">a</span>
                </h2>
                <p className="about-copy">
                  Berfokus pada pengembangan aplikasi web modern yang memadukan struktur antarmuka
                  yang rapi dengan interaksi visual yang halus. Setiap karya dirancang agar nyaman
                  digunakan sekaligus mudah diakses di berbagai perangkat.
                </p>
              </div>

              <div className="accordion-list reveal-block">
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
                        <span>
                          <span data-baby-perch="2">{item.title.charAt(0)}</span>
                          {item.title.slice(1)}
                        </span>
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
          </section>

          <section id="kontak" className="section-block">
            <div className="container contact-grid">
              <div className="reveal-block">
                <p className="section-kicker">
                  <span data-baby-perch="3">K</span>olaborasi
                </p>
                <h2 className="section-title">
                  <span data-baby-perch="3">M</span>ari <span data-baby-perch="3">T</span>erhubun
                  <span data-perch="3">g</span>
                </h2>
                <p className="about-copy">
                  Terbuka untuk diskusi proyek web interaktif, pengembangan frontend, atau
                  kolaborasi teknis lainnya.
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

              <form className="contact-form reveal-block" onSubmit={handleFormSubmit} noValidate>
                <div className="field-group">
                  <label htmlFor="contact-name" className="field-label">
                    <span data-baby-perch="3">N</span>ama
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
                    <span data-baby-perch="3">E</span>mail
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
                    <span data-baby-perch="3">P</span>esan
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    className="field-textarea"
                    placeholder="Tuliskan pesan atau detail proyek Anda..."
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
                  className="btn-primary"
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
            <a href="#beranda" className="nav-link">
              Kembali ke atas
            </a>
          </div>
        </footer>
      </div>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </>
  );
}
