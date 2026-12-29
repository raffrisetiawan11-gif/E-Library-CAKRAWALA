import type { StudentUser } from '../types/library';

export interface ParsedStudentRow {
  rowNumber: number;
  nis: string;
  nama: string;
  kelas: string;
  targetBulanan: number;
  error?: string;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",;\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadBlob(content: string, filename: string): void {
  // UTF-8 BOM agar Excel / Google Sheets membaca karakter Indonesia dengan rapi
  const blob = new Blob([`\uFEFF${content}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export type MemberCsvMode = 'siswa' | 'guru';

/**
 * Unduh file template CSV kosong (berisi 2 contoh baris) untuk import siswa atau guru.
 */
export function downloadStudentTemplateCsv(mode: MemberCsvMode = 'siswa'): void {
  const isGuru = mode === 'guru';
  const rows = isGuru
    ? [
        ['NIP / ID Guru', 'Nama Lengkap', 'Mapel / Jabatan', 'Target Bulanan'],
        ['198501012010011001', 'Raffri Setiawan, S.Pd.', 'Matematika', '10'],
        ['199002152015032004', 'Siti Rahmawati, M.Pd.', 'IPA', '10'],
      ]
    : [
        ['NIS', 'Nama Lengkap', 'Kelas', 'Target Bulanan'],
        ['202601001', 'Ahmad Fauzan', 'Kelas 7A', '10'],
        ['202601002', 'Siti Aisyah Putri', 'Kelas 8B', '12'],
      ];
  const csv = rows.map((r) => r.map(escapeCsvCell).join(',')).join('\r\n');
  downloadBlob(
    csv,
    isGuru ? 'template-guru-cakrawala.csv' : 'template-siswa-cakrawala.csv',
  );
}

/**
 * Unduh daftar siswa atau guru terdaftar sebagai file CSV kompatibel Excel.
 */
export function exportStudentsToCsv(
  students: StudentUser[],
  mode: MemberCsvMode = 'siswa',
): void {
  const isGuru = mode === 'guru';
  const header = isGuru
    ? ['NIP / ID Guru', 'Nama Lengkap', 'Mapel / Jabatan', 'Target Bulanan']
    : ['NIS', 'Nama Lengkap', 'Kelas', 'Target Bulanan'];
  const lines = students.map((s) => {
    const roleCell = isGuru ? s.kelas.replace(/^Guru\s*[·\-:]\s*/i, '') : s.kelas;
    return [s.nis, s.nama, roleCell, s.targetBulanan ?? 10]
      .map(escapeCsvCell)
      .join(',');
  });
  const csv = [header.map(escapeCsvCell).join(','), ...lines].join('\r\n');
  const dateTag = new Date().toISOString().slice(0, 10);
  downloadBlob(
    csv,
    isGuru
      ? `data-guru-cakrawala-${dateTag}.csv`
      : `data-siswa-cakrawala-${dateTag}.csv`,
  );
}

function splitCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

/**
 * Parse file CSV siswa atau guru (mendukung pemisah koma ',', titik koma ';', maupun tab).
 */
export function parseStudentsCsv(
  rawText: string,
  mode: MemberCsvMode = 'siswa',
): ParsedStudentRow[] {
  const isGuru = mode === 'guru';
  const cleaned = rawText.replace(/^\uFEFF/, '');
  const lines = cleaned
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) return [];

  const firstLine = lines[0];
  const commaCount = (firstLine.match(/,/g) || []).length;
  const semiCount = (firstLine.match(/;/g) || []).length;
  const tabCount = (firstLine.match(/\t/g) || []).length;
  const delimiter =
    tabCount > commaCount && tabCount > semiCount
      ? '\t'
      : semiCount > commaCount
        ? ';'
        : ',';

  const firstCols = splitCsvLine(firstLine, delimiter).map((c) =>
    c.toLowerCase(),
  );
  const hasHeader =
    firstCols.some(
      (c) =>
        c.includes('nis') ||
        c.includes('nip') ||
        c.includes('nuptk') ||
        c.includes('id'),
    ) ||
    firstCols.some((c) => c.includes('nama')) ||
    firstCols.some(
      (c) =>
        c.includes('kelas') ||
        c.includes('mapel') ||
        c.includes('jabatan') ||
        c.includes('peran'),
    );

  const startIndex = hasHeader ? 1 : 0;

  let nisIdx = 0;
  let namaIdx = 1;
  let kelasIdx = 2;
  let targetIdx = 3;

  if (hasHeader) {
    const foundId = firstCols.findIndex(
      (c) =>
        c.includes('nip') ||
        c.includes('nuptk') ||
        c.includes('nis') ||
        c.includes('id'),
    );
    const foundNama = firstCols.findIndex((c) => c.includes('nama'));
    const foundKelas = firstCols.findIndex(
      (c) =>
        c.includes('mapel') ||
        c.includes('jabatan') ||
        c.includes('peran') ||
        c.includes('kelas'),
    );
    const foundTarget = firstCols.findIndex((c) => c.includes('target'));
    if (foundId >= 0) nisIdx = foundId;
    if (foundNama >= 0) namaIdx = foundNama;
    if (foundKelas >= 0) kelasIdx = foundKelas;
    if (foundTarget >= 0) targetIdx = foundTarget;
  }

  const parsed: ParsedStudentRow[] = [];

  for (let i = startIndex; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i], delimiter);
    const rawNis = (cols[nisIdx] ?? '').replace(/\D/g, '').trim();
    const rawNama = (cols[namaIdx] ?? '').trim().slice(0, 100);
    const rawRoleInput = (cols[kelasIdx] ?? '').trim();
    const normalizedKelas = isGuru
      ? rawRoleInput
        ? rawRoleInput.toLowerCase().startsWith('guru')
          ? rawRoleInput.slice(0, 40)
          : `Guru · ${rawRoleInput}`.slice(0, 40)
        : ''
      : rawRoleInput.slice(0, 40);

    const rawTargetNum = Number(
      (cols[targetIdx] ?? '').replace(/[^\d]/g, '') || '10',
    );
    const targetBulanan = Math.min(
      100,
      Math.max(1, Number.isFinite(rawTargetNum) ? rawTargetNum : 10),
    );

    const errors: string[] = [];
    if (!/^[0-9]{4,20}$/.test(rawNis)) {
      errors.push(
        isGuru ? 'NIP/ID harus 4–20 digit angka' : 'NIS harus 4–20 digit angka',
      );
    }
    if (rawNama.length < 2) {
      errors.push('Nama minimal 2 huruf');
    }
    if (normalizedKelas.length < 2) {
      errors.push(isGuru ? 'Mapel/Jabatan wajib diisi' : 'Kelas wajib diisi');
    }

    parsed.push({
      rowNumber: i + 1,
      nis: rawNis,
      nama: rawNama,
      kelas: normalizedKelas,
      targetBulanan,
      error: errors.length > 0 ? errors.join(', ') : undefined,
    });
  }

  return parsed;
}
