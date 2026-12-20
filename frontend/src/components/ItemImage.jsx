import { useState } from 'react';

/** Gambar iklan. Bila tidak ada atau gagal dimuat, tampil kotak Metro Store dengan judulnya. */
export function ItemImage({ src, title, className = '' }) {
  const [failedSrc, setFailedSrc] = useState('');

  if (!src || failedSrc === src) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[#eaf5ee] p-3 text-center">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#c2d6c8] bg-white text-sm font-extrabold text-[#156b34]">
          M
        </div>
        <span className="line-clamp-2 text-xs font-bold text-[#156b34]">
          {title}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={title}
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
}
