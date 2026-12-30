// screens/notifications/NotificationsScreen.jsx — centre de notifications
// + préférences push par catégorie (DEC-083) : l'in-app reste toujours
// affiché ici, seules les notifications push natives sont filtrées.
import { useState } from "react";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
  useGetPushPrefsQuery,
  useUpdatePushPrefsMutation,
} from "../../slices/notificationsApiSlice";
import Button from "../../components/common/Button/Button";
import "../messages/Messages.scss";

const PREF_KEYS = ["booking", "messages", "community", "promo", "system"];

const NotificationsScreen = () => {
  const { t, i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage || "fr").startsWith("fr") ? "fr-FR" : "en-GB";
  const { data, isLoading } = useGetNotificationsQuery(undefined, { pollingInterval: 30000 });
  const [markRead] = useMarkNotificationReadMutation();
  const [markAll] = useMarkAllNotificationsReadMutation();
  const [showPrefs, setShowPrefs] = useState(false);
  const { data: prefs } = useGetPushPrefsQuery(undefined, { skip: !showPrefs });
  const [updatePrefs] = useUpdatePushPrefsMutation();

  return (
    <div className="dl-notifications container">
      <div className="dl-tool__row" style={{ justifyContent: "space-between", marginBottom: 20 }}>
        <h1 className="dl-admin-page__title">{t("notifications.title")}</h1>
        <div className="dl-tool__row">
          <Button variant="ghost" onClick={() => setShowPrefs((s) => !s)}>
            ⚙ {t("notifications.prefs.button")}
          </Button>
          {data?.unread > 0 && (
            <Button variant="ghost" onClick={() => markAll()}>
              {t("notifications.markAll")}
            </Button>
          )}
        </div>
      </div>

      {/* ===== Préférences push par catégorie (DEC-083) ===== */}
      {showPrefs && (
        <div className="dl-admin-form" style={{ marginBottom: 24 }}>
          <p className="dl-tool__hint">{t("notifications.prefs.hint")}</p>
          {prefs &&
            PREF_KEYS.map((key) => (
              <label key={key} className="dl-tool__row" style={{ gap: 10 }}>
                <input
                  type="checkbox"
                  checked={prefs[key] !== false}
                  onChange={(e) => updatePrefs({ [key]: e.target.checked })}
                />
                <span>{t(`notifications.prefs.${key}`)}</span>
              </label>
            ))}
        </div>
      )}

      {isLoading && <WaveLoader />}
      {data && data.notifications.length === 0 && (
        <p className="dl-tool__hint">{t("notifications.empty")}</p>
      )}

      {data?.notifications.map((notification) => (
        <Link
          key={notification._id}
          to={notification.link || "#"}
          className={`dl-notifications__item${notification.read ? "" : " is-unread"}`}
          onClick={() => !notification.read && markRead(notification._id)}
        >
          <span>{notification.title}</span>
          <time>
            {new Date(notification.createdAt).toLocaleString(lang, {
              day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit",
            })}
          </time>
        </Link>
      ))}
    </div>
  );
};

export default NotificationsScreen;
