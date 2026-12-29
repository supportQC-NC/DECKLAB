// screens/booking/DjProfileScreen.jsx — profil DJ public (DEC-026, refonte
// DEC-069) : hero immersif (bannière + accent personnalisés — DEC-056),
// stats réelles, lecteurs de mix intégrés, colonne d'infos pratiques.
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  RiMapPin2Line,
  RiSoundModuleLine,
  RiMoneyEuroCircleLine,
  RiGlobalLine,
  RiFlightTakeoffLine,
  RiCalendarCheckLine,
  RiCompass3Line,
  RiAwardLine,
  RiFilePaper2Line,
  RiInstagramLine,
  RiSoundcloudLine,
  RiYoutubeLine,
  RiLinkM,
} from "react-icons/ri";
import { useGetDjProfileQuery } from "../../slices/usersApiSlice";
import {
  useGetFriendStatusQuery,
  useRequestFriendMutation,
} from "../../slices/communityApiSlice";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import MixEmbed from "../../components/common/MixEmbed/MixEmbed";
import ReportButton from "../../components/common/ReportButton/ReportButton";
import usePageTitle from "../../hooks/usePageTitle";
import "./DjProfile.scss";

const SOCIAL_ICONS = {
  instagram: RiInstagramLine,
  soundcloud: RiSoundcloudLine,
  youtube: RiYoutubeLine,
  website: RiGlobalLine,
};

