// screens/dashboard/DashboardScreen.jsx — « Mon espace » (DEC-082) : le hub
// personnel qui fédère booking, crédits, Academy et Promo Studio. C'est la
// page d'atterrissage après connexion.
import { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  RiCalendarEventLine,
  RiMegaphoneLine,
  RiCoinsLine,
  RiGraduationCapLine,
  RiRocket2Line,
  RiNotification3Line,
  RiEqualizerLine,
  RiBookmark3Line,
  RiMapPin2Line,
} from "react-icons/ri";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import Button from "../../components/common/Button/Button";
import usePageTitle from "../../hooks/usePageTitle";
import { useGetMyOverviewQuery } from "../../slices/usersApiSlice";
import {
  useGetPushKeyQuery,
  useSubscribePushMutation,
} from "../../slices/notificationsApiSlice";
import "./Dashboard.scss";

// Clé VAPID (base64 URL) → Uint8Array attendu par pushManager.subscribe.
const urlBase64ToUint8Array = (base64) => {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...raw].map((ch) => ch.charCodeAt(0)));
};

const DashboardScreen = () => {
  const { t, i18n } = useTranslation();
  usePageTitle(t("dash.title"));
  const lang = (i18n.resolvedLanguage || "fr").slice(0, 2);
  const locale = lang === "en" ? "en-GB" : "fr-FR";
  const { userInfo } = useSelector((state) => state.auth);
  const { data, isLoading } = useGetMyOverviewQuery();
  const { data: pushKey } = useGetPushKeyQuery();
  const [subscribePush] = useSubscribePushMutation();
  const [pushState, setPushState] = useState(null); // null | ok | error msg

  const enablePush = async () => {
    setPushState(null);
    try {
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
        throw new Error(t("dash.push.unsupported"));
      }
      const permission = await Notification.requestPermission();
      if (permission !== "granted") throw new Error(t("dash.push.denied"));
      const registration = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(pushKey.publicKey),
      });
      const res = await subscribePush(subscription.toJSON()).unwrap();
      setPushState({ ok: true, text: res.message });
    } catch (err) {
      setPushState({ ok: false, text: err?.data?.message || err.message });
    }
  };

  if (isLoading) return <div className="dl-dash container"><WaveLoader /></div>;

  return (
    <div className="dl-dash container">
      <header className="dl-dash__head">
        <h1>{t("dash.hello", { name: userInfo?.profile?.artistName || userInfo?.name })}</h1>
        <p>{t("dash.subtitle")}</p>
      </header>

      <div className="dl-dash__grid">
        {/* 📅 Prochaines dates */}
        <section className="dl-dash__card">
          <h2><RiCalendarEventLine aria-hidden="true" /> {t("dash.upcoming")}</h2>
          {data?.upcoming?.length ? (
            <ul className="dl-dash__list">
              {data.upcoming.map((event) => (
                <li key={event.id}>
                  <strong>{new Date(event.date).toLocaleDateString(locale)}</strong>
                  <span>{event.title}{event.place ? ` — ${event.place}` : ""}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="dl-tool__hint">{t("dash.noUpcoming")}</p>
          )}
          <Link to="/calendar" className="dl-dash__more">{t("dash.calendar")} →</Link>
        </section>

        {/* 📣 Candidatures */}
        <section className="dl-dash__card">
          <h2><RiMegaphoneLine aria-hidden="true" /> {t("dash.booking")}</h2>
          <p className="dl-dash__big">{data?.pendingApplications ?? 0}</p>
          <p className="dl-tool__hint">{t("dash.pendingApps")}</p>
          <Link to="/booking" className="dl-dash__more">{t("dash.findGigs")} →</Link>
        </section>

        {/* 🪙 Crédits IA */}
        <section className="dl-dash__card">
          <h2><RiCoinsLine aria-hidden="true" /> {t("dash.credits")}</h2>
          <p className="dl-dash__big">{data?.credits?.total ?? 0}</p>
          {data?.credits?.monthlyResetAt && (
            <p className="dl-tool__hint">
              {t("dash.creditsReset", { date: new Date(data.credits.monthlyResetAt).toLocaleDateString(locale) })}
            </p>
          )}
          <Link to="/set-builder" className="dl-dash__more">{t("dash.useAi")} →</Link>
        </section>

        {/* 🎓 Academy */}
        <section className="dl-dash__card">
          <h2><RiGraduationCapLine aria-hidden="true" /> {t("dash.academy")}</h2>
          {data?.academy ? (
            <>
              <p className="dl-dash__course">{data.academy.title}</p>
              <div className="dl-dash__progress">
                <i style={{ width: `${data.academy.total ? Math.round((data.academy.done / data.academy.total) * 100) : 0}%` }} />
              </div>
              <p className="dl-tool__hint">
                {data.academy.certified
                  ? `🎓 ${t("dash.certified")}`
                  : t("dash.lessonsDone", { done: data.academy.done, total: data.academy.total })}
              </p>
              <Link to={`/academy/${data.academy.slug}`} className="dl-dash__more">{t("dash.resume")} →</Link>
            </>
          ) : (
            <>
              <p className="dl-tool__hint">{t("dash.noCourse")}</p>
              <Link to="/academy" className="dl-dash__more">{t("dash.browseCourses")} →</Link>
            </>
          )}
        </section>

        {/* 🚀 Promo Studio */}
        <section className="dl-dash__card">
          <h2><RiRocket2Line aria-hidden="true" /> Promo Studio</h2>
          {data?.promo?.hasAccess ? (
            <>
              {data.promo.followUpsDue > 0 ? (
                <p className="dl-promo__due">⏰ {t("dash.followUpsDue", { count: data.promo.followUpsDue })}</p>
              ) : (
                <p className="dl-tool__hint">{t("dash.promoOk", { count: data.promo.socialAccounts })}</p>
              )}
              <Link to="/promo" className="dl-dash__more">{t("dash.openPromo")} →</Link>
            </>
          ) : (
            <>
              <p className="dl-tool__hint">{t("dash.promoTeaser")}</p>
              <Link to="/pricing" className="dl-dash__more">{t("community.seePlans")} →</Link>
            </>
          )}
        </section>

        {/* 🔔 Push */}
        <section className="dl-dash__card">
          <h2><RiNotification3Line aria-hidden="true" /> {t("dash.push.title")}</h2>
          {pushKey?.enabled ? (
            <>
              <p className="dl-tool__hint">{t("dash.push.desc")}</p>
              <Button variant="secondary" onClick={enablePush}>{t("dash.push.enable")}</Button>
            </>
          ) : (
            <p className="dl-tool__hint">{t("dash.push.notConfigured")}</p>
          )}
          {pushState && (
            <p className={pushState.ok ? "dl-auth__success" : "dl-admin-page__error"}>{pushState.text}</p>
          )}
        </section>
      </div>

      {/* Raccourcis */}
      <div className="dl-tool__row dl-dash__shortcuts">
        <Button variant="ghost" to="/tools"><RiEqualizerLine aria-hidden="true" /> {t("nav.tools")}</Button>
        <Button variant="ghost" to="/resources"><RiBookmark3Line aria-hidden="true" /> {t("nav.resources")}</Button>
        <Button variant="ghost" to="/map"><RiMapPin2Line aria-hidden="true" /> {t("nav.map")}</Button>
        {data?.proGigsOpen > 0 && (
          <Button variant="ghost" to="/pro/offres">{t("dash.proGigs", { count: data.proGigsOpen })}</Button>
        )}
      </div>
    </div>
  );
};

export default DashboardScreen;
