import './Loader.css';

/**
 * Loader — Premium loading animation with airplane icon
 * Shows while flight data is being fetched
 * @param {string} message - Custom loading message
 */
function Loader({ message = 'Searching for flights...' }) {
  return (
    <div className="loader-container" id="loader">
      <div className="loader-content">
        <div className="loader-orbit">
          <div className="orbit-ring"></div>
          <div className="orbit-plane">✈</div>
        </div>
        <p className="loader-message">{message}</p>
        <div className="loader-dots">
          <span className="dot"></span>
          <span className="dot"></span>
          <span className="dot"></span>
        </div>
      </div>
    </div>
  );
}

export default Loader;
