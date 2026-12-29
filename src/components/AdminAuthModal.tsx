import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { Lock, X } from 'lucide-react';
import { auth } from '../firebase/config';

interface AdminAuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (email: string) => void;
}

export const AdminAuthModal: React.FC<AdminAuthModalProps> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );
      setEmail('');
      setPassword('');
      onSuccess(cred.user.email || email.trim());
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setError('Email atau kata sandi admin tidak sesuai.');
      } else if (code === 'auth/operation-not-allowed') {
        setError(
          'Login Email/Password belum diaktifkan di Firebase Console (Authentication → Sign-in method).',
        );
      } else if (code === 'auth/too-many-requests') {
        setError('Terlalu banyak percobaan. Silakan tunggu beberapa saat.');
      } else {
        setError('Gagal masuk sebagai admin. Periksa koneksi dan akun Anda.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-auth-title"
      className="fixed inset-0 z-[65] flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="animate-enter relative w-full max-w-md rounded-3xl border p-6 sm:p-7"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
          color: 'var(--text-primary)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup dialog login admin"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-hairline)',
            color: 'var(--text-secondary)',
          }}
        >
          <X className="h-4 w-4" />
        </button>

        <div
          className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl"
          style={{
            backgroundColor: 'var(--accent-soft)',
            color: 'var(--accent)',
          }}
        >
          <Lock className="h-5 w-5" />
        </div>

        <h2 id="admin-auth-title" className="text-lg font-bold tracking-tight">
          Login Guru / Admin
        </h2>
        <p
          className="mt-1 text-xs leading-relaxed"
          style={{ color: 'var(--text-secondary)' }}
        >
          Masuk menggunakan akun Firebase Authentication (Email & Password)
          untuk mengelola koleksi buku dan pengumuman.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-semibold mb-1.5"
              style={{ color: 'var(--text-secondary)' }}
            >
              Email Admin
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              placeholder="admin@sekolah.sch.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-[46px] rounded-xl border px-4 text-sm outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold mb-1.5"
              style={{ color: 'var(--text-secondary)' }}
            >
              Kata Sandi
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-[46px] rounded-xl border px-4 text-sm outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl px-3.5 py-2.5 text-xs leading-relaxed"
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
            disabled={loading}
            className="flex w-full min-h-[46px] items-center justify-center rounded-xl text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-60"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-text)',
            }}
          >
            {loading ? 'Memverifikasi...' : 'Masuk ke Panel Admin'}
          </button>
        </form>
      </div>
    </div>
  );
};
