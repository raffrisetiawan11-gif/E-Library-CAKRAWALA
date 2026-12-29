import React, { useState } from 'react';
import { Award, Download, Lock, LogOut, ShieldCheck } from 'lucide-react';
import {
  APP_NAME,
  APP_SUBTITLE,
  isTeacherRole,
  READING_BADGES,
} from '../constants/library';
import type { LibraryItem, StudentUser, ThemeMode } from '../types/library';
import { downloadMemberCardPng } from '../utils/memberCardCanvas';
import { QrCodeCard } from './QrCodeCard';
import { ThemeSwitcher } from './ThemeSwitcher';

interface ProfileViewProps {
  student: StudentUser | null;
  libraryMap: Record<string, LibraryItem>;
  theme: ThemeMode;
  adminEmail: string | null;
  onChangeTheme: (mode: ThemeMode) => void;
  onUpdateTarget: (newTarget: number) => Promise<void>;
  onStudentLogout: () => void;
  onOpenAdminLogin: () => void;
  onOpenAdminPanel: () => void;
  onAdminLogout: () => Promise<void>;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  student,
  libraryMap,
  theme,
  adminEmail,
  onChangeTheme,
  onUpdateTarget,
  onStudentLogout,
  onOpenAdminLogin,
  onOpenAdminPanel,
  onAdminLogout,
}) => {
  const [targetInput, setTargetInput] = useState(student?.targetBulanan ?? 10);
  const [savingTarget, setSavingTarget] = useState(false);
  const [downloadingCard, setDownloadingCard] = useState(false);

  React.useEffect(() => {
    if (student?.targetBulanan) setTargetInput(student.targetBulanan);
  }, [student?.targetBulanan]);

  const handleDownloadCard = async () => {
    if (!student) return;
    setDownloadingCard(true);
    try {
      await downloadMemberCardPng(student);
    } catch (err) {
      console.error('Gagal mengunduh kartu anggota:', err);
    } finally {
      setDownloadingCard(false);
    }
  };

  const items = Object.values(libraryMap);
  const stats = {
    totalInteracted: items.length,
    completedCount: items.filter((i) => i.completed).length,
    bookmarkedCount: items.filter((i) => i.bookmarked).length,
    targetBulanan: student?.targetBulanan ?? 10,
  };

  const handleSaveTarget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) return;
    setSavingTarget(true);
    try {
      await onUpdateTarget(targetInput);
    } finally {
      setSavingTarget(false);
    }
  };

  const isGuru = isTeacherRole(student?.kelas);
  const qrValue = student
    ? `CAKRAWALA|${isGuru ? 'NIP' : 'NIS'}:${student.nis}|NAMA:${student.nama}|KELAS:${student.kelas}`
    : `CAKRAWALA|ADMIN:${adminEmail ?? ''}`;

  return (
    <div className="space-y-6 animate-enter max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profil & Anggota</h1>
        <p
          className="mt-1 text-sm"
          style={{ color: 'var(--text-secondary)' }}
        >
          Kartu anggota digital, lencana pencapaian, dan preferensi kenyamanan
          membaca.
        </p>
      </div>

      {/* Digital Member Card */}
      <section className="rounded-3xl bg-slate-900 text-white p-6 sm:p-8 shadow-xl overflow-hidden relative">
        <svg
          aria-hidden="true"
          viewBox="0 0 400 200"
          className="pointer-events-none absolute right-0 top-0 h-full w-auto opacity-15"
        >
          <circle cx="320" cy="40" r="140" fill="none" stroke="#93C5FD" strokeWidth="1.5" />
          <circle cx="320" cy="40" r="95" fill="none" stroke="#93C5FD" strokeWidth="1" />
        </svg>

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="min-w-0">
            <p className="text-xs font-medium tracking-wide text-slate-300">
              Kartu Anggota Digital · {APP_NAME}
            </p>
            <p className="text-[11px] text-blue-200/85 mt-0.5">
              {APP_SUBTITLE}
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight truncate">
              {student ? student.nama : 'Guru / Administrator'}
            </h2>
            <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3 text-sm">
              <div>
                <p className="text-[11px] text-slate-400">
                  {student
                    ? isGuru
                      ? 'NIP / ID Guru'
                      : 'NIS / NISN'
                    : 'Email Akun'}
                </p>
                <p className="font-mono-num font-semibold mt-0.5">
                  {student ? student.nis : adminEmail}
                </p>
              </div>
              {student && (
                <div>
                  <p className="text-[11px] text-slate-400">
                    {isGuru ? 'Jabatan / Mapel' : 'Kelas'}
                  </p>
                  <p className="font-semibold mt-0.5">{student.kelas}</p>
                </div>
              )}
              <div>
                <p className="text-[11px] text-slate-400">Status</p>
                <p className="font-semibold mt-0.5 text-emerald-300">
                  {student
                    ? isGuru
                      ? 'Anggota Guru'
                      : 'Anggota Aktif'
                    : 'Pengelola'}
                </p>
              </div>
            </div>

            {student && (
              <button
                type="button"
                disabled={downloadingCard}
                onClick={handleDownloadCard}
                className="mt-5 inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-white/15 border border-white/20 px-4 text-xs font-semibold text-white transition-colors hover:bg-white/25 disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                <span>
                  {downloadingCard ? 'Menyiapkan PNG...' : 'Unduh Kartu (PNG)'}
                </span>
              </button>
            )}
          </div>

          <div className="flex flex-col items-start sm:items-center gap-2 shrink-0">
            <QrCodeCard value={qrValue} size={108} />
            <span className="text-[10px] font-mono-num text-slate-400">
              Scan identitas
            </span>
          </div>
        </div>
      </section>

      {/* Badges / Gamification */}
      {student && (
        <section
          className="rounded-3xl border p-5 sm:p-7"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5" style={{ color: 'var(--accent)' }} />
              <h2 className="text-base font-bold">Lencana Pencapaian</h2>
            </div>
            <span
              className="text-xs font-mono-num"
              style={{ color: 'var(--text-muted)' }}
            >
              {READING_BADGES.filter((b) => b.requirement(stats)).length}/
              {READING_BADGES.length} diraih
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {READING_BADGES.map((badge) => {
              const unlocked = badge.requirement(stats);
              return (
                <div
                  key={badge.id}
                  className="rounded-2xl border p-4 transition-colors"
                  style={{
                    backgroundColor: unlocked
                      ? 'var(--accent-soft)'
                      : 'var(--bg-canvas)',
                    borderColor: unlocked
                      ? 'var(--accent)'
                      : 'var(--border-hairline)',
                    opacity: unlocked ? 1 : 0.72,
                  }}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <h3 className="text-sm font-semibold">{badge.title}</h3>
                    <span
                      className="text-[11px] font-mono-num"
                      style={{
                        color: unlocked
                          ? 'var(--accent)'
                          : 'var(--text-muted)',
                      }}
                    >
                      {unlocked ? 'Terbuka' : badge.progressLabel(stats)}
                    </span>
                  </div>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {badge.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Preferences & Admin / Logout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section
          className="rounded-3xl border p-5 sm:p-6 space-y-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div>
            <h2 className="text-sm font-bold mb-1">Mode Kenyamanan Baca</h2>
            <p
              className="text-xs mb-3"
              style={{ color: 'var(--text-muted)' }}
            >
              Pilih tampilan Terang, Sepia, atau Malam.
            </p>
            <ThemeSwitcher theme={theme} onChange={onChangeTheme} />
          </div>

          {student && (
            <form
              onSubmit={handleSaveTarget}
              className="pt-4 border-t"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <label
                htmlFor="monthly-target"
                className="block text-sm font-bold mb-1"
              >
                Target Baca Bulanan
              </label>
              <p
                className="text-xs mb-3"
                style={{ color: 'var(--text-muted)' }}
              >
                Jumlah buku yang ingin diselesaikan per bulan.
              </p>
              <div className="flex items-center gap-2.5">
                <input
                  id="monthly-target"
                  type="number"
                  min={1}
                  max={100}
                  value={targetInput}
                  onChange={(e) => setTargetInput(Number(e.target.value))}
                  className="w-24 min-h-[42px] rounded-xl border px-3 text-sm font-mono-num outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                  }}
                />
                <button
                  type="submit"
                  disabled={savingTarget}
                  className="min-h-[42px] rounded-xl px-4 text-xs font-semibold disabled:opacity-60"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-text)',
                  }}
                >
                  {savingTarget ? 'Menyimpan...' : 'Simpan Target'}
                </button>
              </div>
            </form>
          )}
        </section>

        <section
          className="rounded-3xl border p-5 sm:p-6 flex flex-col justify-between gap-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div>
            <h2 className="text-sm font-bold mb-1">Akses Pengelola</h2>
            <p
              className="text-xs leading-relaxed"
              style={{ color: 'var(--text-secondary)' }}
            >
              {adminEmail
                ? `Anda sedang terhubung sebagai admin (${adminEmail}).`
                : 'Guru dan pustakawan dapat masuk dengan Email & Password untuk menambah buku dan memperbarui pengumuman.'}
            </p>
          </div>

          <div className="space-y-2.5">
            {adminEmail ? (
              <>
                <button
                  type="button"
                  onClick={onOpenAdminPanel}
                  className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-text)',
                  }}
                >
                  <ShieldCheck className="h-4 w-4" />
                  Buka Panel Admin
                </button>
                <button
                  type="button"
                  onClick={onAdminLogout}
                  className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--danger)',
                  }}
                >
                  <LogOut className="h-4 w-4" />
                  Keluar Akun Admin
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onOpenAdminLogin}
                className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              >
                <Lock className="h-4 w-4" />
                Masuk sebagai Admin
              </button>
            )}

            {student && (
              <button
                type="button"
                onClick={onStudentLogout}
                className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--danger)',
                }}
              >
                <LogOut className="h-4 w-4" />
                {isGuru
                  ? 'Keluar / Ganti Akun Guru'
                  : 'Keluar / Ganti Akun Siswa'}
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
