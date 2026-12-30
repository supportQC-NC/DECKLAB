// screens/map/VenuePanel.jsx — fiche établissement en panneau latéral sur la
// carte (DEC-020). URL partageable via /map?venue=<id>.
// Pont DJ Map → Promo Studio (DEC-081) : un DJ Pro ajoute la fiche à ses
// cibles privées d'outreach en un clic.
import { useState } from "react";
import { useSelector } from "react-redux";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useTranslation } from "react-i18next";
import {
  RiCloseLine,
  RiMapPin2Line,
  RiGlobalLine,
  RiMailLine,
  RiPhoneLine,
  RiGroupLine,
  RiSoundModuleLine,
  RiDiscLine,
  RiRocket2Line,
} from "react-icons/ri";
import { useGetPublicVenueQuery } from "../../slices/venuesApiSlice";
import { useCreateMyPromoTargetMutation } from "../../slices/promoApiSlice";
import ReportButton from "../../components/common/ReportButton/ReportButton";
import VenueReviews from "../../components/reviews/VenueReviews";
import Stars from "../../components/reviews/Stars";

const VenuePanel = ({ venueId, onClose }) => {
  const { t } = useTranslation();
  const { data: venue, isLoading, error } = useGetPublicVenueQuery(venueId);
  const { userInfo } = useSelector((state) => state.auth);
  const [addPromoTarget, { isLoading: addingTarget }] = useCreateMyPromoTargetMutation();
  const [promoFeedback, setPromoFeedback] = useState(null);

  const hasPromo =
    ["admin", "superadmin"].includes(userInfo?.role) ||
    (userInfo?.subscription?.status === "active" && userInfo?.subscription?.plan === "dj_pro");

  const addToPromo = async () => {
    setPromoFeedback(null);
    try {
      await addPromoTarget({
        name: venue.name,
        type: "venue",
        contactEmail: venue.contactEmail || "",
        website: venue.website || "",
        country: venue.country || "",
        notes: [venue.city, t(`venues.types.${venue.type}`)].filter(Boolean).join(" · "),
      }).unwrap();
      setPromoFeedback({ ok: true, text: t("promo.bridge.added") });
    } catch (err) {
      setPromoFeedback({ ok: false, text: err?.data?.message || t("auth.errors.generic") });
    }
  };

  return (
    <div className="dl-venue-panel">
      <button
        type="button"
        className="dl-venue-panel__close"
        aria-label={t("admin.articles.cancel")}
        onClick={onClose}
      >
        <RiCloseLine />
      </button>

      {isLoading && <WaveLoader />}
      {error && <p className="dl-map__notice">{t("map.venueNotFound")}</p>}

      {venue && (
        <>
          {venue.coverPhoto && (
            <img className="dl-venue-panel__photo" src={venue.coverPhoto} alt="" />
          )}
          <div className="dl-venue-panel__head">
            <span className="dl-blog__tag">{t(`venues.types.${venue.type}`)}</span>
            <h2>{venue.name}</h2>
            <p className="dl-venue-panel__place">
              <RiMapPin2Line aria-hidden="true" />
              {venue.address ? `${venue.address}, ` : ""}
              {venue.city}, {venue.country}
              {venue.location?.coordinates && (
                <>
                  {" "}
                  <a
                    className="dl-pill"
                    href={`https://www.google.com/maps/dir/?api=1&destination=${venue.location.coordinates[1]},${venue.location.coordinates[0]}`}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    🧭 {t("map.directions")}
                  </a>
                </>
              )}
            </p>
            <div className="dl-map__badges">
              {venue.sponsored && (
                <em className="dl-pill dl-pill--sponsored">{t("map.sponsored")}</em>
              )}
              {venue.verificationStatus === "verified" && (
                <em className="dl-pill dl-pill--ok">{t("venues.verification.verified")}</em>
              )}
              {venue.hiringActive && (
                <em className="dl-pill dl-pill--admin">{t("map.hiring")}</em>
              )}
              {venue.reviewStats?.count > 0 && (
                <em className="dl-pill dl-venue-panel__rating">
                  <Stars value={venue.reviewStats.avg} /> {venue.reviewStats.avg} (
                  {venue.reviewStats.count})
                </em>
              )}
            </div>
          </div>

          {venue.description && <p className="dl-venue-panel__desc">{venue.description}</p>}

          <dl className="dl-venue-panel__facts">
            {venue.musicStyles?.length > 0 && (
              <div>
                <dt><RiDiscLine aria-hidden="true" /> {t("map.styles")}</dt>
                <dd>{venue.musicStyles.join(", ")}</dd>
              </div>
            )}
            {venue.djGear && (
              <div>
                <dt><RiSoundModuleLine aria-hidden="true" /> {t("venues.form.djGear")}</dt>
                <dd>{venue.djGear}</dd>
              </div>
            )}
            {venue.soundSystem && (
              <div>
                <dt><RiSoundModuleLine aria-hidden="true" /> {t("venues.form.soundSystem")}</dt>
                <dd>{venue.soundSystem}</dd>
              </div>
            )}
            {venue.capacity > 0 && (
              <div>
                <dt><RiGroupLine aria-hidden="true" /> {t("venues.form.capacity")}</dt>
                <dd>{venue.capacity}</dd>
              </div>
            )}
            {venue.website && (
              <div>
                <dt><RiGlobalLine aria-hidden="true" /> {t("venues.form.website")}</dt>
                <dd>
                  <a href={venue.website} target="_blank" rel="noreferrer noopener">
                    {venue.website}
                  </a>
                </dd>
              </div>
            )}
            {venue.contactEmail && (
              <div>
                <dt><RiMailLine aria-hidden="true" /> {t("venues.form.contactEmail")}</dt>
                <dd>
                  <a href={`mailto:${venue.contactEmail}`}>{venue.contactEmail}</a>
                </dd>
              </div>
            )}
            {venue.contactPhone && (
              <div>
                <dt><RiPhoneLine aria-hidden="true" /> {t("venues.form.contactPhone")}</dt>
                <dd>{venue.contactPhone}</dd>
              </div>
            )}
          </dl>

          {/* Pont DJ Map → Promo Studio : la fiche devient une cible privée. */}
          {hasPromo && (
            <div className="dl-venue-panel__promo">
              <button
                type="button"
                className="dl-pill dl-pill--violet"
                disabled={addingTarget}
                onClick={addToPromo}
              >
                <RiRocket2Line aria-hidden="true" /> {t("promo.bridge.button")}
              </button>
              {promoFeedback && (
                <p className={promoFeedback.ok ? "dl-auth__success" : "dl-admin-page__error"}>
                  {promoFeedback.text}
                </p>
              )}
            </div>
          )}

          <ReportButton targetType="venue" targetId={venue._id} />

          <VenueReviews venueId={venue._id} />
        </>
      )}
    </div>
  );
};

export default VenuePanel;
