import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import { Circle, MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";

import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

import { getCurrentLocation } from "../../services/geolocationService";

// Vite bundles Leaflet's default marker images under a hashed path that
// the library's own CSS can't resolve at runtime — point it at the
// bundled asset URLs directly (a well-known react-leaflet + Vite gotcha).
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const HYDERABAD = [17.385, 78.4867];

function RecenterOnChange({ lat, lng, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo([lat, lng], zoom ?? map.getZoom(), { duration: 0.6 });
    // Only re-fly when the actual coordinates change — `map`/`zoom` are
    // stable, and re-running on every render would fight the user's own
    // pan/zoom on the map they're actively interacting with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lng]);
  return null;
}

function ClickToPick({ onPick }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

/** Interactive pick-the-exact-point map — free OpenStreetMap tiles, no API
 * key. Click anywhere or drag the pin to fine-tune the location the search
 * box / GPS landed on; the geofence circle updates live with the radius
 * field above it. */
export default function LocationMap({ latitude, longitude, radiusM = 100, onPick }) {
  const hasPoint = Boolean(latitude) && Boolean(longitude);
  const position = hasPoint ? [latitude, longitude] : HYDERABAD;
  const markerRef = useRef(null);
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState(null);

  const locateMe = async () => {
    setLocating(true);
    setLocateError(null);
    try {
      const result = await getCurrentLocation();
      onPick(result.latitude, result.longitude);
    } catch (err) {
      setLocateError(err.message);
    } finally {
      setLocating(false);
    }
  };

  return (
    <div className="relative rounded-[10px] overflow-hidden border border-border" style={{ height: 280 }}>
      <MapContainer
        center={position}
        zoom={hasPoint ? 16 : 12}
        scrollWheelZoom
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickToPick onPick={onPick} />
        <RecenterOnChange lat={position[0]} lng={position[1]} zoom={hasPoint ? 16 : undefined} />
        {hasPoint && (
          <>
            <Marker
              position={position}
              draggable
              ref={markerRef}
              eventHandlers={{
                dragend: () => {
                  const marker = markerRef.current;
                  if (marker) {
                    const { lat, lng } = marker.getLatLng();
                    onPick(lat, lng);
                  }
                },
              }}
            />
            <Circle
              center={position}
              radius={radiusM}
              pathOptions={{ color: "#2E74B5", fillColor: "#2E74B5", fillOpacity: 0.12, weight: 1.5 }}
            />
          </>
        )}
      </MapContainer>

      <button
        type="button"
        onClick={locateMe}
        disabled={locating}
        className="absolute bottom-2.5 right-2.5 z-[1000] h-9 w-9 rounded-full bg-surface border border-border shadow-dropdown flex items-center justify-center text-ink-2 hover:text-blue disabled:opacity-50 transition-colors"
        title="Center on my current location"
        aria-label="Center on my current location"
      >
        <i className={`ti ti-${locating ? "loader-2 animate-spin" : "current-location"}`} />
      </button>

      {!hasPoint && (
        <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-[1000] bg-navy/90 text-white text-[11px] font-semibold px-3 py-1.5 rounded-full pointer-events-none">
          Click the map to drop a pin, or search above
        </div>
      )}
      {locateError && (
        <div className="absolute top-2.5 left-2.5 right-2.5 z-[1000] bg-red text-white text-[11px] font-medium px-3 py-1.5 rounded-[8px]">
          {locateError}
        </div>
      )}
    </div>
  );
}
