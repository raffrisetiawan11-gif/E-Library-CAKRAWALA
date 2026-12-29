import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import {
  BOOK_CATEGORIES,
  CONTENT_TYPES,
  GRADE_LEVELS,
} from '../constants/library';
import type { Book, LibraryItem } from '../types/library';
import { BookCard } from './BookCard';

interface ExploreViewProps {
  books: Book[];
  libraryMap: Record<string, LibraryItem>;
  hasStudent: boolean;
  initialContentType?: string;
  onSelectBook: (book: Book) => void;
  onToggleBookmark: (book: Book) => void;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  books,
  libraryMap,
  hasStudent,
  initialContentType = 'Semua',
  onSelectBook,
  onToggleBookmark,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('Semua');
  const [grade, setGrade] = useState<string>('Semua Kelas');
  const [contentType, setContentType] = useState<string>(initialContentType);

  React.useEffect(() => {
    setContentType(initialContentType || 'Semua');
  }, [initialContentType]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return books.filter((book) => {
      if (category !== 'Semua' && book.category !== category) return false;
      if (
        grade !== 'Semua Kelas' &&
        book.gradeLevel !== 'Semua Kelas' &&
        book.gradeLevel !== grade
      ) {
        return false;
      }
      if (contentType !== 'Semua' && book.contentType !== contentType) {
        return false;
      }
      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.category.toLowerCase().includes(q) ||
        book.synopsis.toLowerCase().includes(q)
      );
    });
  }, [books, query, category, grade, contentType]);

  const hasFilters =
    query.trim() !== '' ||
    category !== 'Semua' ||
    grade !== 'Semua Kelas' ||
    contentType !== 'Semua';

  const resetFilters = () => {
    setQuery('');
    setCategory('Semua');
    setGrade('Semua Kelas');
    setContentType('Semua');
  };

  return (
    <div className="space-y-6 animate-enter">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Jelajah Koleksi</h1>
        <p
          className="mt-1 text-sm"
          style={{ color: 'var(--text-secondary)' }}
        >
          Temukan e-book, modul, video, dan audio berdasarkan judul, penulis,
          atau mata pelajaran.
        </p>
      </div>

      {/* Search & Filter Panel */}
      <section
        className="rounded-3xl border p-4 sm:p-5 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        {/* Real-time search input */}
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul buku, penulis, atau mata pelajaran..."
            aria-label="Cari koleksi perpustakaan"
            className="w-full min-h-[48px] rounded-2xl border pl-11 pr-11 text-sm outline-none transition-colors"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Hapus kata kunci"
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg"
              style={{ color: 'var(--text-muted)' }}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Interactive Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {[
            'Semua',
            ...Array.from(
              new Set([...BOOK_CATEGORIES, ...books.map((b) => b.category)]),
            ),
          ].map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className="min-h-[38px] rounded-xl px-3.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors border"
                style={{
                  backgroundColor: active
                    ? 'var(--accent)'
                    : 'var(--bg-canvas)',
                  borderColor: active
                    ? 'var(--accent)'
                    : 'var(--border-hairline)',
                  color: active ? 'var(--accent-text)' : 'var(--text-secondary)',
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Secondary selectors: Grade & Content Type */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filter:</span>
            </div>
            <select
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              aria-label="Filter tingkat kelas"
              className="min-h-[38px] rounded-xl border px-3 text-xs font-medium outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              {GRADE_LEVELS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>

            <div
              className="inline-flex items-center rounded-xl border p-0.5 overflow-x-auto no-scrollbar"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              {['Semua', ...CONTENT_TYPES].map((type) => {
                const active = contentType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setContentType(type)}
                    className="min-h-[32px] rounded-lg px-3 text-xs font-medium whitespace-nowrap shrink-0 transition-all"
                    style={{
                      backgroundColor: active
                        ? 'var(--bg-surface)'
                        : 'transparent',
                      color: active
                        ? 'var(--text-primary)'
                        : 'var(--text-muted)',
                    }}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold hover:underline underline-offset-4"
              style={{ color: 'var(--accent)' }}
            >
              Reset Filter
            </button>
          )}
        </div>
      </section>

      {/* Result Count */}
      <div
        className="flex items-center justify-between text-xs font-mono-num"
        style={{ color: 'var(--text-muted)' }}
      >
        <span>Menampilkan {filtered.length} koleksi</span>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div
          className="rounded-3xl border p-10 text-center"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <p className="text-sm font-semibold mb-1">
            Tidak ada koleksi yang sesuai
          </p>
          <p
            className="text-xs mb-4"
            style={{ color: 'var(--text-muted)' }}
          >
            Coba ubah kata kunci pencarian atau pilih kategori lain.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-[40px] items-center rounded-xl px-4 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-text)',
              }}
            >
              Tampilkan Semua Koleksi
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {filtered.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              libraryItem={libraryMap[book.id]}
              onSelect={onSelectBook}
              onToggleBookmark={hasStudent ? onToggleBookmark : undefined}
              showProgress
            />
          ))}
        </div>
      )}
    </div>
  );
};
