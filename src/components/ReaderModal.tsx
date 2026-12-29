import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  Minus,
  Plus,
  X,
  Zap,
} from 'lucide-react';
import type { Book, LibraryItem, ThemeMode } from '../types/library';
import { convertToSmartEmbed } from '../utils/embed';
import { ThemeSwitcher } from './ThemeSwitcher';

interface ReaderModalProps {
  book: Book | null;
  libraryItem?: LibraryItem;
  theme: ThemeMode;
  onChangeTheme: (mode: ThemeMode) => void;
  onClose: () => void;
  onSaveProgress: (
    book: Book,
    progress: number,
    completed: boolean,
  ) => Promise<void>;
}

export const ReaderModal: React.FC<ReaderModalProps> = ({
  book,
  libraryItem,
  theme,
  onChangeTheme,
  onClose,
  onSaveProgress,
}) => {
  const [zoom, setZoom] = useState(100);
  const [progress, setProgress] = useState(libraryItem?.progress ?? 20);
  const [saving, setSaving] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [slowLoad, setSlowLoad] = useState(false);
  const [useLiteMode, setUseLiteMode] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );

  const embed = useMemo(
    () => (book ? convertToSmartEmbed(book.mediaUrl) : null),
    [book],
  );

  const activeEmbedUrl = useMemo(() => {
    if (!embed) return '';
    if (embed.liteEmbedUrl && useLiteMode) {
      return embed.liteEmbedUrl;
    }
    return embed.embedUrl;
  }, [embed, useLiteMode]);

  useEffect(() => {
    setProgress(libraryItem?.progress ?? 20);
  }, [book?.id, libraryItem?.progress]);

  useEffect(() => {
    if (!book || !activeEmbedUrl) return;
    setIframeLoaded(false);
    setSlowLoad(false);
    const timer = window.setTimeout(() => {
      setSlowLoad(true);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [book?.id, activeEmbedUrl]);

  if (!book || !embed) return null;

  const isCompleted = Boolean(libraryItem?.completed);
  const isLiteActive = Boolean(embed.liteEmbedUrl && useLiteMode);

  const handleSave = async (nextProgress: number, completed: boolean) => {
    setSaving(true);
    try {
      await onSaveProgress(book, nextProgress, completed);
      if (completed) setProgress(100);
    } finally {
      setSaving(false);
    }
  };

  const scaleFactor = zoom / 100;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Pembaca: ${book.title}`}
      className="fixed inset-0 z-[60] flex flex-col"
      style={{
        backgroundColor: 'var(--reader-bg)',
        color: 'var(--reader-ink)',
      }}
    >
      {/* Reader Header */}
      <header
        className="flex items-center justify-between gap-2 sm:gap-3 border-b px-3 sm:px-5 h-16 shrink-0"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
          color: 'var(--text-primary)',
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pembaca"
            className="flex h-10 w-10 items-center justify-center rounded-xl border shrink-0 transition-opacity hover:opacity-80"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold truncate">{book.title}</h2>
            <p
              className="text-[11px] truncate"
              style={{ color: 'var(--text-muted)' }}
            >
              {isLiteActive ? 'Mode Ringan (HP)' : embed.label} · {book.author}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Lite viewer toggle for direct PDF links */}
          {embed.liteEmbedUrl && (
            <button
              type="button"
              onClick={() => setUseLiteMode((prev) => !prev)}
              title="Beralih antara Mode Ringan (hemat kuota) dan PDF Asli"
              className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
              style={{
                backgroundColor: isLiteActive
                  ? 'var(--accent-soft)'
                  : 'var(--bg-canvas)',
                borderColor: isLiteActive
                  ? 'var(--accent)'
                  : 'var(--border-hairline)',
                color: isLiteActive ? 'var(--accent)' : 'var(--text-secondary)',
              }}
            >
              <Zap className="h-3.5 w-3.5" />
              <span className="hidden md:inline">
                {isLiteActive ? 'Mode Ringan' : 'PDF Asli'}
              </span>
            </button>
          )}

          {/* Display scale controls */}
          <div
            className="hidden md:inline-flex items-center rounded-xl border p-0.5"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(85, z - 10))}
              aria-label="Perkecil tampilan"
              className="flex h-8 w-8 items-center justify-center rounded-lg hover:opacity-75"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="px-2 text-xs font-mono-num">{zoom}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(125, z + 10))}
              aria-label="Perbesar tampilan"
              className="flex h-8 w-8 items-center justify-center rounded-lg hover:opacity-75"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="hidden sm:block">
            <ThemeSwitcher theme={theme} onChange={onChangeTheme} compact />
          </div>

          {/* Offline download shortcut for PDF / Google Drive */}
          {embed.downloadUrl && (
            <a
              href={embed.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Unduh untuk dibaca offline"
              title="Unduh untuk dibaca offline"
              className="inline-flex min-h-[40px] w-10 sm:w-auto sm:px-3 items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 transition-opacity hover:opacity-85"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Unduh</span>
            </a>
          )}

          {/* Mandatory fallback button */}
          {embed.originalUrl && (
            <a
              href={embed.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-2.5 sm:px-3 text-xs font-semibold whitespace-nowrap shrink-0 transition-opacity hover:opacity-85"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--accent)',
              }}
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Buka di Tab Baru</span>
              <span className="sm:hidden">Tab Baru</span>
            </a>
          )}
        </div>
      </header>

      {/* Main Reader Viewport */}
      <main
        className="relative flex-1 overflow-auto flex items-center justify-center p-2 sm:p-4"
        style={{ backgroundColor: 'var(--bg-canvas)' }}
      >
        {embed.kind === 'invalid' ? (
          <div
            className="max-w-md rounded-2xl border p-6 text-center"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <p className="text-sm font-semibold mb-2">
              Tautan media belum valid
            </p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Silakan hubungi guru atau admin perpustakaan untuk memperbarui
              tautan sumber dokumen ini.
            </p>
          </div>
        ) : embed.kind === 'youtube' ? (
          <div className="w-full max-w-5xl mx-auto">
            <div
              className="relative w-full aspect-video overflow-hidden rounded-2xl border bg-black shadow-lg"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              {!iframeLoaded && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-slate-950 text-white px-4 text-center">
                  <Loader2 className="h-6 w-6 animate-spin text-blue-300" />
                  <p className="text-xs text-slate-200">Memuat video...</p>
                </div>
              )}
              <iframe
                key={activeEmbedUrl}
                src={activeEmbedUrl}
                title={book.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                onLoad={() => setIframeLoaded(true)}
                className="h-full w-full border-0"
              />
            </div>
            <div
              className="mt-4 max-w-3xl mx-auto rounded-2xl border p-5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <p
                className="font-serif-read leading-relaxed"
                style={{
                  fontSize: `${15 * scaleFactor}px`,
                  color: 'var(--text-secondary)',
                }}
              >
                {book.synopsis}
              </p>
            </div>
          </div>
        ) : (
          <div className="w-full h-full max-w-6xl mx-auto flex flex-col">
            <div
              className="relative flex-1 min-h-[60vh] overflow-hidden rounded-2xl border bg-white shadow-sm"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              {/* Clean loading state while iframe fetches document */}
              {!iframeLoaded && (
                <div
                  className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 px-6 text-center"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <Loader2
                    className="h-7 w-7 animate-spin"
                    style={{ color: 'var(--accent)' }}
                  />
                  <div>
                    <p className="text-sm font-semibold">
                      Memuat materi bacaan...
                    </p>
                    <p
                      className="mt-1 text-xs max-w-sm"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {slowLoad
                        ? 'Koneksi atau ukuran file tampak cukup besar. Anda bisa membukanya langsung di aplikasi/tab baru atau mengunduh agar lebih cepat.'
                        : 'File PDF yang besar membutuhkan beberapa detik di jaringan seluler.'}
                    </p>
                  </div>

                  {slowLoad && (
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                      {embed.originalUrl && (
                        <a
                          href={embed.originalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 text-xs font-semibold"
                          style={{
                            backgroundColor: 'var(--accent)',
                            color: 'var(--accent-text)',
                          }}
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Buka di Tab / Aplikasi</span>
                        </a>
                      )}
                      {embed.downloadUrl && (
                        <a
                          href={embed.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-4 text-xs font-semibold"
                          style={{
                            backgroundColor: 'var(--bg-canvas)',
                            borderColor: 'var(--border-hairline)',
                            color: 'var(--text-primary)',
                          }}
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Unduh Offline</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              )}

              <iframe
                key={activeEmbedUrl}
                src={activeEmbedUrl}
                title={book.title}
                loading="eager"
                onLoad={() => setIframeLoaded(true)}
                className="w-full h-full border-0"
                style={{
                  transform: scaleFactor === 1 ? undefined : `scale(${scaleFactor})`,
                  transformOrigin: 'top center',
                  filter:
                    theme === 'dark'
                      ? 'invert(0.88) hue-rotate(180deg)'
                      : theme === 'sepia'
                        ? 'sepia(0.28) contrast(0.96)'
                        : undefined,
                }}
                allowFullScreen
              />
            </div>
            <p
              className="mt-2 text-center text-[11px]"
              style={{ color: 'var(--text-muted)' }}
            >
              Lambat di HP? Gunakan{' '}
              {embed.downloadUrl ? (
                <>
                  <a
                    href={embed.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold underline underline-offset-2"
                    style={{ color: 'var(--accent)' }}
                  >
                    Unduh Offline
                  </a>{' '}
                  atau{' '}
                </>
              ) : null}
              <a
                href={embed.originalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline underline-offset-2"
                style={{ color: 'var(--accent)' }}
              >
                Buka di Tab Baru
              </a>{' '}
              agar terbuka lewat aplikasi pembaca PDF bawaan HP.
            </p>
          </div>
        )}
      </main>

      {/* Bottom Reading Progress Bar */}
      <footer
        className="border-t px-4 py-3 pb-safe shrink-0"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
          color: 'var(--text-primary)',
        }}
      >
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <span
              className="text-xs font-medium whitespace-nowrap"
              style={{ color: 'var(--text-secondary)' }}
            >
              Progres
            </span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              aria-label="Atur progres membaca"
              className="flex-1 max-w-xs accent-blue-700"
            />
            <span className="font-mono-num text-xs font-semibold w-10 text-right">
              {progress}%
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(progress, progress >= 100)}
              className="min-h-[40px] flex-1 sm:flex-none inline-flex items-center justify-center rounded-xl border px-4 text-xs font-semibold transition-colors disabled:opacity-60"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              Simpan Progres
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(100, true)}
              className="min-h-[40px] flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold transition-opacity hover:opacity-90 disabled:opacity-60"
              style={{
                backgroundColor: isCompleted
                  ? 'var(--success)'
                  : 'var(--accent)',
                color: '#FFFFFF',
              }}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isCompleted ? 'Selesai Dibaca' : 'Tandai Selesai'}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
