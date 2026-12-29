import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  FileText,
  Headphones,
  Megaphone,
  PlayCircle,
} from 'lucide-react';
import { DEFAULT_ANNOUNCEMENT, HERO_BANNER_URL } from '../constants/library';
import type {
  Announcement,
  Book,
  LibraryItem,
  StudentUser,
} from '../types/library';
import { BookCard } from './BookCard';
import { BookCover } from './BookCover';

type HomeShelfFilter = 'semua' | 'ebook' | 'video' | 'media';

interface HomeViewProps {
  student: StudentUser | null;
  books: Book[];
  announcement: Announcement | null;
  libraryMap: Record<string, LibraryItem>;
  loadingBooks: boolean;
  onSelectBook: (book: Book) => void;
  onToggleBookmark: (book: Book) => void;
  onNavigateExplore: (contentType?: string) => void;
  onNavigateShelf: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  student,
  books,
  announcement,
  libraryMap,
  loadingBooks,
  onSelectBook,
  onToggleBookmark,
  onNavigateExplore,
  onNavigateShelf,
}) => {
  const [shelfFilter, setShelfFilter] = useState<HomeShelfFilter>('semua');
  const activeAnnouncement = announcement ?? DEFAULT_ANNOUNCEMENT;

  const continueReading = useMemo(() => {
    return Object.values(libraryMap)
      .filter((item) => item.lastReadAt && item.progress > 0 && !item.completed)
      .sort((a, b) => {
        const at = a.lastReadAt?.toMillis?.() ?? 0;
        const bt = b.lastReadAt?.toMillis?.() ?? 0;
        return bt - at;
      })
      .slice(0, 3)
      .map((item) => ({
        item,
        book: books.find((b) => b.id === item.bookId),
      }))
      .filter((entry): entry is { item: LibraryItem; book: Book } =>
        Boolean(entry.book),
      );
  }, [libraryMap, books]);

  const ebookList = useMemo(() => {
    return books
      .filter((b) => b.contentType === 'E-Book')
      .sort((a, b) => {
        if (a.isPopular !== b.isPopular) return a.isPopular ? -1 : 1;
        return b.readersCount - a.readersCount;
      });
  }, [books]);

  const videoList = useMemo(() => {
    return books.filter((b) => b.contentType === 'Video');
  }, [books]);

  const mediaList = useMemo(() => {
    return books.filter(
      (b) => b.contentType === 'Modul' || b.contentType === 'Audio',
    );
  }, [books]);

  const completedCount = Object.values(libraryMap).filter(
    (i) => i.completed,
  ).length;
  const targetBulanan = student?.targetBulanan ?? 10;
  const targetPercent = Math.min(
    100,
    Math.round((completedCount / targetBulanan) * 100),
  );

  const firstName = student?.nama?.split(' ')[0] ?? 'Pembaca';

  const filterTabs: {
    id: HomeShelfFilter;
    label: string;
    count: number;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'semua',
      label: 'Semua',
      count: books.length,
      icon: null,
    },
    {
      id: 'ebook',
      label: 'Buku',
      count: ebookList.length,
      icon: <BookOpen className="h-3.5 w-3.5" />,
    },
    {
      id: 'video',
      label: 'Video',
      count: videoList.length,
      icon: <PlayCircle className="h-3.5 w-3.5" />,
    },
    {
      id: 'media',
      label: 'Modul & Audio',
      count: mediaList.length,
      icon: <FileText className="h-3.5 w-3.5" />,
    },
  ];

  const renderShelf = (
    title: string,
    description: string,
    icon: React.ReactNode,
    items: Book[],
    exploreFilter: string,
    emptyText: string,
    limitCount?: number,
  ) => {
    const visible = limitCount ? items.slice(0, limitCount) : items;

    return (
      <section
        className="pt-8 border-t first:pt-0 first:border-t-0"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex items-end justify-between gap-4 mb-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="shrink-0" style={{ color: 'var(--accent)' }}>
                {icon}
              </span>
              <h2 className="text-lg sm:text-xl font-bold tracking-tight">
                {title}
              </h2>
              <span
                className="text-xs font-mono-num"
                style={{ color: 'var(--text-muted)' }}
              >
                · {items.length}
              </span>
            </div>
            <p
              className="mt-1 text-xs sm:text-sm"
              style={{ color: 'var(--text-secondary)' }}
            >
              {description}
            </p>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigateExplore(exploreFilter)}
              className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold hover:underline underline-offset-4 whitespace-nowrap shrink-0"
              style={{ color: 'var(--accent)' }}
            >
              Lihat Semua
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {visible.length === 0 ? (
          <div
            className="rounded-2xl border p-6 text-center text-xs"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-muted)',
            }}
          >
            {emptyText}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {visible.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                libraryItem={libraryMap[book.id]}
                onSelect={onSelectBook}
                onToggleBookmark={student ? onToggleBookmark : undefined}
              />
            ))}
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="space-y-8 animate-enter">
      {/* Editorial Greeting Hero */}
      <section className="relative overflow-hidden rounded-3xl min-h-[210px] sm:min-h-[240px] flex items-end bg-slate-900">
        <img
          src={HERO_BANNER_URL}
          alt="E-Library CAKRAWALA — Perpustakaan Digital SMP Negeri 4 Sukowono"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-slate-950/20" />

        <div className="relative z-10 w-full p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-6 text-white">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-slate-200 tracking-wide mb-2">
              {student
                ? `${student.kelas} · NIS ${student.nis}`
                : 'Mode Admin Guru'}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
              Halo, {firstName}. Mau baca apa hari ini?
            </h1>
            <p className="mt-2 text-sm text-slate-200/90 leading-relaxed font-serif-read">
              Pilih kategori di bawah untuk mengakses koleksi buku, video
              pembelajaran, atau modul dan audio pilihan sekolah.
            </p>
          </div>

          {student && (
            <button
              type="button"
              onClick={onNavigateShelf}
              className="self-start md:self-auto rounded-2xl bg-white/12 backdrop-blur-md border border-white/20 px-4 py-3 text-left transition-colors hover:bg-white/20 min-w-[200px]"
            >
              <div className="flex items-center justify-between text-xs text-slate-200 mb-1.5">
                <span>Target Literasi</span>
                <span className="font-mono-num font-semibold text-white">
                  {completedCount}/{targetBulanan}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/20 overflow-hidden">
                <div
                  className="h-full rounded-full bg-white transition-all duration-300"
                  style={{ width: `${targetPercent}%` }}
                />
              </div>
            </button>
          )}
        </div>
      </section>

      {/* Real-time Teacher Announcement */}
      <section
        aria-label="Pengumuman literasi"
        className="rounded-2xl border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start gap-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div
          className="flex h-10 w-10 items-center justify-center rounded-xl shrink-0"
          style={{
            backgroundColor: 'var(--accent-soft)',
            color: 'var(--accent)',
          }}
        >
          <Megaphone className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div
            className="flex flex-wrap items-center gap-2 text-xs mb-1"
            style={{ color: 'var(--text-muted)' }}
          >
            <span
              className="font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              Pengumuman Guru
            </span>
            <span aria-hidden="true">·</span>
            <span>{activeAnnouncement.authorName}</span>
          </div>
          <h2 className="text-base font-semibold leading-snug">
            {activeAnnouncement.title}
          </h2>
          <p
            className="mt-1.5 text-sm leading-relaxed font-serif-read"
            style={{ color: 'var(--text-secondary)' }}
          >
            {activeAnnouncement.message}
          </p>
        </div>
      </section>

      {/* Lanjutkan Membaca */}
      {continueReading.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight">
              Lanjutkan Membaca
            </h2>
            <button
              type="button"
              onClick={onNavigateShelf}
              className="inline-flex items-center gap-1 text-xs font-semibold hover:underline underline-offset-4 whitespace-nowrap"
              style={{ color: 'var(--accent)' }}
            >
              Rak Saya
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {continueReading.map(({ book, item }) => (
              <button
                key={book.id}
                type="button"
                onClick={() => onSelectBook(book)}
                className="flex items-center gap-4 rounded-2xl border p-3.5 text-left transition-all hover:shadow-md"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                }}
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
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {book.contentType} · {book.author}
                  </p>
                  <div className="mt-2.5 flex items-center gap-2">
                    <div
                      className="h-1.5 flex-1 rounded-full overflow-hidden"
                      style={{ backgroundColor: 'var(--bg-subtle)' }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${item.progress}%`,
                          backgroundColor: 'var(--accent)',
                        }}
                      />
                    </div>
                    <span
                      className="text-[11px] font-mono-num font-medium"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {item.progress}%
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Loading skeleton */}
      {loadingBooks ? (
        <section>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight mb-4">
            Memuat Koleksi...
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="space-y-3 animate-pulse">
                <div
                  className="aspect-[2/3] rounded-l-[4px] rounded-r-xl"
                  style={{ backgroundColor: 'var(--bg-subtle)' }}
                />
                <div
                  className="h-3.5 w-4/5 rounded"
                  style={{ backgroundColor: 'var(--bg-subtle)' }}
                />
                <div
                  className="h-3 w-1/2 rounded"
                  style={{ backgroundColor: 'var(--bg-subtle)' }}
                />
              </div>
            ))}
          </div>
        </section>
      ) : books.length === 0 ? (
        <section
          className="rounded-3xl border p-8 sm:p-12 text-center"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div
            className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent)',
            }}
          >
            <BookOpen className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold mb-1.5">
            Koleksi Buku Sedang Disiapkan
          </h2>
          <p
            className="text-sm max-w-md mx-auto leading-relaxed"
            style={{ color: 'var(--text-secondary)' }}
          >
            Belum ada e-book atau media pembelajaran yang diunggah. Guru atau
            admin dapat masuk melalui tab Profil untuk menambahkan koleksi atau
            menjalankan pengisian data contoh awal.
          </p>
        </section>
      ) : (
        <div className="space-y-6">
          {/* Interactive Classification Filter Bar */}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div
              role="tablist"
              aria-label="Klasifikasi koleksi beranda"
              className="inline-flex items-center rounded-xl border p-1 overflow-x-auto no-scrollbar max-w-full"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              {filterTabs.map((tab) => {
                const active = shelfFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setShelfFilter(tab.id)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-all"
                    style={{
                      backgroundColor: active
                        ? 'var(--bg-surface)'
                        : 'transparent',
                      color: active
                        ? 'var(--text-primary)'
                        : 'var(--text-muted)',
                      boxShadow: active
                        ? '0 1px 3px rgba(15, 23, 42, 0.1)'
                        : 'none',
                    }}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                    <span
                      className="font-mono-num text-[11px] opacity-75"
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Classified Shelves */}
          <div className="space-y-8">
            {(shelfFilter === 'semua' || shelfFilter === 'ebook') &&
              renderShelf(
                'Buku & E-Book',
                'Koleksi buku bacaan, pelajaran, dan sastra pilihan.',
                <BookOpen className="h-5 w-5" />,
                ebookList,
                'E-Book',
                'Belum ada koleksi E-Book yang diunggah.',
                shelfFilter === 'semua' ? 5 : undefined,
              )}

            {(shelfFilter === 'semua' || shelfFilter === 'video') &&
              (shelfFilter === 'video' || videoList.length > 0) &&
              renderShelf(
                'Video Pembelajaran',
                'Penjelasan visual dan pembahasan materi pelajaran dari guru.',
                <PlayCircle className="h-5 w-5" />,
                videoList,
                'Video',
                'Belum ada video pembelajaran yang ditambahkan.',
                shelfFilter === 'semua' ? 5 : undefined,
              )}

            {(shelfFilter === 'semua' || shelfFilter === 'media') &&
              (shelfFilter === 'media' || mediaList.length > 0) &&
              renderShelf(
                'Modul & Audio Pembelajaran',
                'Ringkasan materi, panduan belajar, dan rekaman audio literasi.',
                <Headphones className="h-5 w-5" />,
                mediaList,
                mediaList.some((m) => m.contentType === 'Modul')
                  ? 'Modul'
                  : 'Audio',
                'Belum ada modul atau audio pembelajaran yang ditambahkan.',
                shelfFilter === 'semua' ? 5 : undefined,
              )}
          </div>
        </div>
      )}
    </div>
  );
};
