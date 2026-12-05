import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
}

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setBookings(await api.get('/bookings/mine'));
    } catch (caught) {
      setError(caught.message || 'Unable to load your bookings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const cancelBooking = async (booking) => {
    if (!window.confirm(`Cancel your booking at ${booking.space.name}?`)) return;
    setPendingId(booking.id);
    setError('');
    setNotice('');
    try {
      await api.patch(`/bookings/${encodeURIComponent(booking.id)}/cancel`, {});
      setNotice('Your study space booking has been cancelled.');
      await refresh();
    } catch (caught) {
      setError(caught.message || 'Unable to cancel this booking');
    } finally {
      setPendingId('');
    }
  };

  return (
    <main className="borrow-page">
      <header className="catalog-heading">
        <p className="eyebrow">Your community space</p>
        <h1>My bookings</h1>
        <p>Review and manage your upcoming study sessions.</p>
      </header>
      {error && <p className="inline-error" role="alert">{error}</p>}
      {notice && <p className="success-message" role="status">{notice}</p>}
      {loading ? <p className="page-status" role="status">Loading your bookings...</p> : bookings.length ? (
        <div className="space-booking-list">
          {bookings.map((booking) => (
            <article className="space-booking-card" key={booking.id}>
              <div>
                <p className="book-genre">Study space · capacity {booking.space.capacity}</p>
                <h2>{booking.space.name}</h2>
                <p>{formatDate(booking.date)} · {booking.startTime}–{booking.endTime}</p>
                <span>{booking.space.description}</span>
              </div>
              <div className="booking-card-actions">
                <span className={`status-pill status-${booking.status.toLowerCase()}`}>{booking.status.toLowerCase()}</span>
                {booking.status === 'CONFIRMED' && (
                  <button className="text-button danger-text" type="button" disabled={pendingId === booking.id} onClick={() => cancelBooking(booking)}>
                    {pendingId === booking.id ? 'Cancelling...' : 'Cancel booking'}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : !error ? (
        <div className="empty-state"><h2>No bookings yet</h2><p>Choose a free study space and save a little time for learning.</p><Link className="button button-primary" to="/spaces/book">Book a space</Link></div>
      ) : null}
    </main>
  );
}
