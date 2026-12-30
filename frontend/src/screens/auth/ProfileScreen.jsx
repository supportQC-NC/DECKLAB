// screens/auth/ProfileScreen.jsx — profil enrichi (DEC-026) :
// onglet Compte (identité, langue, mot de passe) + onglet Profil pro
// (photo, bio, styles, matériel, démos, réseaux, visibilité publique)
// + onglet Candidatures (DJ).
import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  useUpdateProfileMutation,
  useUploadAvatarMutation,
  useUploadPressPhotoMutation,
  useDeletePressPhotoMutation,
  useUploadCoverMutation,
} from "../../slices/usersApiSlice";
import {
  useGetMyApplicationsQuery,
  useWithdrawApplicationMutation,
  useSignGigReportMutation,
} from "../../slices/bookingApiSlice";
import { setCredentials } from "../../slices/authSlice";
import { toast } from "../../components/common/Toaster/toast";
import { useImproveBioMutation } from "../../slices/aiApiSlice";
import Button from "../../components/common/Button/Button";
import CreditsPanel from "../../components/credits/CreditsPanel";
import GamifyPanel from "../../components/gamify/GamifyPanel";
import SecurityPanel from "../../components/security/SecurityPanel";
import PaymentsPanel from "../../components/payments/PaymentsPanel";
import OnboardingChecklist from "../../components/gamify/OnboardingChecklist";
import ReferralPanel from "../../components/referral/ReferralPanel";
import "./AuthForm.scss";
import "./Profile.scss";

