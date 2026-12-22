// Géocodage d'adresse via l'API Mapbox Geocoding (DEC-018).
// Appelé côté serveur uniquement — le MAPBOX_TOKEN n'est jamais exposé au client.
const geocodeAddress = async ({ address, city, country }) => {
  const token = process.env.MAPBOX_TOKEN;
  if (!token) {
    throw new Error("MAPBOX_TOKEN manquant dans la configuration serveur");
  }

  const query = [address, city, country].filter(Boolean).join(", ");
  if (!query) {
    throw new Error("Adresse vide");
  }

  const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
    query
  )}.json?access_token=${token}&limit=1&language=fr`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Géocodage indisponible (HTTP ${response.status})`);
  }

  const data = await response.json();
  const feature = data.features?.[0];
  if (!feature) {
    return null; // adresse introuvable
  }

  return {
    longitude: feature.center[0],
    latitude: feature.center[1],
    placeName: feature.place_name,
  };
};

export default geocodeAddress;
