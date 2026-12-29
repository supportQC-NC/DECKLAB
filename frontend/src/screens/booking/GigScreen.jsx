// screens/booking/GigScreen.jsx — détail d'une offre + candidature (DEC-026).
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import {
  useGetGigDetailQuery,
  useApplyToGigMutation,
} from "../../slices/bookingApiSlice";
import { useGetCrewsQuery } from "../../slices/communityApiSlice";
import { gearCompatibility } from "../../utils/gearCompat";
import Button from "../../components/common/Button/Button";
import "../academy/Academy.scss";
import "../blog/Blog.scss";
import "./Booking.scss";

const GigScreen = () => {
  const { t, i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage || "fr").startsWith("fr") ? "fr-FR" : "en-GB";
  const { id } = useParams();
  const { userInfo } = useSelector((state) => state.auth);
  const { data: gig, isLoading, error } = useGetGigDetailQuery(id);
  const [apply, { isLoading: applying }] = useApplyToGigMutation();

  const [message, setMessage] = useState("");
  const [proposedRate, setProposedRate] = useState("");
  const [withCrew, setWithCrew] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [failure, setFailure] = useState(null);

  // Candidature de GROUPE (IDEA-043) : proposer le crew du DJ s'il en a un.
  const { data: myCrews } = useGetCrewsQuery(true, { skip: !userInfo });
  const myCrew = (myCrews || []).find((crew) => crew.isMember || crew.isOwner);

  if (isLoading) return <div className="dl-gig container"><WaveLoader /></div>;
  if (error || !gig) {
    return (
      <div className="dl-gig container">
        <p className="dl-admin-page__error">{t("booking.notFound")}</p>
        <Link to="/booking">← {t("booking.back")}</Link>
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    setFailure(null);
    try {
      const res = await apply({
        id: gig._id,
        message,
        proposedRate: proposedRate || undefined,
        crewId: withCrew && myCrew ? myCrew._id : undefined,
      }).unwrap();
      setFeedback(res.message);
    } catch (err) {
      setFailure(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const facts = [
    [t("booking.date"), `${new Date(gig.date).toLocaleDateString(lang)}${gig.startTime ? ` · ${gig.startTime}` : ""}${gig.durationHours ? ` · ${gig.durationHours} h` : ""}`],
    [t("booking.levelLabel"), t(`booking.levels.${gig.level}`)],
    gig.budget > 0 && [t("booking.budget"), `${gig.budget} € ${t("booking.indicative")}`],
    gig.musicStyles?.length > 0 && [t("map.styles"), gig.musicStyles.join(", ")],
    gig.gearProvided && [t("booking.gearProvided"), gig.gearProvided],
    gig.venue?.soundSystem && [t("venues.form.soundSystem"), gig.venue.soundSystem],
    gig.transport && [t("booking.transport"), gig.transport],
    gig.accommodation && [t("booking.accommodation"), gig.accommodation],
  ].filter(Boolean);

  return (
    <div className="dl-gig container">
      <Link to="/booking" className="dl-lesson__breadcrumb">
        ← {t("booking.back")}
      </Link>

      <header className="dl-course__header">
        <span className="dl-blog__tag">
          {gig.venue?.name} — {gig.venue?.city}, {gig.venue?.country}
          {gig.venue?.verificationStatus === "verified" && (
            <> · ✓ {t("venues.verification.verified")}</>
          )}
        </span>
        <h1>{gig.title}</h1>
        <div className="dl-tool__row" style={{ marginTop: 6 }}>
          {gig.isSos && <span className="dl-pill dl-pill--off">🆘 {t("booking.sosBadge")}</span>}
          {gig.isOpenDecks && (
            <span className="dl-pill dl-pill--violet">🎚 {t("booking.openDecksBadge")}</span>
          )}
          {gig.status !== "open" && (
            <span className="dl-pill dl-pill--off">{t("booking.closed")}</span>
          )}
        </div>
        {gig.isOpenDecks && <p className="dl-tool__hint">{t("booking.openDecksNotice")}</p>}
      </header>

      {/* ===== Rider intelligent (IDEA-034) : estimation de compatibilité ===== */}
      {userInfo &&
        (() => {
          const compat = gearCompatibility(userInfo.profile?.gear, gig.venue?.djGear);
          if (!compat) return null;
          return (
            <p
              className={
                compat.state === "ok" ? "dl-auth__success" : "dl-tool__hint"
              }
              style={{ maxWidth: 760, marginTop: 14 }}
            >
              {compat.state === "ok"
                ? `✅ ${t("booking.gearOk", { gear: compat.matched.join(", ") })}`
                : compat.state === "partial"
                  ? `⚠️ ${t("booking.gearPartial", { missing: compat.missing.join(", ") })}`
                  : `⚠️ ${t("booking.gearNone", { venue: compat.venue.join(", ") })}`}{" "}
              <em style={{ opacity: 0.7 }}>{t("booking.gearEstimate")}</em>
            </p>
          );
        })()}

      {gig.description && <p className="dl-venue-panel__desc">{gig.description}</p>}

      <table style={{ maxWidth: 760, marginTop: 10 }}>
        <tbody>
          {facts.map(([label, value]) => (
            <tr key={label}>
              <td style={{ color: "#CAC2E0", padding: "9px 14px 9px 0" }}>{label}</td>
              <td style={{ color: "#F4EFFB", padding: "9px 0" }}>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ===== Candidature ===== */}
      {gig.status === "open" && (
        <section style={{ marginTop: 34, maxWidth: 760 }}>
          <h2 className="dl-tool__title">{t("booking.applyTitle")}</h2>
          {!userInfo ? (
            <p className="dl-auth__success" style={{ marginTop: 12 }}>
              {t("booking.loginGate")} <Link to="/login">{t("auth.header.login")}</Link>
            </p>
          ) : feedback ? (
            <p className="dl-auth__success" style={{ marginTop: 12 }}>{feedback}</p>
          ) : (
            <form onSubmit={submit} className="dl-admin-form" style={{ marginTop: 14 }}>
              <p className="dl-tool__hint">{t("booking.applyHint")}</p>
              <textarea
                rows={5}
                placeholder={t("booking.applyMessage")}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                maxLength={1500}
              />
              <div className="dl-admin-form__row">
                <div className="dl-tool__field" style={{ maxWidth: 220 }}>
                  <label>{t("booking.proposedRate")}</label>
                  <input
                    type="number"
                    min="0"
                    value={proposedRate}
                    onChange={(e) => setProposedRate(e.target.value)}
                  />
                </div>
              </div>
              {myCrew && (
                <label className="dl-checkbox" style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <input
                    type="checkbox"
                    checked={withCrew}
                    onChange={(e) => setWithCrew(e.target.checked)}
                  />
                  {t("crews.applyWith", { name: myCrew.name, count: myCrew.members.length })}
                </label>
              )}
              {failure && <p className="dl-admin-page__error">{failure}</p>}
              <div>
                <Button variant="primary" type="submit" disabled={applying}>
                  {t("booking.apply")}
                </Button>
              </div>
            </form>
          )}
        </section>
      )}
    </div>
  );
};

export default GigScreen;
