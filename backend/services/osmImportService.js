// backend/services/osmImportService.js — import d'établissements depuis
// OpenStreetMap via l'API Overpass (IDEA-027). Licence ODbL : attribution
// « © les contributeurs d'OpenStreetMap » portée sur chaque fiche importée
// (champ source) et dans la description. Usage mesuré de l'API publique
// (une requête par ville, limite de résultats).
const OVERPASS_URL = "https://overpass-api.de/api/interpreter";

// Correspondance tags OSM → types DeckLab (CLAUDE.md §5.1).
const OSM_TYPE_MAP = [
  { filter: '["amenity"="nightclub"]', type: "nightclub" },
  { filter: '["amenity"="bar"]', type: "bar" },
  { filter: '["amenity"="pub"]', type: "bar" },
  { filter: '["amenity"="casino"]', type: "casino" },
  { filter: '["leisure"="dance"]', type: "club" },
  { filter: '["amenity"="events_venue"]', type: "private_venue" },
  { filter: '["amenity"="music_venue"]', type: "concert_hall" },
];

// Interroge Overpass autour d'un point (rayon en mètres).
export const fetchOsmVenues = async ({ latitude, longitude, radius = 5000, limit = 60 }) => {
  const around = `around:${Math.min(20000, Math.max(500, radius))},${latitude},${longitude}`;
  const clauses = OSM_TYPE_MAP.map(({ filter }) => `nwr${filter}(${around});`).join("\n");
  const query = `[out:json][timeout:25];(${clauses});out center ${Math.min(200, limit)};`;

  const response = await fetch(OVERPASS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `data=${encodeURIComponent(query)}`,
  });
  if (!response.ok) {
    const error = new Error(`Overpass indisponible (${response.status}) — réessayez dans quelques minutes`);
    error.statusCode = 502;
    throw error;
  }
  const data = await response.json();

  return (data.elements || [])
    .map((el) => {
      const tags = el.tags || {};
      const lat = el.lat ?? el.center?.lat;
      const lon = el.lon ?? el.center?.lon;
      if (!tags.name || lat === undefined || lon === undefined) return null;
      const matched = OSM_TYPE_MAP.find(({ filter }) => {
        const [, key, value] = filter.match(/\["([^"]+)"="([^"]+)"\]/) || [];
        return key && tags[key] === value;
      });
      return {
        sourceId: `${el.type}/${el.id}`,
        name: String(tags.name).slice(0, 120),
        type: matched?.type || "bar",
        latitude: lat,
        longitude: lon,
        address: [tags["addr:housenumber"], tags["addr:street"]].filter(Boolean).join(" "),
        city: tags["addr:city"] || "",
        website: tags.website || tags["contact:website"] || "",
        phone: tags.phone || tags["contact:phone"] || "",
      };
    })
    .filter(Boolean)
    .slice(0, limit);
};

export const OSM_ATTRIBUTION = "Données © les contributeurs d'OpenStreetMap (ODbL)";
