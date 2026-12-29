import type {
  BookCategory,
  BookInput,
  ContentType,
  GradeLevel,
  ThemeMode,
} from '../types/library';

export const APP_NAME = 'E-Library CAKRAWALA';
export const APP_SUBTITLE = 'Perpustakaan Digital SMP Negeri 4 Sukowono';
export const APP_SCHOOL_SHORT = 'SMP Negeri 4 Sukowono';
export const STORAGE_NIS_KEY = 'spatnova_active_nis';
export const STORAGE_THEME_KEY = 'spatnova_theme_mode';

export const HERO_BANNER_URL =
  '/src/assets/images/hero_library_banner_1798469084773.jpg';

/**
 * Daftar kelas yang mudah disesuaikan sesuai jenjang sekolah (SMP / SMA / SMK).
 */
export const STUDENT_CLASSES: string[] = [
  'Kelas 7A',
  'Kelas 7B',
  'Kelas 7C',
  'Kelas 8A',
  'Kelas 8B',
  'Kelas 8C',
  'Kelas 9A',
  'Kelas 9B',
  'Kelas 9C',
  'Kelas 10',
  'Kelas 11',
  'Kelas 12',
];

/**
 * Daftar mata pelajaran / jabatan untuk login Guru & Tenaga Kependidikan.
 * Nilai tersimpan di Firestore sebagai `Guru · <Peran>` (maks. 40 karakter).
 */
export const TEACHER_ROLES: string[] = [
  'Umum',
  'Matematika',
  'IPA',
  'IPS',
  'Bahasa Indonesia',
  'Bahasa Inggris',
  'Sejarah',
  'PPKn',
  'Pendidikan Agama',
  'Informatika',
  'Seni Budaya',
  'PJOK',
  'Prakarya',
  'Wali Kelas',
  'Pustakawan',
  'Kepala Sekolah',
  'Staff TU',
];

export function isTeacherRole(kelas?: string | null): boolean {
  if (!kelas) return false;
  return kelas.trim().toLowerCase().startsWith('guru');
}

export const BOOK_CATEGORIES: BookCategory[] = [
  'Matematika',
  'IPA',
  'IPS',
  'Bahasa Indonesia',
  'Bahasa Inggris',
  'Bahasa',
  'Sejarah',
  'PPKn',
  'Pendidikan Agama',
  'Informatika',
  'Seni Budaya',
  'PJOK',
  'Prakarya',
  'Sastra/Fiksi',
  'Panduan Ujian',
  'Umum / Referensi',
];

export const GRADE_LEVELS: GradeLevel[] = [
  'Semua Kelas',
  'Kelas 7',
  'Kelas 8',
  'Kelas 9',
  'Kelas 10',
  'Kelas 11',
  'Kelas 12',
];

export const CONTENT_TYPES: ContentType[] = [
  'E-Book',
  'Modul',
  'Video',
  'Audio',
];

export const THEME_OPTIONS: {
  id: ThemeMode;
  label: string;
  shortLabel: string;
  swatch: string;
  ring: string;
}[] = [
  {
    id: 'light',
    label: 'Terang',
    shortLabel: 'Terang',
    swatch: '#F8F9FB',
    ring: '#CBD5E1',
  },
  {
    id: 'sepia',
    label: 'Sepia',
    shortLabel: 'Sepia',
    swatch: '#EFE6D5',
    ring: '#CBB89D',
  },
  {
    id: 'dark',
    label: 'Malam',
    shortLabel: 'Malam',
    swatch: '#0F172A',
    ring: '#334155',
  },
];

export interface CategoryAccent {
  bg: string;
  bgDark: string;
  fg: string;
  pattern: string;
  rule: string;
}

