import site from '../data/site.json';
import { Icon } from './Icon.jsx';

// Najafgarh, Delhi 110043 (the area, not a street address).
const LAT = 28.609;
const LON = 76.98;
const EMBED_URL = `https://www.openstreetmap.org/export/embed.html?bbox=${LON - 0.035},${LAT - 0.022},${LON + 0.035},${LAT + 0.022}&layer=mapnik`;

export const MAP_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.location)}`;

/** A still map with a pin in the middle; a click opens Google Maps. The iframe
 * is larger than its frame to crop the zoom buttons, so the OpenStreetMap
 * credit is added back here. */
export function MapView({ className = '' }) {
  return (
    <div className={`map-view ${className}`}>
      <iframe src={EMBED_URL} title={`Map of ${site.location}`} loading="lazy" tabIndex={-1} />
      <a className="map-view-open" href={MAP_URL} target="_blank" rel="noopener noreferrer" aria-label={`Open ${site.location} in Google Maps`}>
        <span className="map-view-pin">
          <Icon name="map-pin" size={18} />
        </span>
      </a>
      <a className="map-view-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
        © OpenStreetMap
      </a>
    </div>
  );
}
