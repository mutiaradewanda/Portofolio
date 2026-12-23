import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import Logo from './components/Logo';

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ force3D: true });
ScrollTrigger.config({ ignoreMobileResize: true });

const HeroSculpture3D = lazy(() => import('./components/HeroSculpture3D'));
const PortalParticles3D = lazy(() => import('./components/PortalParticles3D'));
const ChromeOrbit3D = lazy(() => import('./components/ChromeOrbit3D'));

const NAV_ITEMS = [
  { label: 'Beranda', href: '#hero' },
  { label: 'Koleksi', href: '#koleksi' },
  { label: 'Tentang', href: '#portal' },
  { label: 'Galeri', href: '#galeri' },
  { label: 'Kontak', href: '#kontak' },
];

const PRISM_TEMPLATES = [
  {
    id: 'tpl-1',
    name: 'Studio Editorial',
    tag: 'Template 01',
    bg: 'bg-[#0E0E14] text-[#F5F5F2]',
    accent: 'bg-[#C6FF2E] text-[#07060A]',
    layout: 'split',
  },
  {
    id: 'tpl-2',
    name: 'Fintech Grid',
    tag: 'Template 02',
    bg: 'bg-[#111827] text-[#F5F5F2]',
    accent: 'bg-[#3B14D9] text-[#F5F5F2]',
    layout: 'dashboard',
  },
  {
    id: 'tpl-3',
    name: 'Commerce Minimal',
    tag: 'Template 03',
    bg: 'bg-[#F5F5F2] text-[#07060A] border border-[#07060A]/15',
    accent: 'bg-[#07060A] text-[#F5F5F2]',
    layout: 'product',
  },
  {
    id: 'tpl-4',
    name: 'Motion Showcase',
    tag: 'Template 04',
    bg: 'bg-[#161224] text-[#F5F5F2]',
    accent: 'bg-[#B9A6FF] text-[#07060A]',
    layout: 'media',
  },
  {
    id: 'tpl-5',
    name: 'SaaS Workspace',
    tag: 'Template 05',
    bg: 'bg-[#09151A] text-[#F5F5F2]',
    accent: 'bg-[#C6FF2E] text-[#07060A]',
    layout: 'metrics',
  },
  {
    id: 'tpl-6',
    name: 'portofolio AI Core',
    tag: 'Template 06',
    bg: 'bg-linear-to-br from-[#3B14D9] via-[#5B35E5] to-[#B9A6FF] text-[#F5F5F2]',
    accent: 'bg-[#F5F5F2] text-[#07060A]',
    layout: 'star-portal',
  },
];

const HORIZONTAL_PROJECTS = [
  {
    id: 'soalku',
    name: 'SoalKu',
    year: '2026',
    category: 'Web App',
    image: '/projects/soalku.png',
    description:
      'Platform belajar adaptif berbasis AI untuk siswa SD, siswa SMP, dan guru dengan latihan CBT interaktif.',
    tech: ['React', 'Tailwind CSS', 'Vercel'],
    gradient: 'from-[#2563EB]/75 via-[#1E1B4B] to-[#07060A]',
    liveUrl: 'https://soalku26.vercel.app/',
    repoUrl: 'https://github.com/mutiaradewanda/soalku',
  },
  {
    id: 'campusflow',
    name: 'CampusFlow',
    year: '2026',
    category: 'PWA',
    image: '/projects/campusflow.png',
    description:
      'Progressive Web App untuk mahasiswa dengan fokus pada kebiasaan duduk sehat, gerak terukur, dan pengelolaan stres.',
    tech: ['PWA', 'React', 'Responsive UI'],
    gradient: 'from-[#4F46E5]/70 via-[#1E103C] to-[#07060A]',
    liveUrl: 'https://campus-flow-drab-theta.vercel.app/',
    repoUrl: 'https://github.com/mutiaradewanda',
  },
  {
    id: 'jagaruang',
    name: 'JagaRuang',
    year: '2026',
    category: 'Web App',
    image: '/projects/jagaruang.png',
    description:
      'Alat bantu interaktif untuk mengenali berbagai pola dan modus penipuan digital.',
    tech: ['React', 'Vite', 'Vercel'],
    gradient: 'from-[#6D28D9]/70 via-[#1B1038] to-[#07060A]',
    liveUrl: 'https://jaga-ruang-ten.vercel.app/',
    repoUrl: 'https://github.com/mutiaradewanda/JagaRuang',
  },
];

