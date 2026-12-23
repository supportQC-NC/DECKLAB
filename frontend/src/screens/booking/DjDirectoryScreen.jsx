// screens/booking/DjDirectoryScreen.jsx — annuaire public des DJs (IDEA-029).
// Recherche par nom, pays et style ; cartes personnalisées (bannière, couleur
// d'accent, accroche) pour les abonnements payants — classement au mérite (XP).
import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { RiTeamLine, RiMapPin2Line, RiFlightTakeoffLine } from "react-icons/ri";
import { useGetDjDirectoryQuery } from "../../slices/usersApiSlice";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import usePageTitle from "../../hooks/usePageTitle";
import "./DjDirectory.scss";

const DjDirectoryScreen = () => {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("");
  const [style, setStyle] = useState("");
  const [page, setPage] = useState(1);
  // Saisie débouncée naturellement par le submit du formulaire.
  const [filters, setFilters] = useState({ search: "", country: "", style: "" });

  const { data, isLoading } = useGetDjDirectoryQuery({ ...filters, page });
  usePageTitle(t("djdir.title"));

  const submit = (e) => {
    e.preventDefault();
    setPage(1);
    setFilters({ search, country, style });
  };

  return (
    <div className="dl-djdir container">
      <header className="dl-djdir__head">
        <h1>
          <RiTeamLine aria-hidden="true" /> {t("djdir.title")}
        </h1>
        <p>{t("djdir.subtitle")}</p>
      </header>

      <form className="dl-djdir__toolbar" onSubmit={submit}>
        <input
          type="search"
          placeholder={t("djdir.searchPlaceholder")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <input
          type="text"
          placeholder={t("djdir.countryPlaceholder")}
          value={country}
          onChange={(e) => setCountry(e.target.value)}
        />
        <input
          type="text"
          placeholder={t("djdir.stylePlaceholder")}
          value={style}
          onChange={(e) => setStyle(e.target.value)}
        />
        <button type="submit">{t("map.search")}</button>
      </form>

      {isLoading && <WaveLoader />}
      {data && (
        <>
          <p className="dl-djdir__count">{t("djdir.count", { count: data.total })}</p>
          {data.total === 0 && <p className="dl-tool__hint">{t("djdir.empty")}</p>}

          <div className="dl-djdir__grid">
            {data.djs.map((dj) => {
              const accent = dj.accentColor || "";
              return (
                <Link
                  key={dj._id}
                  to={`/dj/${dj._id}`}
                  className="dl-djdir__card"
                  style={accent ? { "--dj-accent": accent } : undefined}
                >
                  <div
                    className="dl-djdir__cover"
                    style={dj.cover ? { backgroundImage: `url(${dj.cover})` } : undefined}
                  />
                  <div className="dl-djdir__avatar">
                    {dj.avatar ? (
                      <img src={dj.avatar} alt="" loading="lazy" />
                    ) : (
                      <span>{(dj.artistName || dj.name)[0]?.toUpperCase()}</span>
                    )}
                  </div>
                  <div className="dl-djdir__body">
                    <strong className="dl-djdir__name">
                      {dj.artistName || dj.name}
                      {dj.plan === "dj_pro" && (
                        <em className="dl-pill dl-pill--violet">PRO</em>
                      )}
                    </strong>
                    {dj.headline && <p className="dl-djdir__headline">{dj.headline}</p>}
                    <span className="dl-djdir__place">
                      <RiMapPin2Line aria-hidden="true" />
                      {[dj.city, dj.country].filter(Boolean).join(", ") || "—"}
                      {dj.willTravel && <RiFlightTakeoffLine title={t("profile.travels")} />}
                    </span>
                    <div className="dl-djdir__tags">
                      <span className="dl-pill dl-pill--ok">
                        {t(`gamify.levels.${dj.level}`)}
                      </span>
                      {dj.musicStyles.map((s) => (
                        <span key={s} className="dl-pill">{s}</span>
                      ))}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {data.pages > 1 && (
            <div className="dl-admin-page__pager">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
                ←
              </button>
              <span>
                {page} / {data.pages}
              </span>
              <button disabled={page >= data.pages} onClick={() => setPage(page + 1)}>
                →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default DjDirectoryScreen;
