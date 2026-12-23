// components/pro/GigMatchesPanel.jsx — DJs suggérés pour une offre (DEC-046).
// Score simple et EXPLIQUÉ (styles communs, zone, expérience, profil complet).
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { RiUserStarLine } from "react-icons/ri";
import WaveLoader from "../common/WaveLoader/WaveLoader";
import { useGetGigMatchesQuery } from "../../slices/bookingApiSlice";

const GigMatchesPanel = ({ gigId }) => {
  const { t } = useTranslation();
  const { data: matches, isLoading } = useGetGigMatchesQuery(gigId);

  if (isLoading) return <WaveLoader />;
  if (!matches?.length) {
    return <p className="dl-tool__hint">{t("booking.matches.empty")}</p>;
  }

  return (
    <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
      <p className="dl-tool__hint">
        <RiUserStarLine aria-hidden="true" /> {t("booking.matches.hint")}
      </p>
      {matches.map((match) => (
        <div
          key={match._id}
          style={{
            borderTop: "1px solid rgba(185,160,255,.12)",
            padding: "12px 0",
            display: "grid",
            gap: 6,
          }}
        >
          <div className="dl-tool__row" style={{ justifyContent: "space-between" }}>
            <strong>
              {match.artistName || match.name}{" "}
              <Link to={`/dj/${match._id}`} style={{ fontSize: "0.85em" }}>
                {t("booking.pro.viewProfile")}
              </Link>
            </strong>
            <span className="dl-pill dl-pill--ok">
              {t("booking.matches.score", { score: match.score })}
            </span>
          </div>
          <p style={{ color: "#CAC2E0", fontSize: "0.86rem" }}>
            {[match.city, match.country].filter(Boolean).join(", ")}
            {match.experienceYears
              ? ` · ${match.experienceYears} ${t("booking.matches.years")}`
              : ""}
            {match.musicStyles?.length
              ? ` · ${match.musicStyles.slice(0, 4).join(", ")}`
              : ""}
          </p>
          {match.reasons?.length > 0 && (
            <p style={{ color: "#B9A0FF", fontSize: "0.8rem" }}>
              {t("booking.matches.why")} : {match.reasons.join(" · ")}
            </p>
          )}
        </div>
      ))}
    </div>
  );
};

export default GigMatchesPanel;
