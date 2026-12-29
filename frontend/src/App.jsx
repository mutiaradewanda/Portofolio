import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import Logo from './components/Logo';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const HeroSculpture3D = lazy(() => import('./components/HeroSculpture3D'));
const PortalParticles3D = lazy(() => import('./components/PortalParticles3D'));
const ChromeOrbit3D = lazy(() => import('./components/ChromeOrbit3D'));

const NAV_ITEMS = [
  { label: 'Beranda', href: '#hero' },
  { label: 'Sertifikat', href: '#koleksi' },
  { label: 'Tentang', href: '#portal' },
  { label: 'Proyek', href: '#galeri' },
  { label: 'Kontak', href: '#kontak' },
];

const PRISM_CERTIFICATES = [
  {
    id: 'cert-1',
    name: 'Magang / PKL E-Government',
    issuer: 'Kominfo Kabupaten Bojonegoro',
    year: '2026',
    number: '400.14.11/875/412.213/2026',
    date: '26 November 2026',
    image: '/certificates/kominfo-bojonegoro.jpg',
    aspectRatio: '1080 / 750',
    description:
      'Menyelesaikan kegiatan Magang / Praktik Kerja Lapangan (PKL) di Bidang Layanan E-Government Dinas Komunikasi dan Informatika Kabupaten Bojonegoro (7 Juli - 7 Agustus 2026).',
    bg: 'bg-[#0E0E14] text-[#F5F5F2]',
    layout: 'certificate',
  },
  {
    id: 'cert-2',
    name: 'Finalist International Creative Video',
    issuer: 'Gayatama 5 - Universitas Negeri Surabaya',
    year: '2026',
    number: '155299/UN38.13/DL.01.02/2026',
    date: '9 Oktober 2026',
    image: '/certificates/gayatama-unesa.jpg',
    aspectRatio: '1080 / 750',
    description:
      'Finalists in the International Creative Video Content Competition pada ajang Gayatama 5 yang diselenggarakan oleh Direktorat Kemahasiswaan dan Alumni Universitas Negeri Surabaya.',
    bg: 'bg-[#111827] text-[#F5F5F2]',
    layout: 'certificate',
  },
  {
    id: 'cert-3',
    name: 'Web Development Competition',
    issuer: 'MIT-Week 2026 - Univ. Mulawarman',
    year: '2026',
    number: '002/MIT-WEEK-AI/XI/2026',
    date: '2026',
    image: '/certificates/mit-week.jpg',
    aspectRatio: '1080 / 751',
    description:
      'Peserta Web Development Competition dalam kegiatan Mulawarman Informatics Tech Week (MIT-Week) 2026.',
    bg: 'bg-[#F5F5F2] text-[#07060A] border border-[#07060A]/15',
    layout: 'certificate',
  },
  {
    id: 'cert-4',
    name: 'Lomba Infografis Enchantax 2.0',
    issuer: 'Tax Center PKN STAN',
    year: '2025',
    number: 'SERT-2380/PKN.1/2025',
    date: '30 Desember 2025',
    image: '/certificates/enchantax-stan.jpg',
    aspectRatio: '1023 / 730',
    description:
      'Peserta Lomba Infografis dalam pelaksanaan Tahap Enchantax 2.0 yang diselenggarakan oleh Tax Center Politeknik Keuangan Negara STAN.',
    bg: 'bg-[#161224] text-[#F5F5F2]',
    layout: 'certificate',
  },
  {
    id: 'cert-5',
    name: 'Teknik Informatika PENS',
    issuer: 'Politeknik Elektronika Negeri Surabaya',
    year: '2025 - 2026',
    number: 'Rekam Jejak Kompetisi & PKL',
    date: '2025 - 2026',
    image: '',
    aspectRatio: '1080 / 750',
    description:
      'Kumpulan sertifikat kompetisi pengembangan web, video kreatif internasional, infografis, dan pengalaman PKL layanan E-Government.',
    bg: 'bg-[#09151A] text-[#F5F5F2]',
    layout: 'summary',
  },
  {
    id: 'cert-6',
    name: 'portofolio Pencapaian',
    issuer: 'Mutiara Dewanda Prisvilla',
    year: '2026',
    number: '',
    date: '',
    image: '',
    aspectRatio: '1080 / 750',
    description: '',
    bg: 'bg-linear-to-br from-[#3B14D9] via-[#5B35E5] to-[#B9A6FF] text-[#F5F5F2]',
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
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: '',
    company: '',
    email: '',
    description: '',
  });
  const [contactStatus, setContactStatus] = useState({ type: 'idle', message: '' });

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

  // Section 3 Refs (Coverflow Carousel + Marquee)
  const carouselSectionRef = useRef(null);
  const marqueeTrackRef = useRef(null);
  const coverflowCardsRef = useRef([]);
  const applyCoverflowRef = useRef(null);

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

      // 3. Coverflow Carousel (Pinned + Marquee + Scroll-driven Coverflow + Snap)
      if (carouselSectionRef.current && marqueeTrackRef.current) {
        const totalCards = PRISM_CERTIFICATES.length;
        let lastProgress = 0;

        const applyCoverflow = (progress = lastProgress) => {
          lastProgress = progress;
          const activePos = progress * (totalCards - 1);
          const nearestIdx = Math.min(totalCards - 1, Math.max(0, Math.round(activePos)));
          const activeEl = coverflowCardsRef.current[nearestIdx];
          const activeW = activeEl ? activeEl.offsetWidth : 480;
          const gap = window.innerWidth >= 1024 ? 70 : window.innerWidth >= 640 ? 40 : 24;

          coverflowCardsRef.current.forEach((card, idx) => {
            if (!card) return;
            const offset = idx - activePos;
            const absOffset = Math.abs(offset);
            const cardW = card.offsetWidth || activeW;

            const clampedOffset = Math.max(-1, Math.min(1, offset));
            const rotateY = clampedOffset * -40;
            const translateZ = -Math.min(absOffset, 2) * 250;
            const translateX = offset * (activeW * 0.5 + (cardW * 0.8) * 0.5 + gap);
            const zIndex = 100 - Math.round(absOffset * 10);
            const brightness = Math.max(0.85, 1 - absOffset * 0.15);

            card.style.transform = `translate3d(${translateX}px, 0, ${translateZ}px) rotateY(${rotateY}deg)`;
            card.style.opacity = '1';
            card.style.zIndex = `${zIndex}`;
            card.style.filter = brightness < 0.995 ? `brightness(${brightness.toFixed(2)})` : 'none';
          });
        };

        applyCoverflowRef.current = applyCoverflow;
        applyCoverflow(0);

        const carouselTl = gsap.timeline({
          scrollTrigger: {
            trigger: carouselSectionRef.current,
            start: 'top top',
            end: '+=2400',
            pin: true,
            anticipatePin: 1,
            scrub: 1.35,
            snap: {
              snapTo: 1 / (totalCards - 1),
              duration: { min: 0.25, max: 0.55 },
              delay: 0.08,
              ease: 'power2.out',
            },
            onUpdate: (self) => {
              applyCoverflow(self.progress);
            },
          },
        });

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
            { scale: 0.65, opacity: 1 },
            { scale: 1.6, opacity: 1, duration: 1, ease: 'power2.inOut' },
            0.1
          );
        }
      }
    });

    return () => ctx.revert();
  }, [motionEnabled]);

  // Close any open modal with Escape key
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      if (contactModalOpen) {
        runViewTransition(() => setContactModalOpen(false));
      } else if (selectedCertificate) {
        runViewTransition(() => setSelectedCertificate(null));
      } else if (activeCollectionModal) {
        runViewTransition(() => setActiveCollectionModal(false));
      } else if (selectedProject) {
        runViewTransition(() => setSelectedProject(null));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [contactModalOpen, selectedCertificate, activeCollectionModal, selectedProject, runViewTransition]);

  const handleSendContact = (channel) => {
    const name = contactForm.name.trim();
    const company = contactForm.company.trim();
    const email = contactForm.email.trim();
    const desc = contactForm.description.trim();

    if (!name || !email || !desc) {
      setContactStatus({
        type: 'error',
        message: 'Mohon isi nama, email, dan deskripsi proyek terlebih dahulu.',
      });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setContactStatus({
        type: 'error',
        message: 'Format email belum valid. Periksa kembali alamat email Anda.',
      });
      return;
    }

    const companyLine = company ? `Perusahaan/Instansi: ${company}\n` : '';
    const bodyText = `Halo Mutiara,\n\nNama: ${name}\n${companyLine}Email: ${email}\n\nDeskripsi Proyek:\n${desc}`;

    if (channel === 'whatsapp') {
      const waUrl = `https://wa.me/6282336496706?text=${encodeURIComponent(bodyText)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      setContactStatus({
        type: 'success',
        message: 'Membuka WhatsApp dengan detail pesan yang sudah terisi.',
      });
    } else {
      const subject = `Kolaborasi Proyek Web${company ? ` - ${company}` : ''}`;
      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=mutiaradewanda02@gmail.com&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
      window.open(gmailUrl, '_blank', 'noopener,noreferrer');
      setContactStatus({
        type: 'success',
        message: 'Membuka Gmail untuk mengirim pesan ke mutiaradewanda02@gmail.com.',
      });
    }
  };

  // Keep clean modal Escape handler above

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
            <span>Mutiara</span>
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
              href="/cv.pdf"
              download="CV-Mutiara.pdf"
              className="flex min-h-[44px] items-center rounded-full bg-[#07060A] px-4 text-[13px] font-semibold text-[#F5F5F2] no-underline transition-colors hover:bg-[#3B14D9]"
            >
              Unduh CV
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
              {/* Left 55%: Headline + Web Developer Intro + 2 Buttons + Social Icons */}
              <div className="flex flex-col gap-6">
                <h1 className="m-0 text-[clamp(2rem,4.4vw,4.5rem)] leading-[1.02] font-bold tracking-[-0.04em]">
                  <span className="block text-[#F5F5F2]">Halo, saya Mutiara.</span>
                  <span className="block text-[#F5F5F2]/70">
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
                    className="flex min-h-[44px] items-center rounded-full bg-[#F5F5F2] px-6 text-sm font-semibold text-[#07060A] no-underline transition-colors hover:bg-[#C6FF2E]"
                  >
                    Lihat Proyek
                  </a>
                  <a
                    href="#kontak"
                    onClick={(e) => navigateWithTransition(e, '#kontak')}
                    className="flex min-h-[44px] items-center rounded-full border border-[#F5F5F2]/40 bg-transparent px-6 text-sm font-semibold text-[#F5F5F2] no-underline transition-colors hover:bg-[#F5F5F2]/15"
                  >
                    Hubungi Saya
                  </a>
                </div>

                {/* Social Icon Links (GitHub, LinkedIn, Email) */}
                <div className="flex items-center gap-2 pt-1">
                  <a
                    href="https://github.com/mutiaradewanda"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="GitHub"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-[#F5F5F2]/25 text-[#F5F5F2] transition-colors hover:border-[#F5F5F2] hover:bg-[#F5F5F2]/10"
                  >
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.36-2.22-.26-4.55-1.14-4.55-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05A9.38 9.38 0 0 1 12 6.94c.85 0 1.71.12 2.51.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.81 0 .27.18.59.69.49A10.22 10.22 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z" />
                    </svg>
                  </a>
                  <a
                    href="https://www.linkedin.com/in/mutiara-dewanda-undefined-aa2627424/"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="LinkedIn"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-[#F5F5F2]/25 text-[#F5F5F2] transition-colors hover:border-[#F5F5F2] hover:bg-[#F5F5F2]/10"
                  >
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
                    </svg>
                  </a>
                  <a
                    href="https://mail.google.com/mail/?view=cm&fs=1&to=mutiaradewanda02@gmail.com"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Kirim pesan ke Gmail"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-[#F5F5F2]/25 text-[#F5F5F2] transition-colors hover:border-[#F5F5F2] hover:bg-[#F5F5F2]/10"
                  >
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect width="20" height="16" x="2" y="4" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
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
          className="relative flex h-screen flex-col items-center justify-between gap-6 overflow-hidden bg-[#F5F5F2] px-4 pt-22 pb-8 sm:pt-24 sm:pb-10"
        >
          {/* Section Title */}
          <div className="relative z-10 shrink-0 text-center">
            <h2 className="m-0 text-[clamp(1.6rem,3.2vw,2.6rem)] leading-tight font-bold tracking-[-0.03em] text-[#07060A]">
              Penghargaan &amp; Sertifikat
            </h2>
          </div>

          {/* Faint Marquee Behind */}
          <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden">
            <div
              ref={marqueeTrackRef}
              className="flex w-max items-center gap-8 text-[clamp(4rem,11vw,9rem)] font-bold tracking-[-0.04em] text-[#07060A]/5 will-change-transform select-none"
            >
              <span>Sertifikat</span>
              <span className="h-4 w-4 rounded-full border-2 border-[#07060A]/12" />
              <span>Penghargaan</span>
              <span className="h-4 w-4 rounded-full border-2 border-[#07060A]/12" />
              <span>portofolio</span>
              <span className="h-4 w-4 rounded-full border-2 border-[#07060A]/12" />
              <span>Prestasi</span>
              <span className="h-4 w-4 rounded-full border-2 border-[#07060A]/12" />
              <span>Sertifikat</span>
              <span className="h-4 w-4 rounded-full border-2 border-[#07060A]/12" />
              <span>Penghargaan</span>
            </div>
          </div>

          {/* Coverflow Stage (flex-1 so it never overlaps title or button) */}
          <div
            className="relative z-10 flex min-h-0 w-full flex-1 items-center justify-center"
            style={{ perspective: '1400px', transformStyle: 'preserve-3d' }}
          >
            <div
              className="relative flex h-full w-full items-center justify-center"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {PRISM_CERTIFICATES.map((cert, idx) => (
                <article
                  key={cert.id}
                  ref={(el) => {
                    coverflowCardsRef.current[idx] = el;
                  }}
                  className={`cert-card absolute rounded-3xl shadow-[0_20px_45px_rgba(7,6,10,0.16)] will-change-transform ${cert.bg}`}
                >
                  <div className="flex shrink-0 items-center justify-between text-[11px] font-semibold opacity-75">
                    <span>{cert.year}</span>
                    <Logo size={16} variant={cert.id === 'cert-3' ? 'default' : 'white'} />
                  </div>

                  {cert.layout === 'star-portal' ? (
                    <div className="cert-frame-alt flex flex-col items-center justify-center gap-3 border border-[#F5F5F2]/20 bg-[#F5F5F2]/10">
                      <Logo size={56} variant="white" />
                      <span className="text-center text-base font-bold tracking-tight">
                        {cert.name}
                      </span>
                    </div>
                  ) : cert.layout === 'certificate' ? (
                    <button
                      type="button"
                      onClick={() => runViewTransition(() => setSelectedCertificate(cert))}
                      className="group block border-0 bg-transparent p-0 text-left"
                    >
                      <div className="cert-frame shadow-xs">
                        <img
                          src={cert.image}
                          alt={`Sertifikat ${cert.name}`}
                          onLoad={() => applyCoverflowRef.current?.()}
                          className="rounded-xl transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      </div>
                    </button>
                  ) : (
                    <div className="cert-frame-alt flex flex-col justify-between border border-current/15 bg-current/5 p-4">
                      <span className="text-xs font-semibold text-[#C6FF2E]">
                        4 Sertifikat Terverifikasi
                      </span>
                      <p className="m-0 text-xs leading-relaxed opacity-85 sm:text-sm">
                        {cert.description}
                      </p>
                      <button
                        type="button"
                        onClick={() => runViewTransition(() => setActiveCollectionModal(true))}
                        className="min-h-[38px] self-start rounded-full bg-[#C6FF2E] px-4 text-xs font-bold text-[#07060A]"
                      >
                        Buka Semua
                      </button>
                    </div>
                  )}

                  <div className="shrink-0">
                    <h3 className="cert-title m-0 truncate text-sm font-bold tracking-tight sm:text-base">
                      {cert.name}
                    </h3>
                    <p className="cert-org m-0 mt-0.5 truncate text-[11px] opacity-70">
                      {cert.issuer}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="relative z-10 shrink-0">
            <button
              type="button"
              onClick={() => runViewTransition(() => setActiveCollectionModal(true))}
              className="min-h-[44px] rounded-full bg-[#07060A] px-6 text-xs font-semibold text-[#F5F5F2] transition-colors hover:bg-[#3B14D9]"
            >
              Lihat Detail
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
            <Logo size={160} variant="white" />
          </div>
        </section>

        {/* 8. CTA PENUTUP (Full Purple Gradient + Shiny 3D Chrome Orbit) */}
        <section
          id="kontak"
          className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-linear-to-br from-[#230B8A] via-[#3B14D9] to-[#B9A6FF] text-[#F5F5F2]"
        >
          <div className="mx-auto grid w-full max-w-[1380px] flex-1 grid-cols-1 items-center gap-8 px-5 pt-20 pb-8 lg:grid-cols-[45fr_55fr] lg:py-0">
            <div className="relative z-10">
              <h2 className="m-0 mb-7 text-[clamp(2.5rem,5.8vw,5rem)] leading-[1.1] font-bold tracking-[-0.04em] sm:mb-10">
                <span className="block text-[#F5F5F2]">Punya ide web?</span>
                <span className="block text-[#F5F5F2]/70">Ayo wujudkan.</span>
              </h2>

              <div className="mb-8 flex flex-wrap items-center gap-3">
                <a
                  href="https://mail.google.com/mail/?view=cm&fs=1&to=mutiaradewanda02@gmail.com"
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-[48px] items-center rounded-full bg-[#F5F5F2] px-7 text-sm font-bold text-[#07060A] no-underline transition-colors hover:bg-[#C6FF2E]"
                >
                  Hubungi Saya
                </a>
                <a
                  href="#hero"
                  onClick={(e) => navigateWithTransition(e, '#hero')}
                  className="flex min-h-[48px] items-center rounded-full border border-[#F5F5F2]/40 px-6 text-sm font-semibold text-[#F5F5F2] no-underline transition-colors hover:bg-[#F5F5F2]/15"
                >
                  Kembali ke Atas
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href="https://github.com/mutiaradewanda"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#F5F5F2]/25 bg-[#F5F5F2]/10 px-4 text-xs font-semibold text-[#F5F5F2] no-underline transition-colors hover:border-[#F5F5F2]/60 hover:bg-[#F5F5F2]/20"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.36-2.22-.26-4.55-1.14-4.55-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05A9.38 9.38 0 0 1 12 6.94c.85 0 1.71.12 2.51.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.81 0 .27.18.59.69.49A10.22 10.22 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z" />
                  </svg>
                  <span>GitHub</span>
                </a>

                <a
                  href="https://www.instagram.com/llulavilla?igsh=ZXRqZmNlazBlZW4y"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#F5F5F2]/25 bg-[#F5F5F2]/10 px-4 text-xs font-semibold text-[#F5F5F2] no-underline transition-colors hover:border-[#F5F5F2]/60 hover:bg-[#F5F5F2]/20"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  <span>Instagram</span>
                </a>

                <a
                  href="https://wa.me/6282336496706"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#F5F5F2]/25 bg-[#F5F5F2]/10 px-4 text-xs font-semibold text-[#F5F5F2] no-underline transition-colors hover:border-[#F5F5F2]/60 hover:bg-[#F5F5F2]/20"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                  </svg>
                  <span>WhatsApp</span>
                </a>

                <a
                  href="https://mail.google.com/mail/?view=cm&fs=1&to=mutiaradewanda02@gmail.com"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#F5F5F2]/25 bg-[#F5F5F2]/10 px-4 text-xs font-semibold text-[#F5F5F2] no-underline transition-colors hover:border-[#F5F5F2]/60 hover:bg-[#F5F5F2]/20"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  <span>Email</span>
                </a>
              </div>
            </div>

            <div className="relative flex h-[420px] w-full items-center justify-center sm:h-[520px] lg:h-[calc(100vh-4rem)]" aria-hidden="true">
              <Suspense fallback={null}>
                <ChromeOrbit3D motionEnabled={motionEnabled} />
              </Suspense>
              {/* Soft elliptical blurred shadow underneath */}
              <div className="pointer-events-none absolute bottom-[12%] left-1/2 h-10 w-64 -translate-x-1/2 rounded-[50%] bg-radial from-[#07060A]/45 via-[#07060A]/15 to-transparent blur-2xl" />
            </div>
          </div>

          <footer className="relative z-10 pb-5 text-center text-xs text-[#F5F5F2]/65">
            © 2026 Mutiara
          </footer>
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

      {/* Contact & Collaboration Modal */}
      {contactModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#07060A]/85 p-4 backdrop-blur-md"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) runViewTransition(() => setContactModalOpen(false));
          }}
        >
          <div
            style={{ viewTransitionName: 'modal-panel' }}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#F5F5F2]/15 bg-[#0E0D15] p-6 text-[#F5F5F2]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-modal-title"
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <p className="m-0 text-xs font-medium text-[#B9A6FF]">Hubungi Mutiara Dewanda</p>
                <h3 id="contact-modal-title" className="m-0 text-2xl font-bold">
                  Mulai Kolaborasi
                </h3>
              </div>
              <button
                type="button"
                aria-label="Tutup form kontak"
                onClick={() => runViewTransition(() => setContactModalOpen(false))}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#F5F5F2]/20 text-sm font-bold text-[#F5F5F2] hover:bg-[#F5F5F2]/10"
              >
                ✕
              </button>
            </div>

            {/* Direct Contact Channels */}
            <div className="mb-5 grid grid-cols-1 gap-2 rounded-2xl border border-[#F5F5F2]/10 bg-[#F5F5F2]/5 p-3.5 text-xs sm:grid-cols-2">
              <a
                href="https://github.com/mutiaradewanda"
                target="_blank"
                rel="noreferrer"
                className="text-[#F5F5F2]/90 no-underline hover:text-[#C6FF2E]"
              >
                <span className="block text-[10px] text-[#B9A6FF]">GitHub</span>
                github.com/mutiaradewanda
              </a>
              <a
                href="https://www.instagram.com/llulavilla?igsh=ZXRqZmNlazBlZW4y"
                target="_blank"
                rel="noreferrer"
                className="text-[#F5F5F2]/90 no-underline hover:text-[#C6FF2E]"
              >
                <span className="block text-[10px] text-[#B9A6FF]">Instagram</span>
                @llulavilla
              </a>
              <a
                href="https://wa.me/6282336496706"
                target="_blank"
                rel="noreferrer"
                className="text-[#F5F5F2]/90 no-underline hover:text-[#C6FF2E]"
              >
                <span className="block text-[10px] text-[#B9A6FF]">WhatsApp</span>
                082336496706
              </a>
              <a
                href="https://mail.google.com/mail/?view=cm&fs=1&to=mutiaradewanda02@gmail.com"
                target="_blank"
                rel="noreferrer"
                className="text-[#F5F5F2]/90 no-underline hover:text-[#C6FF2E]"
              >
                <span className="block text-[10px] text-[#B9A6FF]">Gmail</span>
                mutiaradewanda02@gmail.com
              </a>
            </div>

            {/* Inquiry Form */}
            <form
              className="space-y-3.5"
              onSubmit={(e) => {
                e.preventDefault();
                handleSendContact('whatsapp');
              }}
              noValidate
            >
              <div>
                <label htmlFor="inq-name" className="mb-1 block text-xs font-semibold">
                  Nama Lengkap
                </label>
                <input
                  id="inq-name"
                  type="text"
                  placeholder="Nama Anda"
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  className="min-h-[44px] w-full rounded-xl border border-[#F5F5F2]/15 bg-[#07060A] px-3.5 text-sm text-[#F5F5F2]"
                  required
                />
              </div>

              <div>
                <label htmlFor="inq-company" className="mb-1 block text-xs font-semibold">
                  Nama Perusahaan / Instansi (Opsional)
                </label>
                <input
                  id="inq-company"
                  type="text"
                  placeholder="Perusahaan atau organisasi Anda"
                  value={contactForm.company}
                  onChange={(e) => setContactForm({ ...contactForm, company: e.target.value })}
                  className="min-h-[44px] w-full rounded-xl border border-[#F5F5F2]/15 bg-[#07060A] px-3.5 text-sm text-[#F5F5F2]"
                />
              </div>

              <div>
                <label htmlFor="inq-email" className="mb-1 block text-xs font-semibold">
                  Email
                </label>
                <input
                  id="inq-email"
                  type="email"
                  placeholder="email@contoh.com"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  className="min-h-[44px] w-full rounded-xl border border-[#F5F5F2]/15 bg-[#07060A] px-3.5 text-sm text-[#F5F5F2]"
                  required
                />
              </div>

              <div>
                <label htmlFor="inq-desc" className="mb-1 block text-xs font-semibold">
                  Deskripsi Proyek / Kebutuhan
                </label>
                <textarea
                  id="inq-desc"
                  rows={3}
                  placeholder="Ceritakan singkat proyek atau kebutuhan kolaborasi Anda..."
                  value={contactForm.description}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#F5F5F2]/15 bg-[#07060A] p-3.5 text-sm text-[#F5F5F2]"
                  required
                />
              </div>

              {contactStatus.message && (
                <p
                  role="status"
                  className={`m-0 rounded-xl border px-3.5 py-2.5 text-xs ${
                    contactStatus.type === 'error'
                      ? 'border-red-400/60 text-red-300'
                      : 'border-[#C6FF2E]/60 text-[#C6FF2E]'
                  }`}
                >
                  {contactStatus.message}
                </p>
              )}

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="submit"
                  className="min-h-[44px] flex-1 rounded-full bg-[#C6FF2E] px-5 text-xs font-bold text-[#07060A] transition-opacity hover:opacity-90"
                >
                  Kirim via WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => handleSendContact('email')}
                  className="min-h-[44px] flex-1 rounded-full border border-[#F5F5F2]/25 bg-transparent px-5 text-xs font-semibold text-[#F5F5F2] transition-colors hover:bg-[#F5F5F2]/10"
                >
                  Kirim via Gmail
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Single Certificate Detail Modal */}
      {selectedCertificate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#07060A]/85 p-4 backdrop-blur-md"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) runViewTransition(() => setSelectedCertificate(null));
          }}
        >
          <div
            style={{ viewTransitionName: 'modal-panel' }}
            className="w-fit max-w-[92vw] rounded-3xl border border-[#F5F5F2]/15 bg-[#0E0D15] p-5 text-[#F5F5F2] sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-detail-title"
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <p className="m-0 text-xs font-medium text-[#B9A6FF]">
                  {selectedCertificate.issuer} • {selectedCertificate.year}
                </p>
                <h3 id="cert-detail-title" className="m-0 text-xl font-bold sm:text-2xl">
                  {selectedCertificate.name}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Tutup detail sertifikat"
                onClick={() => runViewTransition(() => setSelectedCertificate(null))}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#F5F5F2]/20 text-sm font-bold text-[#F5F5F2] hover:bg-[#F5F5F2]/10"
              >
                ✕
              </button>
            </div>

            {selectedCertificate.image && (
              <div className="mb-4 overflow-hidden rounded-2xl border border-[#F5F5F2]/15">
                <img
                  src={selectedCertificate.image}
                  alt={`Sertifikat ${selectedCertificate.name}`}
                  className="block h-auto w-auto max-h-[60vh] max-w-full"
                />
              </div>
            )}

            <p className="m-0 max-w-2xl text-sm leading-relaxed text-[#F5F5F2]/85">
              {selectedCertificate.description}
            </p>
          </div>
        </div>
      )}

      {/* All Certificates Detail Modal (triggered by "Lihat Detail") */}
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
            className="max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#F5F5F2]/15 bg-[#0E0D15] p-6 text-[#F5F5F2]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="collection-modal-title"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 id="collection-modal-title" className="m-0 text-xl font-bold">
                Daftar Sertifikat &amp; Pencapaian
              </h3>
              <button
                type="button"
                aria-label="Tutup daftar sertifikat"
                onClick={() => runViewTransition(() => setActiveCollectionModal(false))}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#F5F5F2]/20 text-sm font-bold text-[#F5F5F2] hover:bg-[#F5F5F2]/10"
              >
                ✕
              </button>
            </div>
            <p className="mb-5 text-sm text-[#F5F5F2]/75">
              Pilih salah satu sertifikat di bawah ini untuk melihat gambar penuh dan detail
              nomor sertifikatnya.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {PRISM_CERTIFICATES.filter((c) => c.layout === 'certificate').map((cert) => (
                <button
                  key={cert.id}
                  type="button"
                  onClick={() => {
                    runViewTransition(() => {
                      setActiveCollectionModal(false);
                      setSelectedCertificate(cert);
                    });
                  }}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#F5F5F2]/15 bg-[#F5F5F2]/5 p-3 text-left transition-colors hover:border-[#B9A6FF]"
                >
                  <div className="mb-3 h-40 w-full overflow-hidden rounded-xl bg-[#07060A]">
                    <img
                      src={cert.image}
                      alt={`Sertifikat ${cert.name}`}
                      className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="text-[11px] font-medium text-[#B9A6FF]">
                    {cert.issuer} • {cert.year}
                  </span>
                  <span className="mt-0.5 text-sm font-bold text-[#F5F5F2]">{cert.name}</span>
                  <span className="mt-2 text-[11px] font-semibold text-[#C6FF2E]">
                    Lihat Detail
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
