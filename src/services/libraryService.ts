import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { SEED_BOOKS } from '../constants/library';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase/config';
import type {
  Announcement,
  Book,
  BookInput,
  LibraryItem,
  StudentUser,
} from '../types/library';
import { isSafeHttpUrl } from '../utils/embed';

function sanitizeId(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

function sanitizeOptionalCover(url?: string): string {
  const trimmed = (url ?? '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/src/assets/images/')) return trimmed.slice(0, 600);
  if (isSafeHttpUrl(trimmed)) return trimmed.slice(0, 600);
  return '';
}

function validateBookInput(input: BookInput): void {
  const title = input.title.trim();
  const author = input.author.trim();
  const category = input.category.trim();
  const mediaUrl = input.mediaUrl.trim();
  const synopsis = input.synopsis.trim();

  if (!title || title.length > 160) {
    throw new Error('Judul buku wajib diisi (maksimal 160 karakter).');
  }
  if (!author || author.length > 120) {
    throw new Error('Nama penulis wajib diisi (maksimal 120 karakter).');
  }
  if (!category || category.length > 60) {
    throw new Error('Kategori / Mapel wajib diisi (maksimal 60 karakter).');
  }
  if (!isSafeHttpUrl(mediaUrl) || mediaUrl.length > 600) {
    throw new Error('Tautan media wajib menggunakan URL http:// atau https://.');
  }
  if (!synopsis || synopsis.length > 2000) {
    throw new Error('Sinopsis wajib diisi (maksimal 2000 karakter).');
  }
}

export function subscribeBooks(
  onData: (books: Book[]) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const path = 'books';
  const q = query(collection(db, path), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Book[] = snapshot.docs.map((d) => {
        const data = d.data() as Omit<Book, 'id'>;
        return {
          ...data,
          id: d.id,
        };
      });
      items.sort((a, b) => {
        const aTime = a.createdAt?.toMillis?.() ?? 0;
        const bTime = b.createdAt?.toMillis?.() ?? 0;
        return bTime - aTime;
      });
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    },
  );
}

export function subscribeAnnouncement(
  onData: (announcement: Announcement | null) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const path = 'settings/announcement';
  return onSnapshot(
    doc(db, 'settings', 'announcement'),
    (snap) => {
      if (snap.exists()) {
        onData(snap.data() as Announcement);
      } else {
        onData(null);
      }
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.GET, path);
      }
    },
  );
}

export async function loginOrRegisterStudent(payload: {
  nis: string;
  nama: string;
  kelas: string;
}): Promise<{ user: StudentUser; isReturning: boolean }> {
  const nis = payload.nis.replace(/\D/g, '').trim();
  const nama = payload.nama.trim().slice(0, 100);
  const kelas = payload.kelas.trim().slice(0, 40);

  if (!/^[0-9]{4,20}$/.test(nis)) {
    throw new Error('NIS / NISN harus berupa angka (4 sampai 20 digit).');
  }
  if (nama.length < 2) {
    throw new Error('Nama lengkap minimal 2 karakter.');
  }
  if (kelas.length < 2) {
    throw new Error('Silakan pilih kelas terlebih dahulu.');
  }

  const ref = doc(db, 'users', nis);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const existing = snap.data() as StudentUser;
      const shouldUpdate =
        existing.nama !== nama || existing.kelas !== kelas;
      if (shouldUpdate) {
        await updateDoc(ref, {
          nama,
          kelas,
          updatedAt: serverTimestamp(),
        });
      }
      return {
        user: {
          ...existing,
          nis,
          nama,
          kelas,
        },
        isReturning: true,
      };
    }

    const newUser = {
      nis,
      nama,
      kelas,
      targetBulanan: 10,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, newUser);
    return {
      user: {
        nis,
        nama,
        kelas,
        targetBulanan: 10,
      },
      isReturning: false,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${nis}`);
  }
}

export async function getStudentProfile(
  nis: string,
): Promise<StudentUser | null> {
  const cleanNis = nis.replace(/\D/g, '').trim();
  if (!/^[0-9]{4,20}$/.test(cleanNis)) return null;
  try {
    const snap = await getDoc(doc(db, 'users', cleanNis));
    return snap.exists() ? (snap.data() as StudentUser) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${cleanNis}`);
  }
}

