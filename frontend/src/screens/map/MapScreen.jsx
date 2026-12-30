// screens/map/MapScreen.jsx — DJ Map (DEC-020) :
// carte Mapbox GL JS sombre, clustering, recherche de ville, recherche dans la
// zone affichée, filtres, liste synchronisée et fiche en panneau latéral
// (URL partageable : /map?venue=<id>).
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import {
  useGetMapConfigQuery,
  useLazyGetMapVenuesQuery,
  usePublicGeocodeMutation,
  useSuggestVenueMutation,
} from "../../slices/venuesApiSlice";
import { VENUE_TYPES } from "../../components/venues/VenueForm";
import VenuePanel from "./VenuePanel";
import "./MapScreen.scss";

const toGeoJSON = (venues) => ({
  type: "FeatureCollection",
  features: venues.map((venue) => ({
    type: "Feature",
    geometry: venue.location,
    properties: {
      id: venue._id,
      name: venue.name,
      type: venue.type,
      city: venue.city,
      hiring: venue.hiringActive,
      verified: venue.verificationStatus === "verified",
    },
  })),
});

const MapScreen = () => {
  const { t } = useTranslation();
  const mapContainer = useRef(null);
  const mapRef = useRef(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedVenueId = searchParams.get("venue");
  // setSearchParams change d'identité à chaque navigation (react-router) :
  // on passe par une ref pour ne jamais recréer la carte.
  const setSearchParamsRef = useRef(setSearchParams);
  setSearchParamsRef.current = setSearchParams;

  const { data: config } = useGetMapConfigQuery();
  const [fetchVenues, { data: venues }] = useLazyGetMapVenuesQuery();
  const [geocode, { isLoading: searching }] = usePublicGeocodeMutation();

  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [style, setStyle] = useState("");
  const [hiring, setHiring] = useState(false);
  const [verified, setVerified] = useState(false);
  const [notice, setNotice] = useState(null);
  const [is3d, setIs3d] = useState(true);
  const is3dRef = useRef(true);
  // DJ Map v2 (IDEA-027) : proposition communautaire + « autour de moi ».
  const { userInfo } = useSelector((state) => state.auth);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [suggest, { isLoading: suggesting }] = useSuggestVenueMutation();
  const [suggestForm, setSuggestForm] = useState({
    name: "",
    type: "bar",
    address: "",
    city: "",
    country: "",
    website: "",
  });
  const [suggestNotice, setSuggestNotice] = useState(null);

  const locateMe = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        mapRef.current?.flyTo({
          center: [position.coords.longitude, position.coords.latitude],
          zoom: 13,
          essential: true,
        });
      },
      () => setNotice(t("map.geoDenied"))
    );
  };

  const submitSuggest = async (e) => {
    e.preventDefault();
    setSuggestNotice(null);
    try {
      await suggest(suggestForm).unwrap();
      setSuggestNotice({ ok: true, text: t("map.suggest.sent") });
      setSuggestForm({ name: "", type: "bar", address: "", city: "", country: "", website: "" });
    } catch (err) {
      setSuggestNotice({ ok: false, text: err?.data?.message || t("auth.errors.generic") });
    }
  };
  const filtersRef = useRef({ type, style, hiring, verified });
  filtersRef.current = { type, style, hiring, verified };

  // Recharge les fiches de la zone affichée (filtres courants).
  const searchArea = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const bounds = map.getBounds();
    const f = filtersRef.current;
    fetchVenues({
      west: bounds.getWest(),
      south: bounds.getSouth(),
      east: bounds.getEast(),
      north: bounds.getNorth(),
      type: f.type,
      style: f.style,
      hiring: f.hiring ? "true" : "",
      verified: f.verified ? "true" : "",
    });
  }, [fetchVenues]);

  // ===== Initialisation de la carte =====
  useEffect(() => {
    if (!config?.mapboxToken || mapRef.current) return;
    mapboxgl.accessToken = config.mapboxToken;

    // Style Mapbox STANDARD (DEC-068) : bâtiments 3D natifs, monuments,
    // éclairage dynamique — préréglage « dusk » (crépuscule), le plus proche
    // de la charte Néon Club (ciel violet, lumières chaudes).
    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/standard",
      center: [50, 18],
      zoom: 1.6,
      attributionControl: true,
      antialias: true,
      config: {
        basemap: {
          lightPreset: "dusk",
          show3dObjects: true,
        },
      },
    });
    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl(), "top-right");

    map.on("load", () => {
      // Le style Standard gère lui-même les bâtiments 3D et l'éclairage
      // « dusk » (DEC-068) — aucune couche d'extrusion maison nécessaire.
      map.addSource("venues", {
        type: "geojson",
        data: toGeoJSON([]),
        cluster: true,
        clusterMaxZoom: 13,
        clusterRadius: 48,
      });

      // Clusters : halo violet — slot "top" : au-dessus des bâtiments 3D
      // et des POI du style Standard, sous les étiquettes de villes.
      map.addLayer({
        id: "clusters",
        type: "circle",
        slot: "top",
        source: "venues",
        filter: ["has", "point_count"],
        paint: {
          "circle-color": "#8B2FF5",
          "circle-opacity": 0.85,
          "circle-radius": ["step", ["get", "point_count"], 16, 10, 22, 50, 30],
          "circle-stroke-width": 6,
          "circle-stroke-color": "rgba(162, 75, 255, 0.3)",
        },
      });
      map.addLayer({
        id: "cluster-count",
        type: "symbol",
        slot: "top",
        source: "venues",
        filter: ["has", "point_count"],
        layout: {
          "text-field": ["get", "point_count_abbreviated"],
          "text-font": ["DIN Pro Bold", "Arial Unicode MS Bold"],
          "text-size": 13,
        },
        paint: { "text-color": "#ffffff" },
      });

      // Points : magenta si recrute, violet sinon — halo émissif pour rester
      // lisibles dans l'éclairage crépusculaire du style Standard.
      map.addLayer({
        id: "venue-point",
        type: "circle",
        slot: "top",
        source: "venues",
        filter: ["!", ["has", "point_count"]],
        paint: {
          "circle-color": ["case", ["get", "hiring"], "#E879F9", "#A24BFF"],
          "circle-radius": 8,
          "circle-stroke-width": 2,
          "circle-stroke-color": "#06040B",
          "circle-emissive-strength": 1,
        },
      });

      map.on("click", "clusters", (e) => {
        const feature = map.queryRenderedFeatures(e.point, { layers: ["clusters"] })[0];
        map
          .getSource("venues")
          .getClusterExpansionZoom(feature.properties.cluster_id, (err, zoom) => {
            if (err) return;
            map.easeTo({ center: feature.geometry.coordinates, zoom });
          });
      });
      map.on("click", "venue-point", (e) => {
        const feature = e.features[0];
        setSearchParamsRef.current({ venue: feature.properties.id });
        // Recentrage sur l'établissement, caméra inclinée en mode 3D.
        map.flyTo({
          center: feature.geometry.coordinates,
          zoom: Math.max(map.getZoom(), 15.8),
          pitch: is3dRef.current ? 55 : 0,
          essential: true,
        });
      });
      ["clusters", "venue-point"].forEach((layer) => {
        map.on("mouseenter", layer, () => (map.getCanvas().style.cursor = "pointer"));
        map.on("mouseleave", layer, () => (map.getCanvas().style.cursor = ""));
      });

      map.on("moveend", searchArea);
      searchArea();
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [config, searchArea]);

  // ===== Mise à jour des données =====
  useEffect(() => {
    const map = mapRef.current;
    if (map && map.getSource("venues") && venues) {
      map.getSource("venues").setData(toGeoJSON(venues));
    }
  }, [venues]);

  // Les filtres relancent la recherche dans la zone courante.
  useEffect(() => {
    searchArea();
  }, [type, style, hiring, verified, searchArea]);

  const submitSearch = async (e) => {
    e.preventDefault();
    setNotice(null);
    if (!query.trim()) return;
    try {
      const res = await geocode({ city: query.trim() }).unwrap();
      mapRef.current?.flyTo({ center: [res.longitude, res.latitude], zoom: 11 });
    } catch (err) {
      setNotice(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const openVenue = (venue) => {
    setSearchParams({ venue: venue._id });
    mapRef.current?.flyTo({
      center: venue.location.coordinates,
      zoom: 15.8,
      pitch: is3dRef.current ? 55 : 0,
      essential: true,
    });
  };

  // Bascule 3D : incline la caméra et active/coupe les objets 3D du style
  // Standard (bâtiments, monuments) via la configuration du basemap.
  const toggle3d = () => {
    const next = !is3d;
    setIs3d(next);
    is3dRef.current = next;
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({ pitch: next ? 55 : 0, bearing: next ? map.getBearing() : 0, duration: 600 });
    try {
      map.setConfigProperty("basemap", "show3dObjects", next);
    } catch {
      // style non chargé : la config initiale s'appliquera
    }
  };

  return (
    <div className="dl-map">
      {/* ===== Barre de recherche et filtres ===== */}
      <div className="dl-map__toolbar">
        <form onSubmit={submitSearch} className="dl-map__search">
          <input
            type="search"
            placeholder={t("map.searchPlaceholder")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" disabled={searching}>
            {t("map.search")}
          </button>
        </form>
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">{t("venues.admin.allTypes")}</option>
          {VENUE_TYPES.map((vt) => (
            <option key={vt} value={vt}>
              {t(`venues.types.${vt}`)}
            </option>
          ))}
        </select>
        <input
          type="text"
          className="dl-map__style-filter"
          placeholder={t("map.styleFilter")}
          value={style}
          onChange={(e) => setStyle(e.target.value)}
        />
        <label className="dl-map__check">
          <input type="checkbox" checked={hiring} onChange={(e) => setHiring(e.target.checked)} />
          {t("map.hiringFilter")}
        </label>
        <label className="dl-map__check">
          <input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} />
          {t("map.verifiedFilter")}
        </label>
        <button type="button" className="dl-pill" onClick={locateMe}>
          📍 {t("map.aroundMe")}
        </button>
        {userInfo && (
          <button
            type="button"
            className="dl-pill dl-pill--violet"
            onClick={() => setSuggestOpen(!suggestOpen)}
          >
            ＋ {t("map.suggest.button")}
          </button>
        )}
      </div>

      {/* ===== Proposer un lieu (IDEA-027) ===== */}
      {suggestOpen && userInfo && (
        <form className="dl-map__suggest" onSubmit={submitSuggest}>
          <input
            type="text"
            required
            maxLength={120}
            placeholder={t("map.suggest.name")}
            value={suggestForm.name}
            onChange={(e) => setSuggestForm({ ...suggestForm, name: e.target.value })}
          />
          <select
            value={suggestForm.type}
            onChange={(e) => setSuggestForm({ ...suggestForm, type: e.target.value })}
          >
            {VENUE_TYPES.map((vt) => (
              <option key={vt} value={vt}>
                {t(`venues.types.${vt}`)}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder={t("venues.form.address")}
            value={suggestForm.address}
            onChange={(e) => setSuggestForm({ ...suggestForm, address: e.target.value })}
          />
          <input
            type="text"
            required
            placeholder={t("venues.form.city")}
            value={suggestForm.city}
            onChange={(e) => setSuggestForm({ ...suggestForm, city: e.target.value })}
          />
          <input
            type="text"
            required
            placeholder={t("venues.form.country")}
            value={suggestForm.country}
            onChange={(e) => setSuggestForm({ ...suggestForm, country: e.target.value })}
          />
          <button type="submit" disabled={suggesting}>
            {t("map.suggest.submit")}
          </button>
          {suggestNotice && (
            <span className={`dl-map__suggest-notice${suggestNotice.ok ? "" : " is-error"}`}>
              {suggestNotice.text}
            </span>
          )}
        </form>
      )}
      {notice && <p className="dl-map__notice">{notice}</p>}

      <div className="dl-map__body">
        {/* ===== Liste synchronisée ===== */}
        <aside className="dl-map__list">
          <span className="dl-map__count">
            {venues ? t("map.results", { count: venues.length }) : t("admin.loading")}
          </span>
          {venues && venues.length === 0 && (
            <p className="dl-map__empty">{t("map.empty")}</p>
          )}
          {/* Fiches sponsorisées en tête, TOUJOURS badgées (§8 — aucune
              influence sur avis/note/vérification, uniquement le placement). */}
          {[...(venues || [])]
            .sort((a, b) => (b.sponsored ? 1 : 0) - (a.sponsored ? 1 : 0))
            .map((venue) => (
            <button
              key={venue._id}
              type="button"
              className={`dl-map__item${selectedVenueId === venue._id ? " is-active" : ""}${venue.sponsored ? " is-sponsored" : ""}`}
              onClick={() => openVenue(venue)}
            >
              <strong>{venue.name}</strong>
              <span>
                {t(`venues.types.${venue.type}`)} · {venue.city}, {venue.country}
              </span>
              <span className="dl-map__badges">
                {venue.sponsored && (
                  <em className="dl-pill dl-pill--sponsored">{t("map.sponsored")}</em>
                )}
                {venue.verificationStatus === "verified" && (
                  <em className="dl-pill dl-pill--ok">{t("venues.verification.verified")}</em>
                )}
                {venue.hiringActive && (
                  <em className="dl-pill dl-pill--admin">{t("map.hiring")}</em>
                )}
              </span>
            </button>
          ))}
        </aside>

        {/* ===== Carte ===== */}
        <div className="dl-map__canvas-wrap">
          <div ref={mapContainer} className="dl-map__canvas" />
          <button
            type="button"
            className={`dl-map__3d-btn${is3d ? " is-on" : ""}`}
            onClick={toggle3d}
            title={t("map.toggle3d")}
            aria-pressed={is3d}
          >
            3D
          </button>
          {!config?.mapboxToken && (
            <p className="dl-map__notice">{t("map.noToken")}</p>
          )}
        </div>

        {/* ===== Panneau fiche ===== */}
        {selectedVenueId && (
          <VenuePanel
            venueId={selectedVenueId}
            onClose={() => setSearchParams({})}
          />
        )}
      </div>
    </div>
  );
};

export default MapScreen;
