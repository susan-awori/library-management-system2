import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api/client';

const EMPTY_BOOK = {
  title: '',
  author: '',
  isbn: '',
  description: '',
  coverUrl: '',
  genreId: '',
  copiesTotal: '1',
  publishedYear: ''
};

export default function BooksAdmin() {
  const [books, setBooks] = useState([]);
  const [genres, setGenres] = useState([]);
  const [bookForm, setBookForm] = useState(EMPTY_BOOK);
  const [genreName, setGenreName] = useState('');
  const [editingId, setEditingId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [bookResult, genreResult] = await Promise.all([
        api.get('/books?limit=50'),
        api.get('/genres')
      ]);
      setBooks(bookResult.items);
      setGenres(genreResult);
    } catch (caught) {
      setError(caught.message || 'Unable to load books and genres');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const updateForm = (event) => {
    const { name, value } = event.target;
    setBookForm((current) => ({ ...current, [name]: value }));
  };

  const editBook = (book) => {
    setEditingId(book.id);
    setBookForm({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      description: book.description,
      coverUrl: book.coverUrl || '',
      genreId: book.genreId,
      copiesTotal: String(book.copiesTotal),
      publishedYear: book.publishedYear === null ? '' : String(book.publishedYear)
    });
    setNotice('');
    setError('');
  };

  const resetBookForm = () => {
    setEditingId('');
    setBookForm({ ...EMPTY_BOOK, genreId: genres[0]?.id || '' });
  };

  const saveBook = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setSaving(true);
    const payload = {
      ...bookForm,
      copiesTotal: Number(bookForm.copiesTotal),
      ...(bookForm.publishedYear ? { publishedYear: Number(bookForm.publishedYear) } : {}),
      ...(bookForm.coverUrl ? {} : { coverUrl: undefined })
    };
    if (!bookForm.publishedYear) delete payload.publishedYear;
    try {
      if (editingId) {
        await api.patch(`/books/${encodeURIComponent(editingId)}`, payload);
        setNotice('Book details updated.');
      } else {
        await api.post('/books', payload);
        setNotice('Book added to the catalog.');
      }
      resetBookForm();
      await refresh();
    } catch (caught) {
      setError(caught.message || 'Unable to save this book');
    } finally {
      setSaving(false);
    }
  };

  const deleteBook = async (book) => {
    if (!window.confirm(`Remove "${book.title}" from the catalog?`)) return;
    setError('');
    setNotice('');
    try {
      await api.delete(`/books/${encodeURIComponent(book.id)}`);
      setNotice('Book removed from the catalog.');
      if (editingId === book.id) resetBookForm();
      await refresh();
    } catch (caught) {
      setError(caught.message || 'Unable to delete this book');
    }
  };

  const createGenre = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    try {
      const genre = await api.post('/genres', { name: genreName });
      setGenres((current) => [...current, genre].sort((a, b) => a.name.localeCompare(b.name)));
      setBookForm((current) => ({ ...current, genreId: current.genreId || genre.id }));
      setGenreName('');
      setNotice('Genre added to the collection.');
    } catch (caught) {
      setError(caught.message || 'Unable to add this genre');
    }
  };

  return (
    <main className="admin-books-page">
      <header className="admin-page-heading">
        <p className="eyebrow">Staff workspace</p>
        <h1>Books & genres</h1>
        <p>Keep the collection current and easy for readers to discover.</p>
      </header>
      {error && <p className="inline-error" role="alert">{error}</p>}
      {notice && <p className="success-message" role="status">{notice}</p>}
      <div className="admin-books-layout">
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <h2>{editingId ? 'Edit book' : 'Add a book'}</h2>
            {editingId && <button className="text-button" type="button" onClick={resetBookForm}>Cancel edit</button>}
          </div>
          <form className="admin-book-form" onSubmit={saveBook}>
            <label htmlFor="admin-title">Title</label>
            <input id="admin-title" name="title" value={bookForm.title} onChange={updateForm} required maxLength="200" />
            <label htmlFor="admin-author">Author</label>
            <input id="admin-author" name="author" value={bookForm.author} onChange={updateForm} required maxLength="160" />
            <label htmlFor="admin-isbn">ISBN</label>
            <input id="admin-isbn" name="isbn" value={bookForm.isbn} onChange={updateForm} required maxLength="32" />
            <label htmlFor="admin-description">Description</label>
            <textarea id="admin-description" name="description" rows="4" value={bookForm.description} onChange={updateForm} required maxLength="3000" />
            <label htmlFor="admin-cover">Cover image URL <span>(optional)</span></label>
            <input id="admin-cover" name="coverUrl" type="url" value={bookForm.coverUrl} onChange={updateForm} />
            <label htmlFor="admin-genre">Genre</label>
            <select id="admin-genre" name="genreId" value={bookForm.genreId} onChange={updateForm} required>
              <option value="" disabled>Select a genre</option>
              {genres.map((genre) => <option key={genre.id} value={genre.id}>{genre.name}</option>)}
            </select>
            <div className="admin-form-row">
              <div><label htmlFor="admin-copies">Total copies</label><input id="admin-copies" name="copiesTotal" type="number" min="1" value={bookForm.copiesTotal} onChange={updateForm} required /></div>
              <div><label htmlFor="admin-year">Published year</label><input id="admin-year" name="publishedYear" type="number" min="0" max="9999" value={bookForm.publishedYear} onChange={updateForm} /></div>
            </div>
            <button className="button button-primary" type="submit" disabled={saving || !genres.length}>
              {saving ? 'Saving...' : editingId ? 'Save changes' : 'Add book'}
            </button>
          </form>
          <form className="add-genre-form" onSubmit={createGenre}>
            <label htmlFor="new-genre">Add a genre</label>
            <div><input id="new-genre" value={genreName} onChange={(event) => setGenreName(event.target.value)} maxLength="80" required /><button className="button button-secondary" type="submit">Add genre</button></div>
          </form>
        </section>
        <section className="admin-panel catalog-admin-panel">
          <div className="admin-panel-heading"><h2>Catalog <span className="count-pill">{books.length}</span></h2></div>
          {loading ? <p role="status">Loading catalog...</p> : books.length ? (
            <ul className="admin-book-list">
              {books.map((book) => (
                <li key={book.id}>
                  <div><strong>{book.title}</strong><span>{book.author} · {book.genre.name}</span><small>{book.copiesAvailable} of {book.copiesTotal} copies available</small></div>
                  <div className="admin-book-actions">
                    <button className="text-button" type="button" onClick={() => editBook(book)}>Edit</button>
                    <button className="text-button danger-text" type="button" onClick={() => deleteBook(book)}>Remove</button>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="empty-admin">No books found in the catalog.</p>}
        </section>
      </div>
    </main>
  );
}
