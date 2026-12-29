import React from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Share2,
  Star,
  Users,
  X,
} from 'lucide-react';
import type { Book, LibraryItem } from '../types/library';
import { isSafeHttpUrl } from '../utils/embed';
import { BookCover } from './BookCover';

interface BookDetailModalProps {
  book: Book | null;
  libraryItem?: LibraryItem;
  onClose: () => void;
  onReadNow: (book: Book) => void;
  onToggleBookmark: (book: Book) => void;
  onShare: (book: Book) => void;
}

export const BookDetailModal: React.FC<BookDetailModalProps> = ({
  book,
  libraryItem,
  onClose,
  onReadNow,
  onToggleBookmark,
  onShare,
}) => {
  if (!book) return null;

  const isBookmarked = Boolean(libraryItem?.bookmarked);
  const progress = libraryItem?.progress ?? 0;
  const completed = Boolean(libraryItem?.completed);
  const hasSafeLink = isSafeHttpUrl(book.mediaUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-book-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="animate-enter relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
          color: 'var(--text-primary)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag handle */}
        <div className="sm:hidden flex justify-center pt-3">
          <div
            className="h-1.5 w-10 rounded-full"
            style={{ backgroundColor: 'var(--border-hairline)' }}
          />
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail buku"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border transition-opacity hover:opacity-80"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-hairline)',
            color: 'var(--text-secondary)',
          }}
        >
          <X className="h-4 w-4" />
        </button>

        <div className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="w-36 sm:w-44 mx-auto sm:mx-0 shrink-0">
              <BookCover
                title={book.title}
                author={book.author}
                category={book.category}
                contentType={book.contentType}
                coverUrl={book.coverUrl}
              />
            </div>

            <div className="flex-1 min-w-0 flex flex-col justify-between">
              <div>
                <div
                  className="flex flex-wrap items-center gap-1.5 text-xs font-medium"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <span>{book.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{book.gradeLevel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{book.contentType}</span>
                </div>

                <h2
                  id="detail-book-title"
                  className="mt-2 text-xl sm:text-2xl font-bold leading-snug tracking-tight"
                >
                  {book.title}
                </h2>
                <p
                  className="mt-1 text-sm"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {book.author}
                </p>

                {/* Metrics row */}
                <div
                  className="mt-4 flex flex-wrap items-center gap-5 pb-4 border-b text-xs"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <div className="inline-flex items-center gap-1.5 font-mono-num">
                    <Star
                      className="h-4 w-4"
                      fill="currentColor"
                      style={{ color: '#D97706' }}
                    />
                    <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {book.rating.toFixed(1)}
                    </span>
                  </div>

                  <div className="inline-flex items-center gap-1.5 font-mono-num">
                    <Users className="h-4 w-4" style={{ color: 'var(--text-muted)' }} />
                    <span>{book.readersCount} pembaca</span>
                  </div>

                  {book.pagesLabel && (
                    <span className="font-mono-num" style={{ color: 'var(--text-muted)' }}>
                      {book.pagesLabel}
                    </span>
                  )}

                  {completed && (
                    <span
                      className="inline-flex items-center gap-1 font-medium"
                      style={{ color: 'var(--success)' }}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Selesai dibaca
                    </span>
                  )}
                </div>

                {/* Progress bar if already started */}
                {progress > 0 && (
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span style={{ color: 'var(--text-muted)' }}>
                        Progres membaca Anda
                      </span>
                      <span
                        className="font-mono-num font-semibold"
                        style={{
                          color: completed ? 'var(--success)' : 'var(--accent)',
                        }}
                      >
                        {progress}%
                      </span>
                    </div>
                    <div
                      className="h-2 w-full rounded-full overflow-hidden"
                      style={{ backgroundColor: 'var(--bg-subtle)' }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${progress}%`,
                          backgroundColor: completed
                            ? 'var(--success)'
                            : 'var(--accent)',
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onReadNow(book)}
                  className="flex-1 min-w-[160px] min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all active:scale-[0.98]"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-text)',
                  }}
                >
                  <BookOpen className="h-4 w-4" />
                  {progress > 0 && !completed ? 'Lanjutkan Baca' : 'Baca Sekarang'}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleBookmark(book)}
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors"
                  style={{
                    backgroundColor: isBookmarked
                      ? 'var(--accent-soft)'
                      : 'var(--bg-canvas)',
                    borderColor: isBookmarked
                      ? 'var(--accent)'
                      : 'var(--border-hairline)',
                    color: isBookmarked ? 'var(--accent)' : 'var(--text-primary)',
                  }}
                >
                  <Bookmark
                    className="h-4 w-4"
                    fill={isBookmarked ? 'currentColor' : 'none'}
                  />
                  <span>{isBookmarked ? 'Tersimpan' : 'Simpan'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onShare(book)}
                  aria-label="Bagikan buku"
                  title="Bagikan"
                  className="min-h-[46px] min-w-[46px] inline-flex items-center justify-center rounded-xl border transition-colors"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <Share2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div
            className="mt-7 pt-6 border-t"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <h3 className="text-sm font-semibold mb-2.5">Sinopsis</h3>
            <p
              className="font-serif-read text-[15px] leading-relaxed whitespace-pre-line"
              style={{ color: 'var(--text-secondary)' }}
            >
              {book.synopsis}
            </p>

            {hasSafeLink && (
              <div className="mt-5 flex justify-end">
                <a
                  href={book.mediaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium hover:underline underline-offset-4"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Buka sumber asli di tab baru
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
