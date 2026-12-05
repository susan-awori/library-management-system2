import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api/client';

const ACTIONS = {
  REQUESTED: [
    { action: 'approve', label: 'Approve', style: 'primary' },
    { action: 'reject', label: 'Reject', style: 'danger' }
  ],
  APPROVED: [{ action: 'borrow', label: 'Mark borrowed', style: 'primary' }],
  BORROWED: [{ action: 'return', label: 'Mark returned', style: 'secondary' }]
};

function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
}

export default function BorrowRequestsAdmin() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setRequests(await api.get('/borrow-requests'));
    } catch (caught) {
      setError(caught.message || 'Unable to load borrow requests');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const actOnRequest = async (id, action, label) => {
    setPendingId(id);
    setError('');
    setNotice('');
    try {
      const request = await api.patch(`/borrow-requests/${encodeURIComponent(id)}/${action}`, {});
      setNotice(`${request.book.title}: ${label.toLowerCase()}.`);
      await refresh();
    } catch (caught) {
      setError(caught.message || `Unable to ${label.toLowerCase()} this request`);
    } finally {
      setPendingId('');
    }
  };

  return (
    <main className="borrow-page">
      <header className="catalog-heading">
        <p className="eyebrow">Staff workspace</p>
        <h1>Borrow requests</h1>
        <p>Review patron requests, record loans, and process returns.</p>
      </header>
      {error && <p className="inline-error" role="alert">{error}</p>}
      {notice && <p className="success-message" role="status">{notice}</p>}
      {loading ? <p className="page-status" role="status">Loading requests...</p> : requests.length ? (
        <div className="borrow-request-list">
          {requests.map((request) => (
            <article className="borrow-request-card staff-request-card" key={request.id}>
              <div className="borrow-request-book">
                <p className="book-genre">{request.book.genre.name}</p>
                <h2>{request.book.title}</h2>
                <p>by {request.book.author}</p>
                <span>{request.user.name} · {request.user.email}</span>
                <span>Requested {formatDate(request.requestedAt)}</span>
              </div>
              <div className="borrow-request-meta">
                <span className={`status-pill status-${request.status.toLowerCase()}`}>{request.status.toLowerCase()}</span>
                <dl>
                  {request.dueDate && <div><dt>Due date</dt><dd>{formatDate(request.dueDate)}</dd></div>}
                  {request.status === 'RETURNED' && <div><dt>Late fee</dt><dd>KES {Number(request.fineAmount).toFixed(2)}</dd></div>}
                </dl>
                <div className="request-actions">
                  {(ACTIONS[request.status] || []).map((action) => (
                    <button
                      className={`button request-action-${action.style}`}
                      key={action.action}
                      type="button"
                      disabled={pendingId === request.id}
                      onClick={() => actOnRequest(request.id, action.action, action.label)}
                    >
                      {pendingId === request.id ? 'Updating...' : action.label}
                    </button>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : !error ? (
        <div className="empty-state"><h2>All caught up</h2><p>New patron requests will appear here.</p></div>
      ) : null}
    </main>
  );
}
