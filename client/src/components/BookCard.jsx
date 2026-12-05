import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  return (
    <article className="book-card">
      <Link to={`/books/${encodeURIComponent(book.id)}`} className="book-cover-link" aria-label={`View ${book.title}`}>
        {book.coverUrl ? (
          <img className="book-cover" src={book.coverUrl} alt={`Cover of ${book.title}`} loading="lazy" />
        ) : (
          <div className="book-cover book-cover-placeholder" aria-hidden="true">
            <span>{book.genre?.name || 'Open Shelf'}</span>
            <strong>{book.title}</strong>
            <i>{book.author}</i>
          </div>
        )}
      </Link>
      <div className="book-card-copy">
        <p className="book-genre">{book.genre?.name || 'Library pick'}</p>
        <h3><Link to={`/books/${encodeURIComponent(book.id)}`}>{book.title}</Link></h3>
        <p className="book-author">by {book.author}</p>
        <p className={book.copiesAvailable > 0 ? 'availability' : 'availability unavailable'}>
          {book.copiesAvailable > 0 ? `${book.copiesAvailable} available` : 'Currently unavailable'}
        </p>
      </div>
    </article>
  );
}