const DjProfileScreen = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const { data: dj, isLoading, error } = useGetDjProfileQuery(id);
  usePageTitle(dj ? dj.profile?.artistName || dj.name : undefined);

  // Réseau social (IDEA-030) : bouton « Ajouter en ami ».
  const { userInfo } = useSelector((state) => state.auth);
  const isSelf = userInfo && String(userInfo._id) === String(id);
  const { data: friendState } = useGetFriendStatusQuery(id, {
    skip: !userInfo || isSelf,
  });
  const [requestFriend, { isLoading: requesting }] = useRequestFriendMutation();

  if (isLoading) return <div className="dl-djp container"><WaveLoader /></div>;
  if (error || !dj) {
    return (
      <div className="dl-djp container">
        <p className="dl-admin-page__error">{t("profile.publicNotFound")}</p>
        <Link to="/djs">← {t("djdir.title")}</Link>
      </div>
    );
  }

  const p = dj.profile || {};
  const custom = dj.customization || {};
  const name = p.artistName || dj.name;
  const socials = Object.entries(p.socials || {}).filter(([, url]) => url);
  const stats = dj.stats || {};
  const accentStyle = custom.accentColor ? { "--dj-accent": custom.accentColor } : undefined;

  return (
    <div className="dl-djp" style={accentStyle}>
      {/* ===== Hero : bannière + identité ===== */}
      <header
        className="dl-djp__hero"
        style={custom.cover ? { backgroundImage: `url(${custom.cover})` } : undefined}
      >
        <div className="dl-djp__hero-overlay" />
        <div className="container dl-djp__hero-inner">
          <span className="dl-djp__avatar">
            {dj.avatar ? <img src={dj.avatar} alt="" /> : <em>{name[0]?.toUpperCase()}</em>}
          </span>
          <div className="dl-djp__identity">
            <h1>
              {name}
              {custom.plan === "dj_pro" && <span className="dl-pill dl-pill--violet">PRO</span>}
            </h1>
            {custom.headline && <p className="dl-djp__headline">{custom.headline}</p>}
            <p className="dl-djp__place">
              <RiMapPin2Line aria-hidden="true" />
              {[p.city, p.country].filter(Boolean).join(", ") || "—"}
              {p.experienceYears > 0 && (
                <> · {t("profile.publicExperience", { count: p.experienceYears })}</>
              )}
              {p.willTravel && (
                <span className="dl-pill dl-pill--admin">
                  <RiFlightTakeoffLine aria-hidden="true" /> {t("profile.travels")}
                </span>
              )}
            </p>
            {p.musicStyles?.length > 0 && (
              <div className="dl-djp__styles">
                {p.musicStyles.map((style) => (
                  <span key={style} className="dl-pill">{style}</span>
                ))}
              </div>
            )}
          </div>
          <div className="dl-djp__actions">
            {userInfo && !isSelf && (
              <>
                {friendState?.status === "friends" && (
                  <span className="dl-pill dl-pill--ok">🤝 {t("community.alreadyFriends")}</span>
                )}
                {friendState?.status === "sent" && (
                  <span className="dl-pill dl-pill--warn">{t("community.requestSent")}</span>
                )}
                {friendState?.status === "received" && (
                  <Link to="/community?tab=friends" className="dl-djp__cta">
                    {t("community.respondRequest")}
                  </Link>
                )}
                {(!friendState || friendState.status === "none") && (
                  <button
                    type="button"
                    className="dl-djp__cta"
                    disabled={requesting}
                    onClick={() => requestFriend(id)}
                  >
                    ＋ {t("community.add")}
                  </button>
                )}
              </>
            )}
            <Link to={`/epk/${dj._id}`} className="dl-djp__cta dl-djp__cta--ghost">
              <RiFilePaper2Line aria-hidden="true" /> EPK
            </Link>
          </div>
        </div>
      </header>

      {/* ===== Stats réelles ===== */}
      <div className="container">
        <div className="dl-djp__stats">
          <div>
            <strong>{t(`gamify.levels.${stats.level || "rookie"}`)}</strong>
            <span>{stats.xp ?? 0} XP</span>
          </div>
          <div>
            <strong>{stats.badges ?? 0}</strong>
            <span>{t("djprofile.badges")}</span>
          </div>
          <div>
            <strong>{stats.coursesCompleted ?? 0}</strong>
            <span>{t("djprofile.courses")}</span>
          </div>
          <div>
            <strong>
              {new Date(dj.createdAt).toLocaleDateString(undefined, {
                month: "short",
                year: "numeric",
              })}
            </strong>
            <span>{t("djprofile.memberSince")}</span>
          </div>
        </div>

        <div className="dl-djp__layout">
          {/* ===== Colonne principale : bio + mixes + vidéos ===== */}
          <main className="dl-djp__main">
            {p.bio && (
              <section className="dl-djp__card">
                <h2>{t("djprofile.about")}</h2>
                <p className="dl-djp__bio">{p.bio}</p>
              </section>
            )}

            {p.demoMixes?.length > 0 && (
              <section className="dl-djp__card">
                <h2>🎧 {t("djprofile.mixes")}</h2>
                <div className="dl-djp__mixes">
                  {p.demoMixes.map((url, index) => (
                    <MixEmbed key={url} url={url} autoOpen={index === 0} />
                  ))}
                </div>
              </section>
            )}

            {p.videos?.length > 0 && (
              <section className="dl-djp__card">
                <h2>🎬 {t("profile.videos")}</h2>
                <div className="dl-djp__mixes">
                  {p.videos.map((url) => (
                    <MixEmbed key={url} url={url} />
                  ))}
                </div>
              </section>
            )}

            {p.references && (
              <section className="dl-djp__card">
                <h2>
                  <RiAwardLine aria-hidden="true" /> {t("profile.references")}
                </h2>
                <p className="dl-djp__bio">{p.references}</p>
              </section>
            )}

            {/* ===== Dates VÉRIFIÉES (IDEA-033) : co-signées DJ + établissement ===== */}
            {dj.verifiedGigs?.length > 0 && (
              <section className="dl-djp__card">
                <h2>✅ {t("report.verifiedTitle", { count: dj.verifiedGigs.length })}</h2>
                <p className="dl-tool__hint">{t("report.verifiedHint")}</p>
                <ul style={{ listStyle: "none", display: "grid", gap: 10, padding: 0, marginTop: 10 }}>
                  {dj.verifiedGigs.map((gig, index) => (
                    <li key={index} style={{ borderLeft: "3px solid rgba(162,75,255,.6)", paddingLeft: 12 }}>
                      <strong>{gig.title}</strong>
                      <div className="dl-tool__hint">
                        {gig.venue}
                        {gig.city ? ` — ${gig.city}` : ""} ·{" "}
                        {new Date(gig.date).toLocaleDateString()}
                        {gig.attendance > 0 && ` · ${gig.attendance} pers.`}
                      </div>
                      {gig.highlights && <div className="dl-tool__hint">« {gig.highlights} »</div>}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </main>

          {/* ===== Colonne latérale : infos pratiques ===== */}
          <aside className="dl-djp__side">
            <section className="dl-djp__card">
              <h2>{t("djprofile.booking")}</h2>
              <dl className="dl-djp__facts">
                {p.rateIndicative && (
                  <div>
                    <dt><RiMoneyEuroCircleLine aria-hidden="true" /> {t("profile.rate")}</dt>
                    <dd>{p.rateIndicative}</dd>
                  </div>
                )}
                {p.availability && (
                  <div>
                    <dt><RiCalendarCheckLine aria-hidden="true" /> {t("profile.availability")}</dt>
                    <dd>{p.availability}</dd>
                  </div>
                )}
                {p.activityZone && (
                  <div>
                    <dt><RiCompass3Line aria-hidden="true" /> {t("profile.activityZone")}</dt>
                    <dd>{p.activityZone}</dd>
                  </div>
                )}
                {p.gear && (
                  <div>
                    <dt><RiSoundModuleLine aria-hidden="true" /> {t("profile.gear")}</dt>
                    <dd>{p.gear}</dd>
                  </div>
                )}
              </dl>
            </section>

            {socials.length > 0 && (
              <section className="dl-djp__card">
                <h2>{t("profile.socials")}</h2>
                <div className="dl-djp__socials">
                  {socials.map(([network, url]) => {
                    const Icon = SOCIAL_ICONS[network] || RiLinkM;
                    return (
                      <a key={network} href={url} target="_blank" rel="noreferrer noopener">
                        <Icon aria-hidden="true" /> {network}
                      </a>
                    );
                  })}
                </div>
              </section>
            )}

            <ReportButton targetType="user" targetId={dj._id} />
          </aside>
        </div>
      </div>
    </div>
  );
};

export default DjProfileScreen;
