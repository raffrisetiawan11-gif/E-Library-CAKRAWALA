import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Database,
  LogOut,
  Megaphone,
  Pencil,
  Plus,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  BOOK_CATEGORIES,
  CONTENT_TYPES,
  GRADE_LEVELS,
} from '../constants/library';
import {
  createBook,
  deleteBook,
  saveAnnouncement,
  seedInitialBooks,
  updateBook,
} from '../services/libraryService';
import type {
  Announcement,
  Book,
  BookCategory,
  BookInput,
  ContentType,
  GradeLevel,
} from '../types/library';
import { convertToSmartEmbed } from '../utils/embed';
import { BookCover } from './BookCover';
import { StudentManager } from './StudentManager';

interface AdminPanelProps {
  adminEmail: string;
  books: Book[];
  announcement: Announcement | null;
  onAdminLogout: () => Promise<void>;
  onNotify: (text: string, type?: 'info' | 'success' | 'error') => void;
}

const EMPTY_FORM: BookInput = {
  title: '',
  author: '',
  category: 'Matematika',
  gradeLevel: 'Semua Kelas',
  contentType: 'E-Book',
  mediaUrl: '',
  coverUrl: '',
  synopsis: '',
  rating: 4.8,
  pagesLabel: '',
  isPopular: false,
};

