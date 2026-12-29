import QRCode from 'qrcode';
import { APP_NAME, APP_SUBTITLE, isTeacherRole } from '../constants/library';
import type { StudentUser } from '../types/library';

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Gambar Kartu Anggota Perpustakaan Digital E-Library CAKRAWALA (SMP Negeri 4 Sukowono)
 * resolusi tinggi (CR80 1012×638) lalu unduh langsung sebagai PNG.
 */
export async function downloadMemberCardPng(
  student: StudentUser,
): Promise<void> {
  const width = 1012;
  const height = 638;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas tidak didukung di perangkat ini.');

  // Latar belakang gradien biru dongker elegan
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#0F172A');
  grad.addColorStop(0.6, '#172554');
  grad.addColorStop(1, '#1E3A8A');
  roundRect(ctx, 0, 0, width, height, 36);
  ctx.fillStyle = grad;
  ctx.fill();

  // Lingkaran dekoratif halus di sisi kanan
  ctx.save();
  ctx.beginPath();
  ctx.arc(880, 120, 260, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.14)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(880, 120, 180, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Garis bingkai tipis dalam
  roundRect(ctx, 28, 28, width - 56, height - 56, 24);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const isGuru = isTeacherRole(student.kelas);

  // Header identitas sekolah
  ctx.fillStyle = '#93C5FD';
  ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    isGuru
      ? `KARTU ANGGOTA GURU · ${APP_SUBTITLE.toUpperCase()}`
      : `KARTU ANGGOTA · ${APP_SUBTITLE.toUpperCase()}`,
    64,
    92,
    width - 128,
  );

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 40px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(APP_NAME, 64, 144);

  // Garis pembatas horizontal
  ctx.fillStyle = 'rgba(147, 197, 253, 0.4)';
  ctx.fillRect(64, 174, width - 128, 2);

  // Nama siswa
  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('NAMA ANGGOTA', 64, 244);

  ctx.fillStyle = '#FFFFFF';
  const maxNameWidth = 560;
  let fontSize = 44;
  ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  while (ctx.measureText(student.nama).width > maxNameWidth && fontSize > 26) {
    fontSize -= 2;
    ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  }
  ctx.fillText(student.nama, 64, 298, maxNameWidth);

  // NIS / NIP
  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(isGuru ? 'NIP / ID GURU' : 'NIS / NISN', 64, 382);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '600 32px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(student.nis, 64, 424);

  // Kelas / Jabatan & Status
  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(isGuru ? 'JABATAN / MAPEL' : 'KELAS', 64, 496);
  ctx.fillText('STATUS', 320, 496);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(student.kelas, 64, 536);

  ctx.fillStyle = '#6EE7B7';
  ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(isGuru ? 'Anggota Guru' : 'Anggota Aktif', 320, 536);

  // QR Code card kanan
  const qrSize = 236;
  const qrX = width - 64 - qrSize;
  const qrY = 236;
  roundRect(ctx, qrX - 18, qrY - 18, qrSize + 36, qrSize + 72, 22);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  const qrValue = `CAKRAWALA|${isGuru ? 'NIP' : 'NIS'}:${student.nis}|NAMA:${student.nama}|KELAS:${student.kelas}`;
  const qrDataUrl = await QRCode.toDataURL(qrValue, {
    width: qrSize * 2,
    margin: 1,
    color: { dark: '#0F172A', light: '#FFFFFF' },
  });
  const qrImg = await loadImage(qrDataUrl);
  ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);

  ctx.fillStyle = '#475569';
  ctx.textAlign = 'center';
  ctx.font = '600 16px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText('SCAN IDENTITAS', qrX + qrSize / 2, qrY + qrSize + 32);

  // Download PNG
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = isGuru
    ? `kartu-anggota-guru-cakrawala-${student.nis}.png`
    : `kartu-anggota-cakrawala-${student.nis}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
