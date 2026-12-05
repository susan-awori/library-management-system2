import { Link, NavLink, Route, Routes } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuth } from './context/AuthContext';
import { useReadingList } from './context/ReadingListContext';
import { api } from './api/client';
import BookCard from './components/BookCard';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Catalog from './pages/Catalog';
import BookDetail from './pages/BookDetail';
import ReadingList from './pages/ReadingList';
import BooksAdmin from './pages/admin/BooksAdmin';
import MyBorrowRequests from './pages/MyBorrowRequests';
import BorrowRequestsAdmin from './pages/admin/BorrowRequestsAdmin';
import SpaceBooking from './pages/SpaceBooking';
import MyBookings from './pages/MyBookings';
import BookingsAdmin from './pages/admin/BookingsAdmin';
import AboutSdg from './pages/AboutSdg';
import MyWaitlist from './pages/MyWaitlist';
import WaitlistAdmin from './pages/admin/WaitlistAdmin';
import ImpactStats from './pages/admin/ImpactStats';

function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [featuredError, setFeaturedError] = useState('');

  useEffect(() => {
    let active = true;
    api.get('/books?limit=4')
      .then((result) => { if (active) setFeatured(result.items); })
      .catch((caught) => { if (active) setFeaturedError(caught.message || 'Unable to load featured books'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <main>
      <section className="hero">
        <p className="eyebrow">A community library for everyone</p>
        <h1>Make room for your next big idea.</h1>
        <p className="mission">
          Free access to books and welcoming places to study help every learner discover what they can do.
        </p>
        <div className="hero-actions">
          <Link className="button button-primary" to="/catalog">Explore the catalog</Link>
          <Link className="button button-secondary" to="/about">Our SDG 4 mission</Link>
        </div>
        <div className="sdg-badge" aria-label="United Nations Sustainable Development Goal 4: Quality Education">
          <span className="sdg-number">4</span>
          <span>QUALITY<br />EDUCATION</span>
        </div>
      </section>
      <section className="welcome">
        <div>
          <p className="eyebrow">Your neighborhood learning space</p>
          <h2>Knowledge grows when everyone can reach it.</h2>
        </div>
        <p>Find a book, make time for focused study, and take your next step in a community that welcomes every learner.</p>
      </section>
      <section className="featured-section">
        <div className="section-heading">
          <div><p className="eyebrow">A few places to begin</p><h2>Featured reads</h2></div>
          <Link to="/catalog">View the full catalog <span aria-hidden="true">→</span></Link>
        </div>
        {loading ? (
          <div className="book-grid" aria-label="Loading featured books" aria-busy="true">
            {Array.from({ length: 4 }, (_, index) => <div className="book-skeleton" key={index} />)}
          </div>
        ) : featured.length ? (
          <div className="book-grid">{featured.map((book) => <BookCard key={book.id} book={book} />)}</div>
        ) : featuredError ? (
          <p className="inline-error" role="alert">{featuredError}</p>
        ) : (
          <p className="featured-empty">Books are being prepared for the catalog. Please check back soon.</p>
        )}
      </section>
    </main>
  );
}

function App() {
  const { user, logout } = useAuth();
  const { items } = useReadingList();
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <header className="site-header">
        <Link className="brand" to="/" aria-label="Open Shelf home">
          <span className="brand-mark" aria-hidden="true">O</span>
          <span>open shelf</span>
        </Link>
        <nav className="site-navigation" aria-label="Main navigation">
          <NavLink to="/catalog">Catalog</NavLink>
          <NavLink to="/about">Our SDG</NavLink>
          {user?.role === 'PATRON' && (
            <details className="nav-menu">
              <summary>My library</summary>
              <div className="nav-menu-panel">
                <NavLink to="/reading-list">Reading list{items.length ? ` (${items.length})` : ''}</NavLink>
                <NavLink to="/my-requests">Borrow requests</NavLink>
                <NavLink to="/spaces/book">Book a study space</NavLink>
                <NavLink to="/my-bookings">My bookings</NavLink>
                <NavLink to="/my-waitlist">My waitlist</NavLink>
              </div>
            </details>
          )}
          {user && (user.role === 'LIBRARIAN' || user.role === 'ADMIN') && (
            <details className="nav-menu">
              <summary>Staff tools</summary>
              <div className="nav-menu-panel">
                <NavLink to="/admin" end>Books & genres</NavLink>
                <NavLink to="/admin/borrow-requests">Borrow requests</NavLink>
                <NavLink to="/admin/bookings">Space bookings</NavLink>
                <NavLink to="/admin/waitlist">Book waitlists</NavLink>
                <NavLink to="/admin/stats">Impact dashboard</NavLink>
              </div>
            </details>
          )}
          {user ? (
            <button className="nav-user" type="button" aria-label={`Sign out ${user.name}`} onClick={logout}>
              Sign out
            </button>
          ) : (
            <Link className="nav-cta" to="/login">Sign in</Link>
          )}
        </nav>
      </header>
      <div id="main-content" tabIndex="-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="/about" element={<AboutSdg />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/reading-list"
            element={
              <ProtectedRoute>
                <ReadingList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-requests"
            element={
              <ProtectedRoute>
                <MyBorrowRequests />
              </ProtectedRoute>
            }
          />
          <Route
            path="/spaces/book"
            element={
              <ProtectedRoute roles={['PATRON']}>
                <SpaceBooking />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-bookings"
            element={
              <ProtectedRoute>
                <MyBookings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-waitlist"
            element={
              <ProtectedRoute roles={['PATRON']}>
                <MyWaitlist />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['LIBRARIAN', 'ADMIN']}>
                <BooksAdmin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/borrow-requests"
            element={
              <ProtectedRoute roles={['LIBRARIAN', 'ADMIN']}>
                <BorrowRequestsAdmin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/bookings"
            element={
              <ProtectedRoute roles={['LIBRARIAN', 'ADMIN']}>
                <BookingsAdmin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/waitlist"
            element={
              <ProtectedRoute roles={['LIBRARIAN', 'ADMIN']}>
                <WaitlistAdmin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/stats"
            element={
              <ProtectedRoute roles={['LIBRARIAN', 'ADMIN']}>
                <ImpactStats />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Home />} />
        </Routes>
      </div>
      <footer className="site-footer">
        <span>Open Shelf Community Library</span>
        <span>Free access. Shared possibility.</span>
      </footer>
    </div>
  );
}

export default App;
