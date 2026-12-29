import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CreditCard,
  Download,
  FileSpreadsheet,
  Pencil,
  Search,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  isTeacherRole,
  STUDENT_CLASSES,
  TEACHER_ROLES,
} from '../constants/library';
import {
  createStudentByAdmin,
  deleteStudentByAdmin,
  importStudentsBatch,
  subscribeAllStudents,
  updateStudentByAdmin,
} from '../services/libraryService';
import type { StudentUser } from '../types/library';
import {
  downloadStudentTemplateCsv,
  exportStudentsToCsv,
  parseStudentsCsv,
  type ParsedStudentRow,
} from '../utils/studentCsv';
import { MemberCardModal } from './MemberCardModal';

interface StudentManagerProps {
  mode?: 'siswa' | 'guru';
  onNotify: (text: string, type?: 'info' | 'success' | 'error') => void;
}

interface StudentFormState {
  nis: string;
  nama: string;
  kelas: string;
  targetBulanan: number;
}

const stripGuruPrefix = (value: string) =>
  value.replace(/^Guru\s*[·\-:]\s*/i, '').trim() || 'Umum';

const formatGuruRole = (role: string) => {
  const clean = role.trim();
  if (!clean) return 'Guru · Umum';
  return clean.toLowerCase().startsWith('guru')
    ? clean.slice(0, 40)
    : `Guru · ${clean}`.slice(0, 40);
};

