// screens/booking/DjProfileScreen.jsx — profil DJ public (opt-in, DEC-026).
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  RiMapPin2Line,
  RiSoundModuleLine,
  RiMoneyEuroCircleLine,
  RiGlobalLine,
  RiFlightTakeoffLine,
} from "react-icons/ri";
import { useGetDjProfileQuery } from "../../slices/usersApiSlice";
import ReportButton from "../../components/common/ReportButton/ReportButton";
import "../academy/Academy.scss";
import "../blog/Blog.scss";
import "../auth/Profile.scss";

const DjProfileScreen = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const { data: dj, isLoading, error } = useGetDjProfileQuery(id);

  if (isLoading) return <div className="dl-profile container">{t("admin.loading")}</div>;
  if (error || !dj) {
    return (
      <div className="dl-profile container">
        <p className="dl-admin-page__error">{t("profile.publicNotFound")}</p>
        <Link to="/booking">← {t("booking.back")}</Link>
      </div>
    );
  }

  const p = dj.profile || {};
  const socials = Object.entries(p.socials || {}).filter(([, url]) => url);

  return (
    <div className="dl-profile container">
      <header className="dl-profile__head">
        <div className="dl-profile__avatar" style={{ cursor: "default" }}>
          {dj.avatar ? <img src={dj.avatar} alt="" /> : <span>{(p.artistName || dj.name)[0]?.toUpperCase()}</span>}
        </div>
        <div>
          <h1 className="dl-auth__title">{p.artistName || dj.name}</h1>
          <p className="dl-auth__desc">
            <RiMapPin2Line aria-hidden="true" /> {[p.city, p.country].filter(Boolean).join(", ") || "—"}
            {p.experienceYears > 0 && <> · {t("profile.publicExperience", { count: p.experienceYears })}</>}
            {p.willTravel && (
              <>
                {" "}
                <span className="dl-pill dl-pill--admin">
                  <RiFlightTakeoffLine aria-hidden="true" /> {t("profile.travels")}
                </span>
              </>
            )}
          </p>
          {p.musicStyles?.length > 0 && (
            <div className="dl-tags" style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
              {p.musicStyles.map((style) => (
                <span key={style} className="dl-pill">{style}</span>
              ))}
            </div>
          )}
        </div>
      </header>

      {p.bio && <p className="dl-venue-panel__desc" style={{ maxWidth: 820 }}>{p.bio}</p>}

      <dl className="dl-venue-panel__facts" style={{ maxWidth: 820, marginTop: 20 }}>
        {p.gear && (
          <div>
            <dt><RiSoundModuleLine aria-hidden="true" /> {t("profile.gear")}</dt>
            <dd>{p.gear}</dd>
          </div>
        )}
        {p.rateIndicative && (
          <div>
            <dt><RiMoneyEuroCircleLine aria-hidden="true" /> {t("profile.rate")}</dt>
            <dd>{p.rateIndicative}</dd>
          </div>
        )}
        {p.availability && (
          <div>
            <dt>{t("profile.availability")}</dt>
            <dd>{p.availability}</dd>
          </div>
        )}
        {p.activityZone && (
          <div>
            <dt>{t("profile.activityZone")}</dt>
            <dd>{p.activityZone}</dd>
          </div>
        )}
        {p.references && (
          <div>
            <dt>{t("profile.references")}</dt>
            <dd>{p.references}</dd>
          </div>
        )}
        {p.demoMixes?.length > 0 && (
          <div>
            <dt>{t("profile.demoMixes")}</dt>
            <dd>
              {p.demoMixes.map((url) => (
                <div key={url}>
                  <a href={url} target="_blank" rel="noreferrer noopener">{url}</a>
                </div>
              ))}
            </dd>
          </div>
        )}
        {p.videos?.length > 0 && (
          <div>
            <dt>{t("profile.videos")}</dt>
            <dd>
              {p.videos.map((url) => (
                <div key={url}>
                  <a href={url} target="_blank" rel="noreferrer noopener">{url}</a>
                </div>
              ))}
            </dd>
          </div>
        )}
        {socials.length > 0 && (
          <div>
            <dt><RiGlobalLine aria-hidden="true" /> {t("profile.socials")}</dt>
            <dd>
              {socials.map(([network, url]) => (
                <div key={network}>
                  <a href={url} target="_blank" rel="noreferrer noopener">{network}</a>
                </div>
              ))}
            </dd>
          </div>
        )}
      </dl>

      <ReportButton targetType="user" targetId={dj._id} />
    </div>
  );
};

export default DjProfileScreen;
