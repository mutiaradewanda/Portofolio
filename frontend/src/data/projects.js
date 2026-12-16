export const PROJECT_CATEGORIES = ['Semua', 'Web', '3D & Interaktif', 'UI/UX'];

export const PROJECTS = [
  {
    id: 'proyek-1',
    code: '01',
    title: '[PROYEK 1] Platform Web Interaktif',
    category: 'Web',
    year: '[TAHUN]',
    role: '[PERAN ANDA]',
    summary:
      '[RINGKASAN PROYEK 1] Deskripsi singkat mengenai tujuan proyek, masalah yang diselesaikan, dan pendekatan teknis yang digunakan.',
    details:
      '[DETAIL STUDI KASUS PROYEK 1] Jelaskan arsitektur aplikasi, tantangan animasi atau performa yang berhasil diatasi, serta hasil yang dicapai.',
    stack: ['React', 'Three.js', 'GSAP / Lenis'],
    liveUrl: '',
    repoUrl: 'https://github.com/mutiaradewanda',
    featured: true,
  },
  {
    id: 'proyek-2',
    code: '02',
    title: '[PROYEK 2] Eksperimen Visual 3D',
    category: '3D & Interaktif',
    year: '[TAHUN]',
    role: '[PERAN ANDA]',
    summary:
      '[RINGKASAN PROYEK 2] Eksplorasi objek 3D real-time di browser dengan responsivitas pointer dan transisi kamera berbasis scroll.',
    details:
      '[DETAIL STUDI KASUS PROYEK 2] Catatan tentang pencahayaan, material shader/fisik, dan optimasi frame rate untuk perangkat mobile.',
    stack: ['React Three Fiber', 'GLSL', 'Vite'],
    liveUrl: '',
    repoUrl: 'https://github.com/mutiaradewanda',
    featured: false,
  },
  {
    id: 'proyek-3',
    code: '03',
    title: '[PROYEK 3] Sistem Desain & Antarmuka',
    category: 'UI/UX',
    year: '[TAHUN]',
    role: '[PERAN ANDA]',
    summary:
      '[RINGKASAN PROYEK 3] Perancangan sistem komponen yang konsisten, aksesibel, dan responsif untuk aplikasi web modern.',
    details:
      '[DETAIL STUDI KASUS PROYEK 3] Struktur tipografi, kontras warna WCAG AA, serta alur navigasi keyboard dan layar sentuh.',
    stack: ['Figma', 'CSS Grid', 'Aksesibilitas'],
    liveUrl: '',
    repoUrl: 'https://github.com/mutiaradewanda',
    featured: false,
  },
];

export const CAPABILITIES = [
  {
    id: 'frontend-3d',
    title: 'Pengembangan Frontend & 3D Web',
    description:
      '[DESKRIPSI KEAHLIAN FRONTEND] Membangun antarmuka web interaktif dengan React, Vite, dan Three.js / React Three Fiber yang tetap ringan di berbagai ukuran layar.',
    tools: ['React', 'Three.js', 'React Three Fiber', 'Lenis'],
  },
  {
    id: 'ui-motion',
    title: 'Desain Antarmuka & Koreografi Gerak',
    description:
      '[DESKRIPSI KEAHLIAN UI/MOTION] Merancang transisi antar-bagian yang terukur, hierarki tipografi yang jelas, dan dukungan penuh untuk prefers-reduced-motion.',
    tools: ['CSS Modern', 'Tipografi Editorial', 'Aksesibilitas WCAG'],
  },
  {
    id: 'backend-api',
    title: 'Integrasi Backend & API',
    description:
      '[DESKRIPSI KEAHLIAN BACKEND] Menghubungkan antarmuka dengan layanan data, autentikasi, dan endpoint REST agar aplikasi siap digunakan secara nyata.',
    tools: ['Node.js', 'Express', 'REST API'],
  },
];
