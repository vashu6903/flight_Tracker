import { formatTime, formatDate, calcDuration } from '../utils/api';
import './FlightCard.css';

/**
 * FlightCard — Displays a single flight result in a premium card layout
 * Shows airline, flight number, times, terminals, gates, and status badge
 * @param {Object} flight - Flight data object from AviationStack API
 * @param {number} index - Index for staggered animation
 */
function FlightCard({ flight, index }) {
  const { departure, arrival, airline, flight: flightInfo, flight_status } = flight;

  // Calculate duration
  const duration = calcDuration(departure?.scheduled, arrival?.scheduled);

  // Determine status class
  const statusClass = flight_status || 'scheduled';

  return (
    <article
      className="flight-card glass-card"
      style={{ animationDelay: `${index * 0.08}s` }}
      id={`flight-card-${index}`}
    >
      {/* Card Header — Airline & Flight Number */}
      <div className="flight-card-header">
        <div className="airline-info">
          <span className="airline-name">{airline?.name || 'Unknown Airline'}</span>
          <span className="flight-number">{flightInfo?.iata || flightInfo?.icao || 'N/A'}</span>
        </div>
        <span className={`status-badge ${statusClass}`}>
          {flight_status || 'scheduled'}
        </span>
      </div>

      {/* Card Body — Route Timeline */}
      <div className="flight-route">
        {/* Departure */}
        <div className="route-point departure">
          <span className="route-time">{formatTime(departure?.scheduled)}</span>
          <span className="route-iata">{departure?.iata || '---'}</span>
          <span className="route-city">{departure?.airport || 'Unknown'}</span>
          <span className="route-date">{formatDate(departure?.scheduled)}</span>
        </div>

        {/* Timeline Connector */}
        <div className="route-connector">
          <div className="connector-line">
            <span className="connector-plane">✈</span>
          </div>
          <span className="connector-duration">{duration}</span>
        </div>

        {/* Arrival */}
        <div className="route-point arrival">
          <span className="route-time">{formatTime(arrival?.scheduled)}</span>
          <span className="route-iata">{arrival?.iata || '---'}</span>
          <span className="route-city">{arrival?.airport || 'Unknown'}</span>
          <span className="route-date">{formatDate(arrival?.scheduled)}</span>
        </div>
      </div>

      {/* Card Footer — Extra Details */}
      <div className="flight-details">
        {departure?.terminal && (
          <div className="detail-chip">
            <span className="detail-label">Terminal</span>
            <span className="detail-value">{departure.terminal}</span>
          </div>
        )}
        {departure?.gate && (
          <div className="detail-chip">
            <span className="detail-label">Gate</span>
            <span className="detail-value">{departure.gate}</span>
          </div>
        )}
        {departure?.delay && departure.delay > 0 && (
          <div className="detail-chip delay-chip">
            <span className="detail-label">Delay</span>
            <span className="detail-value">{departure.delay} min</span>
          </div>
        )}
      </div>
    </article>
  );
}

export default FlightCard;