export const StudentManager: React.FC<StudentManagerProps> = ({
  mode = 'siswa',
  onNotify,
}) => {
  const isGuru = mode === 'guru';
  const defaultRoleValue = isGuru ? TEACHER_ROLES[0] : STUDENT_CLASSES[0];
  const emptyForm: StudentFormState = {
    nis: '',
    nama: '',
    kelas: defaultRoleValue,
    targetBulanan: 10,
  };

  const [allUsers, setAllUsers] = useState<StudentUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('Semua');

  const [formOpen, setFormOpen] = useState(false);
  const [editingNis, setEditingNis] = useState<string | null>(null);
  const [form, setForm] = useState<StudentFormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteNis, setConfirmDeleteNis] = useState<string | null>(null);

  // Import CSV state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importRows, setImportRows] = useState<ParsedStudentRow[] | null>(null);
  const [importFileName, setImportFileName] = useState('');
  const [overwriteExisting, setOverwriteExisting] = useState(false);
  const [importing, setImporting] = useState(false);

  // Kartu Anggota modal state
  const [cardStudent, setCardStudent] = useState<StudentUser | null>(null);

  useEffect(() => {
    const unsub = subscribeAllStudents(
      (list) => {
        setAllUsers(list);
        setLoading(false);
        setLoadError('');
      },
      (err) => {
        console.error('Gagal memuat daftar anggota:', err);
        setLoading(false);
        setLoadError(
          `Daftar ${isGuru ? 'guru' : 'siswa'} belum bisa dimuat. Pastikan aturan Firestore mengizinkan admin membaca (list) koleksi users.`,
        );
      },
    );
    return unsub;
  }, [isGuru]);

  useEffect(() => {
    if (!formOpen && !importRows) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [formOpen, importRows]);

  const students = useMemo(
    () => allUsers.filter((u) => (isGuru ? isTeacherRole(u.kelas) : !isTeacherRole(u.kelas))),
    [allUsers, isGuru],
  );

  const existingNisSet = useMemo(
    () => new Set(allUsers.map((s) => s.nis)),
    [allUsers],
  );

  const roleOptions = useMemo(() => {
    if (isGuru) {
      return Array.from(
        new Set([
          ...TEACHER_ROLES,
          ...students.map((s) => stripGuruPrefix(s.kelas)).filter(Boolean),
        ]),
      );
    }
    return Array.from(
      new Set([
        ...STUDENT_CLASSES,
        ...students.map((s) => s.kelas).filter(Boolean),
      ]),
    );
  }, [isGuru, students]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      const displayRole = isGuru ? stripGuruPrefix(s.kelas) : s.kelas;
      if (classFilter !== 'Semua' && displayRole !== classFilter) {
        return false;
      }
      if (!q) return true;
      return (
        s.nis.toLowerCase().includes(q) ||
        s.nama.toLowerCase().includes(q) ||
        s.kelas.toLowerCase().includes(q)
      );
    });
  }, [students, search, classFilter, isGuru]);

  const importSummary = useMemo(() => {
    if (!importRows) return { valid: 0, invalid: 0, duplicates: 0 };
    let valid = 0;
    let invalid = 0;
    let duplicates = 0;
    importRows.forEach((r) => {
      if (r.error) {
        invalid++;
      } else {
        valid++;
        if (existingNisSet.has(r.nis)) duplicates++;
      }
    });
    return { valid, invalid, duplicates };
  }, [importRows, existingNisSet]);

  const openCreateModal = () => {
    setEditingNis(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEditModal = (student: StudentUser) => {
    setEditingNis(student.nis);
    setForm({
      nis: student.nis,
      nama: student.nama,
      kelas: isGuru
        ? stripGuruPrefix(student.kelas)
        : student.kelas || STUDENT_CLASSES[0],
      targetBulanan: student.targetBulanan || 10,
    });
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const resolvedKelas = isGuru ? formatGuruRole(form.kelas) : form.kelas;
    try {
      if (editingNis) {
        await updateStudentByAdmin(editingNis, {
          nama: form.nama,
          kelas: resolvedKelas,
          targetBulanan: form.targetBulanan,
        });
        onNotify(
          `Data ${isGuru ? 'guru' : 'siswa'} ${form.nama.trim()} berhasil diperbarui.`,
          'success',
        );
      } else {
        await createStudentByAdmin({
          nis: form.nis,
          nama: form.nama,
          kelas: resolvedKelas,
          targetBulanan: form.targetBulanan,
        });
        onNotify(
          `${isGuru ? 'Guru' : 'Siswa'} baru ${form.nama.trim()} berhasil ditambahkan.`,
          'success',
        );
      }
      setFormOpen(false);
      setEditingNis(null);
      setForm(emptyForm);
    } catch (err) {
      onNotify(
        err instanceof Error
          ? err.message
          : `Gagal menyimpan data ${isGuru ? 'guru' : 'siswa'}.`,
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (student: StudentUser) => {
    try {
      await deleteStudentByAdmin(student.nis);
      setConfirmDeleteNis(null);
      onNotify(
        `Data ${isGuru ? 'guru' : 'siswa'} ${student.nama} telah dihapus.`,
        'success',
      );
    } catch (err) {
      onNotify(
        err instanceof Error
          ? err.message
          : `Gagal menghapus data ${isGuru ? 'guru' : 'siswa'}.`,
        'error',
      );
    }
  };

  const handleExportCsv = () => {
    if (filteredStudents.length === 0) {
      onNotify(
        `Tidak ada data ${isGuru ? 'guru' : 'siswa'} untuk diekspor.`,
        'info',
      );
      return;
    }
    exportStudentsToCsv(filteredStudents, mode);
    onNotify(
      `${filteredStudents.length} data ${isGuru ? 'guru' : 'siswa'} berhasil diekspor ke CSV.`,
      'success',
    );
  };

  const handleDownloadTemplate = () => {
    downloadStudentTemplateCsv(mode);
    onNotify(
      `Template CSV ${isGuru ? 'guru' : 'siswa'} berhasil diunduh.`,
      'success',
    );
  };

  const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      const parsed = parseStudentsCsv(content, mode);
      if (parsed.length === 0) {
        onNotify(
          `File CSV kosong atau tidak memiliki baris data ${isGuru ? 'guru' : 'siswa'}.`,
          'error',
        );
        return;
      }
      setImportFileName(file.name);
      setOverwriteExisting(false);
      setImportRows(parsed);
    };
    reader.onerror = () => {
      onNotify('Gagal membaca file CSV.', 'error');
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleConfirmImport = async () => {
    if (!importRows) return;
    const validRows = importRows.filter((r) => !r.error);
    if (validRows.length === 0) {
      onNotify('Tidak ada baris data valid untuk diimpor.', 'error');
      return;
    }

    setImporting(true);
    try {
      const result = await importStudentsBatch(
        validRows,
        existingNisSet,
        overwriteExisting,
      );
      setImportRows(null);
      setImportFileName('');
      const parts = [`${result.created} ditambahkan`];
      if (result.updated > 0) parts.push(`${result.updated} diperbarui`);
      if (result.skipped > 0) parts.push(`${result.skipped} dilewati`);
      onNotify(`Import selesai: ${parts.join(', ')}.`, 'success');
    } catch (err) {
      onNotify(
        err instanceof Error
          ? err.message
          : `Gagal mengimpor data ${isGuru ? 'guru' : 'siswa'}.`,
        'error',
      );
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Hidden CSV file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.txt,text/csv"
        onChange={handleImportFileChange}
        className="hidden"
        aria-hidden="true"
      />

      {/* Toolbar: Search, Class Filter, Import/Export & Add Button */}
      <div
        className="rounded-3xl border p-4 sm:p-5 space-y-3"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4"
                style={{ color: 'var(--text-muted)' }}
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  isGuru
                    ? 'Cari NIP / ID Guru, nama, atau mapel...'
                    : 'Cari NIS/NISN, nama, atau kelas...'
                }
                aria-label={isGuru ? 'Cari guru' : 'Cari siswa'}
                className="w-full min-h-[42px] rounded-xl border pl-10 pr-9 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Hapus pencarian"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-lg"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              aria-label={isGuru ? 'Filter mapel atau jabatan' : 'Filter kelas siswa'}
              className="min-h-[42px] rounded-xl border px-3 text-xs font-medium outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              <option value="Semua">
                {isGuru ? 'Semua Mapel / Jabatan' : 'Semua Kelas'}
              </option>
              {roleOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
            <span
              className="text-xs font-mono-num"
              style={{ color: 'var(--text-muted)' }}
            >
              {filteredStudents.length}/{students.length}{' '}
              {isGuru ? 'guru' : 'siswa'}
            </span>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-text)',
              }}
            >
              <UserPlus className="h-4 w-4" />
              <span>{isGuru ? 'Tambah Guru' : 'Tambah Siswa'}</span>
            </button>
          </div>
        </div>

        {/* Export / Import CSV Actions */}
        <div
          className="pt-3 border-t flex flex-wrap items-center gap-2"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-medium transition-colors"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Template CSV</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-medium transition-colors"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Import CSV</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-medium transition-colors"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Students Table / List */}
      <section
        className="rounded-3xl border overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        {loading ? (
          <div className="p-8 space-y-3 animate-pulse">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-12 rounded-xl"
                style={{ backgroundColor: 'var(--bg-subtle)' }}
              />
            ))}
          </div>
        ) : loadError ? (
          <div className="p-8 text-center">
            <p
              className="text-sm font-medium max-w-md mx-auto"
              style={{ color: 'var(--danger)' }}
            >
              {loadError}
            </p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-10 text-center">
            <div
              className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
              }}
            >
              <Users className="h-5 w-5" />
            </div>
            <p className="text-sm font-semibold mb-1">
              {students.length === 0
                ? isGuru
                  ? 'Belum ada guru terdaftar'
                  : 'Belum ada siswa terdaftar'
                : isGuru
                  ? 'Guru tidak ditemukan'
                  : 'Siswa tidak ditemukan'}
            </p>
            <p
              className="text-xs mb-5 max-w-sm mx-auto"
              style={{ color: 'var(--text-muted)' }}
            >
              {students.length === 0
                ? isGuru
                  ? 'Tambahkan NIP/ID Guru satu per satu atau import sekaligus menggunakan file CSV Excel.'
                  : 'Tambahkan siswa satu per satu atau import sekaligus menggunakan file CSV Excel.'
                : `Coba ubah kata kunci pencarian atau filter ${isGuru ? 'mapel/jabatan' : 'kelas'}.`}
            </p>
            {students.length === 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <Upload className="h-4 w-4" />
                  Import CSV
                </button>
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl px-5 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-text)',
                  }}
                >
                  <UserPlus className="h-4 w-4" />
                  {isGuru ? 'Tambah Guru Pertama' : 'Tambah Siswa Pertama'}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div
            className="divide-y"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            {/* Desktop column header */}
            <div
              className="hidden sm:grid sm:grid-cols-12 gap-4 px-6 py-3 text-[11px] font-semibold"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                color: 'var(--text-muted)',
              }}
            >
              <span className="col-span-2">
                {isGuru ? 'NIP / ID Guru' : 'NIS / NISN'}
              </span>
              <span className="col-span-4">Nama Lengkap</span>
              <span className="col-span-2">
                {isGuru ? 'Mapel / Jabatan' : 'Kelas'}
              </span>
              <span className="col-span-1 text-right">Target</span>
              <span className="col-span-3 text-right">Aksi</span>
            </div>

            {filteredStudents.map((student) => (
              <div
                key={student.nis}
                className="flex flex-col sm:grid sm:grid-cols-12 sm:items-center gap-3 sm:gap-4 p-4 sm:px-6"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <div className="sm:col-span-2 min-w-0">
                  <p className="font-mono-num text-sm font-medium truncate">
                    {student.nis}
                  </p>
                  <p
                    className="sm:hidden text-sm font-semibold mt-0.5 truncate"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {student.nama}
                  </p>
                  <p
                    className="sm:hidden text-xs mt-0.5"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {student.kelas} · Target {student.targetBulanan} buku/bln
                  </p>
                </div>

                <div className="hidden sm:block sm:col-span-4 min-w-0">
                  <p className="text-sm font-semibold truncate">
                    {student.nama}
                  </p>
                </div>

                <div className="hidden sm:block sm:col-span-2 min-w-0">
                  <p
                    className="text-xs font-medium truncate"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {student.kelas}
                  </p>
                </div>

                <div className="hidden sm:block sm:col-span-1 text-right">
                  <span
                    className="text-xs font-mono-num"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {student.targetBulanan}/bln
                  </span>
                </div>

                <div className="sm:col-span-3 flex items-center sm:justify-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setCardStudent(student)}
                    aria-label={`Kartu Anggota ${student.nama}`}
                    title="Kartu Anggota Digital"
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--accent)',
                    }}
                  >
                    <CreditCard className="h-4 w-4" />
                    <span className="hidden lg:inline">Kartu</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditModal(student)}
                    aria-label={`Edit ${student.nama}`}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border transition-colors"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>

                  {confirmDeleteNis === student.nis ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDelete(student)}
                        className="min-h-[40px] rounded-xl px-3 text-xs font-semibold text-white"
                        style={{ backgroundColor: 'var(--danger)' }}
                      >
                        Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteNis(null)}
                        className="min-h-[40px] rounded-xl border px-3 text-xs font-medium"
                        style={{
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteNis(student.nis)}
                      aria-label={`Hapus ${student.nama}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border transition-colors"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--danger)',
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Modal Tambah / Edit Siswa */}
      {formOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={
              editingNis
                ? isGuru
                  ? 'Edit Data Guru'
                  : 'Edit Data Siswa'
                : isGuru
                  ? 'Tambah Guru Baru'
                  : 'Tambah Siswa Baru'
            }
            className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm sm:p-6"
            onClick={() => setFormOpen(false)}
          >
            <div
              className="animate-enter relative flex w-full max-w-lg max-h-[90dvh] flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border shadow-2xl"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="relative shrink-0 border-b px-6 pt-6 pb-4 pr-14 sm:px-7"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  aria-label="Tutup form"
                  className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <X className="h-4 w-4" />
                </button>

                <h2 className="text-lg font-bold">
                  {editingNis
                    ? isGuru
                      ? 'Edit Data Guru'
                      : 'Edit Data Siswa'
                    : isGuru
                      ? 'Tambah Guru Baru'
                      : 'Tambah Siswa Baru'}
                </h2>
                <p
                  className="mt-1 text-xs"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {editingNis
                    ? `${isGuru ? 'NIP / ID Guru' : 'NIS / NISN'} menjadi identitas tetap dan tidak dapat diubah.`
                    : isGuru
                      ? 'Daftarkan NIP, NUPTK, atau kode ID guru (angka 4–20 digit) beserta mapel/jabatannya.'
                      : 'Masukkan identitas siswa sesuai data sekolah.'}
                </p>
              </div>

              <form
                onSubmit={handleSave}
                className="flex flex-1 min-h-0 flex-col"
              >
                <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-5 sm:px-7 space-y-4">
                  <div>
                    <label
                      htmlFor="admin-student-nis"
                      className="block text-xs font-semibold mb-1.5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {isGuru ? 'NIP / NUPTK / ID Guru' : 'NIS / NISN'}{' '}
                      <span style={{ color: 'var(--danger)' }}>*</span>
                    </label>
                    <input
                      id="admin-student-nis"
                      type="text"
                      inputMode="numeric"
                      required
                      disabled={Boolean(editingNis)}
                      placeholder={
                        isGuru
                          ? 'Contoh: 198501012010011001 (4–20 digit angka)'
                          : 'Contoh: 202601045 (4–20 digit angka)'
                      }
                      value={form.nis}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          nis: e.target.value.replace(/\D/g, '').slice(0, 20),
                        })
                      }
                      className="w-full min-h-[44px] rounded-xl border px-3.5 text-sm font-mono-num outline-none disabled:opacity-65"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-student-nama"
                      className="block text-xs font-semibold mb-1.5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {isGuru ? 'Nama Lengkap (beserta gelar)' : 'Nama Lengkap'}{' '}
                      <span style={{ color: 'var(--danger)' }}>*</span>
                    </label>
                    <input
                      id="admin-student-nama"
                      type="text"
                      required
                      maxLength={100}
                      placeholder={
                        isGuru
                          ? 'Contoh: Raffri Setiawan, S.Pd.'
                          : 'Contoh: Ahmad Fauzan'
                      }
                      value={form.nama}
                      onChange={(e) =>
                        setForm({ ...form, nama: e.target.value })
                      }
                      className="w-full min-h-[44px] rounded-xl border px-3.5 text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="admin-student-kelas"
                        className="block text-xs font-semibold mb-1.5"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {isGuru ? 'Mapel / Jabatan' : 'Kelas'}{' '}
                        <span style={{ color: 'var(--danger)' }}>*</span>
                      </label>
                      <select
                        id="admin-student-kelas"
                        value={form.kelas}
                        onChange={(e) =>
                          setForm({ ...form, kelas: e.target.value })
                        }
                        className="w-full min-h-[44px] rounded-xl border px-3 text-sm outline-none"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-hairline)',
                        }}
                      >
                        {roleOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="admin-student-target"
                        className="block text-xs font-semibold mb-1.5"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        Target Baca / Bulan
                      </label>
                      <input
                        id="admin-student-target"
                        type="number"
                        min={1}
                        max={100}
                        value={form.targetBulanan}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            targetBulanan: Number(e.target.value) || 10,
                          })
                        }
                        className="w-full min-h-[44px] rounded-xl border px-3.5 text-sm font-mono-num outline-none"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-hairline)',
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div
                  className="shrink-0 border-t px-6 py-4 sm:px-7 pb-safe flex items-center justify-end gap-2"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setFormOpen(false)}
                    className="min-h-[44px] rounded-xl border px-4 text-xs font-semibold"
                    style={{
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="min-h-[44px] rounded-xl px-5 text-xs font-semibold transition-opacity hover:opacity-90 disabled:opacity-60"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-text)',
                    }}
                  >
                    {saving
                      ? 'Menyimpan...'
                      : editingNis
                        ? 'Simpan Perubahan'
                        : isGuru
                          ? 'Tambahkan Guru'
                          : 'Tambahkan Siswa'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {/* Modal Pratinjau Import CSV */}
      {importRows &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Pratinjau Import Siswa"
            className="fixed inset-0 z-[82] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm sm:p-6"
            onClick={() => setImportRows(null)}
          >
            <div
              className="animate-enter relative flex w-full max-w-2xl max-h-[90dvh] flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border shadow-2xl"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="relative shrink-0 border-b px-6 pt-5 pb-4 pr-14"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <button
                  type="button"
                  onClick={() => setImportRows(null)}
                  aria-label="Tutup pratinjau import"
                  className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <X className="h-4 w-4" />
                </button>
                <h2 className="text-base font-bold">Pratinjau Import CSV</h2>
                <p
                  className="mt-1 text-xs font-mono-num"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {importFileName} · {importSummary.valid} valid ·{' '}
                  {importSummary.duplicates} {isGuru ? 'ID' : 'NIS'} sudah ada ·{' '}
                  {importSummary.invalid} bermasalah
                </p>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
                {importRows.slice(0, 100).map((row) => {
                  const isDup = !row.error && existingNisSet.has(row.nis);
                  return (
                    <div
                      key={`${row.rowNumber}-${row.nis}`}
                      className="flex items-center justify-between gap-3 px-6 py-3 text-xs"
                      style={{ borderColor: 'var(--border-hairline)' }}
                    >
                      <div className="min-w-0">
                        <p className="font-semibold truncate">
                          <span className="font-mono-num mr-2" style={{ color: 'var(--text-muted)' }}>
                            #{row.rowNumber}
                          </span>
                          {row.nama || '(Kosong)'}
                        </p>
                        <p
                          className="font-mono-num mt-0.5"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {isGuru ? 'NIP/ID' : 'NIS'} {row.nis || '-'} ·{' '}
                          {row.kelas || '-'} · Target {row.targetBulanan}
                        </p>
                      </div>
                      <span
                        className="shrink-0 font-medium"
                        style={{
                          color: row.error
                            ? 'var(--danger)'
                            : isDup
                              ? 'var(--warning)'
                              : 'var(--success)',
                        }}
                      >
                        {row.error
                          ? row.error
                          : isDup
                            ? overwriteExisting
                              ? 'Akan diperbarui'
                              : 'Dilewati'
                            : 'Baru'}
                      </span>
                    </div>
                  );
                })}
                {importRows.length > 100 && (
                  <p
                    className="px-6 py-3 text-xs text-center"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Menampilkan 100 baris pertama dari total {importRows.length}{' '}
                    baris.
                  </p>
                )}
              </div>

              <div
                className="shrink-0 border-t px-6 py-4 pb-safe flex flex-wrap items-center justify-between gap-3"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={overwriteExisting}
                    onChange={(e) => setOverwriteExisting(e.target.checked)}
                    className="h-4 w-4 rounded accent-blue-700"
                  />
                  Perbarui data jika {isGuru ? 'ID/NIP' : 'NIS'} sudah ada
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setImportRows(null)}
                    className="min-h-[42px] rounded-xl border px-4 text-xs font-semibold"
                    style={{
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={importing || importSummary.valid === 0}
                    onClick={handleConfirmImport}
                    className="min-h-[42px] rounded-xl px-5 text-xs font-semibold transition-opacity hover:opacity-90 disabled:opacity-60"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-text)',
                    }}
                  >
                    {importing
                      ? 'Mengimpor...'
                      : `Simpan ${importSummary.valid} ${isGuru ? 'Guru' : 'Siswa'}`}
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* Modal Kartu Anggota Digital CAKRAWALA */}
      <MemberCardModal
        student={cardStudent}
        onClose={() => setCardStudent(null)}
        onNotify={onNotify}
      />
    </div>
  );
};
