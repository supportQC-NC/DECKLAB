// screens/promo/ReleaseLinkScreen.jsx — smartlink PUBLIC d'une sortie
// (DEC-081) : /r/:slug. Une page, tous les liens d'écoute — LE lien unique
// à mettre dans les pitchs et les bios. Chaque visiteur découvre DeckLab.
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { RiExternalLinkLine, RiUserStarLine } from "react-icons/ri";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import usePageTitle from "../../hooks/usePageTitle";
import { useGetPublicReleaseQuery } from "../../slices/promoApiSlice";
import "./ReleaseLink.scss";

const domainOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

const ReleaseLinkScreen = () => {
  const { t, i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage || "fr").slice(0, 2);
  const { slug } = useParams();
  const { data: release, isLoading, error } = useGetPublicReleaseQuery(slug);
  usePageTitle(release?.title);

  if (isLoading) return <div className="dl-release container"><WaveLoader /></div>;
  if (error || !release) {
    return (
      <div className="dl-release container">
        <p className="dl-admin-page__error">{t("promo.release.notFound")}</p>
        <Link to="/">← DeckLab</Link>
      </div>
    );
  }

  return (
    <div className="dl-release container">
      <div className="dl-release__card">
        {release.artist.avatar && (
          <img className="dl-release__avatar" src={release.artist.avatar} alt="" />
        )}
        <span className="dl-release__kicker">
          {t(`promo.outreach.types.${release.type}`, release.type)}
          {release.date &&
            ` · ${new Date(release.date).toLocaleDateString(lang === "en" ? "en-GB" : "fr-FR")}`}
        </span>
        <h1>{release.title}</h1>
        <p className="dl-release__artist">{release.artist.name}</p>
        {release.description && <p className="dl-release__desc">{release.description}</p>}

        <div className="dl-release__links">
          {release.links.length === 0 && (
            <p className="dl-tool__hint">{t("promo.release.noLinks")}</p>
          )}
          {release.links.map((url) => (
            <a key={url} href={url} target="_blank" rel="noreferrer noopener" className="dl-release__link">
              <span>{domainOf(url)}</span>
              <RiExternalLinkLine aria-hidden="true" />
            </a>
          ))}
        </div>

        <Link to={release.artist.epkUrl} className="dl-release__epk">
          <RiUserStarLine aria-hidden="true" /> {t("promo.release.epk", { name: release.artist.name })}
        </Link>
      </div>

      <p className="dl-release__powered">
        <Link to="/">
          {t("promo.release.powered")} <strong>Deck<span>Lab</span></strong>
        </Link>
      </p>
    </div>
  );
};

export default ReleaseLinkScreen;
