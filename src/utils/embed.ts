export type EmbedKind = 'gdrive' | 'youtube' | 'pdf' | 'web' | 'invalid';

export interface SmartEmbedResult {
  embedUrl: string;
  liteEmbedUrl?: string;
  downloadUrl?: string;
  originalUrl: string;
  kind: EmbedKind;
  label: string;
}

/**
 * Ambil ID file dari berbagai format tautan Google Drive.
 */
export function extractGoogleDriveFileId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (
      !host.includes('drive.google.com') &&
      !host.includes('docs.google.com') &&
      !host.includes('lh3.googleusercontent.com')
    ) {
      return null;
    }
    const fileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    const dMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);
    const idParam = parsed.searchParams.get('id');
    const candidate = fileMatch?.[1] || dMatch?.[1] || idParam || '';
    return /^[a-zA-Z0-9_-]{10,}$/.test(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

/**
 * Ubah tautan sampul (termasuk link Google Drive) menjadi daftar kandidat URL gambar langsung.
 */
export function getCoverImageCandidates(rawUrl?: string): string[] {
  const trimmed = (rawUrl ?? '').trim();
  if (!trimmed) return [];

  // Aset lokal bawaan aplikasi
  if (trimmed.startsWith('/src/assets/images/')) {
    return [trimmed];
  }

  if (!isSafeHttpUrl(trimmed)) return [];

  const driveId = extractGoogleDriveFileId(trimmed);
  if (driveId) {
    return [
      `https://drive.google.com/thumbnail?id=${driveId}&sz=w600`,
      `https://lh3.googleusercontent.com/d/${driveId}=w600`,
      `https://drive.google.com/uc?export=view&id=${driveId}`,
    ];
  }

  return [trimmed];
}

/**
 * Validasi protokol aman (hanya http:// atau https://).
 */
export function isSafeHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Smart Embed Converter:
 * - Google Drive: /file/d/{id}/view... atau /open?id={id} -> /preview
 * - Google Docs/Slides/Sheets: /edit... -> /preview
 * - YouTube: watch?v=, youtu.be/, shorts/, embed/ -> https://www.youtube.com/embed/{id}?rel=0
 * - PDF langsung / situs lain -> tampilkan apa adanya + tombol Buka di Tab Baru
 */
export function convertToSmartEmbed(rawUrl: string): SmartEmbedResult {
  const originalUrl = rawUrl.trim();

  if (!isSafeHttpUrl(originalUrl)) {
    return {
      embedUrl: '',
      originalUrl: '',
      kind: 'invalid',
      label: 'Tautan tidak valid',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(originalUrl);
  } catch {
    return {
      embedUrl: '',
      originalUrl: '',
      kind: 'invalid',
      label: 'Tautan tidak valid',
    };
  }

  const host = parsed.hostname.toLowerCase();

  // 1. Google Drive file links
  if (host.includes('drive.google.com')) {
    const fileMatch = originalUrl.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    const idParam = parsed.searchParams.get('id');
    const fileId = fileMatch?.[1] || idParam;

    if (fileId) {
      return {
        embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
        downloadUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
        originalUrl,
        kind: 'gdrive',
        label: 'Google Drive (Preview)',
      };
    }

    if (originalUrl.includes('/view')) {
      return {
        embedUrl: originalUrl.replace(/\/view(\?.*)?$/i, '/preview'),
        originalUrl,
        kind: 'gdrive',
        label: 'Google Drive (Preview)',
      };
    }
  }

  // 2. Google Docs / Slides / Sheets links
  if (host.includes('docs.google.com')) {
    const docPreview = originalUrl
      .replace(/\/edit(\?.*|#.*)?$/i, '/preview')
      .replace(/\/view(\?.*|#.*)?$/i, '/preview');
    return {
      embedUrl: docPreview,
      originalUrl,
      kind: 'gdrive',
      label: 'Google Docs (Preview)',
    };
  }

  // 3. YouTube links
  if (
    host === 'youtu.be' ||
    host.includes('youtube.com') ||
    host.includes('youtube-nocookie.com')
  ) {
    let videoId = '';

    if (host === 'youtu.be') {
      videoId = parsed.pathname.replace(/^\//, '').split('/')[0] || '';
    } else if (parsed.pathname.startsWith('/embed/')) {
      videoId = parsed.pathname.replace('/embed/', '').split('/')[0] || '';
    } else if (parsed.pathname.startsWith('/shorts/')) {
      videoId = parsed.pathname.replace('/shorts/', '').split('/')[0] || '';
    } else if (parsed.pathname.startsWith('/live/')) {
      videoId = parsed.pathname.replace('/live/', '').split('/')[0] || '';
    } else {
      videoId = parsed.searchParams.get('v') || '';
    }

    if (/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      return {
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1`,
        originalUrl,
        kind: 'youtube',
        label: 'YouTube Embed',
      };
    }
  }

  // 4. Direct PDF links (with lightweight Google Docs Viewer option for mobile)
  if (/\.pdf(\?.*|#.*)?$/i.test(originalUrl)) {
    return {
      embedUrl: originalUrl,
      liteEmbedUrl: `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(originalUrl)}`,
      downloadUrl: originalUrl,
      originalUrl,
      kind: 'pdf',
      label: 'Dokumen PDF Langsung',
    };
  }

  // 5. Generic web embed
  return {
    embedUrl: originalUrl,
    originalUrl,
    kind: 'web',
    label: 'Tautan Web Eksternal',
  };
}
