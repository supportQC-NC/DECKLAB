// screens/notifications/NotificationsScreen.jsx — centre de notifications.
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
} from "../../slices/notificationsApiSlice";
import Button from "../../components/common/Button/Button";
import "../messages/Messages.scss";

const NotificationsScreen = () => {
  const { t, i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage || "fr").startsWith("fr") ? "fr-FR" : "en-GB";
  const { data, isLoading } = useGetNotificationsQuery(undefined, { pollingInterval: 30000 });
  const [markRead] = useMarkNotificationReadMutation();
  const [markAll] = useMarkAllNotificationsReadMutation();

  return (
    <div className="dl-notifications container">
      <div className="dl-tool__row" style={{ justifyContent: "space-between", marginBottom: 20 }}>
        <h1 className="dl-admin-page__title">{t("notifications.title")}</h1>
        {data?.unread > 0 && (
          <Button variant="ghost" onClick={() => markAll()}>
            {t("notifications.markAll")}
          </Button>
        )}
      </div>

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
