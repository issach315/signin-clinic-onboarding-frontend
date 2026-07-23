/** Reverse geocoding via OpenStreetMap's free Nominatim API — no key
 * needed. Used to turn a lat/lng the user picked on the map (drag, click,
 * or GPS) into a human-readable address, so "Pinned from device GPS" isn't
 * the permanent address text. Best-effort: callers should treat failures
 * as non-fatal, since the pin/coordinates are already correct either way.
 * See https://operations.osmfoundation.org/policies/nominatim/ — capped at
 * ~1 req/s, which the map's drag/click debounce already respects. */
export async function reverseGeocode(latitude, longitude, { signal } = {}) {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=0`;
  const res = await fetch(url, { signal, headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`Reverse geocode failed (${res.status})`);
  const data = await res.json();
  if (!data?.display_name) throw new Error("No address found for this point");
  return { address: data.display_name, placeName: data.name || data.display_name.split(",")[0] };
}
