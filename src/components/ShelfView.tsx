import React, { useMemo, useState } from 'react';
import { Bookmark, CheckCircle2, Clock } from 'lucide-react';
import type { Book, LibraryItem, StudentUser } from '../types/library';
import { BookCard } from './BookCard';

interface ShelfViewProps {
  student: StudentUser | null;
  books: Book[];
  libraryMap: Record<string, LibraryItem>;
  onSelectBook: (book: Book) => void;
  onToggleBookmark: (book: Book) => void;
  onNavigateExplore: () => void;
}

export const ShelfView: React.FC<ShelfViewProps> = ({
  student,
  books,
  libraryMap,
  onSelectBook,
  onToggleBookmark,
  onNavigateExplore,
}) => {
  const [tab, setTab] = useState<'bookmark' | 'riwayat' | 'selesai'>(
    'bookmark',
  );

  const items = useMemo(() => Object.values(libraryMap), [libraryMap]);

  const completedCount = items.filter((i) => i.completed).length;
  const bookmarkedCount = items.filter((i) => i.bookmarked).length;
  const targetBulanan = student?.targetBulanan ?? 10;
  const percent = Math.min(
    100,
    Math.round((completedCount / targetBulanan) * 100),
  );

  const displayedBooks = useMemo(() => {
    const filteredItems = items
      .filter((item) => {
        if (tab === 'bookmark') return item.bookmarked;
        if (tab === 'selesai') return item.completed;
        return Boolean(item.lastReadAt) || item.progress > 0;
      })
      .sort((a, b) => {
        const at = (a.lastReadAt ?? a.updatedAt)?.toMillis?.() ?? 0;
        const bt = (b.lastReadAt ?? b.updatedAt)?.toMillis?.() ?? 0;
        return bt - at;
      });

    return filteredItems
      .map((item) => {
        const live = books.find((b) => b.id === item.bookId);
        if (live) return live;
        return null;
      })
      .filter((b): b is Book => Boolean(b));
  }, [items, books, tab]);

  if (!student) {
    return (
      <div
        className="rounded-3xl border p-10 text-center animate-enter"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <h1 className="text-xl font-bold mb-2">Rak Saya Khusus Siswa</h1>
        <p
          className="text-sm max-w-md mx-auto"
          style={{ color: 'var(--text-secondary)' }}
        >
          Masuk menggunakan NIS/NISN siswa untuk menyimpan bookmark, riwayat
          baca, dan memantau target literasi bulanan.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-enter">
      {/* Header + Monthly Target Progress */}
      <section
        className="rounded-3xl border p-5 sm:p-7"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Rak Saya</h1>
            <p
              className="mt-1 text-sm"
              style={{ color: 'var(--text-secondary)' }}
            >
              Koleksi tersimpan dan catatan progres literasi Anda.
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p
              className="text-xs font-medium"
              style={{ color: 'var(--text-muted)' }}
            >
              Target Literasi Bulanan
            </p>
            <p className="font-mono-num text-2xl font-bold mt-0.5">
              {completedCount}
              <span
                className="text-sm font-medium ml-1"
                style={{ color: 'var(--text-muted)' }}
              >
                / {targetBulanan} buku
              </span>
            </p>
          </div>
        </div>

        <div className="mt-5">
          <div
            className="h-2.5 w-full rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${percent}%`,
                backgroundColor:
                  percent >= 100 ? 'var(--success)' : 'var(--accent)',
              }}
            />
          </div>
          <div
            className="mt-2 flex items-center justify-between text-xs font-mono-num"
            style={{ color: 'var(--text-muted)' }}
          >
            <span>{bookmarkedCount} tersimpan</span>
            <span>{percent}% tercapai</span>
          </div>
        </div>
      </section>

      {/* Segmented Tabs */}
      <div
        className="inline-flex items-center rounded-xl border p-1 overflow-x-auto no-scrollbar max-w-full"
        style={{
          backgroundColor: 'var(--bg-subtle)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        {[
          {
            id: 'bookmark' as const,
            label: 'Disimpan',
            icon: <Bookmark className="h-3.5 w-3.5" />,
          },
          {
            id: 'riwayat' as const,
            label: 'Riwayat Baca',
            icon: <Clock className="h-3.5 w-3.5" />,
          },
          {
            id: 'selesai' as const,
            label: 'Selesai Dibaca',
            icon: <CheckCircle2 className="h-3.5 w-3.5" />,
          },
        ].map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-4 text-xs font-semibold whitespace-nowrap shrink-0 transition-all"
              style={{
                backgroundColor: active ? 'var(--bg-surface)' : 'transparent',
                color: active ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              {t.icon}
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Grid */}
      {displayedBooks.length === 0 ? (
        <div
          className="rounded-3xl border p-10 text-center"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <p className="text-sm font-semibold mb-1.5">
            {tab === 'bookmark'
              ? 'Belum ada buku yang disimpan'
              : tab === 'selesai'
                ? 'Belum ada buku yang ditandai selesai'
                : 'Belum ada riwayat membaca'}
          </p>
          <p
            className="text-xs mb-5 max-w-sm mx-auto"
            style={{ color: 'var(--text-muted)' }}
          >
            Mulai jelajahi katalog E-Library CAKRAWALA dan simpan buku favoritmu
            ke rak pribadi.
          </p>
          <button
            type="button"
            onClick={onNavigateExplore}
            className="inline-flex min-h-[42px] items-center rounded-xl px-5 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-text)',
            }}
          >
            Jelajah Koleksi
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {displayedBooks.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              libraryItem={libraryMap[book.id]}
              onSelect={onSelectBook}
              onToggleBookmark={onToggleBookmark}
              showProgress
            />
          ))}
        </div>
      )}
    </div>
  );
};
