import FlightCard from './FlightCard';
import './FlightList.css';

/**
 * FlightList — Renders a grid of FlightCards with count header
 * Shows empty state when no flights found
 * @param {Array} flights - Array of flight objects from API
 * @param {number} total - Total flights available from API pagination
 */
function FlightList({ flights = [], total = 0 }) {
  if (!flights || flights.length === 0) {
    return (
      <div className="flight-list-empty" id="flight-list-empty">
        <div className="empty-icon">🛫</div>
        <h3>No flights found</h3>
        <p>
          We couldn't find any flights for this route. Try a different origin or
          destination airport.
        </p>
      </div>
    );
  }

  return (
    <div className="flight-list" id="flight-list">
      <div className="flight-list-header">
        <h2 className="flight-list-title">
          ✈ Available Flights
        </h2>
        <span className="flight-count">
          Showing {flights.length} of {total} flights
        </span>
      </div>

      <div className="flight-grid">
        {flights.map((flight, index) => (
          <FlightCard
            key={`${flight.flight?.iata || ''}-${index}`}
            flight={flight}
            index={index}
          />
        ))}
      </div>
    </div>
  );
}

export default FlightList;
