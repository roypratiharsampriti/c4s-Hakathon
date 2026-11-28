/**
 * Calculates great-circle distance in meters between two GPS coordinates using the Haversine formula.
 */
function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Finds an active (non-resolved) complaint of the same category within radiusMeters.
 */
function findNearbyDuplicate(existingComplaints, category, lat, lng, radiusMeters = 150) {
  let closest = null;
  let minDistance = Infinity;

  for (const item of existingComplaints) {
    if (item.status === "Resolved") continue;
    if (item.category.toLowerCase() !== category.toLowerCase()) continue;

    const dist = haversineMeters(lat, lng, Number(item.latitude), Number(item.longitude));
    if (dist <= radiusMeters && dist < minDistance) {
      minDistance = dist;
      closest = { complaint: item, distanceMeters: Math.round(dist) };
    }
  }

  return closest;
}

module.exports = { haversineMeters, findNearbyDuplicate };
