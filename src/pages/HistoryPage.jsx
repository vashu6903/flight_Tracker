import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../utils/supabase';
import { useAuth } from '../context/AuthContext';
import './HistoryPage.css';

/**
 * HistoryPage — Shows the logged-in user's past flight searches
 */
function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // If not logged in, wait or redirect (handled by protected route ideally)
    if (!user) return;

    async function fetchHistory() {
      try {
        const { data, error } = await supabase
          .from('search_history')
          .select('*')
          .order('searched_at', { ascending: false });

        if (error) throw error;
        setHistory(data);
      } catch (err) {
        setError(err.message || 'Failed to fetch search history');
      } finally {
        setLoading(false);
      }
    }

    fetchHistory();
  }, [user]);

  // Handle clicking a past search to immediately search it again
  const handleReSearch = (item) => {
    navigate('/results', {
      state: {
        origin: { iata: item.origin_iata, city: item.origin_city },
        destination: { iata: item.dest_iata, city: item.dest_city }
      }
    });
  };

  if (loading) {
    return (
      <main className="history-page">
        <div className="history-loader">Loading your past searches...</div>
      </main>
    );
  }

  return (
    <main className="history-page">
      <div className="history-header">
        <h1>Your Search History</h1>
        <p>Review and quickly re-run your previous flight route searches.</p>
      </div>

      {error && <div className="history-error">⚠️ {error}</div>}

      {history.length === 0 && !error ? (
        <div className="history-empty glass-card">
          <div className="empty-icon">📭</div>
          <h2>No Search History</h2>
          <p>You haven't searched for any flights yet. Head to the homepage to get started!</p>
          <button className="search-now-btn" onClick={() => navigate('/')}>
            Search Flights
          </button>
        </div>
      ) : (
        <div className="history-grid">
          {history.map((item) => (
            <div key={item.id} className="history-card glass-card">
              <div className="history-route">
                <div className="history-endpoint">
                  <span className="history-iata">{item.origin_iata}</span>
                  <span className="history-city">{item.origin_city}</span>
                </div>
                
                <div className="history-arrow">
                  <div className="arrow-line"></div>
                  <span>✈</span>
                  <div className="arrow-line"></div>
                </div>

                <div className="history-endpoint">
                  <span className="history-iata">{item.dest_iata}</span>
                  <span className="history-city">{item.dest_city}</span>
                </div>
              </div>

              <div className="history-meta">
                <span className="history-date">
                  {new Date(item.searched_at).toLocaleDateString('en-US', {
                    month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
                  })}
                </span>
                {item.flights_found !== null && (
                  <span className="history-count">{item.flights_found} flights found</span>
                )}
              </div>

              <button 
                className="re-search-btn"
                onClick={() => handleReSearch(item)}
              >
                Search Again
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

export default HistoryPage;