export const CATEGORY_ACCENTS: Record<string, CategoryAccent> = {
  Matematika: {
    bg: '#1D4ED8',
    bgDark: '#1E3A8A',
    fg: '#F8FAFC',
    pattern: '#93C5FD',
    rule: 'rgba(248, 250, 252, 0.42)',
  },
  IPA: {
    bg: '#047857',
    bgDark: '#064E3B',
    fg: '#F0FDF4',
    pattern: '#6EE7B7',
    rule: 'rgba(240, 253, 244, 0.42)',
  },
  IPS: {
    bg: '#0F766E',
    bgDark: '#134E4A',
    fg: '#F0FDFA',
    pattern: '#5EEAD4',
    rule: 'rgba(240, 253, 250, 0.42)',
  },
  Bahasa: {
    bg: '#C2410C',
    bgDark: '#7C2D12',
    fg: '#FFF7ED',
    pattern: '#FDBA74',
    rule: 'rgba(255, 247, 237, 0.42)',
  },
  'Bahasa Indonesia': {
    bg: '#C2410C',
    bgDark: '#9A3412',
    fg: '#FFF7ED',
    pattern: '#FDBA74',
    rule: 'rgba(255, 247, 237, 0.42)',
  },
  'Bahasa Inggris': {
    bg: '#4338CA',
    bgDark: '#312E81',
    fg: '#EEF2FF',
    pattern: '#A5B4FC',
    rule: 'rgba(238, 242, 255, 0.42)',
  },
  Sejarah: {
    bg: '#78350F',
    bgDark: '#451A03',
    fg: '#FEF3C7',
    pattern: '#FCD34D',
    rule: 'rgba(254, 243, 199, 0.42)',
  },
  PPKn: {
    bg: '#991B1B',
    bgDark: '#5C1111',
    fg: '#FEF2F2',
    pattern: '#FCA5A5',
    rule: 'rgba(254, 242, 242, 0.42)',
  },
  'Pendidikan Agama': {
    bg: '#115E59',
    bgDark: '#042F2E',
    fg: '#F0FDFA',
    pattern: '#5EEAD4',
    rule: 'rgba(240, 253, 250, 0.42)',
  },
  Informatika: {
    bg: '#0369A1',
    bgDark: '#0C4A6E',
    fg: '#F0F9FF',
    pattern: '#7DD3FC',
    rule: 'rgba(240, 249, 255, 0.42)',
  },
  'Seni Budaya': {
    bg: '#6D28D9',
    bgDark: '#4C1D95',
    fg: '#F5F3FF',
    pattern: '#C4B5FD',
    rule: 'rgba(245, 243, 255, 0.42)',
  },
  PJOK: {
    bg: '#15803D',
    bgDark: '#14532D',
    fg: '#F0FDF4',
    pattern: '#86EFAC',
    rule: 'rgba(240, 253, 244, 0.42)',
  },
  Prakarya: {
    bg: '#B45309',
    bgDark: '#78350F',
    fg: '#FFFBEB',
    pattern: '#FCD34D',
    rule: 'rgba(255, 251, 235, 0.42)',
  },
  'Sastra/Fiksi': {
    bg: '#3730A3',
    bgDark: '#1E1B4B',
    fg: '#EEF2FF',
    pattern: '#A5B4FC',
    rule: 'rgba(238, 242, 255, 0.42)',
  },
  'Panduan Ujian': {
    bg: '#1E40AF',
    bgDark: '#172554',
    fg: '#EFF6FF',
    pattern: '#93C5FD',
    rule: 'rgba(239, 246, 255, 0.42)',
  },
  'Umum / Referensi': {
    bg: '#334155',
    bgDark: '#0F172A',
    fg: '#F8FAFC',
    pattern: '#94A3B8',
    rule: 'rgba(248, 250, 252, 0.4)',
  },
};

const FALLBACK_ACCENT_POOL: CategoryAccent[] = [
  CATEGORY_ACCENTS.Matematika,
  CATEGORY_ACCENTS.IPA,
  CATEGORY_ACCENTS.Bahasa,
  CATEGORY_ACCENTS.Sejarah,
  CATEGORY_ACCENTS['Seni Budaya'],
  CATEGORY_ACCENTS.Informatika,
];

export function getCategoryAccent(category: string): CategoryAccent {
  if (CATEGORY_ACCENTS[category]) return CATEGORY_ACCENTS[category];
  let hash = 0;
  for (let i = 0; i < category.length; i++) {
    hash = (hash * 31 + category.charCodeAt(i)) >>> 0;
  }
  return FALLBACK_ACCENT_POOL[hash % FALLBACK_ACCENT_POOL.length];
}

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  requirement: (stats: {
    totalInteracted: number;
    completedCount: number;
    bookmarkedCount: number;
    targetBulanan: number;
  }) => boolean;
  progressLabel: (stats: {
    totalInteracted: number;
    completedCount: number;
    bookmarkedCount: number;
    targetBulanan: number;
  }) => string;
}

