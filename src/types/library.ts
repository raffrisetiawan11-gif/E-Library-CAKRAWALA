import type { Timestamp } from 'firebase/firestore';

export type BookCategory =
  | 'Matematika'
  | 'IPA'
  | 'IPS'
  | 'Bahasa'
  | 'Bahasa Indonesia'
  | 'Bahasa Inggris'
  | 'Sejarah'
  | 'PPKn'
  | 'Pendidikan Agama'
  | 'Informatika'
  | 'Seni Budaya'
  | 'PJOK'
  | 'Prakarya'
  | 'Sastra/Fiksi'
  | 'Panduan Ujian'
  | 'Umum / Referensi'
  | (string & {});

export type GradeLevel =
  | 'Semua Kelas'
  | 'Kelas 7'
  | 'Kelas 8'
  | 'Kelas 9'
  | 'Kelas 10'
  | 'Kelas 11'
  | 'Kelas 12';

export type ContentType = 'E-Book' | 'Modul' | 'Video' | 'Audio';

export type ThemeMode = 'light' | 'sepia' | 'dark';

export type AppTab = 'beranda' | 'jelajah' | 'rak' | 'profil' | 'admin';

export interface Book {
  id: string;
  title: string;
  author: string;
  category: BookCategory;
  gradeLevel: GradeLevel;
  contentType: ContentType;
  mediaUrl: string;
  coverUrl?: string;
  synopsis: string;
  rating: number;
  readersCount: number;
  pagesLabel?: string;
  isPopular: boolean;
  createdBy?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface BookInput {
  title: string;
  author: string;
  category: BookCategory;
  gradeLevel: GradeLevel;
  contentType: ContentType;
  mediaUrl: string;
  coverUrl?: string;
  synopsis: string;
  rating: number;
  pagesLabel?: string;
  isPopular: boolean;
}

export interface Announcement {
  title: string;
  message: string;
  authorName: string;
  updatedBy?: string;
  updatedAt?: Timestamp | null;
}

export interface StudentUser {
  nis: string;
  nama: string;
  kelas: string;
  targetBulanan: number;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface LibraryItem {
  bookId: string;
  title: string;
  author: string;
  category: string;
  contentType: string;
  coverUrl?: string;
  bookmarked: boolean;
  progress: number;
  completed: boolean;
  lastReadAt?: Timestamp | null;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ToastMessage {
  id: string;
  text: string;
  type: 'info' | 'success' | 'error';
}
