import { useEffect, useState } from 'react';
import { api } from '../api/client';
import BookCard from '../components/BookCard';

const PAGE_SIZE = 12;

export default function Catalog() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [genres, setGenres] = useState([]);
  const [genreError, setGenreError] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, genreId]);

  useEffect(() => {
    let active = true;
    api.get('/genres')
      .then((data) => { if (active) setGenres(data); })
      .catch((caught) => { if (active) setGenreError(caught.message || 'Unable to load genres'); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
    if (debouncedSearch) params.set('search', debouncedSearch);
    if (genreId) params.set('genreId', genreId);
    setLoading(true);
    setError('');
    api.get(`/books?${params.toString()}`)
      .then((data) => { if (active) setResult(data); })
      .catch((caught) => { if (active) setError(caught.message || 'Unable to load books'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [page, debouncedSearch, genreId]);

  return (
    <main className="catalog-page">
      <section className="catalog-heading">
        <p className="eyebrow">Browse and discover</p>
        <h1>Find your next read.</h1>
        <p>Explore books for curious minds and learners of every age.</p>
      </section>
      <section className="catalog-controls" aria-label="Catalog filters">
        <label className="search-control" htmlFor="book-search">
          <span aria-hidden="true">⌕</span>
          <input
            id="book-search"
            type="search"
            placeholder="Search title or author"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <label className="genre-control" htmlFor="genre-filter">
          <span>Genre</span>
          <select id="genre-filter" value={genreId} onChange={(event) => setGenreId(event.target.value)}>
            <option value="">All genres</option>
            {genres.map((genre) => <option key={genre.id} value={genre.id}>{genre.name}</option>)}
          </select>
        </label>
      </section>
      {genreError && <p className="inline-error" role="alert">{genreError}</p>}
      {error && <p className="inline-error" role="alert">{error}</p>}
      {loading ? (
        <div className="book-grid" aria-label="Loading catalog" aria-busy="true">
          {Array.from({ length: 8 }, (_, index) => <div className="book-skeleton" key={index} />)}
        </div>
      ) : result?.items.length ? (
        <>
          <div className="catalog-result-line">
            <p>{result.total} {result.total === 1 ? 'book' : 'books'} to explore</p>
            <p>Page {result.page} of {Math.max(result.totalPages, 1)}</p>
          </div>
          <div className="book-grid">
            {result.items.map((book) => <BookCard key={book.id} book={book} />)}
          </div>
          {result.totalPages > 1 && (
            <nav className="pagination" aria-label="Catalog pages">
              <button type="button" className="button button-secondary" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>Previous</button>
              <span>Page {page} / {result.totalPages}</span>
              <button type="button" className="button button-secondary" disabled={page >= result.totalPages} onClick={() => setPage((current) => current + 1)}>Next</button>
            </nav>
          )}
        </>
      ) : (
        !error && <div className="empty-state"><h2>No books found</h2><p>Try a different title, author, or genre.</p></div>
      )}
    </main>
  );
}
