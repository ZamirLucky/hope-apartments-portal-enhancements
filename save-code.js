
// save-code.js
<script>
        window.batteryData = <?= json_encode($batteryData ?? [], JSON_HEX_TAG|JSON_HEX_APOS|JSON_HEX_AMP|JSON_HEX_QUOT) ?>;
</script>

//
function toPoint(d) {
  // your device shape -> geolib shape
  return { latitude: Number(d.lat), longitude: Number(d.lng) };
}

// Naive version: check all points
function computeNearby(origin, { radiusMeters = 500, topN = 20 } = {}) {
  const center = toPoint(origin);
  const kept = [];

  for (const d of window.batteryIndex || []) {
    if (String(d.id) === String(origin.id)) continue;
    const p = toPoint(d);

    if (geolib.isPointWithinRadius(p, center, radiusMeters)) {
      const distance = geolib.getDistance(p, center); // meters
      kept.push({ ...d, distance });
    }
  }

  kept.sort((a, b) => a.distance - b.distance);
  return kept.slice(0, topN);
}

// Optimized version with bounding box pre-check
function shortlistWithBounds(origin, radiusMeters = 500, topN = 20) {
  const center = toPoint(origin);
  const [sw, ne] = geolib.getBoundsOfDistance(center, radiusMeters);

  const inBox = (p) =>
    p.latitude  >= sw.latitude  && p.latitude  <= ne.latitude &&
    p.longitude >= sw.longitude && p.longitude <= ne.longitude;

  const kept = [];
  for (const d of window.batteryIndex || []) {
    if (String(d.id) === String(origin.id)) continue;
    const p = toPoint(d);
    if (!inBox(p)) continue; // cheap reject

    if (geolib.isPointWithinRadius(p, center, radiusMeters)) {
      kept.push({ ...d, distance: geolib.getDistance(p, center) });
    }
  }
  kept.sort((a,b)=>a.distance-b.distance);
  return kept.slice(0, topN);
}

// Format distance nicely
function fmtDistance(m) {
  return m < 1000
    ? `${Math.round(m)} m`
    : `${geolib.convertDistance(m, 'km').toFixed(1)} km`;
}


//Quick console tests (to prove everything works)
// two nearby points
const a = { latitude: 51.525, longitude: 7.4575 };
const b = { latitude: 51.5175, longitude: 7.4678 };

// docs-style calls:
geolib.isPointWithinRadius(a, b, 5000);  // true
geolib.getDistance(a, b);                 // -> meters (number)
geolib.convertDistance(14200, 'km');      // 14.2 (README example) 