const FLOATING_TILES = [
  { id: 'f1', label: '01', pos: 'top-[12%] left-[8%] w-28 h-36 sm:w-36 sm:h-44', grad: 'from-[#1E1B4B] to-[#3B14D9]', depth: 1.3 },
  { id: 'f2', label: '02', pos: 'top-[16%] right-[10%] w-32 h-24 sm:w-44 sm:h-32', grad: 'from-[#0F172A] to-[#1D4ED8]', depth: 1.5 },
  { id: 'f3', label: '03', pos: 'bottom-[18%] left-[12%] w-36 h-28 sm:w-48 sm:h-36', grad: 'from-[#311042] to-[#7C3AED]', depth: 1.2 },
  { id: 'f4', label: '04', pos: 'bottom-[14%] right-[14%] w-28 h-36 sm:w-40 sm:h-48', grad: 'from-[#090D16] to-[#4338CA]', depth: 1.4 },
  { id: 'f5', label: '05', pos: 'top-[46%] left-[4%] w-24 h-24 sm:w-32 sm:h-32', grad: 'from-[#1B1F3B] to-[#B9A6FF]/70', depth: 1.6 },
];

export default function App() {
  const [motionEnabled] = useState(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [loaderVisible, setLoaderVisible] = useState(() => motionEnabled);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCollectionModal, setActiveCollectionModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  const loaderRef = useRef(null);
  const heroCardRef = useRef(null);
  const lenisRef = useRef(null);

  const runViewTransition = useCallback(
    (updateFn) => {
      if (motionEnabled && typeof document !== 'undefined' && typeof document.startViewTransition === 'function') {
        document.startViewTransition(() => {
          flushSync(() => {
            updateFn();
          });
        });
      } else {
        updateFn();
      }
    },
    [motionEnabled]
  );

  const navigateWithTransition = useCallback(
    (event, href) => {
      if (!href || !href.startsWith('#')) return;
      const targetEl = document.querySelector(href);
      if (!targetEl) return;

      event.preventDefault();
      setMobileMenuOpen(false);

      const jump = () => {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(targetEl, { immediate: true });
          ScrollTrigger.update();
        } else {
          targetEl.scrollIntoView({ behavior: 'auto' });
        }
      };

      if (motionEnabled && typeof document.startViewTransition === 'function') {
        document.startViewTransition(jump);
      } else {
        jump();
      }
    },
    [motionEnabled]
  );

  // Section 3 Refs (Prism Carousel + Marquee)
  const carouselSectionRef = useRef(null);
  const marqueeTrackRef = useRef(null);
  const prismRef = useRef(null);
  const firstPrismCardRef = useRef(null);

  // Section 4 Refs (Portal Transition)
  const portalSectionRef = useRef(null);
  const portalCircleRef = useRef(null);
  const portalStarRef = useRef(null);
  const portalProgressRef = useRef(0);

  // Section 5 Refs (Statement)
  const statementSectionRef = useRef(null);
  const statementLeftRef = useRef(null);
  const statementRightRef = useRef(null);

  // Section 6 Refs (Horizontal Gallery)
  const gallerySectionRef = useRef(null);
  const galleryTrackRef = useRef(null);

  // Section 7 Refs (Floating Gallery -> Section 8)
  const floatingSectionRef = useRef(null);
  const floatingCenterCardRef = useRef(null);
  const floatingCenterLogoRef = useRef(null);
  const floatingTilesRef = useRef([]);

  // Sync Lenis smooth scroll with GSAP ScrollTrigger
  useEffect(() => {
    if (!motionEnabled) return undefined;

    const lenis = new Lenis({
      duration: 1.35,
      easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.9,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenisRef.current = null;
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [motionEnabled]);

  // Master GSAP ScrollTrigger Choreography
  useEffect(() => {
    if (!motionEnabled) {
      setLoaderVisible(false);
      return undefined;
    }

    const isMobile = window.innerWidth < 768;

    const ctx = gsap.context(() => {
      // 1. Intro Loader crossfade
      if (loaderRef.current) {
        const introTl = gsap.timeline({ onComplete: () => setLoaderVisible(false) });
        introTl.to(loaderRef.current, {
          opacity: 0,
          duration: 0.75,
          delay: 0.9,
          ease: 'power3.inOut',
        });
        if (heroCardRef.current) {
          introTl.from(
            heroCardRef.current,
            { scale: 0.97, opacity: 0.85, duration: 0.8, ease: 'power3.out' },
            '-=0.5'
          );
        }
      }

      // 3. Carousel 3D (Pinned + Marquee + 6-card Y-axis Prism)
      if (carouselSectionRef.current && prismRef.current && marqueeTrackRef.current) {
        const carouselTl = gsap.timeline({
          scrollTrigger: {
            trigger: carouselSectionRef.current,
            start: 'top top',
            end: '+=2400',
            pin: true,
            anticipatePin: 1,
            scrub: 1.35,
          },
        });

        if (firstPrismCardRef.current) {
          carouselTl.fromTo(
            firstPrismCardRef.current,
            { rotateZ: -12, y: 40 },
            { rotateZ: 0, y: 0, duration: 0.25, ease: 'power2.out' },
            0
          );
        }

        carouselTl.to(
          prismRef.current,
          { rotateY: -300, duration: 1, ease: 'none' },
          0
        );

        carouselTl.to(
          marqueeTrackRef.current,
          { xPercent: -35, duration: 1, ease: 'none' },
          0
        );
      }

      // 4. Transisi Portal (Expanding Dark Circle + 3D Blob -> Particle Ring)
      if (portalSectionRef.current && portalCircleRef.current) {
        const portalTl = gsap.timeline({
          scrollTrigger: {
            trigger: portalSectionRef.current,
            start: 'top top',
            end: '+=1800',
            pin: true,
            anticipatePin: 1,
            scrub: 1.35,
            onUpdate: (self) => {
              portalProgressRef.current = self.progress;
            },
          },
        });

        portalTl.fromTo(
          portalCircleRef.current,
          { clipPath: 'circle(8% at 50% 50%)' },
          { clipPath: 'circle(125% at 50% 50%)', duration: 0.45, ease: 'power2.inOut' },
          0
        );

        if (portalStarRef.current) {
          portalTl.fromTo(
            portalStarRef.current,
            { scale: 1.8, rotate: 0 },
            { scale: 1, rotate: 180, duration: 1, ease: 'none' },
            0
          );
        }
      }

      // 5. Statement Parallax
      if (statementSectionRef.current && statementLeftRef.current && statementRightRef.current) {
        gsap.fromTo(
          statementLeftRef.current,
          { x: -40, opacity: 0.6 },
          {
            x: 0,
            opacity: 1,
            scrollTrigger: {
              trigger: statementSectionRef.current,
              start: 'top 80%',
              end: 'center center',
              scrub: 1.25,
            },
          }
        );

        gsap.fromTo(
          statementRightRef.current,
          { x: 40, opacity: 0.6 },
          {
            x: 0,
            opacity: 1,
            scrollTrigger: {
              trigger: statementSectionRef.current,
              start: 'top 70%',
              end: 'center center',
              scrub: 1.25,
            },
          }
        );
      }

      // 6. Horizontal Project Gallery (Pinned + xPercent scrub)
      if (gallerySectionRef.current && galleryTrackRef.current) {
        gsap.to(galleryTrackRef.current, {
          xPercent: isMobile ? -66 : -62,
          ease: 'none',
          scrollTrigger: {
            trigger: gallerySectionRef.current,
            start: 'top top',
            end: '+=2000',
            pin: true,
            anticipatePin: 1,
            scrub: 1.35,
          },
        });
      }

      // 7. Floating Depth Gallery -> Center Card expands into Section 8
      if (floatingSectionRef.current && floatingCenterCardRef.current) {
        const floatTl = gsap.timeline({
          scrollTrigger: {
            trigger: floatingSectionRef.current,
            start: 'top top',
            end: '+=1600',
            pin: true,
            anticipatePin: 1,
            scrub: 1.35,
          },
        });

        floatingTilesRef.current.forEach((tile, idx) => {
          if (!tile) return;
          const dirX = idx % 2 === 0 ? -120 : 120;
          const dirY = idx < 2 ? -90 : 90;
          floatTl.to(
            tile,
            {
              scale: 1.55,
              x: dirX,
              y: dirY,
              opacity: 0,
              duration: 0.8,
              ease: 'power2.in',
            },
            0
          );
        });

        floatTl.fromTo(
          floatingCenterCardRef.current,
          { scale: 0.55, borderRadius: '28px' },
          { scale: 12, borderRadius: '0px', duration: 1, ease: 'power2.inOut' },
          0.1
        );

        if (floatingCenterLogoRef.current) {
          floatTl.fromTo(
            floatingCenterLogoRef.current,
            { scale: 0.85, opacity: 1 },
            { scale: 1.65, opacity: 0, duration: 0.75, ease: 'power2.out' },
            0.1
          );
        }
      }
    });

    return () => ctx.revert();
  }, [motionEnabled]);

  const prismRadius = typeof window !== 'undefined' && window.innerWidth < 768 ? 240 : 370;

  return (
    <div className="min-h-screen bg-[#F5F5F2] text-[#07060A]">
      {/* 1. INTRO LOADER */}
      {loaderVisible && (
        <div
          ref={loaderRef}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#07060A]"
          aria-hidden="true"
        >
          <div className="animate-pulse-orb relative flex h-64 w-64 items-center justify-center rounded-full bg-radial from-[#B9A6FF]/75 via-[#3B14D9]/45 to-transparent blur-xl" />
          <div className="absolute flex items-center justify-center">
            <Logo size={56} variant="white" animateSatellite={motionEnabled} />
          </div>
        </div>
      )}

      {/* FLOATING CAPSULE NAVBAR */}
      <header className="fixed top-4 left-1/2 z-40 w-[min(94vw,680px)] -translate-x-1/2">
        <div className="flex items-center justify-between gap-2 rounded-full border border-[#07060A]/10 bg-[#FFFFFF]/92 px-3 py-1.5 shadow-[0_10px_30px_rgba(7,6,10,0.08)] backdrop-blur-md">
          <a
            href="#hero"
            onClick={(e) => navigateWithTransition(e, '#hero')}
            className="flex min-h-[44px] items-center gap-2 rounded-full px-2.5 text-sm font-bold tracking-tight text-[#07060A] no-underline"
          >
            <Logo size={22} variant="default" />
            <span>portofolio</span>
          </a>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => navigateWithTransition(e, item.href)}
                className="flex min-h-[44px] items-center rounded-full px-3 text-[13px] font-medium text-[#07060A]/75 no-underline transition-colors hover:bg-[#07060A]/5 hover:text-[#07060A]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <a
              href="#kontak"
              onClick={(e) => navigateWithTransition(e, '#kontak')}
              className="flex min-h-[44px] items-center rounded-full bg-[#07060A] px-4 text-[13px] font-semibold text-[#F5F5F2] no-underline transition-colors hover:bg-[#3B14D9]"
            >
              Mulai
            </a>
            <button
              type="button"
              className="flex min-h-[44px] items-center rounded-full border border-[#07060A]/15 bg-[#F5F5F2] px-3 text-[13px] font-semibold text-[#07060A] md:hidden"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-capsule-menu"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? 'Tutup' : 'Menu'}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            id="mobile-capsule-menu"
            aria-label="Navigasi seluler"
            className="mt-2 rounded-2xl border border-[#07060A]/10 bg-[#FFFFFF] p-2 shadow-lg md:hidden"
          >
            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              {NAV_ITEMS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-[#07060A] no-underline hover:bg-[#F5F5F2]"
                    onClick={(e) => navigateWithTransition(e, item.href)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      <main>
        {/* 2. HERO SECTION */}
        <section id="hero" className="px-3 pt-20 pb-6 sm:px-5 md:pt-22">
          <div
            ref={heroCardRef}
            className="relative mx-auto flex min-h-[calc(100dvh-6.5rem)] max-w-[1380px] items-center overflow-hidden rounded-[28px] border-[6px] border-[#F5F5F2] bg-linear-to-br from-[#230B8A] via-[#3B14D9] to-[#B9A6FF] p-6 text-[#F5F5F2] shadow-[0_24px_70px_rgba(59,20,217,0.22)] sm:p-10 lg:p-12"
          >
            <div
              className="pointer-events-none absolute -top-24 left-1/3 h-96 w-96 rounded-full bg-[#B9A6FF]/35 blur-3xl"
              aria-hidden="true"
            />

            <div className="relative z-10 grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-[55fr_45fr] lg:gap-10">
              {/* Left 55%: Headline + Web Developer Intro + 2 Buttons */}
              <div className="flex flex-col gap-6">
                <h1 className="m-0 text-[clamp(2rem,4.4vw,4.5rem)] leading-[1.02] font-bold tracking-[-0.04em]">
                  <span className="block text-[#F5F5F2]">Halo, saya Mutiara.</span>
                  <span className="block text-[#F5F5F2]/50">
                    Saya membuat web yang terasa hidup.
                  </span>
                </h1>

                <p className="m-0 max-w-lg text-sm leading-relaxed text-[#F5F5F2]/88 sm:text-base">
                  Web developer yang berfokus pada antarmuka modern, grafika 3D interaktif di
                  Three.js, dan pengalaman pengguna yang responsif di berbagai perangkat.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href="#galeri"
                    onClick={(e) => navigateWithTransition(e, '#galeri')}
                    className="flex min-h-[44px] items-center rounded-full border border-[#F5F5F2]/40 bg-transparent px-6 text-sm font-semibold text-[#F5F5F2] no-underline transition-colors hover:bg-[#F5F5F2]/15"
                  >
                    Lihat Proyek
                  </a>
                  <a
                    href="#kontak"
                    onClick={(e) => navigateWithTransition(e, '#kontak')}
                    className="flex min-h-[44px] items-center rounded-full bg-[#F5F5F2] px-6 text-sm font-semibold text-[#07060A] no-underline transition-colors hover:bg-[#C6FF2E]"
                  >
                    Hubungi Saya
                  </a>
                </div>
              </div>

              {/* Right 45% (below text on mobile): Transparent 3D Floating Browser Windows */}
              <div
                className="relative h-[340px] w-full sm:h-[400px] lg:h-[490px]"
                aria-hidden="true"
              >
                <Suspense fallback={null}>
                  <HeroSculpture3D motionEnabled={motionEnabled} />
                </Suspense>
              </div>
            </div>
          </div>
        </section>

        {/* 3. CAROUSEL 3D PRISMA + MARQUEE (Latar Putih Gading, Pinned) */}
        <section
          id="koleksi"
          ref={carouselSectionRef}
          className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#F5F5F2] py-20"
        >
          {/* Giant Marquee Behind */}
          <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden">
            <div
              ref={marqueeTrackRef}
              className="flex w-max items-center gap-8 text-[clamp(4rem,11vw,9rem)] font-bold tracking-[-0.04em] text-[#07060A]/12 will-change-transform select-none"
            >
              <span>Desain</span>
              <span className="h-4 w-4 rounded-full border-2 border-[#07060A]/25" />
              <span>portofolio</span>
              <span className="h-4 w-4 rounded-full border-2 border-[#07060A]/25" />
              <span>Kecepatan</span>
              <span className="h-4 w-4 rounded-full border-2 border-[#07060A]/25" />
              <span>Interaksi 3D</span>
              <span className="h-4 w-4 rounded-full border-2 border-[#07060A]/25" />
              <span>Desain</span>
              <span className="h-4 w-4 rounded-full border-2 border-[#07060A]/25" />
              <span>portofolio</span>
            </div>
          </div>

          {/* 3D Prism Stage */}
          <div
            className="relative z-10 flex h-[390px] w-full items-center justify-center sm:h-[430px]"
            style={{ perspective: '1500px' }}
          >
            <div
              ref={prismRef}
              className="relative flex h-full w-[250px] items-center justify-center will-change-transform sm:w-[290px]"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {PRISM_TEMPLATES.map((tpl, idx) => (
                <article
                  key={tpl.id}
                  ref={idx === 0 ? firstPrismCardRef : undefined}
                  className={`absolute flex h-[340px] w-[240px] flex-col justify-between rounded-3xl p-5 shadow-[0_24px_50px_rgba(7,6,10,0.18)] sm:h-[380px] sm:w-[280px] ${tpl.bg}`}
                  style={{
                    transform: `rotateY(${idx * 60}deg) translateZ(${prismRadius}px)`,
                    backfaceVisibility: 'hidden',
                  }}
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold opacity-75">
                    <span>{tpl.tag}</span>
                    <Logo size={18} variant={tpl.id === 'tpl-3' ? 'default' : 'white'} />
                  </div>

                  {/* Distinct Mockup Inside Each Card */}
                  {tpl.layout === 'star-portal' ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-3">
                      <Logo size={60} variant="white" />
                      <span className="text-center text-lg font-bold tracking-tight">
                        {tpl.name}
                      </span>
                    </div>
                  ) : (
                    <div className="my-3 flex flex-1 flex-col justify-between rounded-2xl border border-current/15 bg-current/5 p-3">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-current opacity-40" />
                        <span className="h-2 w-2 rounded-full bg-current opacity-25" />
                      </div>
                      <div className="space-y-2">
                        <div className="h-3 w-3/4 rounded bg-current opacity-25" />
                        <div className="h-3 w-1/2 rounded bg-current opacity-15" />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="h-12 rounded-lg bg-current opacity-10" />
                        <div className={`h-12 rounded-lg ${tpl.accent} flex items-center justify-center text-[10px] font-bold`}>
                          UI
                        </div>
                      </div>
                    </div>
                  )}

                  <div>
                    <h2 className="m-0 text-base font-bold tracking-tight">{tpl.name}</h2>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="relative z-10 mt-6">
            <button
              type="button"
              onClick={() => runViewTransition(() => setActiveCollectionModal(true))}
              className="min-h-[44px] rounded-full bg-[#07060A] px-6 text-xs font-semibold text-[#F5F5F2] transition-colors hover:bg-[#3B14D9]"
            >
              Lihat koleksi
            </button>
          </div>
        </section>

        {/* 4. TRANSISI PORTAL (Circular Dark Mask + Glossy 3D Blob -> Particle Ring) */}
        <section
          id="portal"
          ref={portalSectionRef}
          className="relative h-screen w-full overflow-hidden bg-[#F5F5F2]"
        >
          <div
            ref={portalCircleRef}
            className="relative flex h-full w-full items-center justify-center bg-[#07060A]"
          >
            <div className="h-full w-full" aria-hidden="true">
              <Suspense fallback={null}>
                <PortalParticles3D
                  portalProgressRef={portalProgressRef}
                  motionEnabled={motionEnabled}
                />
              </Suspense>
            </div>
            <div
              ref={portalStarRef}
              className="pointer-events-none absolute flex items-center justify-center"
              aria-hidden="true"
            >
              <Logo size={52} variant="white" />
            </div>
          </div>
        </section>

        {/* 5. SECTION PERNYATAAN (Latar Hitam, Judul Terbelah) */}
        <section
          ref={statementSectionRef}
          className="bg-[#07060A] px-5 py-24 text-[#F5F5F2] sm:py-32"
        >
          <div className="mx-auto flex min-h-[70vh] max-w-[1380px] flex-col justify-between gap-16">
            <div ref={statementLeftRef}>
              <h2 className="m-0 text-[clamp(3.2rem,9vw,8rem)] leading-[0.92] font-bold tracking-[-0.045em]">
                Melampaui
              </h2>
            </div>

            <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-2">
              <div className="space-y-4 text-sm leading-relaxed text-[#F5F5F2]/75 sm:text-base">
                <p className="m-0 max-w-md">
                  portofolio menggabungkan kecerdasan tata letak dengan grafika 3D real-time agar
                  setiap guliran halaman terasa seperti satu adegan utuh.
                </p>
                <p className="m-0 max-w-md">
                  Satu sistem desain yang menjaga keterbacaan tipografi, kelancaran animasi 60fps,
                  dan responsivitas di seluruh ukuran layar.
                </p>
              </div>

              <div ref={statementRightRef} className="lg:text-right">
                <p className="m-0 text-[clamp(3rem,8.5vw,7.5rem)] leading-[0.92] font-bold tracking-[-0.045em] text-[#B9A6FF]">
                  batas layar
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 6. GALERI PROYEK HORIZONTAL */}
        <section
          id="galeri"
          ref={gallerySectionRef}
          className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-[#07060A] py-16 text-[#F5F5F2]"
        >
          <div ref={galleryTrackRef} className="flex w-max gap-6 px-5 will-change-transform sm:gap-8 sm:px-10">
            {HORIZONTAL_PROJECTS.map((proj) => (
              <article
                key={proj.id}
                className="group relative flex h-[430px] w-[84vw] shrink-0 flex-col justify-end overflow-hidden rounded-3xl border border-[#F5F5F2]/15 p-6 sm:h-[490px] sm:w-[640px] sm:p-8"
              >
                {/* Gradient Backdrop */}
                <div
                  className={`absolute inset-0 bg-linear-to-br ${proj.gradient}`}
                  aria-hidden="true"
                />

                {/* Tilted Browser Mockup with Project Screenshot */}
                <div
                  className="pointer-events-none absolute top-6 right-[-6%] left-[14%] h-[68%] origin-center -rotate-3 overflow-hidden rounded-2xl border border-[#F5F5F2]/20 bg-[#0E0D15] shadow-[0_24px_60px_rgba(7,6,10,0.65)] transition-transform duration-500 ease-out group-hover:scale-105 sm:top-8 sm:left-[18%]"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1.5 border-b border-[#F5F5F2]/10 bg-[#141320] px-3 py-2">
                    <span className="h-2 w-2 rounded-full bg-[#F5F5F2]/30" />
                    <span className="h-2 w-2 rounded-full bg-[#F5F5F2]/20" />
                    <span className="h-2 w-2 rounded-full bg-[#F5F5F2]/15" />
                    <span className="ml-2 truncate text-[10px] text-[#F5F5F2]/45">
                      {proj.liveUrl.replace('https://', '')}
                    </span>
                  </div>
                  <div className="relative h-full w-full bg-[#0A0910]">
                    <img
                      src={proj.image}
                      alt={`Cuplikan proyek ${proj.name}`}
                      width={640}
                      height={360}
                      loading="lazy"
                      className="h-full w-full object-cover object-top"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                </div>

                {/* Bottom Dark Scrim for Text Readability */}
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4 bg-linear-to-t from-[#07060A] via-[#07060A]/85 to-transparent"
                  aria-hidden="true"
                />

                {/* Bottom-Left Info + Hover Action */}
                <div className="relative z-10 flex items-end justify-between gap-4">
                  <div className="max-w-md">
                    <p className="m-0 mb-1 text-xs font-medium text-[#B9A6FF]">
                      {proj.category} • {proj.year}
                    </p>
                    <h3 className="m-0 mb-2 text-3xl font-bold tracking-tight sm:text-4xl">
                      {proj.name}
                    </h3>
                    <p className="m-0 mb-3 text-xs leading-relaxed text-[#F5F5F2]/80 sm:text-sm">
                      {proj.description}
                    </p>
                    <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
                      {proj.tech.map((item) => (
                        <li
                          key={item}
                          className="rounded-full border border-[#F5F5F2]/15 bg-[#F5F5F2]/8 px-2.5 py-0.5 text-[11px] font-medium text-[#F5F5F2]/85"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => runViewTransition(() => setSelectedProject(proj))}
                    className="min-h-[44px] shrink-0 translate-y-2 rounded-full bg-[#F5F5F2] px-4 text-xs font-bold text-[#07060A] opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 hover:bg-[#C6FF2E]"
                  >
                    Lihat Detail
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 7. GALERI MELAYANG (Depth Parallax -> Center Enlarges Into Section 8) */}
        <section
          ref={floatingSectionRef}
          className="relative flex h-screen w-full items-center justify-center overflow-hidden bg-[#07060A]"
        >
          {FLOATING_TILES.map((tile, idx) => (
            <div
              key={tile.id}
              ref={(el) => {
                floatingTilesRef.current[idx] = el;
              }}
              className={`pointer-events-none absolute rounded-2xl border border-[#F5F5F2]/15 bg-linear-to-br ${tile.grad} p-4 shadow-2xl ${tile.pos}`}
              aria-hidden="true"
            >
              <span className="text-xs font-bold text-[#F5F5F2]/60">{tile.label}</span>
            </div>
          ))}

          <div
            ref={floatingCenterCardRef}
            className="relative z-10 h-56 w-56 rounded-3xl bg-linear-to-br from-[#230B8A] via-[#3B14D9] to-[#B9A6FF] will-change-transform"
            aria-hidden="true"
          />
          <div
            ref={floatingCenterLogoRef}
            className="pointer-events-none absolute z-20 flex items-center justify-center will-change-transform"
            aria-hidden="true"
          >
            <Logo size={96} variant="white" />
          </div>
        </section>

        {/* 8. CTA PENUTUP (Full Purple Gradient + Shiny 3D Chrome Orbit) */}
        <section
          id="kontak"
          className="relative flex min-h-screen items-center overflow-hidden bg-linear-to-br from-[#230B8A] via-[#3B14D9] to-[#B9A6FF] text-[#F5F5F2]"
        >
          <div className="mx-auto grid w-full max-w-[1380px] grid-cols-1 items-center gap-8 px-5 py-20 lg:grid-cols-[45fr_55fr] lg:py-0">
            <div className="relative z-10 space-y-6">
              <h2 className="m-0 text-[clamp(2.5rem,5.8vw,5rem)] leading-[0.98] font-bold tracking-[-0.04em]">
                <span className="block">Siap membangun</span>
                <span className="block text-[#F5F5F2]/50">web berikutnya?</span>
              </h2>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="mailto:mutiaradewanda02@gmail.com"
                  className="flex min-h-[48px] items-center rounded-full bg-[#F5F5F2] px-7 text-sm font-bold text-[#07060A] no-underline transition-colors hover:bg-[#C6FF2E]"
                >
                  Mulai Sekarang
                </a>
                <a
                  href="#hero"
                  onClick={(e) => navigateWithTransition(e, '#hero')}
                  className="flex min-h-[48px] items-center rounded-full border border-[#F5F5F2]/40 px-6 text-sm font-semibold text-[#F5F5F2] no-underline transition-colors hover:bg-[#F5F5F2]/15"
                >
                  Kembali ke Atas
                </a>
              </div>
            </div>

            <div className="relative flex h-[420px] w-full items-center justify-center sm:h-[520px] lg:h-screen" aria-hidden="true">
              <Suspense fallback={null}>
                <ChromeOrbit3D motionEnabled={motionEnabled} />
              </Suspense>
              {/* Soft elliptical blurred shadow underneath */}
              <div className="pointer-events-none absolute bottom-[12%] left-1/2 h-10 w-64 -translate-x-1/2 rounded-[50%] bg-radial from-[#07060A]/45 via-[#07060A]/15 to-transparent blur-2xl" />
            </div>
          </div>
        </section>
      </main>

      {/* Project Detail Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#07060A]/80 p-4 backdrop-blur-md"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) runViewTransition(() => setSelectedProject(null));
          }}
        >
          <div
            style={{ viewTransitionName: 'modal-panel' }}
            className="w-full max-w-lg rounded-3xl border border-[#F5F5F2]/15 bg-[#0E0D15] p-6 text-[#F5F5F2]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-detail-title"
          >
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <p className="m-0 text-xs font-medium text-[#B9A6FF]">
                  {selectedProject.category} • {selectedProject.year}
                </p>
                <h3 id="project-detail-title" className="m-0 text-2xl font-bold">
                  {selectedProject.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => runViewTransition(() => setSelectedProject(null))}
                className="min-h-[44px] rounded-full border border-[#F5F5F2]/20 px-4 text-xs font-semibold text-[#F5F5F2]"
              >
                Tutup
              </button>
            </div>
            <p className="mb-4 text-sm leading-relaxed text-[#F5F5F2]/80">
              {selectedProject.description}
            </p>
            <ul className="m-0 mb-6 flex list-none flex-wrap gap-2 p-0">
              {selectedProject.tech.map((t) => (
                <li
                  key={t}
                  className="rounded-full border border-[#F5F5F2]/15 bg-[#F5F5F2]/5 px-3 py-1 text-xs"
                >
                  {t}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3">
              <a
                href={selectedProject.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-[44px] items-center rounded-full bg-[#F5F5F2] px-5 text-xs font-bold text-[#07060A] no-underline hover:bg-[#C6FF2E]"
              >
                Buka Situs
              </a>
              <a
                href={selectedProject.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-[44px] items-center rounded-full border border-[#F5F5F2]/25 px-5 text-xs font-semibold text-[#F5F5F2] no-underline hover:bg-[#F5F5F2]/10"
              >
                Lihat GitHub
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Collection Preview Modal */}
      {activeCollectionModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#07060A]/80 p-4 backdrop-blur-md"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) runViewTransition(() => setActiveCollectionModal(false));
          }}
        >
          <div
            style={{ viewTransitionName: 'modal-panel' }}
            className="w-full max-w-lg rounded-3xl border border-[#F5F5F2]/15 bg-[#0E0D15] p-6 text-[#F5F5F2]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="collection-modal-title"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 id="collection-modal-title" className="m-0 text-xl font-bold">
                Koleksi Template portofolio
              </h3>
              <button
                type="button"
                onClick={() => runViewTransition(() => setActiveCollectionModal(false))}
                className="min-h-[44px] rounded-full border border-[#F5F5F2]/20 px-4 text-xs font-semibold text-[#F5F5F2]"
              >
                Tutup
              </button>
            </div>
            <p className="mb-4 text-sm text-[#F5F5F2]/75">
              Enam konsep tata letak interaktif siap pakai dengan dukungan animasi scroll 3D.
            </p>
            <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 text-xs">
              {PRISM_TEMPLATES.map((t) => (
                <li
                  key={t.id}
                  className="rounded-xl border border-[#F5F5F2]/10 bg-[#F5F5F2]/5 px-3 py-2.5 font-medium"
                >
                  {t.tag}: {t.name}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
