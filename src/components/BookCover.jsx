import { useState } from 'react';
import { coverUrl } from '../lib/bookSearch.js';

const SPINES = ['#3B4A6B', '#6B3B4A', '#3B6B57', '#6B5A3B', '#4A3B6B', '#2F5E66'];

// Cover art from Open Library, or a colored placeholder if there is none
// (or it can't load, e.g. offline before it was ever cached).
export default function BookCover({ book, width = 64 }) {
  const [failed, setFailed] = useState(false);
  const url = coverUrl(book.coverId);
  const height = Math.round(width * 1.5);
  const bg = SPINES[(book.title || '').length % SPINES.length];
  return url && !failed ? (
    <img className="cover" src={url} alt="" width={width} height={height} loading="lazy" onError={() => setFailed(true)} />
  ) : (
    <div className="cover placeholder" style={{ width, height, background: bg, fontSize: Math.max(8, width / 8) }}>
      <span>{book.title}</span>
    </div>
  );
}
