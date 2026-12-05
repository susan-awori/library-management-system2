import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api/client';

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
}

export default function BookingsAdmin() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setBookings(await api.get('/bookings'));
    } catch (caught) {
      setError(caught.message || 'Unable to load bookings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  return (
    <main className="borrow-page">
      <header className="catalog-heading">
        <p className="eyebrow">Staff workspace</p>
        <h1>Space bookings</h1>
        <p>View all community study space reservations.</p>
      </header>
      {error && <p className="inline-error" role="alert">{error}</p>}
      {loading ? <p className="page-status" role="status">Loading bookings...</p> : bookings.length ? (
        <div className="space-booking-list">
          {bookings.map((booking) => (
            <article className="space-booking-card" key={booking.id}>
              <div>
                <p className="book-genre">{booking.space.name} · capacity {booking.space.capacity}</p>
                <h2>{booking.user.name}</h2>
                <p>{booking.user.email}</p>
                <span>{formatDate(booking.date)} · {booking.startTime}–{booking.endTime}</span>
              </div>
              <span className={`status-pill status-${booking.status.toLowerCase()}`}>{booking.status.toLowerCase()}</span>
            </article>
          ))}
        </div>
      ) : !error ? <div className="empty-state"><h2>No reservations yet</h2><p>Community bookings will appear here.</p></div> : null}
    </main>
  );
}
