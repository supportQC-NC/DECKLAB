// screens/scene/SceneCityScreen.jsx — page ville (IDEA-053) : établissements
// réels, offres ouvertes et DJs publics de la zone. Pensée pour le SEO local
// (meta serveur + sitemap) ET utile aux membres.
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { RiMapPin2Line, RiCalendarEventLine, RiHeadphoneLine } from "react-icons/ri";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import Button from "../../components/common/Button/Button";
import usePageTitle from "../../hooks/usePageTitle";
import { useGetSceneCityQuery } from "./SceneScreen";
import "./Scene.scss";

const SceneCityScreen = () => {
  const { t, i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage || "fr").startsWith("fr") ? "fr-FR" : "en-GB";
  const { country, city } = useParams();
  const { data, isLoading, error } = useGetSceneCityQuery({ country, city });
  usePageTitle(data ? t("scene.cityTitle", { city: data.city }) : t("scene.title"));

  if (isLoading) return <div className="dl-scene container"><WaveLoader /></div>;
  if (error || !data) {
    return (
      <div className="dl-scene container">
        <p className="dl-admin-page__error">{error?.data?.message || t("scene.empty")}</p>
        <Link to="/scene">← {t("scene.back")}</Link>
      </div>
    );
  }

  return (
    <div className="dl-scene container">
      <Link to="/scene" className="dl-lesson__breadcrumb">
        ← {t("scene.back")}
      </Link>

      <header className="dl-scene__head">
        <h1>
          <RiMapPin2Line aria-hidden="true" /> {t("scene.cityTitle", { city: data.city })}
        </h1>
        <p>
          {t("scene.citySub", { city: data.city, country: data.country, count: data.venues.length })}
        </p>
        <Button variant="secondary" to="/map">
          {t("scene.seeMap")}
        </Button>
      </header>

      {/* ===== DJs du mois (IDEA-036) — activité réelle des 30 derniers jours ===== */}
      {data.podium?.length > 0 && (
        <section className="dl-scene__section">
          <h2>🏆 {t("scene.podium", { city: data.city })}</h2>
          <div className="dl-scene__djs" style={{ maxWidth: 560 }}>
            {data.podium.map((dj, index) => (
              <Link key={dj._id} to={`/dj/${dj._id}`} className="dl-scene__dj">
                <span style={{ fontSize: "1.3rem" }}>{["🥇", "🥈", "🥉"][index]}</span>
                <span className="dl-community__avatar">
                  {dj.avatar ? <img src={dj.avatar} alt="" /> : <em>{dj.name?.[0]?.toUpperCase()}</em>}
                </span>
                <strong>{dj.name}</strong>
              </Link>
            ))}
          </div>
          <p className="dl-tool__hint">{t("scene.podiumHint")}</p>
        </section>
      )}

      {/* ===== Établissements ===== */}
      <section className="dl-scene__section">
        <h2>🏟️ {t("scene.venues", { count: data.venues.length })}</h2>
        <div className="dl-scene__venues">
          {data.venues.map((venue) => (
            <Link key={venue._id} to={`/map?venue=${venue._id}`} className="dl-scene__venue">
              <strong>
                {venue.name}
                {venue.verificationStatus === "verified" && " ✓"}
              </strong>
              <span>
                {t(`map.types.${venue.type}`, venue.type)}
                {venue.musicStyles?.length > 0 && ` · ${venue.musicStyles.slice(0, 3).join(", ")}`}
              </span>
              {venue.lookingForDjs && (
                <em className="dl-pill dl-pill--violet">{t("scene.hiringBadge")}</em>
              )}
            </Link>
          ))}
        </div>
      </section>

      {/* ===== Offres ouvertes ===== */}
      {data.gigs.length > 0 && (
        <section className="dl-scene__section">
          <h2>
            <RiCalendarEventLine aria-hidden="true" /> {t("scene.gigs", { count: data.gigs.length })}
          </h2>
          <div className="dl-scene__gigs">
            {data.gigs.map((gig) => (
              <Link key={gig._id} to={`/booking/${gig._id}`} className="dl-scene__gig">
                <strong>{gig.title}</strong>
                <span>
                  {gig.venue?.name} · {new Date(gig.date).toLocaleDateString(lang)}
                  {gig.budget > 0 && ` · ${gig.budget} €`}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ===== DJs locaux ===== */}
      {data.djs.length > 0 && (
        <section className="dl-scene__section">
          <h2>
            <RiHeadphoneLine aria-hidden="true" /> {t("scene.djs", { count: data.djs.length })}
          </h2>
          <div className="dl-scene__djs">
            {data.djs.map((dj) => (
              <Link key={dj._id} to={`/dj/${dj._id}`} className="dl-scene__dj">
                <span className="dl-community__avatar">
                  {dj.avatar ? <img src={dj.avatar} alt="" /> : <em>{dj.name?.[0]?.toUpperCase()}</em>}
                </span>
                <strong>{dj.name}</strong>
                {dj.musicStyles.length > 0 && <span>{dj.musicStyles.slice(0, 2).join(" · ")}</span>}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default SceneCityScreen;
