import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import MapView from '../components/MapView';
import FlightList from '../components/FlightList';
import Loader from '../components/Loader';
import { searchFlights } from '../utils/api';
import { supabase } from '../utils/supabase';
import { useAuth } from '../context/AuthContext';
import './ResultsPage.css';

/**
 * ResultsPage — Side-by-side layout: flights on LEFT, sticky map on RIGHT
 * Receives origin/destination via React Router location state
 * Makes ONE API call per search — no repeated fetching
 */
function ResultsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { origin, destination } = location.state || {};

  const [flights, setFlights] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const { user } = useAuth();

  // Redirect to home if no airports selected
  useEffect(() => {
    if (!origin || !destination) {
      navigate('/');
    }
  }, [origin, destination, navigate]);

  // Fetch flights ONCE when the page loads
  useEffect(() => {
    if (!origin || !destination) return;

    // Prevent duplicate fetches (React StrictMode)
    let cancelled = false;

    async function fetchFlights() {
      setLoading(true);
      setError(null);
      try {
        const data = await searchFlights(origin.iata, destination.iata);
        if (!cancelled) {
          setFlights(data.data || []);
          const totalFlights = data.pagination?.total || 0;
          setTotal(totalFlights);

          // Log to search_history in Supabase
          if (user) {
            supabase.from('search_history').insert([
              {
                user_id: user.id,
                origin_iata: origin.iata,
                origin_city: origin.city,
                dest_iata: destination.iata,
                dest_city: destination.city,
                flights_found: totalFlights
              }
            ]).then(({ error }) => {
              if (error) console.error("Error logging history:", error);
            });
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to fetch flight data');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchFlights();

    return () => { cancelled = true; };
  }, [origin, destination]);

  // If no airports, show nothing (redirect will happen)
  if (!origin || !destination) return null;

  return (
    <main className="results-page" id="results-page">
      {/* Route Header */}
      <div className="results-header">
        <button className="back-btn" onClick={() => navigate('/')} id="back-btn">
          ← Back to Search
        </button>

        <div className="route-summary">
          <div className="route-endpoint">
            <span className="endpoint-iata">{origin.iata}</span>
            <span className="endpoint-city">{origin.city}</span>
          </div>
          <div className="route-arrow">
            <div className="arrow-line"></div>
            <span className="arrow-plane">✈</span>
            <div className="arrow-line"></div>
          </div>
          <div className="route-endpoint">
            <span className="endpoint-iata">{destination.iata}</span>
            <span className="endpoint-city">{destination.city}</span>
          </div>
        </div>
      </div>

      {/* Side-by-side layout: Flights LEFT, Map RIGHT */}
      <div className="results-body">
        {/* LEFT — Flight Results */}
        <section className="results-flights-panel">
          {loading && <Loader message="Fetching scheduled flights..." />}

          {error && (
            <div className="error-card glass-card" id="error-card">
              <div className="error-icon">⚠️</div>
              <h3>Something went wrong</h3>
              <p>{error}</p>
              <button
                className="retry-btn"
                onClick={() => window.location.reload()}
              >
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && (
            <FlightList flights={flights} total={total} />
          )}
        </section>

        {/* RIGHT — Sticky Map */}
        <section className="results-map-panel">
          <MapView origin={origin} destination={destination} />
        </section>
      </div>
    </main>
  );
}

export default ResultsPage;
