import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './MapView.css';

/**
 * Generate points along a great-circle arc between two coordinates
 * This creates the curved flight path on the map
 * @param {Array} start - [lat, lng] of origin
 * @param {Array} end - [lat, lng] of destination
 * @param {number} numPoints - Number of intermediate points
 * @returns {Array} Array of [lat, lng] points along the arc
 */
function greatCircleArc(start, end, numPoints = 100) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const toDeg = (rad) => (rad * 180) / Math.PI;

  const lat1 = toRad(start[0]);
  const lng1 = toRad(start[1]);
  const lat2 = toRad(end[0]);
  const lng2 = toRad(end[1]);

  const points = [];
  for (let i = 0; i <= numPoints; i++) {
    const f = i / numPoints;
    const d = Math.acos(
      Math.sin(lat1) * Math.sin(lat2) +
      Math.cos(lat1) * Math.cos(lat2) * Math.cos(lng2 - lng1)
    );

    // Handle very short distances
    if (d < 0.00001) {
      points.push([start[0], start[1]]);
      continue;
    }

    const A = Math.sin((1 - f) * d) / Math.sin(d);
    const B = Math.sin(f * d) / Math.sin(d);

    const x = A * Math.cos(lat1) * Math.cos(lng1) + B * Math.cos(lat2) * Math.cos(lng2);
    const y = A * Math.cos(lat1) * Math.sin(lng1) + B * Math.cos(lat2) * Math.sin(lng2);
    const z = A * Math.sin(lat1) + B * Math.sin(lat2);

    const lat = toDeg(Math.atan2(z, Math.sqrt(x * x + y * y)));
    const lng = toDeg(Math.atan2(y, x));
    points.push([lat, lng]);
  }
  return points;
}

// Custom pulsing marker icon creator
function createPulsingIcon(color) {
  return L.divIcon({
    className: 'pulsing-marker',
    html: `
      <div class="marker-pin" style="background: ${color}; box-shadow: 0 0 12px ${color};">
        <div class="marker-pulse" style="border-color: ${color};"></div>
      </div>
    `,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
    popupAnchor: [0, -14],
  });
}

/**
 * FitBounds — Helper component to auto-zoom the map to show both markers
 */
function FitBounds({ origin, destination }) {
  const map = useMap();

  useEffect(() => {
    if (origin && destination) {
      const bounds = L.latLngBounds(
        [origin.lat, origin.lng],
        [destination.lat, destination.lng]
      );
      map.fitBounds(bounds, { padding: [60, 60], maxZoom: 6 });
    }
  }, [map, origin, destination]);

  return null;
}

/**
 * MapView — Interactive Leaflet world map
 * @param {Object} origin - Origin airport object (with lat, lng)
 * @param {Object} destination - Destination airport object (with lat, lng)
 * @param {boolean} isBackground - If true, renders dimmed background map (for homepage)
 * @param {string} className - Additional CSS class
 */
function MapView({ origin = null, destination = null, isBackground = false, className = '' }) {
  // Determine map center
  const center = origin && destination
    ? [(origin.lat + destination.lat) / 2, (origin.lng + destination.lng) / 2]
    : [20, 0]; // Default world center

  const zoom = origin && destination ? 4 : 2;

  // Generate flight arc
  const arcPoints = origin && destination
    ? greatCircleArc([origin.lat, origin.lng], [destination.lat, destination.lng])
    : [];

  // Marker icons
  const depIcon = createPulsingIcon('#22c55e');
  const arrIcon = createPulsingIcon('#ef4444');

  return (
    <div className={`map-container ${isBackground ? 'map-background' : ''} ${className}`} id="map-view">
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={!isBackground}
        dragging={!isBackground}
        zoomControl={!isBackground}
        doubleClickZoom={!isBackground}
        attributionControl={!isBackground}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
        />

        {/* Auto-fit bounds when markers exist */}
        {origin && destination && (
          <FitBounds origin={origin} destination={destination} />
        )}

        {/* Origin Marker */}
        {origin && (
          <Marker position={[origin.lat, origin.lng]} icon={depIcon}>
            <Popup>
              <div className="map-popup">
                <strong>🛫 Departure</strong>
                <span>{origin.city} ({origin.iata})</span>
                <span className="popup-name">{origin.name}</span>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Destination Marker */}
        {destination && (
          <Marker position={[destination.lat, destination.lng]} icon={arrIcon}>
            <Popup>
              <div className="map-popup">
                <strong>🛬 Arrival</strong>
                <span>{destination.city} ({destination.iata})</span>
                <span className="popup-name">{destination.name}</span>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Flight Arc */}
        {arcPoints.length > 0 && (
          <Polyline
            positions={arcPoints}
            pathOptions={{
              color: '#38bdf8',
              weight: 2.5,
              opacity: 0.8,
              dashArray: '8, 8',
              lineCap: 'round',
            }}
          />
        )}
      </MapContainer>
    </div>
  );
}

export default MapView;