export async function updateStudentTarget(
  nis: string,
  targetBulanan: number,
): Promise<void> {
  const safeTarget = Math.min(100, Math.max(1, Math.round(targetBulanan)));
  try {
    await updateDoc(doc(db, 'users', nis), {
      targetBulanan: safeTarget,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${nis}`);
  }
}

export function subscribeStudentLibrary(
  nis: string,
  onData: (items: Record<string, LibraryItem>) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const path = `users/${nis}/library`;
  const q = query(collection(db, 'users', nis, 'library'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const map: Record<string, LibraryItem> = {};
      snapshot.docs.forEach((d) => {
        map[d.id] = d.data() as LibraryItem;
      });
      onData(map);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    },
  );
}

export async function toggleBookmark(
  nis: string,
  book: Book,
  existingItem?: LibraryItem,
): Promise<boolean> {
  const ref = doc(db, 'users', nis, 'library', book.id);
  const nextBookmarked = !existingItem?.bookmarked;
  try {
    if (existingItem) {
      await updateDoc(ref, {
        bookmarked: nextBookmarked,
        title: book.title.slice(0, 160),
        author: book.author.slice(0, 120),
        category: book.category.slice(0, 60),
        contentType: book.contentType.slice(0, 40),
        coverUrl: sanitizeOptionalCover(book.coverUrl),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        bookId: book.id,
        title: book.title.slice(0, 160),
        author: book.author.slice(0, 120),
        category: book.category.slice(0, 60),
        contentType: book.contentType.slice(0, 40),
        coverUrl: sanitizeOptionalCover(book.coverUrl),
        bookmarked: nextBookmarked,
        progress: 0,
        completed: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return nextBookmarked;
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `users/${nis}/library/${book.id}`,
    );
  }
}

export async function recordBookOpened(
  nis: string,
  book: Book,
  existingItem?: LibraryItem,
): Promise<void> {
  const libRef = doc(db, 'users', nis, 'library', book.id);
  try {
    if (existingItem) {
      const nextProgress = Math.max(existingItem.progress, 20);
      await updateDoc(libRef, {
        progress: nextProgress,
        title: book.title.slice(0, 160),
        author: book.author.slice(0, 120),
        category: book.category.slice(0, 60),
        contentType: book.contentType.slice(0, 40),
        coverUrl: sanitizeOptionalCover(book.coverUrl),
        lastReadAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(libRef, {
        bookId: book.id,
        title: book.title.slice(0, 160),
        author: book.author.slice(0, 120),
        category: book.category.slice(0, 60),
        contentType: book.contentType.slice(0, 40),
        coverUrl: sanitizeOptionalCover(book.coverUrl),
        bookmarked: false,
        progress: 20,
        completed: false,
        lastReadAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `users/${nis}/library/${book.id}`,
    );
  }
}

export async function incrementBookReaders(bookId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'books', bookId), {
      readersCount: increment(1),
    });
  } catch (error) {
    // Non-fatal metric error logged cleanly
    console.warn('Gagal menambah hitungan pembaca:', error);
  }
}

export async function saveReadingProgress(
  nis: string,
  book: Book,
  progress: number,
  completed: boolean,
  existingItem?: LibraryItem,
): Promise<void> {
  const clamped = Math.min(100, Math.max(0, Math.round(progress)));
  const finalProgress = completed ? 100 : clamped;
  const ref = doc(db, 'users', nis, 'library', book.id);
  try {
    if (existingItem) {
      await updateDoc(ref, {
        progress: finalProgress,
        completed,
        title: book.title.slice(0, 160),
        author: book.author.slice(0, 120),
        category: book.category.slice(0, 60),
        contentType: book.contentType.slice(0, 40),
        coverUrl: sanitizeOptionalCover(book.coverUrl),
        lastReadAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        bookId: book.id,
        title: book.title.slice(0, 160),
        author: book.author.slice(0, 120),
        category: book.category.slice(0, 60),
        contentType: book.contentType.slice(0, 40),
        coverUrl: sanitizeOptionalCover(book.coverUrl),
        bookmarked: true,
        progress: finalProgress,
        completed,
        lastReadAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `users/${nis}/library/${book.id}`,
    );
  }
}

export async function createBook(input: BookInput): Promise<string> {
  validateBookInput(input);
  const slug = sanitizeId(input.title) || 'buku';
  const docId = `${slug}-${Date.now().toString(36)}`;
  const ref = doc(db, 'books', docId);
  try {
    await setDoc(ref, {
      title: input.title.trim().slice(0, 160),
      author: input.author.trim().slice(0, 120),
      category: input.category.trim().slice(0, 60),
      gradeLevel: input.gradeLevel,
      contentType: input.contentType,
      mediaUrl: input.mediaUrl.trim().slice(0, 600),
      coverUrl: sanitizeOptionalCover(input.coverUrl),
      synopsis: input.synopsis.trim().slice(0, 2000),
      rating: Math.min(5, Math.max(0, Number(input.rating) || 4.8)),
      readersCount: 0,
      pagesLabel: (input.pagesLabel ?? '').trim().slice(0, 60),
      isPopular: Boolean(input.isPopular),
      createdBy: auth.currentUser?.uid ?? '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `books/${docId}`);
  }
}

export async function updateBook(
  bookId: string,
  input: BookInput,
): Promise<void> {
  validateBookInput(input);
  const ref = doc(db, 'books', bookId);
  try {
    await updateDoc(ref, {
      title: input.title.trim().slice(0, 160),
      author: input.author.trim().slice(0, 120),
      category: input.category.trim().slice(0, 60),
      gradeLevel: input.gradeLevel,
      contentType: input.contentType,
      mediaUrl: input.mediaUrl.trim().slice(0, 600),
      coverUrl: sanitizeOptionalCover(input.coverUrl),
      synopsis: input.synopsis.trim().slice(0, 2000),
      rating: Math.min(5, Math.max(0, Number(input.rating) || 4.8)),
      pagesLabel: (input.pagesLabel ?? '').trim().slice(0, 60),
      isPopular: Boolean(input.isPopular),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `books/${bookId}`);
  }
}

export async function deleteBook(bookId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'books', bookId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `books/${bookId}`);
  }
}

export async function saveAnnouncement(payload: {
  title: string;
  message: string;
  authorName: string;
}): Promise<void> {
  const title = payload.title.trim().slice(0, 120);
  const message = payload.message.trim().slice(0, 1000);
  const authorName = payload.authorName.trim().slice(0, 100);

  if (!title || !message || !authorName) {
    throw new Error('Judul, isi pengumuman, dan nama pengirim wajib diisi.');
  }

  try {
    await setDoc(doc(db, 'settings', 'announcement'), {
      title,
      message,
      authorName,
      updatedBy: auth.currentUser?.uid ?? '',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/announcement');
  }
}

export async function seedInitialBooks(): Promise<number> {
  try {
    const batch = writeBatch(db);
    SEED_BOOKS.forEach((item) => {
      const ref = doc(db, 'books', item.id);
      batch.set(ref, {
        title: item.title,
        author: item.author,
        category: item.category,
        gradeLevel: item.gradeLevel,
        contentType: item.contentType,
        mediaUrl: item.mediaUrl,
        coverUrl: item.coverUrl ?? '',
        synopsis: item.synopsis,
        rating: item.rating,
        readersCount: item.readersCount,
        pagesLabel: item.pagesLabel ?? '',
        isPopular: item.isPopular,
        createdBy: auth.currentUser?.uid ?? '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
    return SEED_BOOKS.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'books (seed batch)');
  }
}

export function subscribeAllStudents(
  onData: (students: StudentUser[]) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const path = 'users';
  const q = query(collection(db, path), limit(300));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: StudentUser[] = snapshot.docs.map((d) => {
        const data = d.data() as Partial<StudentUser>;
        return {
          nis: data.nis ?? d.id,
          nama: data.nama ?? '',
          kelas: data.kelas ?? '',
          targetBulanan:
            typeof data.targetBulanan === 'number' ? data.targetBulanan : 10,
          createdAt: data.createdAt ?? null,
          updatedAt: data.updatedAt ?? null,
        };
      });
      items.sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    },
  );
}

export async function createStudentByAdmin(payload: {
  nis: string;
  nama: string;
  kelas: string;
  targetBulanan?: number;
}): Promise<void> {
  const nis = payload.nis.replace(/\D/g, '').trim();
  const nama = payload.nama.trim().slice(0, 100);
  const kelas = payload.kelas.trim().slice(0, 40);
  const targetBulanan = Math.min(
    100,
    Math.max(1, Math.round(payload.targetBulanan ?? 10)),
  );

  if (!/^[0-9]{4,20}$/.test(nis)) {
    throw new Error('NIS / NISN harus berupa angka (4 sampai 20 digit).');
  }
  if (nama.length < 2) {
    throw new Error('Nama lengkap minimal 2 karakter.');
  }
  if (kelas.length < 2) {
    throw new Error('Silakan pilih kelas terlebih dahulu.');
  }

  const ref = doc(db, 'users', nis);
  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      throw new Error(`Siswa dengan NIS / NISN ${nis} sudah terdaftar.`);
    }
    await setDoc(ref, {
      nis,
      nama,
      kelas,
      targetBulanan,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('sudah terdaftar')
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.CREATE, `users/${nis}`);
  }
}

export async function updateStudentByAdmin(
  nis: string,
  payload: {
    nama: string;
    kelas: string;
    targetBulanan?: number;
  },
): Promise<void> {
  const cleanNis = nis.replace(/\D/g, '').trim();
  const nama = payload.nama.trim().slice(0, 100);
  const kelas = payload.kelas.trim().slice(0, 40);
  const targetBulanan = Math.min(
    100,
    Math.max(1, Math.round(payload.targetBulanan ?? 10)),
  );

  if (!/^[0-9]{4,20}$/.test(cleanNis)) {
    throw new Error('NIS / NISN tidak valid.');
  }
  if (nama.length < 2) {
    throw new Error('Nama lengkap minimal 2 karakter.');
  }
  if (kelas.length < 2) {
    throw new Error('Silakan pilih kelas terlebih dahulu.');
  }

  try {
    await updateDoc(doc(db, 'users', cleanNis), {
      nama,
      kelas,
      targetBulanan,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${cleanNis}`);
  }
}

export async function deleteStudentByAdmin(nis: string): Promise<void> {
  const cleanNis = nis.replace(/\D/g, '').trim();
  if (!/^[0-9]{4,20}$/.test(cleanNis)) {
    throw new Error('NIS / NISN tidak valid.');
  }
  try {
    await deleteDoc(doc(db, 'users', cleanNis));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${cleanNis}`);
  }
}

export async function importStudentsBatch(
  rows: {
    nis: string;
    nama: string;
    kelas: string;
    targetBulanan: number;
  }[],
  existingNisSet: Set<string>,
  overwriteExisting: boolean,
): Promise<{ created: number; updated: number; skipped: number }> {
  let created = 0;
  let updated = 0;
  let skipped = 0;

  // Deduplikasi berdasarkan NIS (ambil baris terakhir jika ganda)
  const uniqueMap = new Map<
    string,
    { nis: string; nama: string; kelas: string; targetBulanan: number }
  >();
  rows.forEach((row) => {
    const nis = row.nis.replace(/\D/g, '').trim();
    const nama = row.nama.trim().slice(0, 100);
    const kelas = row.kelas.trim().slice(0, 40);
    const targetBulanan = Math.min(
      100,
      Math.max(1, Math.round(row.targetBulanan || 10)),
    );
    if (!/^[0-9]{4,20}$/.test(nis) || nama.length < 2 || kelas.length < 2) {
      skipped++;
      return;
    }
    uniqueMap.set(nis, { nis, nama, kelas, targetBulanan });
  });

  const ops = Array.from(uniqueMap.values());
  const CHUNK_SIZE = 400;

  try {
    for (let i = 0; i < ops.length; i += CHUNK_SIZE) {
      const chunk = ops.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      let chunkHasWrites = false;

      chunk.forEach((student) => {
        const ref = doc(db, 'users', student.nis);
        const exists = existingNisSet.has(student.nis);
        if (exists) {
          if (overwriteExisting) {
            batch.update(ref, {
              nama: student.nama,
              kelas: student.kelas,
              targetBulanan: student.targetBulanan,
              updatedAt: serverTimestamp(),
            });
            updated++;
            chunkHasWrites = true;
          } else {
            skipped++;
          }
        } else {
          batch.set(ref, {
            nis: student.nis,
            nama: student.nama,
            kelas: student.kelas,
            targetBulanan: student.targetBulanan,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          created++;
          chunkHasWrites = true;
        }
      });

      if (chunkHasWrites) {
        await batch.commit();
      }
    }
    return { created, updated, skipped };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'users (import batch)');
  }
}

