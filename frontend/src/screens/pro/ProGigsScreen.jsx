// screens/pro/ProGigsScreen.jsx — espace pro « Mes offres » (DEC-026) :
// publication d'offres depuis mes établissements, candidatures reçues
// (profils des DJs consultables), acceptation/refus.
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  useCreateGigMutation,
  useGetMyGigsQuery,
  useUpdateGigMutation,
  useGetGigApplicationsQuery,
  useHandleApplicationMutation,
  useSignGigReportMutation,
} from "../../slices/bookingApiSlice";
import { useGetMyVenuesQuery } from "../../slices/venuesApiSlice";
import { useStartConversationMutation } from "../../slices/messagesApiSlice";
import Button from "../../components/common/Button/Button";
import GigMatchesPanel from "../../components/pro/GigMatchesPanel";
import "../../components/Admin/AdminLayout.scss";
import "./ProVenues.scss";

const EMPTY = {
  venue: "",
  title: "",
  date: "",
  startTime: "",
  durationHours: "",
  musicStyles: "",
  level: "confirmed",
  budget: "",
  gearProvided: "",
  transport: "",
  accommodation: "",
  description: "",
  isSos: false, // SOS remplacement (IDEA-032)
  isOpenDecks: false, // open decks (IDEA-037)
};

const ProGigsScreen = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const lang = (i18n.resolvedLanguage || "fr").startsWith("fr") ? "fr-FR" : "en-GB";
  const { data: gigs, isLoading } = useGetMyGigsQuery();
  const { data: venues } = useGetMyVenuesQuery();
  const [createGig, { isLoading: creating }] = useCreateGigMutation();
  const [updateGig] = useUpdateGigMutation();
  const [handleApplication] = useHandleApplicationMutation();
  const [signReport] = useSignGigReportMutation();
  const [startConversation] = useStartConversationMutation();

  const [form, setForm] = useState(null);
  const [openGigId, setOpenGigId] = useState(null);
  const [matchGigId, setMatchGigId] = useState(null); // DJs suggérés (DEC-046)
  const [error, setError] = useState(null);

  const { data: applications } = useGetGigApplicationsQuery(openGigId, {
    skip: !openGigId,
  });

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await createGig(form).unwrap();
      setForm(null);
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const decide = async (app, decision) => {
    try {
      await handleApplication({ id: app._id, decision }).unwrap();
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  // ===== Formulaire de création =====
  if (form) {
    return (
      <div className="dl-pro container">
        <h1 className="dl-admin-page__title">{t("booking.pro.create")}</h1>
        {error && <p className="dl-admin-page__error">{error}</p>}
        {!venues?.length ? (
          <p className="dl-tool__hint">
            {t("booking.pro.noVenue")}{" "}
            <Link to="/pro/etablissements">{t("venues.pro.title")}</Link>
          </p>
        ) : (
          <form className="dl-admin-form" onSubmit={submit}>
            <div className="dl-admin-form__row">
              <select value={form.venue} onChange={set("venue")} required>
                <option value="">{t("booking.pro.pickVenue")}</option>
                {venues.map((venue) => (
                  <option key={venue._id} value={venue._id}>
                    {venue.name} — {venue.city}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder={t("booking.pro.titlePh")}
                value={form.title}
                onChange={set("title")}
                required
                maxLength={140}
                style={{ flexGrow: 2 }}
              />
            </div>
            <div className="dl-admin-form__row">
              <input type="date" value={form.date} onChange={set("date")} required />
              <input type="time" value={form.startTime} onChange={set("startTime")} />
              <input type="number" min="1" max="24" placeholder={t("booking.pro.hours")} value={form.durationHours} onChange={set("durationHours")} style={{ maxWidth: 120 }} />
              <select value={form.level} onChange={set("level")}>
                {["beginner", "confirmed", "pro"].map((lv) => (
                  <option key={lv} value={lv}>{t(`booking.levels.${lv}`)}</option>
                ))}
              </select>
              <input type="number" min="0" placeholder={t("booking.budget") + " (€)"} value={form.budget} onChange={set("budget")} style={{ maxWidth: 150 }} />
            </div>
            <input type="text" placeholder={t("venues.form.musicStyles")} value={form.musicStyles} onChange={set("musicStyles")} />
            <div className="dl-admin-form__row">
              <input type="text" placeholder={t("booking.gearProvided")} value={form.gearProvided} onChange={set("gearProvided")} />
              <input type="text" placeholder={t("booking.transport")} value={form.transport} onChange={set("transport")} />
              <input type="text" placeholder={t("booking.accommodation")} value={form.accommodation} onChange={set("accommodation")} />
            </div>
            <textarea rows={4} placeholder={t("booking.pro.descriptionPh")} value={form.description} onChange={set("description")} maxLength={2000} />
            <div className="dl-admin-form__row">
              <label style={{ display: "flex", gap: 8, alignItems: "center", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={form.isSos}
                  onChange={(e) => setForm({ ...form, isSos: e.target.checked })}
                  style={{ width: "auto" }}
                />
                <span>🆘 {t("booking.pro.sosLabel")}</span>
              </label>
              <label style={{ display: "flex", gap: 8, alignItems: "center", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={form.isOpenDecks}
                  onChange={(e) => setForm({ ...form, isOpenDecks: e.target.checked })}
                  style={{ width: "auto" }}
                />
                <span>🎚 {t("booking.pro.openDecksLabel")}</span>
              </label>
            </div>
            {form.isSos && <p className="dl-tool__hint">{t("booking.pro.sosHint")}</p>}
            {form.isOpenDecks && <p className="dl-tool__hint">{t("booking.pro.openDecksHint")}</p>}
            <div className="dl-admin-form__row">
              <Button variant="primary" type="submit" disabled={creating}>
                {t("booking.pro.publish")}
              </Button>
              <Button variant="ghost" onClick={() => setForm(null)}>
                {t("admin.articles.cancel")}
              </Button>
            </div>
          </form>
        )}
      </div>
    );
  }

  // ===== Liste de mes offres + candidatures =====
  return (
    <div className="dl-pro container">
      <div className="dl-admin-page">
        <h1 className="dl-admin-page__title">{t("booking.pro.title")}</h1>
        {error && <p className="dl-admin-page__error">{error}</p>}

        <div className="dl-admin-page__toolbar">
          <Button variant="primary" onClick={() => setForm({ ...EMPTY })}>
            {t("booking.pro.create")}
          </Button>
        </div>

        {isLoading && <WaveLoader />}
        {gigs && gigs.length === 0 && (
          <p className="dl-pro__empty">{t("booking.pro.empty")}</p>
        )}

        {gigs?.map((gig) => (
          <div key={gig._id} className="dl-admin-page__table-wrap" style={{ marginBottom: 14, padding: 18 }}>
            <div className="dl-tool__row" style={{ justifyContent: "space-between" }}>
              <div>
                <strong>{gig.title}</strong>
                <div style={{ color: "#CAC2E0", fontSize: "0.86rem" }}>
                  {gig.venue?.name} · {new Date(gig.date).toLocaleDateString(lang)}
                  {gig.startTime && ` · ${gig.startTime}`}
                </div>
              </div>
              <div className="dl-tool__row">
                <span className={`dl-pill ${gig.status === "open" ? "dl-pill--ok" : "dl-pill--off"}`}>
                  {gig.status === "open" ? t("booking.open") : t("booking.closed")}
                </span>
                <span className="dl-pill dl-pill--admin">
                  {gig.pendingApplications} {t("booking.pro.pending")}
                </span>
                <button
                  type="button"
                  className="dl-pill"
                  onClick={() => setOpenGigId(openGigId === gig._id ? null : gig._id)}
                >
                  {openGigId === gig._id ? t("booking.pro.hide") : t("booking.pro.viewApps")}
                </button>
                <button
                  type="button"
                  className="dl-pill"
                  onClick={() =>
                    setMatchGigId(matchGigId === gig._id ? null : gig._id)
                  }
                >
                  ✨ {t("booking.matches.button")}
                </button>
                <button
                  type="button"
                  className="dl-pill"
                  onClick={() =>
                    updateGig({ id: gig._id, status: gig.status === "open" ? "closed" : "open" })
                  }
                >
                  {gig.status === "open" ? t("booking.pro.close") : t("booking.pro.reopen")}
                </button>
              </div>
            </div>

            {matchGigId === gig._id && <GigMatchesPanel gigId={gig._id} />}

            {openGigId === gig._id && (
              <div style={{ marginTop: 14 }}>
                {!applications?.length && <p className="dl-tool__hint">{t("booking.pro.noApps")}</p>}
                {applications?.map((app) => (
                  <div key={app._id} style={{ borderTop: "1px solid rgba(185,160,255,.12)", padding: "12px 0", display: "grid", gap: 6 }}>
                    <div className="dl-tool__row" style={{ justifyContent: "space-between" }}>
                      <strong>
                        {app.dj?.profile?.artistName || app.dj?.name}
                        {app.dj?.isProfilePublic && (
                          <>
                            {" "}
                            <Link to={`/dj/${app.dj._id}`} style={{ fontSize: "0.85em" }}>
                              {t("booking.pro.viewProfile")}
                            </Link>
                          </>
                        )}
                      </strong>
                      <span
                        className={`dl-pill ${
                          app.status === "accepted" ? "dl-pill--ok" : app.status === "rejected" ? "dl-pill--off" : ""
                        }`}
                      >
                        {t(`booking.appStatus.${app.status}`)}
                      </span>
                    </div>
                    <p style={{ color: "#CAC2E0", fontSize: "0.9rem" }}>{app.message}</p>
                    {app.proposedRate > 0 && (
                      <p style={{ color: "#B9A0FF", fontSize: "0.85rem" }}>
                        {t("booking.proposedRate")} : {app.proposedRate} €
                      </p>
                    )}
                    {app.crew && (
                      <p style={{ color: "#E879F9", fontSize: "0.85rem" }}>
                        🎛️ {t("crews.applicationBadge", { name: app.crew.name })} —{" "}
                        {(app.crew.members || [])
                          .map((m) => m.profile?.artistName || m.name)
                          .join(", ")}
                      </p>
                    )}
                    <div className="dl-tool__row">
                      <button
                        type="button"
                        className="dl-pill"
                        onClick={async () => {
                          try {
                            const conv = await startConversation({ userId: app.dj._id, gigId: gig._id }).unwrap();
                            navigate(`/messages?c=${conv._id}`);
                          } catch (err) {
                            setError(err?.data?.message || t("auth.errors.generic"));
                          }
                        }}
                      >
                        💬 {t("messages.contact")}
                      </button>
                    </div>
                    {app.status === "pending" && (
                      <div className="dl-tool__row">
                        <button type="button" className="dl-pill dl-pill--ok" onClick={() => decide(app, "accepted")}>
                          {t("venues.admin.approve")}
                        </button>
                        <button type="button" className="dl-pill dl-pill--off" onClick={() => decide(app, "rejected")}>
                          {t("venues.admin.reject")}
                        </button>
                      </div>
                    )}
                    {/* ===== Fiche de soirée co-signée (IDEA-033), après la date ===== */}
                    {app.status === "accepted" && new Date(gig.date) < new Date() && (
                      <div className="dl-tool__row">
                        {app.report?.djConfirmedAt && app.report?.proConfirmedAt ? (
                          <span className="dl-pill dl-pill--ok">✅ {t("report.cosigned")}</span>
                        ) : app.report?.proConfirmedAt ? (
                          <span className="dl-pill">{t("report.waitingDj")}</span>
                        ) : (
                          <button
                            type="button"
                            className="dl-pill dl-pill--violet"
                            onClick={async () => {
                              const attendance = window.prompt(t("report.attendancePrompt"), "");
                              try {
                                await signReport({
                                  id: app._id,
                                  attendance: attendance ? Number(attendance) : undefined,
                                }).unwrap();
                              } catch (err) {
                                setError(err?.data?.message || t("auth.errors.generic"));
                              }
                            }}
                          >
                            ✍️ {t("report.confirmPro")}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProGigsScreen;
