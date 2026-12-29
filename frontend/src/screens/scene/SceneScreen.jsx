// screens/scene/SceneScreen.jsx — scènes locales (IDEA-053) : l'index des
// villes couvertes par la base (fiches réelles), porte d'entrée SEO locale.
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { RiMapPin2Line } from "react-icons/ri";
import { apiSlice } from "../../slices/apiSlice";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import usePageTitle from "../../hooks/usePageTitle";
import "./Scene.scss";

const sceneApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSceneCities: builder.query({ query: () => "/api/scene" }),
    getSceneCity: builder.query({
      query: ({ country, city }) =>
        `/api/scene/${encodeURIComponent(country || "-")}/${encodeURIComponent(city)}`,
    }),
  }),
  overrideExisting: false,
});
export const { useGetSceneCitiesQuery, useGetSceneCityQuery } = sceneApi;

export const cityPath = (c) =>
  `/scene/${encodeURIComponent(c.country || "-")}/${encodeURIComponent(c.city)}`;

const SceneScreen = () => {
  const { t } = useTranslation();
  usePageTitle(t("scene.title"));
  const { data: cities, isLoading } = useGetSceneCitiesQuery();

  return (
    <div className="dl-scene container">
      <header className="dl-scene__head">
        <h1>
          <RiMapPin2Line aria-hidden="true" /> {t("scene.title")}
        </h1>
        <p>{t("scene.subtitle")}</p>
      </header>

      {isLoading && <WaveLoader />}

      <div className="dl-scene__grid">
        {(cities || []).map((c) => (
          <Link key={`${c.country}-${c.city}`} to={cityPath(c)} className="dl-scene__city">
            <strong>{c.city}</strong>
            <span>{c.country}</span>
            <em>
              {t("scene.venueCount", { count: c.venues })}
              {c.lookingForDjs > 0 && ` · 🎧 ${t("scene.hiring", { count: c.lookingForDjs })}`}
            </em>
          </Link>
        ))}
      </div>

      {cities && cities.length === 0 && <p className="dl-tool__hint">{t("scene.empty")}</p>}
    </div>
  );
};

export default SceneScreen;
