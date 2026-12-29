import React from 'react';
import { Bookmark, CheckCircle2, Star } from 'lucide-react';
import type { Book, LibraryItem } from '../types/library';
import { BookCover } from './BookCover';

interface BookCardProps {
  book: Book;
  libraryItem?: LibraryItem;
  onSelect: (book: Book) => void;
  onToggleBookmark?: (book: Book) => void;
  showProgress?: boolean;
}

export const BookCard: React.FC<BookCardProps> = ({
  book,
  libraryItem,
  onSelect,
  onToggleBookmark,
  showProgress = false,
}) => {
  const isBookmarked = Boolean(libraryItem?.bookmarked);
  const progress = libraryItem?.progress ?? 0;
  const completed = Boolean(libraryItem?.completed);

  return (
    <article className="group flex flex-col">
      <div className="relative">
        <button
          type="button"
          onClick={() => onSelect(book)}
          className="block w-full text-left focus:outline-none focus-visible:ring-2 rounded-xl"
          style={{ ['--tw-ring-color' as string]: 'var(--accent)' }}
        >
          <BookCover
            title={book.title}
            author={book.author}
            category={book.category}
            contentType={book.contentType}
            coverUrl={book.coverUrl}
          />
        </button>

        {onToggleBookmark && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleBookmark(book);
            }}
            aria-label={
              isBookmarked ? 'Hapus dari Rak Saya' : 'Simpan ke Rak Saya'
            }
            className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition-transform active:scale-95"
            style={{
              backgroundColor: isBookmarked
                ? 'var(--accent)'
                : 'rgba(15, 23, 42, 0.52)',
              color: isBookmarked ? 'var(--accent-text)' : '#FFFFFF',
            }}
          >
            <Bookmark
              className="h-4 w-4"
              fill={isBookmarked ? 'currentColor' : 'none'}
            />
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => onSelect(book)}
        className="mt-3 text-left flex-1 flex flex-col focus:outline-none"
      >
        <h3
          className="text-sm font-semibold leading-snug line-clamp-2 group-hover:underline decoration-1 underline-offset-2"
          style={{ color: 'var(--text-primary)' }}
        >
          {book.title}
        </h3>
        <p
          className="mt-1 text-xs truncate"
          style={{ color: 'var(--text-secondary)' }}
        >
          {book.author}
        </p>

        {/* Clean unboxed metadata separated by typographic dot */}
        <div
          className="mt-1.5 flex items-center gap-1.5 text-[11px] font-mono-num"
          style={{ color: 'var(--text-muted)' }}
        >
          <span>{book.contentType}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-0.5">
            <Star
              className="h-3 w-3 shrink-0"
              fill="currentColor"
              style={{ color: '#D97706' }}
            />
            {book.rating.toFixed(1)}
          </span>
          {completed && (
            <>
              <span aria-hidden="true">·</span>
              <span
                className="inline-flex items-center gap-0.5 font-sans font-medium"
                style={{ color: 'var(--success)' }}
              >
                <CheckCircle2 className="h-3 w-3" />
                Selesai
              </span>
            </>
          )}
        </div>
      </button>

      {showProgress && progress > 0 && (
        <div className="mt-2.5">
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span style={{ color: 'var(--text-muted)' }}>
              {completed ? 'Selesai dibaca' : 'Progres'}
            </span>
            <span
              className="font-mono-num font-medium"
              style={{
                color: completed ? 'var(--success)' : 'var(--text-secondary)',
              }}
            >
              {progress}%
            </span>
          </div>
          <div
            className="h-1.5 w-full overflow-hidden rounded-full"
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
    </article>
  );
};