export const READING_BADGES: BadgeDef[] = [
  {
    id: 'pemula',
    title: 'Pembaca Pemula',
    description: 'Membuka atau menyimpan buku pertama di E-Library CAKRAWALA.',
    requirement: (s) => s.totalInteracted >= 1,
    progressLabel: (s) => `${Math.min(s.totalInteracted, 1)}/1 buku`,
  },
  {
    id: 'kolektor',
    title: 'Kolektor Cerdas',
    description: 'Menyimpan 3 koleksi ke dalam Rak Saya.',
    requirement: (s) => s.bookmarkedCount >= 3,
    progressLabel: (s) => `${Math.min(s.bookmarkedCount, 3)}/3 simpanan`,
  },
  {
    id: 'penjelajah',
    title: 'Penjelajah Literasi',
    description: 'Menyelesaikan 3 buku atau media pembelajaran.',
    requirement: (s) => s.completedCount >= 3,
    progressLabel: (s) => `${Math.min(s.completedCount, 3)}/3 selesai`,
  },
  {
    id: 'rajin',
    title: 'Rajin Membaca',
    description: 'Menyelesaikan 5 buku dalam catatan belajar.',
    requirement: (s) => s.completedCount >= 5,
    progressLabel: (s) => `${Math.min(s.completedCount, 5)}/5 selesai`,
  },
  {
    id: 'bintang',
    title: 'Bintang CAKRAWALA',
    description: 'Mencapai target literasi bulanan penuh.',
    requirement: (s) => s.completedCount >= s.targetBulanan,
    progressLabel: (s) =>
      `${Math.min(s.completedCount, s.targetBulanan)}/${s.targetBulanan} target`,
  },
];

export const DEFAULT_ANNOUNCEMENT = {
  title: 'Selamat Datang di Gerakan Literasi CAKRAWALA',
  message:
    'Target bulan ini adalah menyelesaikan minimal 10 bahan bacaan pilihan. Jangan lupa tandai buku sebagai selesai setelah membaca agar lencana pencapaianmu bertambah.',
  authorName: 'Tim Pustakawan SMPN 4 Sukowono',
};

/**
 * 8 contoh buku dan media pembelajaran siap pakai untuk fitur Seed Data Admin.
 */
