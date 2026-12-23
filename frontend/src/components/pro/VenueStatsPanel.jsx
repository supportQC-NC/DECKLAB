// components/pro/VenueStatsPanel.jsx — statistiques d'une fiche établissement
// (DEC-040) : vues sur 30 jours, offres, candidatures, avis.
import { useTranslation } from "react-i18next";
import {
  RiEyeLine,
  RiMegaphoneLine,
  RiUserReceivedLine,
  RiStarSmileLine,
} from "react-icons/ri";
import WaveLoader from "../common/WaveLoader/WaveLoader";
import Stars from "../reviews/Stars";
import { useGetVenueStatsQuery } from "../../slices/venuesApiSlice";
import "./VenueStats.scss";

const VenueStatsPanel = ({ venueId, venueName }) => {
  const { t, i18n } = useTranslation();
  const { data, isLoading, error } = useGetVenueStatsQuery(venueId);

  if (isLoading) return <WaveLoader />;
  if (error || !data) {
    return <p className="dl-admin-page__error">{t("auth.errors.generic")}</p>;
  }

  const { views, totals } = data;
  const maxViews = Math.max(1, ...views.map((v) => v.views));
  const fmtDay = (iso) =>
    new Date(`${iso}T00:00:00`).toLocaleDateString(
      i18n.resolvedLanguage === "en" ? "en-GB" : "fr-FR",
      { day: "2-digit", month: "2-digit" }
    );

  return (
    <section className="dl-vstats">
      <h3 className="dl-vstats__title">
        {t("venues.stats.title", { name: venueName })}
      </h3>

      <div className="dl-vstats__totals">
        <div className="dl-vstats__total">
          <RiEyeLine aria-hidden="true" />
          <strong>{totals.views30}</strong>
          <span>{t("venues.stats.views30")}</span>
        </div>
        <div className="dl-vstats__total">
          <RiMegaphoneLine aria-hidden="true" />
          <strong>{totals.gigsOpen}</strong>
          <span>{t("venues.stats.gigsOpen")}</span>
        </div>
        <div className="dl-vstats__total">
          <RiUserReceivedLine aria-hidden="true" />
          <strong>
            {totals.applicationsTotal}
            {totals.applicationsPending > 0 && (
              <em> ({totals.applicationsPending})</em>
            )}
          </strong>
          <span>{t("venues.stats.applications")}</span>
        </div>
        <div className="dl-vstats__total">
          <RiStarSmileLine aria-hidden="true" />
          <strong>
            {totals.ratingAvg !== null ? totals.ratingAvg : "—"}
          </strong>
          <span>{t("venues.stats.reviews", { count: totals.reviews })}</span>
        </div>
      </div>

      {totals.ratingAvg !== null && (
        <p className="dl-vstats__rating">
          <Stars value={totals.ratingAvg} />
          {totals.paymentOkPct !== null && (
            <> · {t("reviews.paymentOk", { pct: totals.paymentOkPct })}</>
          )}
        </p>
      )}

      <h4 className="dl-vstats__subtitle">{t("venues.stats.viewsCurve")}</h4>
      {views.length === 0 ? (
        <p className="dl-vstats__empty">{t("venues.stats.noViews")}</p>
      ) : (
        <div className="dl-vstats__chart" role="img" aria-label={t("venues.stats.viewsCurve")}>
          {views.map((day) => (
            <i
              key={day.date}
              style={{ height: `${10 + (day.views / maxViews) * 90}%` }}
              title={`${fmtDay(day.date)} : ${day.views}`}
            />
          ))}
        </div>
      )}
      <p className="dl-vstats__hint">{t("venues.stats.hint")}</p>
    </section>
  );
};

export default VenueStatsPanel;
