import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import {
  Bookmark,
  Compass,
  Home,
  LogOut,
  ShieldCheck,
  User,
} from 'lucide-react';
import { AdminAuthModal } from './components/AdminAuthModal';
import { AdminPanel } from './components/AdminPanel';
import { BookDetailModal } from './components/BookDetailModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExploreView } from './components/ExploreView';
import { HomeView } from './components/HomeView';
import { LoginView } from './components/LoginView';
import { ProfileView } from './components/ProfileView';
import { ReaderModal } from './components/ReaderModal';
import { ShelfView } from './components/ShelfView';
import { ThemeSwitcher } from './components/ThemeSwitcher';
import { ToastContainer } from './components/ToastContainer';
import {
  APP_NAME,
  APP_SCHOOL_SHORT,
  APP_SUBTITLE,
  STORAGE_NIS_KEY,
  STORAGE_THEME_KEY,
} from './constants/library';
import { auth, testConnection } from './firebase/config';
import {
  getStudentProfile,
  incrementBookReaders,
  loginOrRegisterStudent,
  recordBookOpened,
  saveReadingProgress,
  subscribeAnnouncement,
  subscribeBooks,
  subscribeStudentLibrary,
  toggleBookmark,
  updateStudentTarget,
} from './services/libraryService';
import type {
  Announcement,
  AppTab,
  Book,
  LibraryItem,
  StudentUser,
  ThemeMode,
  ToastMessage,
} from './types/library';

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    if (saved === 'light' || saved === 'sepia' || saved === 'dark') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'light';
}