export const SEED_BOOKS: (BookInput & { id: string; readersCount: number })[] = [
  {
    id: 'seed-aljabar-modern',
    title: 'Logika Aljabar & Geometri Visual',
    author: 'Drs. Hendra Wijaya',
    category: 'Matematika',
    gradeLevel: 'Kelas 9',
    contentType: 'E-Book',
    mediaUrl:
      'https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf',
    coverUrl: '/src/assets/images/cover_matematika_1798469084918.jpg',
    synopsis:
      'Pendekatan visual memahami persamaan linear, kuadrat, dan sifat bangun ruang melalui ilustrasi geometris yang terstruktur. Dilengkapi contoh soal kontekstual untuk memudahkan siswa membangun intuisi matematika sejak dini.',
    rating: 4.9,
    readersCount: 342,
    pagesLabel: '148 hlm',
    isPopular: true,
  },
  {
    id: 'seed-ekosistem-ipa',
    title: 'Atlas Sains: Cahaya, Prisma & Ekosistem',
    author: 'Siti Rahmawati, M.Pd.',
    category: 'IPA',
    gradeLevel: 'Kelas 8',
    contentType: 'E-Book',
    mediaUrl:
      'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    coverUrl: '/src/assets/images/cover_ipa_1798469081702.jpg',
    synopsis:
      'Menelusuri cara kerja pembiasan cahaya, struktur mineral alami, hingga keseimbangan ekosistem hutan tropis Indonesia. Disusun dengan bahasa lugas dan ringkasan konsep di setiap akhir bab.',
    rating: 4.8,
    readersCount: 289,
    pagesLabel: '112 hlm',
    isPopular: true,
  },
  {
    id: 'seed-menulis-kreatif',
    title: 'Kaidah Bahasa & Menulis Esai Bernas',
    author: 'Dwi Lestari, S.Pd.',
    category: 'Bahasa',
    gradeLevel: 'Semua Kelas',
    contentType: 'Modul',
    mediaUrl:
      'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    coverUrl: '/src/assets/images/cover_bahasa_1798469084822.jpg',
    synopsis:
      'Panduan praktis merancang paragraf argumentatif, menyunting kalimat efektif, dan menyusun laporan hasil pengamatan sesuai Pedoman Umum Ejaan Bahasa Indonesia.',
    rating: 4.7,
    readersCount: 215,
    pagesLabel: '86 hlm',
    isPopular: false,
  },
  {
    id: 'seed-pelayaran-nusantara',
    title: 'Jejak Pelayaran & Rempah Nusantara',
    author: 'Prof. Bambang Sutrisno',
    category: 'Sejarah',
    gradeLevel: 'Kelas 10',
    contentType: 'E-Book',
    mediaUrl:
      'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    coverUrl: '/src/assets/images/cover_sejarah_1798469085046.jpg',
    synopsis:
      'Rekaman sejarah jalur maritim kepulauan Nusantara dari abad ke-7 hingga era kebangkitan nasional. Mengajak pembaca memahami hubungan perdagangan, budaya, dan diplomasi laut masa lampau.',
    rating: 4.9,
    readersCount: 304,
    pagesLabel: '204 hlm',
    isPopular: true,
  },
  {
    id: 'seed-senja-pesisir',
    title: 'Senja di Dermaga Timur',
    author: 'Raka Mahendra',
    category: 'Sastra/Fiksi',
    gradeLevel: 'Semua Kelas',
    contentType: 'E-Book',
    mediaUrl:
      'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    coverUrl: '/src/assets/images/cover_sastra_1798469083379.jpg',
    synopsis:
      'Kumpulan kisah persahabatan seorang pelajar pesisir yang merawat perpustakaan apung kecil bersama warga desa. Cerita hangat tentang mimpi, ketekunan, dan kekuatan membaca.',
    rating: 4.8,
    readersCount: 412,
    pagesLabel: '164 hlm',
    isPopular: true,
  },
  {
    id: 'seed-video-fisika-gerak',
    title: 'Video Konsep: Hukum Newton & Gerak Lurus',
    author: 'Laboratorium SMPN 4 Sukowono',
    category: 'IPA',
    gradeLevel: 'Kelas 10',
    contentType: 'Video',
    mediaUrl: 'https://www.youtube.com/watch?v=kKKM8Y-u7ds',
    coverUrl: '',
    synopsis:
      'Penjelasan visual ringkas mengenai tiga hukum gerak Newton disertai ilustrasi eksperimen sederhana yang bisa diamati dalam kehidupan sehari-hari.',
    rating: 4.8,
    readersCount: 196,
    pagesLabel: '11 mnt',
    isPopular: false,
  },
  {
    id: 'seed-panduan-asesmen',
    title: 'Ringkasan & Latihan Asesmen Nasional',
    author: 'Tim Kurikulum SMPN 4 Sukowono',
    category: 'Panduan Ujian',
    gradeLevel: 'Kelas 9',
    contentType: 'Modul',
    mediaUrl:
      'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    coverUrl: '',
    synopsis:
      'Kompilasi strategi membaca cepat teks informasi, latihan literasi numerasi, serta pembahasan terperinci guna menghadapi evaluasi semester dan ujian kelulusan dengan percaya diri.',
    rating: 4.7,
    readersCount: 278,
    pagesLabel: '94 hlm',
    isPopular: true,
  },
  {
    id: 'seed-audio-sejarah',
    title: 'Podcast Literasi: Kisah Proklamasi 1945',
    author: 'Radio Sekolah SMPN 4 Sukowono',
    category: 'Sejarah',
    gradeLevel: 'Kelas 11',
    contentType: 'Audio',
    mediaUrl: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
    coverUrl: '',
    synopsis:
      'Rekaman audio naratif yang merangkum dinamika menjelang proklamasi kemerdekaan Indonesia. Cocok didengarkan sambil beristirahat atau mencatat poin penting.',
    rating: 4.6,
    readersCount: 143,
    pagesLabel: '18 mnt',
    isPopular: false,
  },
];