export const AdminPanel: React.FC<AdminPanelProps> = ({
  adminEmail,
  books,
  announcement,
  onAdminLogout,
  onNotify,
}) => {
  const [section, setSection] = useState<
    'koleksi' | 'siswa' | 'guru' | 'pengumuman'
  >('koleksi');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<BookInput>(EMPTY_FORM);
  const [useCustomCategory, setUseCustomCategory] = useState(false);
  const [customCategory, setCustomCategory] = useState('');
  const [savingBook, setSavingBook] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const availableCategories = useMemo(
    () =>
      Array.from(
        new Set([
          ...BOOK_CATEGORIES,
          ...books.map((b) => b.category).filter(Boolean),
        ]),
      ),
    [books],
  );

  const [annTitle, setAnnTitle] = useState(announcement?.title ?? '');
  const [annMessage, setAnnMessage] = useState(announcement?.message ?? '');
  const [annAuthor, setAnnAuthor] = useState(
    announcement?.authorName ?? 'Tim Pustakawan SMPN 4 Sukowono',
  );
  const [savingAnn, setSavingAnn] = useState(false);

  React.useEffect(() => {
    if (announcement) {
      setAnnTitle(announcement.title);
      setAnnMessage(announcement.message);
      setAnnAuthor(announcement.authorName);
    }
  }, [announcement]);

  React.useEffect(() => {
    if (!formOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [formOpen]);

  const embedPreview = useMemo(
    () => (form.mediaUrl.trim() ? convertToSmartEmbed(form.mediaUrl) : null),
    [form.mediaUrl],
  );

  const openCreateForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setUseCustomCategory(false);
    setCustomCategory('');
    setFormOpen(true);
  };

  const openEditForm = (book: Book) => {
    setEditingId(book.id);
    const isStandard = availableCategories.includes(book.category);
    setUseCustomCategory(!isStandard);
    setCustomCategory(!isStandard ? book.category : '');
    setForm({
      title: book.title,
      author: book.author,
      category: book.category,
      gradeLevel: book.gradeLevel,
      contentType: book.contentType,
      mediaUrl: book.mediaUrl,
      coverUrl: book.coverUrl ?? '',
      synopsis: book.synopsis,
      rating: book.rating,
      pagesLabel: book.pagesLabel ?? '',
      isPopular: book.isPopular,
    });
    setFormOpen(true);
  };

  const handleSaveBook = async (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedCategory = useCustomCategory
      ? customCategory.trim()
      : form.category.trim();
    if (!resolvedCategory) {
      onNotify('Silakan pilih atau ketik nama Kategori / Mapel.', 'error');
      return;
    }
    const payload: BookInput = {
      ...form,
      category: resolvedCategory,
    };
    setSavingBook(true);
    try {
      if (editingId) {
        await updateBook(editingId, payload);
        onNotify('Koleksi berhasil diperbarui.', 'success');
      } else {
        await createBook(payload);
        onNotify('Buku / media baru berhasil ditambahkan.', 'success');
      }
      setFormOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      setUseCustomCategory(false);
      setCustomCategory('');
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Gagal menyimpan koleksi.',
        'error',
      );
    } finally {
      setSavingBook(false);
    }
  };

  const handleDeleteBook = async (bookId: string) => {
    try {
      await deleteBook(bookId);
      setConfirmDeleteId(null);
      onNotify('Koleksi telah dihapus dari katalog.', 'success');
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Gagal menghapus koleksi.',
        'error',
      );
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const count = await seedInitialBooks();
      onNotify(
        `${count} data contoh buku & media berhasil dimasukkan ke Firestore.`,
        'success',
      );
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Gagal mengisi data contoh.',
        'error',
      );
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAnn(true);
    try {
      await saveAnnouncement({
        title: annTitle,
        message: annMessage,
        authorName: annAuthor,
      });
      onNotify(
        'Pengumuman literasi berhasil diperbarui secara real-time.',
        'success',
      );
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Gagal menyimpan pengumuman.',
        'error',
      );
    } finally {
      setSavingAnn(false);
    }
  };

  return (
    <div className="space-y-6 animate-enter">
      {/* Header */}
      <section
        className="rounded-3xl border p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
            Panel Kelola Guru / Admin
          </h1>
          <p
            className="mt-1 text-xs sm:text-sm"
            style={{ color: 'var(--text-secondary)' }}
          >
            Masuk sebagai <span className="font-mono-num">{adminEmail}</span> ·{' '}
            <span className="font-mono-num">{books.length}</span> koleksi aktif
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeed}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors disabled:opacity-60"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            <Database className="h-4 w-4" />
            <span>
              {seeding ? 'Mengisi Data...' : 'Isi Data Dummy Awal (Seed)'}
            </span>
          </button>

          <button
            type="button"
            onClick={onAdminLogout}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--danger)',
            }}
          >
            <LogOut className="h-4 w-4" />
            <span>Keluar Admin</span>
          </button>
        </div>
      </section>

      {/* Section Switcher */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div
          className="inline-flex items-center rounded-xl border p-1 overflow-x-auto no-scrollbar max-w-full"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <button
            type="button"
            onClick={() => setSection('koleksi')}
            className="min-h-[38px] rounded-lg px-4 text-xs font-semibold whitespace-nowrap shrink-0 transition-all"
            style={{
              backgroundColor:
                section === 'koleksi' ? 'var(--bg-surface)' : 'transparent',
              color:
                section === 'koleksi'
                  ? 'var(--text-primary)'
                  : 'var(--text-muted)',
            }}
          >
            Koleksi Buku & Media
          </button>
          <button
            type="button"
            onClick={() => setSection('siswa')}
            className="inline-flex items-center gap-1.5 min-h-[38px] rounded-lg px-4 text-xs font-semibold whitespace-nowrap shrink-0 transition-all"
            style={{
              backgroundColor:
                section === 'siswa' ? 'var(--bg-surface)' : 'transparent',
              color:
                section === 'siswa'
                  ? 'var(--text-primary)'
                  : 'var(--text-muted)',
            }}
          >
            <Users className="h-3.5 w-3.5" />
            Kelola Siswa
          </button>
          <button
            type="button"
            onClick={() => setSection('guru')}
            className="inline-flex items-center gap-1.5 min-h-[38px] rounded-lg px-4 text-xs font-semibold whitespace-nowrap shrink-0 transition-all"
            style={{
              backgroundColor:
                section === 'guru' ? 'var(--bg-surface)' : 'transparent',
              color:
                section === 'guru'
                  ? 'var(--text-primary)'
                  : 'var(--text-muted)',
            }}
          >
            <UserCheck className="h-3.5 w-3.5" />
            Kelola Guru
          </button>
          <button
            type="button"
            onClick={() => setSection('pengumuman')}
            className="inline-flex items-center gap-1.5 min-h-[38px] rounded-lg px-4 text-xs font-semibold whitespace-nowrap shrink-0 transition-all"
            style={{
              backgroundColor:
                section === 'pengumuman' ? 'var(--bg-surface)' : 'transparent',
              color:
                section === 'pengumuman'
                  ? 'var(--text-primary)'
                  : 'var(--text-muted)',
            }}
          >
            <Megaphone className="h-3.5 w-3.5" />
            Pengumuman Literasi
          </button>
        </div>

        {section === 'koleksi' && (
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-opacity hover:opacity-90"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-text)',
            }}
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Buku / Media</span>
          </button>
        )}
      </div>

      {/* Section: Kelola Siswa / Kelola Guru */}
      {section === 'siswa' ? (
        <StudentManager key="siswa" mode="siswa" onNotify={onNotify} />
      ) : section === 'guru' ? (
        <StudentManager key="guru" mode="guru" onNotify={onNotify} />
      ) : section === 'pengumuman' ? (
        <section
          className="rounded-3xl border p-5 sm:p-7 max-w-2xl"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <h2 className="text-base font-bold mb-1">
            Perbarui Pengumuman Beranda
          </h2>
          <p
            className="text-xs mb-5"
            style={{ color: 'var(--text-secondary)' }}
          >
            Perubahan langsung tampil di halaman Beranda seluruh siswa secara
            real-time.
          </p>

          <form onSubmit={handleSaveAnnouncement} className="space-y-4">
            <div>
              <label
                htmlFor="ann-title"
                className="block text-xs font-semibold mb-1.5"
                style={{ color: 'var(--text-secondary)' }}
              >
                Judul Pengumuman
              </label>
              <input
                id="ann-title"
                type="text"
                required
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value.slice(0, 120))}
                placeholder="Contoh: Pekan Literasi Semester Genap"
                className="w-full min-h-[44px] rounded-xl border px-4 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div>
              <label
                htmlFor="ann-message"
                className="block text-xs font-semibold mb-1.5"
                style={{ color: 'var(--text-secondary)' }}
              >
                Isi Pesan
              </label>
              <textarea
                id="ann-message"
                rows={4}
                required
                value={annMessage}
                onChange={(e) => setAnnMessage(e.target.value.slice(0, 1000))}
                placeholder="Tuliskan pesan singkat dan memotivasi untuk siswa..."
                className="w-full rounded-xl border p-4 text-sm leading-relaxed outline-none resize-y"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div>
              <label
                htmlFor="ann-author"
                className="block text-xs font-semibold mb-1.5"
                style={{ color: 'var(--text-secondary)' }}
              >
                Nama Guru / Pengirim
              </label>
              <input
                id="ann-author"
                type="text"
                required
                value={annAuthor}
                onChange={(e) => setAnnAuthor(e.target.value.slice(0, 100))}
                className="w-full min-h-[44px] rounded-xl border px-4 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <button
              type="submit"
              disabled={savingAnn}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl px-6 text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-60"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-text)',
              }}
            >
              {savingAnn ? 'Menyimpan...' : 'Tayangkan Pengumuman'}
            </button>
          </form>
        </section>
      ) : (
        /* Section: Koleksi List */
        <section
          className="rounded-3xl border overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          {books.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-semibold mb-1">
                Katalog Firestore masih kosong
              </p>
              <p
                className="text-xs mb-5"
                style={{ color: 'var(--text-muted)' }}
              >
                Klik tombol &ldquo;Isi Data Dummy Awal (Seed)&rdquo; untuk
                menambahkan 8 contoh buku & media pembelajaran sekaligus.
              </p>
              <button
                type="button"
                onClick={handleSeed}
                disabled={seeding}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-text)',
                }}
              >
                <Database className="h-4 w-4" />
                Isi Data Dummy Awal
              </button>
            </div>
          ) : (
            <div className="divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
              {books.map((book) => (
                <div
                  key={book.id}
                  className="flex items-center gap-4 p-4 sm:px-6 transition-colors"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <div className="w-12 shrink-0">
                    <BookCover
                      title={book.title}
                      author={book.author}
                      category={book.category}
                      contentType={book.contentType}
                      coverUrl={book.coverUrl}
                      compact
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold truncate">
                      {book.title}
                    </h3>
                    <p
                      className="text-xs truncate mt-0.5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {book.author}
                    </p>
                    <p
                      className="text-[11px] font-mono-num mt-1"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {book.category} · {book.gradeLevel} · {book.contentType} ·{' '}
                      {book.readersCount} pembaca
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditForm(book)}
                      aria-label={`Edit ${book.title}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border transition-colors"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>

                    {confirmDeleteId === book.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteBook(book.id)}
                          className="min-h-[40px] rounded-xl px-3 text-xs font-semibold text-white"
                          style={{ backgroundColor: 'var(--danger)' }}
                        >
                          Hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[40px] rounded-xl border px-3 text-xs font-medium"
                          style={{
                            borderColor: 'var(--border-hairline)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(book.id)}
                        aria-label={`Hapus ${book.title}`}
                        className="flex h-10 w-10 items-center justify-center rounded-xl border transition-colors"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--danger)',
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Modal Form Tambah / Edit Buku (Portal ke body agar bebas dari transform parent & selalu bisa discroll) */}
      {formOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editingId ? 'Edit Koleksi' : 'Tambah Koleksi Baru'}
            className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm sm:p-6"
            onClick={() => setFormOpen(false)}
          >
            <div
              className="animate-enter relative flex w-full max-w-2xl max-h-[90dvh] flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border shadow-2xl"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header tetap (tidak ikut ter-scroll) */}
              <div
                className="relative shrink-0 border-b px-6 pt-6 pb-4 pr-14 sm:px-8"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  aria-label="Tutup form"
                  className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <X className="h-4 w-4" />
                </button>

                <h2 className="text-lg font-bold">
                  {editingId
                    ? 'Edit E-Book / Media'
                    : 'Tambah E-Book / Media Baru'}
                </h2>
                <p
                  className="mt-1 text-xs"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Isi informasi utama buku atau media pembelajaran. Kolom
                  bertanda{' '}
                  <span
                    className="font-semibold"
                    style={{ color: 'var(--danger)' }}
                  >
                    *
                  </span>{' '}
                  wajib diisi.
                </p>
              </div>

              <form
                onSubmit={handleSaveBook}
                className="flex flex-1 min-h-0 flex-col"
              >
                <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-5 sm:px-8 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="book-title"
                    className="block text-xs font-semibold mb-1.5"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Judul Buku / Media <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <input
                    id="book-title"
                    type="text"
                    required
                    placeholder="Contoh: Matematika Kelas 9 Semester 1"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full min-h-[44px] rounded-xl border px-3.5 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                    }}
                  />
                  <p className="mt-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    Nama lengkap e-book, modul, video, atau audio.
                  </p>
                </div>
                <div>
                  <label
                    htmlFor="book-author"
                    className="block text-xs font-semibold mb-1.5"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Penulis / Penerbit / Guru <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <input
                    id="book-author"
                    type="text"
                    required
                    placeholder="Contoh: Kemendikbud / Drs. Hendra"
                    value={form.author}
                    onChange={(e) => setForm({ ...form, author: e.target.value })}
                    className="w-full min-h-[44px] rounded-xl border px-3.5 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                    }}
                  />
                  <p className="mt-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    Nama pengarang, penerbit, atau guru pembuat.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="book-category"
                    className="block text-xs font-semibold mb-1.5"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Kategori / Mapel <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <select
                    id="book-category"
                    value={useCustomCategory ? '__custom__' : form.category}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '__custom__') {
                        setUseCustomCategory(true);
                      } else {
                        setUseCustomCategory(false);
                        setCustomCategory('');
                        setForm({
                          ...form,
                          category: val as BookCategory,
                        });
                      }
                    }}
                    className="w-full min-h-[44px] rounded-xl border px-3 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                    }}
                  >
                    {availableCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                    <option value="__custom__">
                      + Tambah Kategori / Mapel Lain...
                    </option>
                  </select>
                  {useCustomCategory && (
                    <input
                      type="text"
                      required
                      maxLength={60}
                      placeholder="Ketik mapel baru, mis: Bahasa Jawa"
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                      className="mt-2 w-full min-h-[42px] rounded-xl border px-3 text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--accent)',
                      }}
                    />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Tingkat Kelas
                  </label>
                  <select
                    value={form.gradeLevel}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        gradeLevel: e.target.value as GradeLevel,
                      })
                    }
                    className="w-full min-h-[44px] rounded-xl border px-3 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                    }}
                  >
                    {GRADE_LEVELS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Jenis Media
                  </label>
                  <select
                    value={form.contentType}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        contentType: e.target.value as ContentType,
                      })
                    }
                    className="w-full min-h-[44px] rounded-xl border px-3 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                    }}
                  >
                    {CONTENT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Link PDF / Google Drive / YouTube
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://drive.google.com/file/d/.../view atau https://youtube.com/watch?v=..."
                  value={form.mediaUrl}
                  onChange={(e) => setForm({ ...form, mediaUrl: e.target.value })}
                  className="w-full min-h-[44px] rounded-xl border px-3.5 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                  }}
                />
                {embedPreview && (
                  <p
                    className="mt-1.5 text-[11px]"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Deteksi Smart Embed:{' '}
                    <span className="font-semibold" style={{ color: 'var(--accent)' }}>
                      {embedPreview.label}
                    </span>
                  </p>
                )}
                <p
                  className="mt-1 text-[11px]"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Tip agar cepat dibuka di HP: kompres file PDF (idealnya di
                  bawah 5 MB) sebelum diunggah ke Google Drive.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 items-start">
                <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                      Link Cover (opsional)
                    </label>
                    <input
                      type="text"
                      placeholder="Link gambar langsung atau Google Drive"
                      value={form.coverUrl ?? ''}
                      onChange={(e) =>
                        setForm({ ...form, coverUrl: e.target.value })
                      }
                      className="w-full min-h-[44px] rounded-xl border px-3.5 text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    />
                    <p
                      className="mt-1 text-[11px] leading-snug"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Mendukung link gambar Google Drive (otomatis dikonversi).
                      Jika kosong, sampul otomatis berwarna sesuai mapel.
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                      Halaman / Durasi
                    </label>
                    <input
                      type="text"
                      placeholder="120 hlm / 15 mnt"
                      value={form.pagesLabel ?? ''}
                      onChange={(e) =>
                        setForm({ ...form, pagesLabel: e.target.value })
                      }
                      className="w-full min-h-[44px] rounded-xl border px-3.5 text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    />
                  </div>
                </div>

                {/* Pratinjau sampul langsung */}
                <div className="w-16 shrink-0 self-center sm:self-start">
                  <p
                    className="text-[10px] text-center mb-1"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Pratinjau
                  </p>
                  <BookCover
                    title={form.title || 'Judul Buku'}
                    author={form.author || 'Penulis'}
                    category={
                      (useCustomCategory ? customCategory : form.category) ||
                      'Matematika'
                    }
                    contentType={form.contentType}
                    coverUrl={form.coverUrl}
                    compact
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Sinopsis / Deskripsi Singkat <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Tuliskan ringkasan singkat isi buku atau tujuan pembelajaran materi ini..."
                  value={form.synopsis}
                  onChange={(e) =>
                    setForm({ ...form, synopsis: e.target.value })
                  }
                  className="w-full rounded-xl border p-3.5 text-sm leading-relaxed outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                  }}
                />
              </div>

                </div>

                {/* Footer tombol tetap (selalu mudah dijangkau) */}
                <div
                  className="shrink-0 border-t px-6 py-4 sm:px-8 pb-safe flex flex-wrap items-center justify-between gap-4"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isPopular}
                      onChange={(e) =>
                        setForm({ ...form, isPopular: e.target.checked })
                      }
                      className="h-4 w-4 rounded accent-blue-700"
                    />
                    Tampilkan di Buku Terpopuler
                  </label>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setFormOpen(false)}
                      className="min-h-[44px] rounded-xl border px-4 text-xs font-semibold"
                      style={{
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={savingBook}
                      className="min-h-[44px] rounded-xl px-5 text-xs font-semibold transition-opacity hover:opacity-90 disabled:opacity-60"
                      style={{
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-text)',
                      }}
                    >
                      {savingBook
                        ? 'Menyimpan...'
                        : editingId
                          ? 'Simpan Perubahan'
                          : 'Tambahkan Koleksi'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};
