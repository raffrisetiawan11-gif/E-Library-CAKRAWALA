import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, FileText, Headphones, Play } from 'lucide-react';
import { getCategoryAccent } from '../constants/library';
import type { BookCategory, ContentType } from '../types/library';
import { getCoverImageCandidates } from '../utils/embed';

interface BookCoverProps {
  title: string;
  author: string;
  category: BookCategory;
  contentType: ContentType;
  coverUrl?: string;
  className?: string;
  compact?: boolean;
}

/**
 * Sampul buku realistis rasio 2:3 dengan efek lipatan punggung/jilid buku 3D,
 * dukungan konversi otomatis tautan Google Drive, dan fallback desain buku cetak.
 */
export const BookCover: React.FC<BookCoverProps> = ({
  title,
  author,
  category,
  contentType,
  coverUrl,
  className = '',
  compact = false,
}) => {
  const candidates = useMemo(
    () => getCoverImageCandidates(coverUrl),
    [coverUrl],
  );
  const [candidateIndex, setCandidateIndex] = useState(0);

  useEffect(() => {
    setCandidateIndex(0);
  }, [coverUrl]);

  const activeSrc = candidates[candidateIndex] ?? '';
  const hasImage = Boolean(activeSrc);
  const accent = getCategoryAccent(category);

  const renderTypeIcon = () => {
    const iconCls = compact ? 'h-3 w-3' : 'h-3.5 w-3.5';
    switch (contentType) {
      case 'Video':
        return <Play className={iconCls} />;
      case 'Audio':
        return <Headphones className={iconCls} />;
      case 'Modul':
        return <FileText className={iconCls} />;
      default:
        return <BookOpen className={iconCls} />;
    }
  };

  // Realistic physical book shadow & spine geometry
  const bookShapeClasses =
    'relative overflow-hidden aspect-[2/3] rounded-l-[4px] rounded-r-xl transition-transform duration-300 group-hover:-translate-y-0.5';

  const bookShadowStyle: React.CSSProperties = {
    boxShadow:
      '0 12px 24px -10px rgba(15, 23, 42, 0.34), 0 4px 8px -3px rgba(15, 23, 42, 0.18), inset 0 0 0 1px rgba(255, 255, 255, 0.08)',
  };

  // Realistic left spine crease & hinge highlight overlay
  const SpineOverlay = () => (
    <>
      {/* Outer spine shadow & vertical binding groove */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-[14%]"
        style={{
          background:
            'linear-gradient(90deg, rgba(0,0,0,0.34) 0%, rgba(0,0,0,0.14) 24%, rgba(255,255,255,0.18) 38%, rgba(0,0,0,0.12) 52%, rgba(255,255,255,0.06) 66%, transparent 100%)',
        }}
      />
      {/* Crisp subtle groove line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-[7%] w-px bg-black/20"
      />
      {/* Soft top-left paper sheen & right page edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-[3px]"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.28) 60%, rgba(0,0,0,0.16) 100%)',
        }}
      />
    </>
  );

  if (hasImage) {
    return (
      <div
        className={`${bookShapeClasses} ${className}`}
        style={{
          backgroundColor: accent.bgDark,
          ...bookShadowStyle,
        }}
      >
        <img
          src={activeSrc}
          alt={`Sampul ${title}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setCandidateIndex((idx) => idx + 1)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <SpineOverlay />
      </div>
    );
  }

  // Fallback sampul buku cetak minimalis berwarna sesuai kategori/mapel
  return (
    <div
      className={`${bookShapeClasses} flex flex-col justify-between ${
        compact ? 'p-2.5 pl-3.5' : 'p-4 pl-5'
      } ${className}`}
      style={{
        background: `linear-gradient(155deg, ${accent.bg} 0%, ${accent.bgDark} 100%)`,
        color: accent.fg,
        ...bookShadowStyle,
      }}
    >
      {/* Subtle geometric book-cloth motif */}
      <svg
        aria-hidden="true"
        viewBox="0 0 200 300"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
        preserveAspectRatio="xMidYMid slice"
      >
        <circle
          cx="100"
          cy="150"
          r="112"
          fill="none"
          stroke={accent.pattern}
          strokeWidth="1"
        />
        <circle
          cx="100"
          cy="150"
          r="86"
          fill="none"
          stroke={accent.pattern}
          strokeWidth="0.75"
          strokeDasharray="3 5"
        />
        <rect
          x="22"
          y="16"
          width="164"
          height="268"
          rx="3"
          fill="none"
          stroke={accent.pattern}
          strokeWidth="0.75"
        />
      </svg>

      {/* Top category header */}
      <div className="relative z-10 flex items-center justify-between gap-1.5">
        <span
          className={`font-semibold tracking-wide truncate opacity-90 ${
            compact ? 'text-[8px]' : 'text-[10px]'
          }`}
        >
          {category}
        </span>
        {!compact && (
          <span className="opacity-85 shrink-0">{renderTypeIcon()}</span>
        )}
      </div>

      {/* Centered Title & Author like a printed book */}
      <div className="relative z-10 my-auto py-2 text-center flex flex-col items-center justify-center">
        {!compact && (
          <div
            aria-hidden="true"
            className="mb-3 h-px w-8"
            style={{ backgroundColor: accent.rule }}
          />
        )}
        <p
          className={`font-serif-read font-semibold leading-snug tracking-tight ${
            compact
              ? 'text-[9px] line-clamp-3'
              : 'text-[15px] sm:text-base line-clamp-4'
          }`}
        >
          {title || 'Judul Buku'}
        </p>
        {!compact && (
          <>
            <div
              aria-hidden="true"
              className="my-3 h-px w-8"
              style={{ backgroundColor: accent.rule }}
            />
            <p className="text-[11px] font-medium tracking-wide opacity-85 line-clamp-2 px-1">
              {author || 'Nama Penulis'}
            </p>
          </>
        )}
      </div>

      {/* Bottom publisher colophon */}
      {!compact ? (
        <div
          className="relative z-10 flex items-center justify-between pt-2 text-[9px] tracking-wider opacity-75"
          style={{ borderTop: `1px solid ${accent.rule}` }}
        >
          <span>{contentType}</span>
          <span className="font-mono-num">CAKRAWALA</span>
        </div>
      ) : (
        <div className="relative z-10 flex justify-center">
          <span className="text-[7px] font-mono-num opacity-70">CAKRAWALA</span>
        </div>
      )}

      <SpineOverlay />
    </div>
  );
};
