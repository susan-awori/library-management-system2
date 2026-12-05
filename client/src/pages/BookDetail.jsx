import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useReadingList } from '../context/ReadingListContext';

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, add, remove } = useReadingList();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const saved = items.some((item) => item.bookId === id);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setBook(null);
    setError('');
    api.get(`/books/${encodeURIComponent(id)}`)
      .then((data) => { if (active) setBook(data); })
      .catch((caught) => { if (active) setError(caught.message || 'Unable to load this book'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const toggleReadingList = async () => {
    if (!user) {
      navigate('/login', { state: { from: `/books/${encodeURIComponent(id)}` } });
      return;
    }
    setSaving(true);
    setError('');
    setNotice('');
    try {
      if (saved) {
        await remove(id);
        setNotice('Removed from your reading list.');
      } else {
        await add(id);
        setNotice('Added to your reading list.');
      }
    } catch (caught) {
      setError(caught.message || 'Unable to update your reading list');
    } finally {
      setSaving(false);
    }
  };

  const requestBorrow = async () => {
    if (!user) {
      navigate('/login', { state: { from: `/books/${encodeURIComponent(id)}` } });
      return;
    }
    setRequesting(true);
    setError('');
    setNotice('');
    try {
      await api.post('/borrow-requests', { bookId: id });
      setNotice('Your borrow request has been sent to the library team.');
    } catch (caught) {
      setError(caught.message || 'Unable to request this book');
    } finally {
      setRequesting(false);
    }
  };

  if (loading) {
    return <main className="page-status" role="status">Loading book details...</main>;
  }
  if (error && !book) {
    return <main className="simple-page"><p className="inline-error" role="alert">{error}</p><Link to="/catalog">Back to catalog</Link></main>;
  }
  if (!book) return null;

  return (
    <main className="book-detail-page">
      <Link className="back-link" to="/catalog">← Back to catalog</Link>
      <section className="book-detail">
        <div className="detail-cover-wrap">
          {book.coverUrl ? (
            <img className="detail-cover" src={book.coverUrl} alt={`Cover of ${book.title}`} />
          ) : (
            <div className="detail-cover detail-cover-placeholder" aria-hidden="true">
              <span>{book.genre?.name}</span><strong>{book.title}</strong><i>{book.author}</i>
            </div>
          )}
        </div>
        <div className="detail-copy">
          <p className="eyebrow">{book.genre?.name || 'Library collection'}</p>
          <h1>{book.title}</h1>
          <p className="detail-author">by {book.author}</p>
          <p className="detail-description">{book.description}</p>
          <dl className="book-facts">
            {book.publishedYear && <div><dt>Published</dt><dd>{book.publishedYear}</dd></div>}
            <div><dt>ISBN</dt><dd>{book.isbn}</dd></div>
            <div><dt>Copies available</dt><dd>{book.copiesAvailable} of {book.copiesTotal}</dd></div>
          </dl>
          {error && <p className="inline-error" role="alert">{error}</p>}
          {notice && <p className="success-message" role="status">{notice}</p>}
          <button className="button button-primary" type="button" onClick={toggleReadingList} disabled={saving}>
            {saving ? 'Updating...' : saved ? 'Remove from reading list' : 'Add to reading list'}
          </button>
          <button
            className="button button-secondary borrow-book-button"
            type="button"
            onClick={requestBorrow}
            disabled={requesting || book.copiesAvailable < 1}
          >
            {requesting ? 'Sending request...' : book.copiesAvailable > 0 ? 'Request to borrow' : 'No copies currently available'}
          </button>
          {user && <p className="detail-signin"><Link to="/my-requests">View your borrow requests</Link></p>}
          {!user && <p className="detail-signin">Sign in to save this book to your reading list.</p>}
        </div>
      </section>
    </main>
  );
}
