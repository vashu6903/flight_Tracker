import { useNavigate } from 'react-router-dom';
import SearchForm from '../components/SearchForm';
import MapView from '../components/MapView';
import './HomePage.css';

/**
 * HomePage — Landing page with fullscreen map background and centered search card
 * The map renders as a dimmed background; the glassmorphism search form overlays it
 */
function HomePage() {
  const navigate = useNavigate();

  // Handle search submission — navigate to results with airport data
  function handleSearch(origin, destination) {
    // Pass airport data via URL state to avoid prop drilling
    navigate('/results', {
      state: { origin, destination },
    });
  }

  return (
    <main className="home-page" id="home-page">
      {/* Background Map (dimmed + non-interactive) */}
      <MapView isBackground={true} />

      {/* Dark gradient overlay on top of map */}
      <div className="home-overlay"></div>

      {/* Hero Content */}
      <div className="home-content">
        <div className="hero-text">
          <h1 className="hero-title">
            Track Flights <span className="hero-highlight">Worldwide</span>
          </h1>
          <p className="hero-subtitle">
            Search real-time flight data between any two airports. View schedules,
            track routes, and explore aviation data on an interactive map.
          </p>
        </div>

        {/* Search Form */}
        <SearchForm onSearch={handleSearch} />

        {/* Feature Pills */}
        <div className="feature-pills">
          <div className="pill">
            <span className="pill-icon">🌍</span>
            <span>Global Coverage</span>
          </div>
          <div className="pill">
            <span className="pill-icon">📡</span>
            <span>Real-Time Data</span>
          </div>
          <div className="pill">
            <span className="pill-icon">🗺️</span>
            <span>Route Mapping</span>
          </div>
        </div>
      </div>
    </main>
  );
}

export default HomePage;
