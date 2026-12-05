import { useEffect, useState } from 'react';
import { api } from '../../api/client';

const statCards = [
  {
    key: 'booksBorrowed',
    label: 'Books borrowed',
    description: 'Recorded loans, including books already returned.',
    suffix: ''
  },
  {
    key: 'activePatrons',
    label: 'Active patrons',
    description: 'Registered patron accounts able to use the library.',
    suffix: ''
  },
  {
    key: 'spaceHoursBooked',
    label: 'Space hours booked',
    description: 'Hours across confirmed community study reservations.',
    suffix: ' hrs'
  }
];

export default function ImpactStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.get('/admin/stats')
      .then((result) => { if (active) setStats(result); })
      .catch((caught) => { if (active) setError(caught.message || 'Unable to load impact statistics'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <main className="impact-page">
      <header className="catalog-heading">
        <p className="eyebrow">Learning in action</p>
        <h1>Community impact</h1>
        <p>A snapshot of the books and shared spaces helping our community learn.</p>
      </header>
      {error && <p className="inline-error" role="alert">{error}</p>}
      {loading ? (
        <div className="impact-grid" aria-label="Loading impact data" aria-busy="true">
          {statCards.map((card) => <div className="impact-skeleton" key={card.key} />)}
        </div>
      ) : stats ? (
        <div className="impact-grid">
          {statCards.map((card) => (
            <article className="impact-card" key={card.key}>
              <p>{card.label}</p>
              <strong>{Number(stats[card.key]).toLocaleString()}{card.suffix}</strong>
              <span>{card.description}</span>
            </article>
          ))}
        </div>
      ) : null}
    </main>
  );
}
