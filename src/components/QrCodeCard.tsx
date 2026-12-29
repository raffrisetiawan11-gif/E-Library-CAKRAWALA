import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeCardProps {
  value: string;
  size?: number;
}

export const QrCodeCard: React.FC<QrCodeCardProps> = ({ value, size = 104 }) => {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 1,
      color: {
        dark: '#0F172A',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (!cancelled) setDataUrl(url);
      })
      .catch((err) => console.error('QR generation failed:', err));

    return () => {
      cancelled = true;
    };
  }, [value, size]);

  return (
    <div
      className="flex items-center justify-center rounded-xl bg-white p-2 border border-slate-200 shrink-0"
      style={{ width: size, height: size }}
    >
      {dataUrl ? (
        <img
          src={dataUrl}
          alt="Kode QR Kartu Anggota"
          className="h-full w-full object-contain"
        />
      ) : (
        <div className="h-full w-full animate-pulse rounded bg-slate-100" />
      )}
    </div>
  );
};
