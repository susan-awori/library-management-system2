import { useEffect, useState } from 'react';
import { api } from '../api/client';

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function SpaceBooking() {
  const [spaces, setSpaces] = useState([]);
  const [spaceId, setSpaceId] = useState('');
  const [date, setDate] = useState(localDateString(new Date()));
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    api.get('/spaces')
      .then((result) => {
        if (!active) return;
        setSpaces(result);
        if (result.length) setSpaceId(result[0].id);
      })
      .catch((caught) => { if (active) setError(caught.message || 'Unable to load study spaces'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (endTime <= startTime) {
      setError('Choose an end time later than the start time.');
      return;
    }

    setSubmitting(true);
    try {
      const booking = await api.post('/bookings', { spaceId, date, startTime, endTime });
      setNotice(`Your booking for ${booking.space.name} is confirmed.`);
    } catch (caught) {
      setError(caught.message || 'Unable to book this study space');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="space-booking-page">
      <header className="catalog-heading">
        <p className="eyebrow">A place to focus</p>
        <h1>Book a study space.</h1>
        <p>Reserve free community study time for your next reading session or group project.</p>
      </header>
      <section className="booking-layout">
        <form className="booking-form" onSubmit={submit}>
          <h2>Choose your time</h2>
          {error && <p className="inline-error" role="alert">{error}</p>}
          {notice && <p className="success-message" role="status">{notice}</p>}
          {loading ? <p role="status">Loading available spaces...</p> : (
            <>
              <label htmlFor="booking-space">Study space</label>
              <select id="booking-space" value={spaceId} onChange={(event) => setSpaceId(event.target.value)} required disabled={!spaces.length}>
                {spaces.map((space) => <option key={space.id} value={space.id}>{space.name} · up to {space.capacity}</option>)}
              </select>
              <p className="space-description">{spaces.find((space) => space.id === spaceId)?.description || 'No active spaces are currently listed.'}</p>
              <label htmlFor="booking-date">Date</label>
              <input id="booking-date" type="date" min={localDateString(new Date())} value={date} onChange={(event) => setDate(event.target.value)} required />
              <div className="booking-time-row">
                <div><label htmlFor="booking-start">Start time</label><input id="booking-start" type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} required /></div>
                <div><label htmlFor="booking-end">End time</label><input id="booking-end" type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} required /></div>
              </div>
              <button className="button button-primary" type="submit" disabled={submitting || !spaces.length}>
                {submitting ? 'Checking availability...' : 'Confirm booking'}
              </button>
              {!spaces.length && <p className="empty-admin">No active study spaces are available right now.</p>}
            </>
          )}
        </form>
        <aside className="booking-note">
          <span aria-hidden="true">✦</span>
          <h2>Room to learn</h2>
          <p>Study spaces are free to book. To keep access fair, each reservation shares a space with the community.</p>
          <p>Choose your space and time above. If another learner has already reserved that slot, we’ll help you choose another time.</p>
        </aside>
      </section>
    </main>
  );
}