function LibraryApp() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [activeTab, setActiveTab] = useState<AppTab>('beranda');
  const [exploreContentType, setExploreContentType] = useState<string>('Semua');

  const [student, setStudent] = useState<StudentUser | null>(null);
  const [restoringSession, setRestoringSession] = useState(true);
  const [loginBusy, setLoginBusy] = useState(false);

  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [adminModalOpen, setAdminModalOpen] = useState(false);

  const [books, setBooks] = useState<Book[]>([]);
  const [loadingBooks, setLoadingBooks] = useState(true);
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [libraryMap, setLibraryMap] = useState<Record<string, LibraryItem>>({});

  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [readingBook, setReadingBook] = useState<Book | null>(null);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback(
    (text: string, type: 'info' | 'success' | 'error' = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, text, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3800);
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Sync theme to documentElement
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  // Initial connection test & Firebase Auth listener
  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        setAdminEmail(user.email || user.uid);
      } else {
        setAdminEmail(null);
      }
    });
    return unsub;
  }, []);

  // Restore student session from localStorage
  useEffect(() => {
    let cancelled = false;
    async function restore() {
      let savedNis = '';
      try {
        savedNis = localStorage.getItem(STORAGE_NIS_KEY) || '';
      } catch {
        savedNis = '';
      }
      if (!savedNis) {
        if (!cancelled) setRestoringSession(false);
        return;
      }
      try {
        const profile = await getStudentProfile(savedNis);
        if (!cancelled && profile) {
          setStudent(profile);
        } else if (!cancelled) {
          localStorage.removeItem(STORAGE_NIS_KEY);
        }
      } catch (err) {
        console.warn('Gagal memulihkan sesi NIS:', err);
      } finally {
        if (!cancelled) setRestoringSession(false);
      }
    }
    restore();
    return () => {
      cancelled = true;
    };
  }, []);

  // Real-time catalog & teacher announcement listeners
  useEffect(() => {
    const unsubBooks = subscribeBooks(
      (items) => {
        setBooks(items);
        setLoadingBooks(false);
      },
      (err) => {
        console.error('Gagal memuat buku:', err);
        setLoadingBooks(false);
        notify('Gagal memuat katalog buku dari Firestore.', 'error');
      },
    );

    const unsubAnn = subscribeAnnouncement(
      (data) => setAnnouncement(data),
      (err) => {
        console.warn('Pengumuman belum tersedia:', err);
      },
    );

    return () => {
      unsubBooks();
      unsubAnn();
    };
  }, [notify]);

  // Real-time student shelf & progress listener
  const activeNis = student?.nis;
  useEffect(() => {
    if (!activeNis) {
      setLibraryMap({});
      return;
    }
    const unsub = subscribeStudentLibrary(
      activeNis,
      (map) => setLibraryMap(map),
      (err) => {
        console.error('Gagal memuat rak siswa:', err);
      },
    );
    return unsub;
  }, [activeNis]);

  const handleStudentLogin = async (payload: {
    nis: string;
    nama: string;
    kelas: string;
  }) => {
    setLoginBusy(true);
    try {
      const { user, isReturning } = await loginOrRegisterStudent(payload);
      setStudent(user);
      try {
        localStorage.setItem(STORAGE_NIS_KEY, user.nis);
      } catch {
        // ignore storage errors
      }
      setActiveTab('beranda');
      notify(
        isReturning
          ? `Selamat datang kembali, ${user.nama}!`
          : `Akun anggota aktif untuk ${user.nama}.`,
        'success',
      );
    } finally {
      setLoginBusy(false);
    }
  };

  const handleStudentLogout = () => {
    setStudent(null);
    setLibraryMap({});
    try {
      localStorage.removeItem(STORAGE_NIS_KEY);
    } catch {
      // ignore storage errors
    }
    setActiveTab('beranda');
    notify('Anda telah keluar dari akun siswa.', 'info');
  };

  const handleAdminLoginSuccess = (email: string) => {
    setAdminEmail(email);
    setAdminModalOpen(false);
    setActiveTab('admin');
    notify(`Berhasil masuk sebagai admin (${email}).`, 'success');
  };

  const handleAdminLogout = async () => {
    await signOut(auth);
    setAdminEmail(null);
    setActiveTab('beranda');
    notify('Sesi admin telah berakhir.', 'info');
  };

  const handleHeaderLogout = async () => {
    if (adminEmail) {
      await signOut(auth);
      setAdminEmail(null);
    }
    if (student) {
      setStudent(null);
      setLibraryMap({});
      try {
        localStorage.removeItem(STORAGE_NIS_KEY);
      } catch {
        // ignore storage errors
      }
    }
    setSelectedBook(null);
    setReadingBook(null);
    setActiveTab('beranda');
    notify('Anda telah keluar dari akun.', 'info');
  };

  const handleToggleBookmark = async (book: Book) => {
    if (!student) {
      notify('Masuk sebagai siswa untuk menyimpan buku ke Rak Saya.', 'info');
      return;
    }
    try {
      const saved = await toggleBookmark(
        student.nis,
        book,
        libraryMap[book.id],
      );
      notify(
        saved
          ? `"${book.title}" disimpan ke Rak Saya.`
          : `"${book.title}" dihapus dari Rak Saya.`,
        'success',
      );
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Gagal memperbarui bookmark.',
        'error',
      );
    }
  };

  const handleShareBook = async (book: Book) => {
    const shareText = `${book.title} — ${book.author} (${APP_NAME})\n${book.mediaUrl}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: book.title,
          text: `${book.title} oleh ${book.author}`,
          url: book.mediaUrl,
        });
        return;
      }
    } catch {
      // Fallback to clipboard
    }
    try {
      await navigator.clipboard.writeText(shareText);
      notify('Tautan buku disalin ke papan klip.', 'success');
    } catch {
      notify('Salin tautan secara manual dari detail buku.', 'info');
    }
  };

  const handleReadNow = async (book: Book) => {
    setSelectedBook(null);
    setReadingBook(book);
    incrementBookReaders(book.id);
    if (student) {
      try {
        await recordBookOpened(student.nis, book, libraryMap[book.id]);
      } catch (err) {
        console.warn('Gagal mencatat riwayat baca:', err);
      }
    }
  };

  const handleSaveProgress = async (
    book: Book,
    progress: number,
    completed: boolean,
  ) => {
    if (!student) {
      notify(
        'Progres baca disimpan hanya untuk sesi siswa yang sudah masuk.',
        'info',
      );
      return;
    }
    try {
      await saveReadingProgress(
        student.nis,
        book,
        progress,
        completed,
        libraryMap[book.id],
      );
      notify(
        completed
          ? `"${book.title}" ditandai selesai dibaca!`
          : `Progres membaca disimpan (${progress}%).`,
        'success',
      );
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Gagal menyimpan progres.',
        'error',
      );
    }
  };

  const handleUpdateTarget = async (newTarget: number) => {
    if (!student) return;
    try {
      await updateStudentTarget(student.nis, newTarget);
      const clamped = Math.min(100, Math.max(1, Math.round(newTarget)));
      setStudent({ ...student, targetBulanan: clamped });
      notify(`Target literasi bulanan diubah menjadi ${clamped} buku.`, 'success');
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Gagal memperbarui target.',
        'error',
      );
    }
  };

  if (restoringSession) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-6"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          color: 'var(--text-primary)',
        }}
      >
        <div className="text-center space-y-1.5">
          <p className="text-lg font-bold tracking-tight">{APP_NAME}</p>
          <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            {APP_SUBTITLE}
          </p>
          <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            Memuat perpustakaan digital...
          </p>
        </div>
      </div>
    );
  }

  // Show LoginView if neither student nor admin is logged in
  if (!student && !adminEmail) {
    return (
      <>
        <LoginView
          theme={theme}
          onChangeTheme={setTheme}
          onStudentLogin={handleStudentLogin}
          onOpenAdminLogin={() => setAdminModalOpen(true)}
          isSubmitting={loginBusy}
        />
        <AdminAuthModal
          open={adminModalOpen}
          onClose={() => setAdminModalOpen(false)}
          onSuccess={handleAdminLoginSuccess}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const navItems: {
    id: AppTab;
    label: string;
    icon: React.ReactNode;
  }[] = [
    { id: 'beranda', label: 'Beranda', icon: <Home className="h-5 w-5" /> },
    { id: 'jelajah', label: 'Jelajah', icon: <Compass className="h-5 w-5" /> },
    { id: 'rak', label: 'Rak Saya', icon: <Bookmark className="h-5 w-5" /> },
    { id: 'profil', label: 'Profil', icon: <User className="h-5 w-5" /> },
  ];

  const desktopNavItems = adminEmail
    ? [
        ...navItems,
        {
          id: 'admin' as AppTab,
          label: 'Admin',
          icon: <ShieldCheck className="h-4 w-4" />,
        },
      ]
    : navItems;

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        color: 'var(--text-primary)',
      }}
    >
      {/* Top Bar — 3-Zone Contract on Desktop, Compact 56px on Mobile */}
      <header
        className="sticky top-0 z-30 h-14 lg:h-16 border-b backdrop-blur-md"
        style={{
          backgroundColor:
            theme === 'dark'
              ? 'rgba(11, 17, 32, 0.88)'
              : theme === 'sepia'
                ? 'rgba(243, 237, 226, 0.9)'
                : 'rgba(248, 249, 251, 0.9)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={() => setActiveTab('beranda')}
            className="flex flex-col items-start text-left whitespace-nowrap shrink-0 leading-tight"
          >
            <span className="text-sm sm:text-base lg:text-[17px] font-bold tracking-tight">
              {APP_NAME}
            </span>
            <span
              className="hidden sm:block text-[10px] font-medium tracking-wide"
              style={{ color: 'var(--text-muted)' }}
            >
              {APP_SCHOOL_SHORT}
            </span>
          </button>

          {/* Zone 2: Desktop Navigation Links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden lg:flex items-center gap-7"
          >
            {desktopNavItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className="relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:opacity-100"
                  style={{
                    color: active
                      ? 'var(--text-primary)'
                      : 'var(--text-muted)',
                    fontWeight: active ? 600 : 500,
                  }}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full"
                      style={{ backgroundColor: 'var(--accent)' }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme Switcher & Logout */}
          <div className="flex items-center gap-2 shrink-0">
            <ThemeSwitcher theme={theme} onChange={setTheme} compact />
            <button
              type="button"
              onClick={handleHeaderLogout}
              aria-label="Keluar dari akun"
              title="Keluar"
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border px-2.5 sm:px-3.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors hover:opacity-85"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--danger)',
              }}
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 lg:pb-12">
        {activeTab === 'beranda' && (
          <HomeView
            student={student}
            books={books}
            announcement={announcement}
            libraryMap={libraryMap}
            loadingBooks={loadingBooks}
            onSelectBook={setSelectedBook}
            onToggleBookmark={handleToggleBookmark}
            onNavigateExplore={(type) => {
              setExploreContentType(type || 'Semua');
              setActiveTab('jelajah');
            }}
            onNavigateShelf={() => setActiveTab('rak')}
          />
        )}

        {activeTab === 'jelajah' && (
          <ExploreView
            books={books}
            libraryMap={libraryMap}
            hasStudent={Boolean(student)}
            initialContentType={exploreContentType}
            onSelectBook={setSelectedBook}
            onToggleBookmark={handleToggleBookmark}
          />
        )}

        {activeTab === 'rak' && (
          <ShelfView
            student={student}
            books={books}
            libraryMap={libraryMap}
            onSelectBook={setSelectedBook}
            onToggleBookmark={handleToggleBookmark}
            onNavigateExplore={() => setActiveTab('jelajah')}
          />
        )}

        {activeTab === 'profil' && (
          <ProfileView
            student={student}
            libraryMap={libraryMap}
            theme={theme}
            adminEmail={adminEmail}
            onChangeTheme={setTheme}
            onUpdateTarget={handleUpdateTarget}
            onStudentLogout={handleStudentLogout}
            onOpenAdminLogin={() => setAdminModalOpen(true)}
            onOpenAdminPanel={() => setActiveTab('admin')}
            onAdminLogout={handleAdminLogout}
          />
        )}

        {activeTab === 'admin' && adminEmail && (
          <AdminPanel
            adminEmail={adminEmail}
            books={books}
            announcement={announcement}
            onAdminLogout={handleAdminLogout}
            onNotify={notify}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi bawah"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur-md pb-safe"
        style={{
          backgroundColor:
            theme === 'dark'
              ? 'rgba(11, 17, 32, 0.92)'
              : theme === 'sepia'
                ? 'rgba(243, 237, 226, 0.94)'
                : 'rgba(255, 255, 255, 0.94)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div
          className={`grid h-16 items-center ${
            adminEmail ? 'grid-cols-5' : 'grid-cols-4'
          }`}
        >
          {(adminEmail
            ? [
                ...navItems,
                {
                  id: 'admin' as AppTab,
                  label: 'Admin',
                  icon: <ShieldCheck className="h-5 w-5" />,
                },
              ]
            : navItems
          ).map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 transition-colors"
                style={{
                  color: active ? 'var(--accent)' : 'var(--text-muted)',
                }}
              >
                {item.icon}
                <span className="text-[11px] font-medium tracking-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      <BookDetailModal
        book={selectedBook}
        libraryItem={selectedBook ? libraryMap[selectedBook.id] : undefined}
        onClose={() => setSelectedBook(null)}
        onReadNow={handleReadNow}
        onToggleBookmark={handleToggleBookmark}
        onShare={handleShareBook}
      />

      <ReaderModal
        book={readingBook}
        libraryItem={readingBook ? libraryMap[readingBook.id] : undefined}
        theme={theme}
        onChangeTheme={setTheme}
        onClose={() => setReadingBook(null)}
        onSaveProgress={handleSaveProgress}
      />

      <AdminAuthModal
        open={adminModalOpen}
        onClose={() => setAdminModalOpen(false)}
        onSuccess={handleAdminLoginSuccess}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LibraryApp />
    </ErrorBoundary>
  );
}
