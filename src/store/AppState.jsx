import { createContext, useContext, useMemo } from 'react';
import { usePersistentState } from './usePersistentState.js';

// All app data, persisted on-device under one localStorage key.
//
//   days:  { 'YYYY-MM-DD': { water: 64, reading: 20, bible: true, notes: { bible: 'John 3' } } }
//   books: { reading: [Book], finished: [Book] }
//   Book:  { id, title, author, totalPages, currentPage, coverId, startedAt, finishedAt }

const STORAGE_KEY = 'dailyhaps:v1';
const INITIAL = { days: {}, books: { reading: [], finished: [] } };

const Ctx = createContext(null);

export function AppStateProvider({ children }) {
  const [state, setState] = usePersistentState(STORAGE_KEY, INITIAL);

  const actions = useMemo(() => {
    const patchDay = (key, fn) => setState(s => {
      const day = s.days[key] || {};
      return { ...s, days: { ...s.days, [key]: fn(day) } };
    });

    const patchBook = (id, fn) => setState(s => ({
      ...s,
      books: { ...s.books, reading: s.books.reading.map(b => (b.id === id ? fn(b) : b)) },
    }));

    return {
      toggleGoal: (key, goalId) => patchDay(key, d => ({ ...d, [goalId]: !d[goalId] })),

      setNote: (key, goalId, text) =>
        patchDay(key, d => ({ ...d, notes: { ...(d.notes || {}), [goalId]: text } })),

      // Change a count goal by `delta`. Reading pages also move the bookmark
      // of the book you're currently reading.
      addToGoal: (key, goal, delta) => setState(s => {
        const day = s.days[key] || {};
        const prev = day[goal.id] || 0;
        const next = Math.max(0, prev + delta);
        const applied = next - prev;
        let books = s.books;
        const current = books.reading[0];
        if (goal.linkedToBook && current && applied !== 0) {
          const page = Math.max(0, Math.min(current.totalPages || Infinity, current.currentPage + applied));
          books = { ...books, reading: [{ ...current, currentPage: page }, ...books.reading.slice(1)] };
        }
        return { ...s, books, days: { ...s.days, [key]: { ...day, [goal.id]: next } } };
      }),

      setGoalValue: (key, goalId, value) =>
        patchDay(key, d => ({ ...d, [goalId]: Math.max(0, Number(value) || 0) })),

      addBook: book => setState(s => ({
        ...s,
        books: {
          ...s.books,
          reading: [{
            id: crypto.randomUUID?.() || String(Date.now()),
            currentPage: 0,
            startedAt: new Date().toISOString(),
            ...book,
          }, ...s.books.reading],
        },
      })),

      setBookPage: (id, page) => patchBook(id, b => ({
        ...b, currentPage: Math.max(0, Math.min(b.totalPages || Infinity, Number(page) || 0)),
      })),

      // Make a book the "current" one (the one reading pages count toward).
      makeCurrent: id => setState(s => {
        const book = s.books.reading.find(b => b.id === id);
        if (!book) return s;
        return { ...s, books: { ...s.books, reading: [book, ...s.books.reading.filter(b => b.id !== id)] } };
      }),

      finishBook: id => setState(s => {
        const book = s.books.reading.find(b => b.id === id);
        if (!book) return s;
        const done = { ...book, currentPage: book.totalPages || book.currentPage, finishedAt: new Date().toISOString() };
        return {
          ...s,
          books: { reading: s.books.reading.filter(b => b.id !== id), finished: [done, ...s.books.finished] },
        };
      }),

      removeBook: id => setState(s => ({
        ...s,
        books: {
          reading: s.books.reading.filter(b => b.id !== id),
          finished: s.books.finished.filter(b => b.id !== id),
        },
      })),
    };
  }, [setState]);

  const value = useMemo(() => ({ ...state, ...actions }), [state, actions]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp must be used inside <AppStateProvider>');
  return ctx;
}
