// screens/epk/EpkScreen.jsx — press kit public du DJ (EPK — DEC-049).
// Page élégante et IMPRIMABLE (PDF via impression navigateur), générée depuis
// le profil DeckLab réel : bio, styles, stats de plateforme, démos, contact.
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  RiPrinterLine,
  RiLinksLine,
  RiMapPin2Line,
  RiDiscLine,
  RiHeadphoneLine,
  RiGlobalLine,
} from "react-icons/ri";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useGetDjProfileQuery } from "../../slices/usersApiSlice";
import "./Epk.scss";

const EpkScreen = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const { data: dj, isLoading, error } = useGetDjProfileQuery(id);

  if (isLoading) return <div className="dl-epk container"><WaveLoader /></div>;
  if (error || !dj) {
    return (
      <div className="dl-epk container">
        <p className="dl-admin-page__error">{t("epk.notFound")}</p>
        <Link to="/">← DeckLab</Link>
      </div>
    );
  }

  const profile = dj.profile || {};
  const name = profile.artistName || dj.name;
  const links = [
    profile.socials?.instagram && { label: "Instagram", url: profile.socials.instagram },
    profile.socials?.soundcloud && { label: "SoundCloud", url: profile.socials.soundcloud },
    profile.socials?.youtube && { label: "YouTube", url: profile.socials.youtube },
    profile.socials?.website && { label: "Site", url: profile.socials.website },
  ].filter(Boolean);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // presse-papiers indisponible
    }
  };

  return (
    <div className="dl-epk container">
      {/* Actions (masquées à l'impression) */}
      <div className="dl-epk__actions">
        <button type="button" className="dl-pill" onClick={() => window.print()}>
          <RiPrinterLine aria-hidden="true" /> {t("epk.print")}
        </button>
        <button type="button" className="dl-pill" onClick={copyLink}>
          <RiLinksLine aria-hidden="true" /> {t("epk.copy")}
        </button>
        <Link to={`/dj/${dj._id}`} className="dl-pill">
          {t("epk.fullProfile")}
        </Link>
      </div>

      <article className="dl-epk__sheet">
        <header className="dl-epk__head">
          {dj.avatar && <img src={dj.avatar} alt="" className="dl-epk__photo" />}
          <div>
            <span className="dl-epk__kicker">{t("epk.kicker")}</span>
            <h1>{name}</h1>
            <p className="dl-epk__meta">
              {[profile.city, profile.country].filter(Boolean).join(", ")}
              {profile.experienceYears
                ? ` · ${t("epk.experience", { count: profile.experienceYears })}`
                : ""}
              {profile.willTravel ? ` · ${t("epk.travel")}` : ""}
            </p>
            {(profile.musicStyles || []).length > 0 && (
              <p className="dl-epk__styles">
                <RiDiscLine aria-hidden="true" /> {profile.musicStyles.join(" · ")}
              </p>
            )}
          </div>
        </header>

        {profile.bio && (
          <section className="dl-epk__section">
            <h2>{t("epk.bio")}</h2>
            <p className="dl-epk__bio">{profile.bio}</p>
          </section>
        )}

        {/* Stats RÉELLES DeckLab */}
        <section className="dl-epk__section">
          <h2>{t("epk.stats")}</h2>
          <div className="dl-epk__stats">
            <div>
              <strong>{t(`gamify.levels.${dj.stats?.level || "rookie"}`)}</strong>
              <span>{t("epk.level")}</span>
            </div>
            <div>
              <strong>{dj.stats?.coursesCompleted ?? 0}</strong>
              <span>{t("epk.courses")}</span>
            </div>
            <div>
              <strong>{dj.stats?.xp ?? 0}</strong>
              <span>XP DeckLab</span>
            </div>
            <div>
              <strong>{dj.stats?.badges ?? 0}</strong>
              <span>{t("epk.badges")}</span>
            </div>
          </div>
        </section>

        {/* 📸 Photos de presse HD (DEC-081) */}
        {(profile.pressPhotos || []).length > 0 && (
          <section className="dl-epk__section">
            <h2>📸 {t("epk.pressPhotos")}</h2>
            <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
              {profile.pressPhotos.map((url) => (
                <a key={url} href={url} target="_blank" rel="noreferrer noopener">
                  <img src={url} alt="" style={{ width: "100%", borderRadius: 10 }} loading="lazy" />
                </a>
              ))}
            </div>
          </section>
        )}

        {(profile.demoMixes || []).length > 0 && (
          <section className="dl-epk__section">
            <h2>
              <RiHeadphoneLine aria-hidden="true" /> {t("epk.demos")}
            </h2>
            <ul className="dl-epk__links">
              {profile.demoMixes.map((url) => (
                <li key={url}>
                  <a href={url} target="_blank" rel="noreferrer noopener">{url}</a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {profile.references && (
          <section className="dl-epk__section">
            <h2>{t("epk.references")}</h2>
            <p>{profile.references}</p>
          </section>
        )}

        <footer className="dl-epk__foot">
          {links.length > 0 && (
            <p className="dl-epk__socials">
              <RiGlobalLine aria-hidden="true" />{" "}
              {links.map((link, index) => (
                <span key={link.url}>
                  {index > 0 && " · "}
                  <a href={link.url} target="_blank" rel="noreferrer noopener">
                    {link.label}
                  </a>
                </span>
              ))}
            </p>
          )}
          <p className="dl-epk__contact">
            <RiMapPin2Line aria-hidden="true" /> {t("epk.contact")} :{" "}
            <strong>{window.location.origin}/dj/{dj._id}</strong>
          </p>
          <p className="dl-epk__brand">{t("epk.generated")}</p>
        </footer>
      </article>
    </div>
  );
};

export default EpkScreen;
