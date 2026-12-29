// components/layout/Header/Header.jsx
// Header fixe : logo, navigation, sélecteur de langue, CTA ou menu utilisateur.
// Mobile-first : menu burger sous $bp-lg.
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  RiMenuLine,
  RiCloseLine,
  RiUser3Line,
  RiLogoutBoxRLine,
  RiNotification3Line,
  RiChat3Line,
  RiGroupLine,
} from "react-icons/ri";
import { useGetNotificationsQuery } from "../../../slices/notificationsApiSlice";
import useSse from "../../../hooks/useSse";
import GlobalSearch from "../../common/GlobalSearch/GlobalSearch";
import { useLogoutMutation } from "../../../slices/usersApiSlice";
import { clearCredentials } from "../../../slices/authSlice";
import LanguageSwitcher from "../../common/LanguageSwitcher/LanguageSwitcher";
import Button from "../../common/Button/Button";
import "./Header.scss";

const NAV_LINKS = [
  { to: "/blog", key: "nav.blog" },
  { to: "/academy", key: "nav.academy" },
  { to: "/tools", key: "nav.tools" },
  { to: "/resources", key: "nav.resources" },
  { to: "/map", key: "nav.map" },
  { to: "/booking", key: "nav.booking" },
  { to: "/djs", key: "nav.djs" },
  { href: "/#pros", key: "nav.pros" },
  { to: "/pricing", key: "nav.pricing" },
];

const Header = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.auth);
  const [logoutApi] = useLogoutMutation();
  // Temps réel SSE (IDEA-021) : badge mis à jour dès qu'une notification arrive.
  const { data: notifData, refetch: refetchNotifs } = useGetNotificationsQuery(undefined, {
    skip: !userInfo,
    pollingInterval: 120000,
  });
  useSse("/api/notifications/stream", refetchNotifs, Boolean(userInfo));
  const unread = notifData?.unread || 0;
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const handleLogout = async () => {
    close();
    try {
      await logoutApi().unwrap();
    } finally {
      dispatch(clearCredentials());
      navigate("/");
    }
  };

  const isAdmin = ["moderateur", "admin", "superadmin"].includes(userInfo?.role); // moderateur : accès à sa file
  const isPro = userInfo?.role === "pro";

  const userActions = userInfo ? (
    <>
      <Link to="/notifications" className="dl-bell" aria-label="Notifications" onClick={close}>
        <RiNotification3Line />
        {unread > 0 && <span className="dl-bell__count">{unread > 99 ? "99+" : unread}</span>}
      </Link>
      <Link to="/messages" className="dl-bell" aria-label="Messages" onClick={close}>
        <RiChat3Line />
      </Link>
      <Link to="/community" className="dl-bell" aria-label={t("community.title")} onClick={close}>
        <RiGroupLine />
      </Link>
      {isAdmin && (
        <Button variant="ghost" to="/admin" onClick={close}>
          {t("admin.title")}
        </Button>
      )}
      {isPro && (
        <>
          <Button variant="ghost" to="/pro/etablissements" onClick={close}>
            {t("venues.pro.headerLink")}
          </Button>
          <Button variant="ghost" to="/pro/offres" onClick={close}>
            {t("booking.pro.headerLink")}
          </Button>
        </>
      )}
      <Button variant="secondary" to="/profile" onClick={close}>
        <RiUser3Line aria-hidden="true" /> {userInfo.name}
      </Button>
      <Button variant="ghost" onClick={handleLogout}>
        <RiLogoutBoxRLine aria-hidden="true" /> {t("auth.header.logout")}
      </Button>
    </>
  ) : (
    <>
      <Button variant="ghost" to="/login" onClick={close}>
        {t("auth.header.login")}
      </Button>
      <Button variant="primary" to="/register" onClick={close}>
        {t("common.signup")}
      </Button>
    </>
  );

  return (
    <header className="dl-header">
      <div className="dl-header__inner container">
        <Link to="/" className="dl-header__logo" onClick={close}>
          Deck<span>Lab</span>
        </Link>

        <nav
          className={`dl-header__nav${open ? " is-open" : ""}`}
          aria-label="Navigation principale"
        >
          {NAV_LINKS.map(({ href, to, key }) =>
            to ? (
              <NavLink
                key={key}
                to={to}
                className={({ isActive }) =>
                  `dl-header__link${isActive ? " is-active" : ""}`
                }
                onClick={close}
              >
                {t(key)}
              </NavLink>
            ) : (
              <a key={key} href={href} className="dl-header__link" onClick={close}>
                {t(key)}
              </a>
            )
          )}
          <div className="dl-header__nav-actions">
            <LanguageSwitcher />
            {userActions}
          </div>
        </nav>

        <div className="dl-header__actions">
          <GlobalSearch />
          <LanguageSwitcher />
          {userActions}
        </div>

        <button
          type="button"
          className="dl-header__burger"
          aria-expanded={open}
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <RiCloseLine /> : <RiMenuLine />}
        </button>
      </div>
    </header>
  );
};

export default Header;
