import { Link } from 'react-router-dom';
import BookCard from '../components/BookCard';
import { useReadingList } from '../context/ReadingListContext';

export default function ReadingList() {
  const { items, loading, error } = useReadingList();

  return (
    <main className="catalog-page reading-list-page">
      <section className="catalog-heading">
        <p className="eyebrow">Your saved books</p>
        <h1>Reading list</h1>
        <p>Keep the books you want to explore close at hand.</p>
      </section>
      {error && <p className="inline-error" role="alert">{error}</p>}
      {loading ? (
        <div className="book-grid" aria-label="Loading your reading list" aria-busy="true">
          {Array.from({ length: 3 }, (_, index) => <div className="book-skeleton" key={index} />)}
        </div>
      ) : items.length ? (
        <div className="book-grid">
          {items.map((item) => <BookCard key={item.bookId} book={item.book} />)}
        </div>
      ) : (
        !error && <div className="empty-state"><h2>Your list is ready to grow.</h2><p>Save a book and it will appear here.</p><Link className="button button-primary" to="/catalog">Explore books</Link></div>
      )}
    </main>
  );
}
