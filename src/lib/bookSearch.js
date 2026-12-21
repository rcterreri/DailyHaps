// Book search via the free Open Library API (no key, works from any static host).
const FIELDS = 'key,title,author_name,cover_i,number_of_pages_median';

export async function searchBooks(query, signal) {
  const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&fields=${FIELDS}&limit=8`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Search failed (${res.status})`);
  const { docs = [] } = await res.json();
  return docs.map(d => ({
    title: d.title,
    author: d.author_name?.[0] || '',
    totalPages: d.number_of_pages_median || 0,
    coverId: d.cover_i || null,
    olKey: d.key,
  }));
}

export function coverUrl(coverId, size = 'M') {
  return coverId ? `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg` : null;
}