const ProfileScreen = () => {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.auth);
  const [updateProfile, { isLoading }] = useUpdateProfileMutation();
  const [improveBio, { isLoading: improvingBio }] = useImproveBioMutation();
  const [uploadAvatar, { isLoading: uploading }] = useUploadAvatarMutation();
  const [uploadPressPhoto, { isLoading: uploadingPress }] = useUploadPressPhotoMutation();
  const [deletePressPhoto] = useDeletePressPhotoMutation();
  const { data: applications } = useGetMyApplicationsQuery();
  const [withdraw] = useWithdrawApplicationMutation();
  const [signReport] = useSignGigReportMutation();

  // Onglet initial pilotable par l'URL (?tab=pro — liens de l'onboarding).
  const [tab, setTab] = useState(
    () => new URLSearchParams(window.location.search).get("tab") || "account"
  );
  const p = userInfo?.profile || {};

  // ----- Compte -----
  const [name, setName] = useState(userInfo?.name || "");
  const [language, setLanguage] = useState(userInfo?.preferences?.language || "fr");
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [emailLifecycle, setEmailLifecycle] = useState(
    userInfo?.emailPrefs?.lifecycle !== false
  );
  const [emailGigAlerts, setEmailGigAlerts] = useState(
    userInfo?.emailPrefs?.gigAlerts !== false
  );

  // ----- Profil pro -----
  const [pro, setPro] = useState({
    artistName: p.artistName || "",
    bio: p.bio || "",
    country: p.country || "",
    city: p.city || "",
    activityZone: p.activityZone || "",
    musicStyles: (p.musicStyles || []).join(", "),
    experienceYears: p.experienceYears ?? "",
    gear: p.gear || "",
    availability: p.availability || "",
    rateIndicative: p.rateIndicative || "",
    references: p.references || "",
    demoMixes: (p.demoMixes || []).join("\n"),
    videos: (p.videos || []).join("\n"),
    socials: {
      instagram: p.socials?.instagram || "",
      soundcloud: p.socials?.soundcloud || "",
      youtube: p.socials?.youtube || "",
      website: p.socials?.website || "",
    },
    willTravel: Boolean(p.willTravel),
    // Personnalisation de page (IDEA-029) — plans payants
    headline: p.headline || "",
    accentColor: p.accentColor || "",
  });
  const [isPublic, setIsPublic] = useState(Boolean(userInfo?.isProfilePublic));
  const [uploadCover, { isLoading: uploadingCover }] = useUploadCoverMutation();
  // Personnalisation réservée aux plans payants DJ (contrôlé aussi côté serveur).
  const hasPaidPlan =
    userInfo?.subscription?.status === "active" &&
    ["dj_plus", "dj_pro"].includes(userInfo?.subscription?.plan);

  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const setProField = (field) => (e) =>
    setPro({
      ...pro,
      [field]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
    });
  const setSocial = (network) => (e) =>
    setPro({ ...pro, socials: { ...pro.socials, [network]: e.target.value } });

  const save = async (payload) => {
    setMessage(null);
    setError(null);
    try {
      const updated = await updateProfile(payload).unwrap();
      dispatch(setCredentials(updated));
      setMessage(t("auth.profile.saved"));
      toast(t("auth.profile.saved"));
      return true;
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
      return false;
    }
  };

  const submitAccount = async (e) => {
    e.preventDefault();
    const payload = { name, language, emailLifecycle, emailGigAlerts };
    if (password) {
      payload.password = password;
      payload.currentPassword = currentPassword;
    }
    const ok = await save(payload);
    if (ok) {
      i18n.changeLanguage(language);
      setPassword("");
      setCurrentPassword("");
    }
  };

  const submitPro = (e) => {
    e.preventDefault();
    save({ profile: pro, isProfilePublic: isPublic });
  };

  const onAvatar = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("image", file);
    try {
      const updated = await uploadAvatar(fd).unwrap();
      dispatch(setCredentials(updated));
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  // Photos de presse EPK (DEC-081) : 2 max, affichées sur le press kit.
  const onPressPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("image", file);
    try {
      const updated = await uploadPressPhoto(fd).unwrap();
      dispatch(setCredentials(updated));
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
    e.target.value = "";
  };

  const onRemovePressPhoto = async (url) => {
    try {
      const updated = await deletePressPhoto(url).unwrap();
      dispatch(setCredentials(updated));
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const TABS = [
    { key: "account", label: t("profile.tabs.account") },
    { key: "pro", label: t("profile.tabs.pro") },
    { key: "applications", label: t("profile.tabs.applications") },
    { key: "security", label: t("profile.tabs.security") },
  ];

  return (
    <div className="dl-profile container">
      <header className="dl-profile__head">
        <label className="dl-profile__avatar" title={t("profile.changePhoto")}>
          {userInfo?.avatar ? (
            <img src={userInfo.avatar} alt="" />
          ) : (
            <span>{(userInfo?.name || "?")[0]?.toUpperCase()}</span>
          )}
          <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={onAvatar} />
          <em>{uploading ? "…" : "📷"}</em>
        </label>
        <div>
          <h1 className="dl-auth__title">{p.artistName || userInfo?.name}</h1>
          <p className="dl-auth__desc">
            {userInfo?.email} — {t(`auth.profile.roles.${userInfo?.role || "dj"}`)}
            {isPublic && userInfo?._id && (
              <>
                {" · "}
                <Link to={`/dj/${userInfo._id}`}>{t("profile.viewPublic")}</Link>
              </>
            )}
          </p>
          {/* 📸 Photos de presse (EPK + plaquette Promo Studio) */}
          <div className="dl-profile__press">
            {(userInfo?.profile?.pressPhotos || []).map((url) => (
              <span key={url} className="dl-profile__press-item">
                <img src={url} alt="" />
                <button
                  type="button"
                  aria-label={t("admin.users.delete")}
                  onClick={() => onRemovePressPhoto(url)}
                >
                  ✕
                </button>
              </span>
            ))}
            {(userInfo?.profile?.pressPhotos || []).length < 2 && (
              <label className="dl-profile__press-add" title={t("profile.pressAdd")}>
                <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={onPressPhoto} />
                {uploadingPress ? "…" : `📸 + ${t("profile.pressAdd")}`}
              </label>
            )}
          </div>
        </div>
      </header>

      <div className="dl-profile__tabs">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            className={`dl-blog__filter${tab === key ? " is-active" : ""}`}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {message && <p className="dl-auth__success">{message}</p>}
      {error && <p className="dl-admin-page__error">{error}</p>}

      {/* ===== Onglet Compte ===== */}
      {tab === "account" && (
        <form onSubmit={submitAccount} className="dl-admin-form">
          <div className="dl-admin-form__row">
            <div className="dl-tool__field">
              <label>{t("profile.displayName")}</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} />
            </div>
            <div className="dl-tool__field" style={{ maxWidth: 180 }}>
              <label>{t("auth.profile.language")}</label>
              <select value={language} onChange={(e) => setLanguage(e.target.value)}>
                <option value="fr">Français</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>
          <label className="dl-profile__toggle">
            <input
              type="checkbox"
              checked={emailLifecycle}
              onChange={(e) => setEmailLifecycle(e.target.checked)}
            />
            {t("profile.emailLifecycle")}
          </label>
          <label className="dl-profile__toggle">
            <input
              type="checkbox"
              checked={emailGigAlerts}
              onChange={(e) => setEmailGigAlerts(e.target.checked)}
            />
            {t("profile.emailGigAlerts")}
          </label>
          <div className="dl-admin-form__row">
            <div className="dl-tool__field">
              <label>{t("auth.profile.currentPassword")}</label>
              <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" />
            </div>
            <div className="dl-tool__field">
              <label>{t("auth.profile.newPassword")}</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} autoComplete="new-password" />
            </div>
          </div>
          <div>
            <Button variant="primary" type="submit" disabled={isLoading}>
              {t("auth.profile.save")}
            </Button>
          </div>
        </form>
      )}

      {/* ===== Progression gamifiée (DEC-048) + Crédits IA (DEC-037) ===== */}
      {tab === "account" && (
        <div style={{ marginTop: 26, display: "grid", gap: 20 }}>
          <OnboardingChecklist />
          <GamifyPanel />
          <ReferralPanel />
          <CreditsPanel />
          <PaymentsPanel />
        </div>
      )}

      {/* ===== Onglet Profil pro ===== */}
      {tab === "pro" && (
        <form onSubmit={submitPro} className="dl-admin-form">
          <p className="dl-tool__hint">{t("profile.proHint")}</p>

          {/* ===== Jauge de complétion (IDEA-046) ===== */}
          {(() => {
            const checks = [
              { key: "avatar", done: Boolean(userInfo?.avatar) },
              { key: "artistName", done: Boolean(pro.artistName) },
              { key: "bio", done: Boolean(pro.bio) },
              { key: "location", done: Boolean(pro.country && pro.city) },
              { key: "styles", done: Boolean(pro.musicStyles.trim()) },
              { key: "gear", done: Boolean(pro.gear) },
              { key: "rate", done: Boolean(pro.rateIndicative) },
              { key: "demos", done: Boolean(pro.demoMixes.trim()) },
              {
                key: "socials",
                done: Object.values(pro.socials).some(Boolean),
              },
              { key: "public", done: isPublic },
            ];
            const done = checks.filter((c) => c.done).length;
            const pct = Math.round((done / checks.length) * 100);
            const missing = checks.filter((c) => !c.done).slice(0, 3);
            return (
              <div className="dl-profile__completion">
                <div className="dl-profile__completion-head">
                  <strong>{t("profile.completion.title")}</strong>
                  <span>{pct}%</span>
                </div>
                <div className="dl-progress">
                  <div className="dl-progress__bar" style={{ width: `${pct}%` }} />
                </div>
                {missing.length > 0 && (
                  <p className="dl-tool__hint">
                    {t("profile.completion.next")}{" "}
                    {missing.map((m) => t(`profile.completion.fields.${m.key}`)).join(" · ")}
                  </p>
                )}
              </div>
            );
          })()}

          <div className="dl-admin-form__row">
            <div className="dl-tool__field">
              <label>{t("profile.artistName")}</label>
              <input type="text" value={pro.artistName} onChange={setProField("artistName")} maxLength={80} />
            </div>
            <div className="dl-tool__field" style={{ maxWidth: 160 }}>
              <label>{t("profile.experienceYears")}</label>
              <input type="number" min="0" max="60" value={pro.experienceYears} onChange={setProField("experienceYears")} />
            </div>
          </div>

          <div className="dl-tool__field">
            <label>{t("profile.bio")}</label>
            <textarea rows={4} value={pro.bio} onChange={setProField("bio")} maxLength={2000} />
            <div className="dl-tool__row" style={{ marginTop: 6 }}>
              <button
                type="button"
                className="dl-pill"
                disabled={improvingBio}
                onClick={async () => {
                  setError(null);
                  try {
                    const res = await improveBio().unwrap();
                    setPro((prev) => ({ ...prev, bio: res.bio.slice(0, 2000) }));
                    toast(t("profile.bioImproved"));
                  } catch (err) {
                    setError(err?.data?.message || t("auth.errors.generic"));
                  }
                }}
              >
                ✨ {improvingBio ? t("admin.loading") : t("profile.improveBio")}
              </button>
              {userInfo?.isProfilePublic && (
                <Link to={`/epk/${userInfo._id}`} className="dl-pill">
                  📄 {t("profile.viewEpk")}
                </Link>
              )}
            </div>
          </div>

          {/* ===== Widget embarquable « Book me » (IDEA-035) ===== */}
          {userInfo?.isProfilePublic && (
            <div className="dl-tool__field">
              <label>{t("profile.widgetLabel")}</label>
              <textarea
                readOnly
                rows={3}
                value={`<iframe src="${window.location.origin}/embed/dj/${userInfo._id}" width="320" height="230" style="border:0;border-radius:14px" title="DeckLab"></iframe>`}
                onFocus={(e) => e.target.select()}
              />
              <p className="dl-tool__hint">{t("profile.widgetHint")}</p>
            </div>
          )}

          <div className="dl-admin-form__row">
            <div className="dl-tool__field">
              <label>{t("venues.form.country")}</label>
              <input type="text" value={pro.country} onChange={setProField("country")} />
            </div>
            <div className="dl-tool__field">
              <label>{t("venues.form.city")}</label>
              <input type="text" value={pro.city} onChange={setProField("city")} />
            </div>
            <div className="dl-tool__field">
              <label>{t("profile.activityZone")}</label>
              <input type="text" value={pro.activityZone} onChange={setProField("activityZone")} placeholder={t("profile.activityZonePh")} />
            </div>
          </div>

          <div className="dl-tool__field">
            <label>{t("profile.styles")}</label>
            <input type="text" value={pro.musicStyles} onChange={setProField("musicStyles")} placeholder="house, techno, open format…" />
          </div>

          <div className="dl-admin-form__row">
            <div className="dl-tool__field">
              <label>{t("profile.gear")}</label>
              <input type="text" value={pro.gear} onChange={setProField("gear")} placeholder="CDJ-3000, Technics SL-1200, Serato…" />
            </div>
            <div className="dl-tool__field">
              <label>{t("profile.availability")}</label>
              <input type="text" value={pro.availability} onChange={setProField("availability")} placeholder={t("profile.availabilityPh")} />
            </div>
            <div className="dl-tool__field" style={{ maxWidth: 200 }}>
              <label>{t("profile.rate")}</label>
              <input type="text" value={pro.rateIndicative} onChange={setProField("rateIndicative")} placeholder={t("profile.ratePh")} />
            </div>
          </div>

          <div className="dl-admin-form__row">
            <div className="dl-tool__field">
              <label>{t("profile.demoMixes")}</label>
              <textarea rows={3} value={pro.demoMixes} onChange={setProField("demoMixes")} placeholder="https://soundcloud.com/…" />
            </div>
            <div className="dl-tool__field">
              <label>{t("profile.videos")}</label>
              <textarea rows={3} value={pro.videos} onChange={setProField("videos")} placeholder="https://youtube.com/…" />
            </div>
          </div>

          <div className="dl-admin-form__row">
            <div className="dl-tool__field">
              <label>Instagram</label>
              <input type="url" value={pro.socials.instagram} onChange={setSocial("instagram")} />
            </div>
            <div className="dl-tool__field">
              <label>SoundCloud</label>
              <input type="url" value={pro.socials.soundcloud} onChange={setSocial("soundcloud")} />
            </div>
            <div className="dl-tool__field">
              <label>YouTube</label>
              <input type="url" value={pro.socials.youtube} onChange={setSocial("youtube")} />
            </div>
            <div className="dl-tool__field">
              <label>{t("venues.form.website")}</label>
              <input type="url" value={pro.socials.website} onChange={setSocial("website")} />
            </div>
          </div>

          <div className="dl-tool__field">
            <label>{t("profile.references")}</label>
            <textarea rows={2} value={pro.references} onChange={setProField("references")} placeholder={t("profile.referencesPh")} />
          </div>

          {/* ===== Personnalisation de ma page (IDEA-029) ===== */}
          <div className="dl-profile__customize">
            <h3>
              ✨ {t("profile.customize.title")}
              {!hasPaidPlan && (
                <Link to="/offres" className="dl-pill dl-pill--violet">
                  {t("profile.customize.locked")}
                </Link>
              )}
            </h3>
            <p className="dl-tool__hint">{t("profile.customize.hint")}</p>
            <div className="dl-admin-form__row">
              <div className="dl-tool__field">
                <label>{t("profile.customize.headline")}</label>
                <input
                  type="text"
                  maxLength={120}
                  value={pro.headline}
                  onChange={setProField("headline")}
                  placeholder={t("profile.customize.headlinePh")}
                  disabled={!hasPaidPlan}
                />
              </div>
              <div className="dl-tool__field" style={{ maxWidth: 160 }}>
                <label>{t("profile.customize.accent")}</label>
                <input
                  type="color"
                  value={pro.accentColor || "#a24bff"}
                  onChange={setProField("accentColor")}
                  disabled={!hasPaidPlan}
                  style={{ height: 44, padding: 4, cursor: hasPaidPlan ? "pointer" : "not-allowed" }}
                />
              </div>
              <div className="dl-tool__field">
                <label>{t("profile.customize.cover")}</label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={!hasPaidPlan || uploadingCover}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const fd = new FormData();
                    fd.append("image", file);
                    try {
                      const updated = await uploadCover(fd).unwrap();
                      dispatch(setCredentials(updated));
                      toast(t("auth.profile.saved"));
                    } catch (err) {
                      setError(err?.data?.message || t("auth.errors.generic"));
                    }
                  }}
                />
              </div>
            </div>
          </div>

          <label className="dl-profile__toggle">
            <input type="checkbox" checked={pro.willTravel} onChange={setProField("willTravel")} />
            <span>{t("profile.willTravel")}</span>
          </label>
          <label className="dl-profile__toggle">
            <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
            <span>{t("profile.isPublic")}</span>
          </label>

          <div>
            <Button variant="primary" type="submit" disabled={isLoading}>
              {t("auth.profile.save")}
            </Button>
          </div>
        </form>
      )}

      {/* ===== Onglet Candidatures ===== */}
      {tab === "applications" && (
        <div className="dl-admin-page" style={{ padding: 0 }}>
          {!applications?.length && <p className="dl-tool__hint">{t("profile.noApplications")}</p>}
          {applications?.length > 0 && (
            <div className="dl-admin-page__table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{t("booking.gig")}</th>
                    <th>{t("booking.date")}</th>
                    <th>{t("admin.users.status")}</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr key={app._id}>
                      <td>
                        {app.gig?.title}
                        <br />
                        <span style={{ fontSize: "0.8em" }}>
                          {app.gig?.venue?.name} — {app.gig?.venue?.city}
                        </span>
                      </td>
                      <td>{app.gig?.date ? new Date(app.gig.date).toLocaleDateString("fr-FR") : "—"}</td>
                      <td>
                        <span
                          className={`dl-pill ${
                            app.status === "accepted"
                              ? "dl-pill--ok"
                              : app.status === "rejected"
                              ? "dl-pill--off"
                              : ""
                          }`}
                        >
                          {t(`booking.appStatus.${app.status}`)}
                        </span>
                      </td>
                      <td>
                        {app.status === "pending" && (
                          <button type="button" className="dl-pill" onClick={() => withdraw(app._id)}>
                            {t("booking.withdraw")}
                          </button>
                        )}
                        {/* Fiche de soirée co-signée (IDEA-033) — après la date */}
                        {app.status === "accepted" &&
                          app.gig?.date &&
                          new Date(app.gig.date) < new Date() &&
                          (app.report?.djConfirmedAt && app.report?.proConfirmedAt ? (
                            <span className="dl-pill dl-pill--ok">✅ {t("report.cosigned")}</span>
                          ) : app.report?.djConfirmedAt ? (
                            <span className="dl-pill">{t("report.waitingPro")}</span>
                          ) : (
                            <button
                              type="button"
                              className="dl-pill dl-pill--violet"
                              onClick={async () => {
                                const highlights = window.prompt(t("report.highlightsPrompt"), "") || "";
                                try {
                                  await signReport({ id: app._id, highlights }).unwrap();
                                  toast(t("report.signed"));
                                } catch (err) {
                                  toast(err?.data?.message || t("auth.errors.generic"));
                                }
                              }}
                            >
                              ✍️ {t("report.confirmDj")}
                            </button>
                          ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ===== Onglet Sécurité (IDEA-028) ===== */}
      {tab === "security" && <SecurityPanel />}
    </div>
  );
};

export default ProfileScreen;
