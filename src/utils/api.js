/**
 * api.js — AviationStack API utility functions
 * Handles flight search requests via Vite dev server proxy
 * API key is stored in .env file (VITE_AVIATIONSTACK_API_KEY)
 */

const API_KEY = import.meta.env.VITE_AVIATIONSTACK_API_KEY;

/**
 * Search for scheduled flights between two airports
 * @param {string} depIata - Departure airport IATA code (e.g., "DEL")
 * @param {string} arrIata - Arrival airport IATA code (e.g., "BOM")
 * @returns {Promise<Object>} - API response with flight data
 */
export async function searchFlights(depIata, arrIata) {
  // Build the query string — simple dep/arr lookup (works on free plan)
  const params = new URLSearchParams({
    access_key: API_KEY,
    dep_iata: depIata.toUpperCase(),
    arr_iata: arrIata.toUpperCase(),
  });

  try {
    // Use the Vite proxy (/api) to avoid CORS and mixed-content issues
    const response = await fetch(`/api/v1/flights?${params.toString()}`);

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const data = await response.json();

    // Check for API-level errors
    if (data.error) {
      throw new Error(data.error.message || 'An error occurred with the API');
    }

    return data;
  } catch (error) {
    console.error('Flight search error:', error);
    throw error;
  }
}

/**
 * Format a UTC date/time string to a readable local time
 * @param {string} dateStr - ISO date string from API
 * @returns {string} - Formatted time (e.g., "14:30")
 */
export function formatTime(dateStr) {
  if (!dateStr) return '--:--';
  const date = new Date(dateStr);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

/**
 * Format a UTC date/time string to a readable date
 * @param {string} dateStr - ISO date string from API
 * @returns {string} - Formatted date (e.g., "20 Apr 2026")
 */
export function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Calculate approximate flight duration between two times
 * @param {string} depTime - Departure time ISO string
 * @param {string} arrTime - Arrival time ISO string
 * @returns {string} - Duration string (e.g., "2h 15m")
 */
export function calcDuration(depTime, arrTime) {
  if (!depTime || !arrTime) return 'N/A';
  const dep = new Date(depTime);
  const arr = new Date(arrTime);
  let diffMs = arr - dep;

  // Handle next-day arrivals
  if (diffMs < 0) diffMs += 24 * 60 * 60 * 1000;

  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${minutes}m`;
}
