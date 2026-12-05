import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';

export default function WaitlistAdmin() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setEntries(await api.get('/waitlist'));
    } catch (caught) {
      setError(caught.message || 'Unable to load waitlist entries');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  return (
    <main className="borrow-page">
      <header className="catalog-heading">
        <p className="eyebrow">Staff workspace</p>
        <h1>Book waitlists</h1>
        <p>Review queue positions and notified patrons for high-demand books.</p>
      </header>
      {error && <p className="inline-error" role="alert">{error}</p>}
      {loading ? <p className="page-status" role="status">Loading waitlists...</p> : entries.length ? (
        <div className="waitlist-card-list">
          {entries.map((entry) => (
            <article className="waitlist-card" key={entry.id}>
              <div>
                <p className="book-genre">{entry.book.genre.name}</p>
                <h2><Link to={`/books/${encodeURIComponent(entry.bookId)}`}>{entry.book.title}</Link></h2>
                <p>{entry.user.name} · {entry.user.email}</p>
              </div>
              <div className="waitlist-entry-status">
                <span className={`status-pill status-${entry.status.toLowerCase()}`}>{entry.status.toLowerCase()}</span>
                {entry.status === 'WAITING' && <strong>Position {entry.position ?? '—'}</strong>}
                {entry.status === 'NOTIFIED' && <strong>Patron notified</strong>}
              </div>
            </article>
          ))}
        </div>
      ) : !error ? <div className="empty-state"><h2>No waitlist entries</h2><p>Entries appear when patrons join a book’s waitlist.</p></div> : null}
    </main>
  );
}
