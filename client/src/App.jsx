import { Link, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';

function Home() {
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
    </main>
  );
}

function Catalog() {
  return (
    <main className="simple-page">
      <p className="eyebrow">Browse and discover</p>
      <h1>Library catalog</h1>
      <p>The catalog will be available as the library services are added.</p>
    </main>
  );
}

function About() {
  return (
    <main className="simple-page">
      <p className="eyebrow">Our purpose</p>
      <h1>Learning belongs to everyone.</h1>
      <p>We support SDG 4: Quality Education by making community learning resources welcoming and accessible.</p>
    </main>
  );
}

function App() {
  const { user, logout } = useAuth();
  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="Open Shelf home">
          <span className="brand-mark" aria-hidden="true">O</span>
          <span>open shelf</span>
        </Link>
        <nav aria-label="Main navigation">
          <Link to="/catalog">Catalog</Link>
          <Link to="/about">About</Link>
          {user && (user.role === 'LIBRARIAN' || user.role === 'ADMIN') && (
            <Link to="/admin">Admin</Link>
          )}
          {user ? (
            <button className="nav-user" type="button" onClick={logout}>
              Sign out <span aria-hidden="true">·</span> {user.name}
            </button>
          ) : (
            <Link className="nav-cta" to="/login">Sign in</Link>
          )}
        </nav>
      </header>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/catalog" element={<Catalog />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={['LIBRARIAN', 'ADMIN']}>
              <main className="simple-page"><p className="eyebrow">Staff access</p><h1>Library management</h1></main>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Home />} />
      </Routes>
      <footer className="site-footer">
        <span>Open Shelf Community Library</span>
        <span>Free access. Shared possibility.</span>
      </footer>
    </div>
  );
}

export default App;
