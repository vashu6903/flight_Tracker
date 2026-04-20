import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

/**
 * Navbar — Top navigation bar with SkyTrack branding
 * Shows a glowing airplane icon + logo text
 * Sticks to top with glassmorphism background
 */
function Navbar() {
  const location = useLocation();

  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/auth');
  };

  return (
    <nav className="navbar" id="navbar">
      <Link to="/" className="navbar-brand">
        {/* Airplane SVG icon */}
        <span className="navbar-icon">✈</span>
        <span className="navbar-title">SkyTrack</span>
      </Link>

      <div className="navbar-links">
        <Link
          to="/"
          className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
        >
          Home
        </Link>
        {user ? (
          <>
            <Link
              to="/history"
              className={`nav-link ${location.pathname === '/history' ? 'active' : ''}`}
            >
              History
            </Link>
            <div className="nav-user">
              <span className="user-email">{user.email}</span>
              <button className="logout-btn" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </>
        ) : (
          <Link
            to="/auth"
            className={`nav-link login-link ${location.pathname === '/auth' ? 'active' : ''}`}
          >
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
