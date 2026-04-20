import { useState, useRef, useEffect } from 'react';
import airports from '../data/airports';
import './SearchForm.css';

/**
 * SearchForm — Origin & Destination airport input with autocomplete
 * Features dropdown filtering against the built-in airports dataset
 * @param {Function} onSearch - Callback with (origin, destination) airport objects
 * @param {Object} initialOrigin - Pre-fill origin (for back navigation)
 * @param {Object} initialDest - Pre-fill destination (for back navigation)
 */
function SearchForm({ onSearch, initialOrigin = null, initialDest = null }) {
  // Input text states
  const [originQuery, setOriginQuery] = useState(
    initialOrigin ? `${initialOrigin.city} (${initialOrigin.iata})` : ''
  );
  const [destQuery, setDestQuery] = useState(
    initialDest ? `${initialDest.city} (${initialDest.iata})` : ''
  );

  // Selected airport objects
  const [origin, setOrigin] = useState(initialOrigin);
  const [dest, setDest] = useState(initialDest);

  // Dropdown visibility
  const [showOriginDropdown, setShowOriginDropdown] = useState(false);
  const [showDestDropdown, setShowDestDropdown] = useState(false);

  // Refs for click-outside detection
  const originRef = useRef(null);
  const destRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (originRef.current && !originRef.current.contains(e.target)) {
        setShowOriginDropdown(false);
      }
      if (destRef.current && !destRef.current.contains(e.target)) {
        setShowDestDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter airports based on query text
  function filterAirports(query) {
    if (!query || query.length < 1) return [];
    const q = query.toLowerCase();
    return airports
      .filter(
        (a) =>
          a.iata.toLowerCase().includes(q) ||
          a.city.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          a.country.toLowerCase().includes(q)
      )
      .slice(0, 8); // Limit to 8 suggestions
  }

  // Handle origin input change
  function handleOriginChange(e) {
    setOriginQuery(e.target.value);
    setOrigin(null); // Reset selection when user edits
    setShowOriginDropdown(true);
  }

  // Handle destination input change
  function handleDestChange(e) {
    setDestQuery(e.target.value);
    setDest(null);
    setShowDestDropdown(true);
  }

  // Select an airport from the origin dropdown
  function selectOrigin(airport) {
    setOrigin(airport);
    setOriginQuery(`${airport.city} (${airport.iata})`);
    setShowOriginDropdown(false);
  }

  // Select an airport from the destination dropdown
  function selectDest(airport) {
    setDest(airport);
    setDestQuery(`${airport.city} (${airport.iata})`);
    setShowDestDropdown(false);
  }

  // Swap origin & destination
  function handleSwap() {
    setOrigin(dest);
    setDest(origin);
    setOriginQuery(destQuery);
    setDestQuery(originQuery);
  }

  // Submit the search
  function handleSubmit(e) {
    e.preventDefault();
    if (origin && dest) {
      onSearch(origin, dest);
    }
  }

  const originResults = filterAirports(originQuery);
  const destResults = filterAirports(destQuery);

  return (
    <form className="search-form glass-card" onSubmit={handleSubmit} id="search-form">
      <div className="search-form-header">
        <h2 className="search-form-title">
          <span className="search-icon">🔍</span>
          Search Flights
        </h2>
        <p className="search-form-subtitle">Find flights between any two airports worldwide</p>
      </div>

      <div className="search-fields">
        {/* Origin Input */}
        <div className="field-group" ref={originRef}>
          <label className="field-label" htmlFor="origin-input">
            <span className="label-icon dep-icon">⬆</span>
            Departure
          </label>
          <div className="input-wrapper">
            <input
              id="origin-input"
              type="text"
              className="field-input"
              placeholder="City or airport code..."
              value={originQuery}
              onChange={handleOriginChange}
              onFocus={() => originQuery && setShowOriginDropdown(true)}
              autoComplete="off"
            />
            {origin && <span className="input-badge">{origin.iata}</span>}
          </div>
          {showOriginDropdown && originResults.length > 0 && (
            <ul className="autocomplete-dropdown">
              {originResults.map((airport) => (
                <li
                  key={airport.iata}
                  className="autocomplete-item"
                  onClick={() => selectOrigin(airport)}
                >
                  <span className="ac-iata">{airport.iata}</span>
                  <div className="ac-details">
                    <span className="ac-city">{airport.city}</span>
                    <span className="ac-name">{airport.name}</span>
                  </div>
                  <span className="ac-country">{airport.country}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Swap Button */}
        <button
          type="button"
          className="swap-btn"
          onClick={handleSwap}
          title="Swap origin and destination"
          id="swap-btn"
        >
          ⇄
        </button>

        {/* Destination Input */}
        <div className="field-group" ref={destRef}>
          <label className="field-label" htmlFor="dest-input">
            <span className="label-icon arr-icon">⬇</span>
            Arrival
          </label>
          <div className="input-wrapper">
            <input
              id="dest-input"
              type="text"
              className="field-input"
              placeholder="City or airport code..."
              value={destQuery}
              onChange={handleDestChange}
              onFocus={() => destQuery && setShowDestDropdown(true)}
              autoComplete="off"
            />
            {dest && <span className="input-badge">{dest.iata}</span>}
          </div>
          {showDestDropdown && destResults.length > 0 && (
            <ul className="autocomplete-dropdown">
              {destResults.map((airport) => (
                <li
                  key={airport.iata}
                  className="autocomplete-item"
                  onClick={() => selectDest(airport)}
                >
                  <span className="ac-iata">{airport.iata}</span>
                  <div className="ac-details">
                    <span className="ac-city">{airport.city}</span>
                    <span className="ac-name">{airport.name}</span>
                  </div>
                  <span className="ac-country">{airport.country}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Search Button */}
      <button
        type="submit"
        className="search-btn"
        disabled={!origin || !dest}
        id="search-btn"
      >
        <span className="search-btn-icon">✈</span>
        <span>Search Flights</span>
      </button>
    </form>
  );
}

export default SearchForm;
