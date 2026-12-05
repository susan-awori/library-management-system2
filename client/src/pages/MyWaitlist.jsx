import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';

export default function MyWaitlist() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setEntries(await api.get('/waitlist/mine'));
    } catch (caught) {
      setError(caught.message || 'Unable to load your waitlist entries');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const cancel = async (entry) => {
    setError('');
    try {
      await api.delete(`/books/${encodeURIComponent(entry.bookId)}/waitlist`);
      await refresh();
    } catch (caught) {
      setError(caught.message || 'Unable to leave this waitlist');
    }
  };

  return (
    <main className="borrow-page">
      <header className="catalog-heading">
        <p className="eyebrow">Fair access</p>
        <h1>My waitlist</h1>
        <p>See your place in line for books that are currently checked out.</p>
      </header>
      {error && <p className="inline-error" role="alert">{error}</p>}
      {loading ? <p className="page-status" role="status">Loading your waitlist...</p> : entries.length ? (
        <div className="waitlist-card-list">
          {entries.map((entry) => (
            <article className="waitlist-card" key={entry.id}>
              <div>
                <p className="book-genre">{entry.book.genre.name}</p>
                <h2><Link to={`/books/${encodeURIComponent(entry.bookId)}`}>{entry.book.title}</Link></h2>
                <p>by {entry.book.author}</p>
              </div>
              <div className="waitlist-entry-status">
                <span className={`status-pill status-${entry.status.toLowerCase()}`}>{entry.status.toLowerCase()}</span>
                {entry.status === 'WAITING' && <strong>Position {entry.position ?? '—'}</strong>}
                {entry.status === 'NOTIFIED' && <strong>A copy is available for you to request.</strong>}
                {['WAITING', 'NOTIFIED'].includes(entry.status) && (
                  <button className="text-button danger-text" type="button" onClick={() => cancel(entry)}>Leave waitlist</button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : !error ? (
        <div className="empty-state"><h2>No waitlists yet</h2><p>When a book is out of stock, join its waitlist to see your place in line.</p><Link className="button button-primary" to="/catalog">Explore books</Link></div>
      ) : null}
    </main>
  );
}
