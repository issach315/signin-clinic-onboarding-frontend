/** Wraps the browser Geolocation API with the same rich, actionable error
 * reporting as the original onboarding prototype (secure-context check,
 * permission-state probing, accuracy reporting) — kept out of api/ because
 * this talks to the browser platform, not our backend. */
export async function getCurrentLocation({ timeout = 15000 } = {}) {
  if (!navigator.geolocation) {
    throw new GeoError("This browser has no location support. Search for the clinic above instead.");
  }

  if (!window.isSecureContext) {
    throw new GeoError(
      `Location needs https. You're on ${location.protocol} — this is why the button does ` +
        `nothing. Host the app over https (or test via localhost); search above works meanwhile.`,
    );
  }

  if (navigator.permissions) {
    try {
      const status = await navigator.permissions.query({ name: "geolocation" });
      if (status.state === "denied") {
        throw new GeoError(
          "Location is blocked for this site. Tap the icon in the address bar → Site settings → " +
            "allow Location, then retry.",
        );
      }
    } catch {
      // permissions API not supported for this query — fall through to the prompt itself
    }
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const accuracy = Math.round(pos.coords.accuracy);
        resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy,
          weak: accuracy > 100,
        });
      },
      (err) => {
        const messages = {
          1: "You denied the location prompt. Allow it in the address bar, or search above.",
          2: "Position unavailable — no GPS fix. Step near a window, or search above.",
          3: "Timed out waiting for GPS. Retry, or search above.",
        };
        reject(new GeoError(messages[err.code] || `Location failed: ${err.message}`));
      },
      { enableHighAccuracy: true, timeout, maximumAge: 0 },
    );
  });
}

export class GeoError extends Error {}
