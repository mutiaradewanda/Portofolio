export const PROJECT_CATEGORIES = ['Semua', 'Web', '3D & Interaktif', 'UI/UX'];

export const PROJECTS = [
  {
    id: 'soalku',
    code: '01',
    title: 'SoalKu: Adaptive Learning Platform',
    category: 'Web',
    year: '2026',
    role: 'Web Developer',
    summary:
      'Platform belajar adaptif berbasis AI untuk siswa SD, siswa SMP, dan guru dengan latihan CBT interaktif, deteksi kelemahan, dan evaluasi cerdas.',
    details:
      'SoalKu dirancang untuk membantu siswa berlatih ujian berbasis komputer (CBT) secara terstruktur sekaligus memudahkan guru memantau hasil evaluasi dan area materi yang perlu diperkuat.',
    stack: ['Web App', 'CBT Interaktif', 'Evaluasi Adaptif', 'Vercel'],
    liveUrl: 'https://soalku26.vercel.app/',
    repoUrl: 'https://github.com/mutiaradewanda/soalku',
    featured: true,
  },
  {
    id: 'campusflow',
    code: '02',
    title: 'CampusFlow: Active Wellbeing PWA',
    category: 'UI/UX',
    year: '2026',
    role: 'Frontend & PWA Developer',
    summary:
      'Progressive Web App untuk mahasiswa dengan fokus pada kebiasaan duduk sehat, aktivitas gerak terukur, dan pengelolaan stres harian.',
    details:
      'CampusFlow dibangun sebagai aplikasi web progresif (PWA) yang ringan dan dapat diakses langsung dari peramban maupun perangkat seluler untuk mendampingi rutinitas kesehatan mahasiswa di kampus.',
    stack: ['PWA', 'Responsive UI', 'Wellbeing', 'Vercel'],
    liveUrl: 'https://campus-flow-drab-theta.vercel.app/',
    repoUrl: 'https://github.com/mutiaradewanda',
    featured: false,
  },
  {
    id: 'jagaruang',
    code: '03',
    title: 'JagaRuang: Cek. Latih. Lindungi.',
    category: 'Web',
    year: '2026',
    role: 'Web Developer',
    summary:
      'Aplikasi web edukasi dan alat bantu interaktif untuk mengenali berbagai modus penipuan digital sejak dini.',
    details:
      'JagaRuang menyediakan alur pengecekan, latihan simulasi, dan panduan praktis agar pengguna lebih sigap mengidentifikasi pola penipuan digital dalam aktivitas sehari-hari.',
    stack: ['Web App', 'Keamanan Digital', 'Simulasi Interaktif', 'Vercel'],
    liveUrl: 'https://jaga-ruang-ten.vercel.app/',
    repoUrl: 'https://github.com/mutiaradewanda/JagaRuang',
    featured: false,
  },
];

export const CAPABILITIES = [
  {
    id: 'frontend-3d',
    title: 'Pengembangan Frontend & 3D Web',
    description:
      'Membangun antarmuka web interaktif dengan React, Vite, dan Three.js / React Three Fiber yang tetap ringan dan responsif di berbagai ukuran layar.',
    tools: ['React', 'Three.js', 'React Three Fiber', 'Lenis'],
  },
  {
    id: 'ui-motion',
    title: 'Desain Antarmuka & Koreografi Gerak',
    description:
      'Merancang transisi antar-bagian yang terukur, hierarki tipografi yang jelas, kontras warna terjaga, dan dukungan aksesibilitas keyboard.',
    tools: ['CSS Modern', 'Tipografi Editorial', 'Aksesibilitas WCAG'],
  },
  {
    id: 'backend-api',
    title: 'Integrasi Backend & API',
    description:
      'Menghubungkan antarmuka dengan layanan data, autentikasi, dan endpoint REST agar aplikasi siap digunakan secara nyata.',
    tools: ['Node.js', 'Express', 'REST API'],
  },
];
