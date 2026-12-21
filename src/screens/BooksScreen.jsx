import { useEffect, useState } from 'react';
import { useApp } from '../store/AppState.jsx';
import { searchBooks } from '../lib/bookSearch.js';
import BookCover from '../components/BookCover.jsx';
import Icon from '../components/Icon.jsx';
import Sheet from '../components/Sheet.jsx';

export default function BooksScreen() {
  const { books } = useApp();
  const [adding, setAdding] = useState(false);
  const [current, ...others] = books.reading;
  const year = new Date().getFullYear();
  const finishedThisYear = books.finished.filter(b => b.finishedAt?.startsWith(String(year))).length;

  return (
    <div className="screen">
      <header className="screen-head">
        <div>
          <div className="eyebrow">Library</div>
          <h1>Books</h1>
        </div>
        <button className="icon-btn filled" onClick={() => setAdding(true)} aria-label="Add book"><Icon name="plus" /></button>
      </header>

      <h2 className="section-title">Currently reading</h2>
      {current ? <CurrentBook book={current} /> : (
        <button className="empty card" onClick={() => setAdding(true)}>
          <Icon name="book" size={28} color="var(--muted)" />
          <span>Add the book you're reading</span>
          <span className="muted small">Pages you log on Today move its bookmark.</span>
        </button>
      )}

      {others.length > 0 && (
        <>
          <h2 className="section-title">Also reading</h2>
          {others.map(b => <OtherBook key={b.id} book={b} />)}
        </>
      )}

      <h2 className="section-title">
        Finished <span className="muted">· {finishedThisYear} in {year}</span>
      </h2>
      {books.finished.length === 0 ? (
        <p className="muted small pad">Finished books will show up here.</p>
      ) : (
        <div className="shelf">
          {books.finished.map(b => (
            <div key={b.id} className="shelf-book">
              <BookCover book={b} width={72} />
              <span className="shelf-title">{b.title}</span>
              <span className="muted tiny">{new Date(b.finishedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            </div>
          ))}
        </div>
      )}

      {adding && <AddBookSheet onClose={() => setAdding(false)} />}
    </div>
  );
}

function CurrentBook({ book }) {
  const { setBookPage, finishBook, removeBook } = useApp();
  const [page, setPage] = useState(String(book.currentPage));
  useEffect(() => setPage(String(book.currentPage)), [book.currentPage]);
  const pct = book.totalPages ? Math.min(1, book.currentPage / book.totalPages) : 0;
  const left = book.totalPages ? Math.max(0, book.totalPages - book.currentPage) : null;

  return (
    <div className="card current-book">
      <div className="cb-top">
        <BookCover book={book} width={88} />
        <div className="cb-info">
          <div className="cb-title">{book.title}</div>
          {book.author && <div className="muted">{book.author}</div>}
          <div className="cb-stats">
            <div><b>{Math.round(pct * 100)}%</b><span className="muted tiny">done</span></div>
            {left != null && <div><b>{left}</b><span className="muted tiny">pages left</span></div>}
            {left != null && <div><b>{Math.ceil(left / 20)}</b><span className="muted tiny">days @ 20/day</span></div>}
          </div>
        </div>
      </div>
      <div className="bar"><div className="bar-fill" style={{ width: `${pct * 100}%`, background: '#F0A35E' }} /></div>
      <div className="cb-actions">
        <label className="page-field">
          <span className="muted small">On page</span>
          <input type="number" inputMode="numeric" value={page}
                 onChange={e => setPage(e.target.value)}
                 onBlur={() => setBookPage(book.id, page)}
                 onKeyDown={e => e.key === 'Enter' && e.currentTarget.blur()} />
          {book.totalPages > 0 && <span className="muted small">of {book.totalPages}</span>}
        </label>
        <button className="btn" onClick={() => finishBook(book.id)}><Icon name="trophy" size={16} /> Finished</button>
      </div>
      <button className="note-link danger" onClick={() => confirm(`Remove "${book.title}"?`) && removeBook(book.id)}>Remove</button>
    </div>
  );
}

function OtherBook({ book }) {
  const { makeCurrent } = useApp();
  return (
    <div className="card other-book">
      <BookCover book={book} width={40} />
      <div className="ob-info">
        <div className="ob-title">{book.title}</div>
        <div className="muted small">p. {book.currentPage}{book.totalPages ? ` / ${book.totalPages}` : ''}</div>
      </div>
      <button className="chip small" onClick={() => makeCurrent(book.id)}>Make current</button>
    </div>
  );
}

function AddBookSheet({ onClose }) {
  const { addBook } = useApp();
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState('idle');
  const [manual, setManual] = useState(false);
  const [form, setForm] = useState({ title: '', author: '', totalPages: '' });

  useEffect(() => {
    if (q.trim().length < 2) { setResults([]); setStatus('idle'); return; }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setStatus('loading');
      try { setResults(await searchBooks(q.trim(), ctrl.signal)); setStatus('done'); }
      catch (e) { if (e.name !== 'AbortError') setStatus('error'); }
    }, 350);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [q]);

  const pick = b => { addBook(b); onClose(); };

  return (
    <Sheet title="Add a book" onClose={onClose}>
      {!manual ? (
        <>
          <div className="search">
            <Icon name="search" size={18} color="var(--muted)" />
            <input autoFocus placeholder="Search title or author" value={q} onChange={e => setQ(e.target.value)} />
          </div>
          <div className="results">
            {status === 'loading' && <p className="muted small pad">Searching…</p>}
            {status === 'error' && <p className="muted small pad">Couldn't reach the book catalog. Add it manually below.</p>}
            {status === 'done' && results.length === 0 && <p className="muted small pad">No matches.</p>}
            {results.map(b => (
              <button key={b.olKey} className="result" onClick={() => pick(b)}>
                <BookCover book={b} width={40} />
                <span className="ob-info">
                  <span className="ob-title">{b.title}</span>
                  <span className="muted small">{b.author}{b.totalPages ? ` · ${b.totalPages} pages` : ''}</span>
                </span>
              </button>
            ))}
          </div>
          <button className="note-link" onClick={() => setManual(true)}>Enter it manually instead</button>
        </>
      ) : (
        <form className="manual" onSubmit={e => {
          e.preventDefault();
          if (form.title.trim()) pick({ ...form, title: form.title.trim(), totalPages: Number(form.totalPages) || 0 });
        }}>
          <input placeholder="Title" autoFocus value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
          <input placeholder="Author" value={form.author} onChange={e => setForm({ ...form, author: e.target.value })} />
          <input placeholder="Total pages" type="number" inputMode="numeric" value={form.totalPages}
                 onChange={e => setForm({ ...form, totalPages: e.target.value })} />
          <button className="btn primary" type="submit">Add book</button>
          <button type="button" className="note-link" onClick={() => setManual(false)}>Back to search</button>
        </form>
      )}
    </Sheet>
  );
}
