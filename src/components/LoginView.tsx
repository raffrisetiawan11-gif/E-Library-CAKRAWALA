import React, { useState } from 'react';
import { ArrowRight, BookOpen, GraduationCap, Lock, User } from 'lucide-react';
import {
  APP_NAME,
  APP_SUBTITLE,
  HERO_BANNER_URL,
  STUDENT_CLASSES,
  TEACHER_ROLES,
} from '../constants/library';
import type { ThemeMode } from '../types/library';
import { ThemeSwitcher } from './ThemeSwitcher';

type LoginRole = 'siswa' | 'guru';

interface LoginViewProps {
  theme: ThemeMode;
  onChangeTheme: (mode: ThemeMode) => void;
  onStudentLogin: (payload: {
    nis: string;
    nama: string;
    kelas: string;
  }) => Promise<void>;
  onOpenAdminLogin: () => void;
  isSubmitting: boolean;
}

export const LoginView: React.FC<LoginViewProps> = ({
  theme,
  onChangeTheme,
  onStudentLogin,
  onOpenAdminLogin,
  isSubmitting,
}) => {
  const [loginRole, setLoginRole] = useState<LoginRole>('siswa');
  const [nis, setNis] = useState('');
  const [nama, setNama] = useState('');
  const [kelas, setKelas] = useState(STUDENT_CLASSES[0]);
  const [teacherRole, setTeacherRole] = useState(TEACHER_ROLES[0]);
  const [error, setError] = useState('');

  const isGuru = loginRole === 'guru';

  const handleSwitchRole = (role: LoginRole) => {
    setLoginRole(role);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanId = nis.replace(/\D/g, '');
    if (cleanId.length < 4 || cleanId.length > 20) {
      setError(
        isGuru
          ? 'NIP / NUPTK / ID Guru harus berupa angka antara 4 sampai 20 digit.'
          : 'NIS / NISN harus berupa angka antara 4 sampai 20 digit.',
      );
      return;
    }
    if (nama.trim().length < 2) {
      setError('Masukkan nama lengkap Anda (minimal 2 karakter).');
      return;
    }
    try {
      await onStudentLogin({
        nis: cleanId,
        nama: nama.trim(),
        kelas: isGuru ? `Guru · ${teacherRole}`.slice(0, 40) : kelas,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal masuk ke perpustakaan. Silakan coba lagi.',
      );
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        color: 'var(--text-primary)',
      }}
    >
      {/* Minimal top strip */}
      <header className="w-full max-w-6xl mx-auto flex items-center justify-between gap-4 px-5 sm:px-8 py-5">
        <div className="min-w-0 leading-tight">
          <p className="text-base sm:text-lg font-bold tracking-tight truncate">
            {APP_NAME}
          </p>
          <p
            className="text-[11px] font-medium truncate"
            style={{ color: 'var(--text-muted)' }}
          >
            {APP_SUBTITLE}
          </p>
        </div>
        <ThemeSwitcher theme={theme} onChange={onChangeTheme} compact />
      </header>

      <main className="flex-1 flex items-center justify-center px-5 sm:px-8 py-6 lg:py-10">
        <div
          className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 items-stretch overflow-hidden rounded-3xl border"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
            boxShadow: '0 24px 60px -30px rgba(15, 23, 42, 0.2)',
          }}
        >
          {/* Editorial visual side panel */}
          <div className="relative lg:col-span-6 min-h-[220px] lg:min-h-[560px] overflow-hidden bg-slate-900">
            <img
              src={HERO_BANNER_URL}
              alt={`Ruang baca digital ${APP_NAME} — ${APP_SUBTITLE}`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-white">
              <div className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-slate-200 mb-3">
                <BookOpen className="h-4 w-4" />
                <span>{APP_SUBTITLE}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold leading-tight tracking-tight max-w-md">
                Ruang baca nyaman untuk siswa &amp; guru, kapan saja.
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-200/90 max-w-md font-serif-read">
                Akses ratusan e-book, modul pelajaran, video konsep, dan audio
                literasi tanpa perlu mengingat kata sandi.
              </p>
            </div>
          </div>

          {/* Login form panel */}
          <div className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-10">
            <div>
              {/* Role segmented toggle */}
              <div
                role="tablist"
                aria-label="Pilih peran login"
                className="grid grid-cols-2 gap-1 p-1 rounded-2xl border mb-6"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={!isGuru}
                  onClick={() => handleSwitchRole('siswa')}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-3 text-xs font-semibold transition-all"
                  style={{
                    backgroundColor: !isGuru
                      ? 'var(--bg-surface)'
                      : 'transparent',
                    color: !isGuru
                      ? 'var(--text-primary)'
                      : 'var(--text-secondary)',
                    boxShadow: !isGuru
                      ? '0 1px 3px rgba(15, 23, 42, 0.08)'
                      : 'none',
                  }}
                >
                  <GraduationCap className="h-4 w-4" />
                  <span>Siswa</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={isGuru}
                  onClick={() => handleSwitchRole('guru')}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-3 text-xs font-semibold transition-all"
                  style={{
                    backgroundColor: isGuru
                      ? 'var(--bg-surface)'
                      : 'transparent',
                    color: isGuru
                      ? 'var(--text-primary)'
                      : 'var(--text-secondary)',
                    boxShadow: isGuru
                      ? '0 1px 3px rgba(15, 23, 42, 0.08)'
                      : 'none',
                  }}
                >
                  <User className="h-4 w-4" />
                  <span>Guru</span>
                </button>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                {isGuru ? 'Masuk sebagai Guru' : 'Masuk sebagai Siswa'}
              </h2>
              <p
                className="mt-1.5 text-sm leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                {isGuru
                  ? 'Gunakan NIP, NUPTK, atau ID Guru untuk membaca koleksi, menyimpan bahan ajar, dan mengakses kartu anggota guru.'
                  : 'Gunakan NIS atau NISN untuk menyimpan rak buku, progres baca, dan lencana literasi Anda.'}
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="member-id"
                    className="block text-xs font-semibold mb-1.5"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {isGuru ? 'NIP / NUPTK / ID Guru' : 'NIS / NISN'}
                  </label>
                  <input
                    id="member-id"
                    type="text"
                    inputMode="numeric"
                    placeholder={
                      isGuru
                        ? 'Contoh: 198501012010011001 (angka)'
                        : 'Contoh: 202601045'
                    }
                    value={nis}
                    onChange={(e) =>
                      setNis(e.target.value.replace(/\D/g, '').slice(0, 20))
                    }
                    required
                    className="w-full min-h-[46px] rounded-xl border px-4 text-sm font-mono-num outline-none transition-colors focus:ring-2"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                <div>
                  <label
                    htmlFor="member-nama"
                    className="block text-xs font-semibold mb-1.5"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {isGuru ? 'Nama Lengkap (beserta gelar)' : 'Nama Lengkap'}
                  </label>
                  <input
                    id="member-nama"
                    type="text"
                    placeholder={
                      isGuru
                        ? 'Contoh: Raffri Setiawan, S.Pd.'
                        : 'Masukkan nama lengkap'
                    }
                    value={nama}
                    onChange={(e) => setNama(e.target.value.slice(0, 100))}
                    required
                    className="w-full min-h-[46px] rounded-xl border px-4 text-sm outline-none transition-colors focus:ring-2"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                {isGuru ? (
                  <div>
                    <label
                      htmlFor="teacher-role"
                      className="block text-xs font-semibold mb-1.5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Mapel / Jabatan
                    </label>
                    <select
                      id="teacher-role"
                      value={teacherRole}
                      onChange={(e) => setTeacherRole(e.target.value)}
                      className="w-full min-h-[46px] rounded-xl border px-4 text-sm outline-none transition-colors focus:ring-2"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {TEACHER_ROLES.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor="student-kelas"
                      className="block text-xs font-semibold mb-1.5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Kelas
                    </label>
                    <select
                      id="student-kelas"
                      value={kelas}
                      onChange={(e) => setKelas(e.target.value)}
                      className="w-full min-h-[46px] rounded-xl border px-4 text-sm outline-none transition-colors focus:ring-2"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {STUDENT_CLASSES.map((cls) => (
                        <option key={cls} value={cls}>
                          {cls}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl px-3.5 py-2.5 text-xs font-medium"
                    style={{
                      backgroundColor: 'rgba(185, 28, 28, 0.08)',
                      color: 'var(--danger)',
                    }}
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-2 flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-all active:scale-[0.99] disabled:opacity-60"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-text)',
                  }}
                >
                  <span>
                    {isSubmitting
                      ? 'Memuat Profil...'
                      : isGuru
                        ? 'Masuk sebagai Guru'
                        : 'Mulai Membaca'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>

            <div
              className="mt-8 pt-5 border-t flex items-center justify-between gap-4"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <span
                className="text-xs"
                style={{ color: 'var(--text-muted)' }}
              >
                Kelola koleksi &amp; siswa?
              </span>
              <button
                type="button"
                onClick={onOpenAdminLogin}
                className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                style={{ color: 'var(--text-primary)' }}
              >
                <Lock className="h-3.5 w-3.5" />
                Masuk sebagai Admin
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
