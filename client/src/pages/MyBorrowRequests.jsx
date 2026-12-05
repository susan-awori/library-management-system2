import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';

function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
}

export default function MyBorrowRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setRequests(await api.get('/borrow-requests/mine'));
    } catch (caught) {
      setError(caught.message || 'Unable to load your borrow requests');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  return (
    <main className="borrow-page">
      <header className="catalog-heading">
        <p className="eyebrow">Your library activity</p>
        <h1>Borrow requests</h1>
        <p>Follow each request from review through return.</p>
      </header>
      {error && <p className="inline-error" role="alert">{error}</p>}
      {loading ? <p className="page-status" role="status">Loading your requests...</p> : requests.length ? (
        <div className="borrow-request-list">
          {requests.map((request) => (
            <article className="borrow-request-card" key={request.id}>
              <div className="borrow-request-book">
                <p className="book-genre">{request.book.genre.name}</p>
                <h2><Link to={`/books/${encodeURIComponent(request.bookId)}`}>{request.book.title}</Link></h2>
                <p>by {request.book.author}</p>
                <span>Requested {formatDate(request.requestedAt)}</span>
              </div>
              <div className="borrow-request-meta">
                <span className={`status-pill status-${request.status.toLowerCase()}`}>{request.status.toLowerCase()}</span>
                <dl>
                  <div><dt>Due date</dt><dd>{formatDate(request.dueDate)}</dd></div>
                  {request.status === 'RETURNED' && (
                    <div><dt>Late fee</dt><dd>KES {Number(request.fineAmount).toFixed(2)}</dd></div>
                  )}
                </dl>
              </div>
            </article>
          ))}
        </div>
      ) : !error ? (
        <div className="empty-state"><h2>No borrow requests yet</h2><p>Choose a book from the catalog to get started.</p><Link className="button button-primary" to="/catalog">Explore the catalog</Link></div>
      ) : null}
    </main>
  );
}
