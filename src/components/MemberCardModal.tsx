import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Printer, X } from 'lucide-react';
import { APP_NAME, APP_SUBTITLE, isTeacherRole } from '../constants/library';
import type { StudentUser } from '../types/library';
import { downloadMemberCardPng } from '../utils/memberCardCanvas';
import { QrCodeCard } from './QrCodeCard';

interface MemberCardModalProps {
  student: StudentUser | null;
  onClose: () => void;
  onNotify: (text: string, type?: 'info' | 'success' | 'error') => void;
}

export const MemberCardModal: React.FC<MemberCardModalProps> = ({
  student,
  onClose,
  onNotify,
}) => {
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!student) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [student]);

  if (!student) return null;

  const isGuru = isTeacherRole(student.kelas);
  const qrValue = `CAKRAWALA|${isGuru ? 'NIP' : 'NIS'}:${student.nis}|NAMA:${student.nama}|KELAS:${student.kelas}`;

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadMemberCardPng(student);
      onNotify(
        `Kartu anggota ${student.nama} berhasil diunduh (PNG).`,
        'success',
      );
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Gagal mengunduh kartu anggota.',
        'error',
      );
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Kartu Anggota ${student.nama}`}
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 print:static print:bg-white print:p-0"
      onClick={onClose}
    >
      <div
        className="animate-enter relative w-full max-w-xl max-h-[90dvh] flex flex-col overflow-hidden rounded-3xl border shadow-2xl print:max-w-none print:border-0 print:shadow-none"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
          color: 'var(--text-primary)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header modal */}
        <div
          className="relative shrink-0 border-b px-6 py-4 pr-14 print:hidden"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <h2 className="text-base font-bold">
            Kartu Anggota Perpustakaan Digital
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Siap diunduh sebagai gambar PNG atau dicetak langsung.
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup kartu anggota"
            className="absolute right-4 top-3.5 flex h-9 w-9 items-center justify-center rounded-full border"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-secondary)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Printable Card Area */}
        <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-7 flex items-center justify-center">
          <div className="print-member-card relative w-full overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-blue-900 p-6 text-white shadow-xl">
            <svg
              aria-hidden="true"
              viewBox="0 0 360 220"
              className="pointer-events-none absolute right-0 top-0 h-full w-auto opacity-15"
            >
              <circle
                cx="300"
                cy="40"
                r="130"
                fill="none"
                stroke="#93C5FD"
                strokeWidth="1.5"
              />
              <circle
                cx="300"
                cy="40"
                r="88"
                fill="none"
                stroke="#93C5FD"
                strokeWidth="1"
              />
            </svg>

            <div className="relative z-10 border-b border-white/15 pb-3.5">
              <p className="text-[10px] font-semibold tracking-wider text-blue-200 uppercase">
                {isGuru
                  ? `KARTU ANGGOTA GURU · ${APP_SUBTITLE}`
                  : `KARTU ANGGOTA · ${APP_SUBTITLE}`}
              </p>
              <p className="mt-1 text-xl font-bold tracking-tight">
                {APP_NAME}
              </p>
            </div>

            <div className="relative z-10 mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="min-w-0 space-y-3">
                <div>
                  <p className="text-[10px] text-slate-300 tracking-wide">
                    NAMA ANGGOTA
                  </p>
                  <p className="text-lg sm:text-xl font-bold leading-snug break-words">
                    {student.nama}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-slate-300 tracking-wide">
                    {isGuru ? 'NIP / ID GURU' : 'NIS / NISN'}
                  </p>
                  <p className="font-mono-num text-base font-semibold">
                    {student.nis}
                  </p>
                </div>

                <div className="flex items-center gap-6">
                  <div>
                    <p className="text-[10px] text-slate-300 tracking-wide">
                      {isGuru ? 'JABATAN / MAPEL' : 'KELAS'}
                    </p>
                    <p className="text-sm font-semibold">{student.kelas}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-300 tracking-wide">
                      STATUS
                    </p>
                    <p className="text-sm font-semibold text-emerald-300">
                      {isGuru ? 'Anggota Guru' : 'Anggota Aktif'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-start sm:items-center gap-1.5 shrink-0">
                <QrCodeCard value={qrValue} size={112} />
                <span className="text-[10px] font-mono-num text-blue-200/80">
                  SCAN IDENTITAS
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Actions Footer */}
        <div
          className="shrink-0 border-t px-6 py-4 flex flex-wrap items-center justify-end gap-2.5 print:hidden"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            <Printer className="h-4 w-4" />
            <span>Cetak Kartu</span>
          </button>

          <button
            type="button"
            disabled={downloading}
            onClick={handleDownload}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl px-5 text-xs font-semibold transition-opacity hover:opacity-90 disabled:opacity-60"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-text)',
            }}
          >
            <Download className="h-4 w-4" />
            <span>{downloading ? 'Membuat PNG...' : 'Unduh Kartu (PNG)'}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};
