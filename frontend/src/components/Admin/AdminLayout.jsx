// components/Admin/AdminLayout.jsx
// Layout du back-office : sidebar (desktop) / barre d'onglets (mobile),
// contenu routé. Mobile-first, charte Néon Club.
import { NavLink, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  RiDashboardLine,
  RiGroupLine,
  RiSettings4Line,
  RiFileList3Line,
  RiArticleLine,
  RiPriceTag3Line,
  RiBuilding2Line,
  RiShieldCheckLine,
  RiFlag2Line,
  RiVipCrown2Line,
  RiGraduationCapLine,
  RiCompassDiscoverLine,
  RiStarSmileLine,
  RiMailSendLine,
  RiTrophyLine,
} from "react-icons/ri";
import "./AdminLayout.scss";

// `mod: true` = accessible au rôle moderateur (file de modération uniquement).
const LINKS = [
  { to: "/admin", end: true, key: "admin.nav.dashboard", Icon: RiDashboardLine },
  { to: "/admin/users", key: "admin.nav.users", Icon: RiGroupLine },
  { to: "/admin/articles", key: "admin.nav.articles", Icon: RiArticleLine },
  { to: "/admin/categories", key: "admin.nav.categories", Icon: RiPriceTag3Line },
  { to: "/admin/venues", key: "admin.nav.venues", Icon: RiBuilding2Line },
  { to: "/admin/claims", key: "admin.nav.claims", Icon: RiShieldCheckLine, mod: true },
  { to: "/admin/reviews", key: "admin.nav.reviews", Icon: RiStarSmileLine },
  { to: "/admin/reports", key: "admin.nav.reports", Icon: RiFlag2Line, mod: true },
  { to: "/admin/courses", key: "admin.nav.courses", Icon: RiGraduationCapLine },
  { to: "/admin/discovery", key: "admin.nav.discovery", Icon: RiCompassDiscoverLine },
  { to: "/admin/plans", key: "admin.nav.plans", Icon: RiVipCrown2Line },
  { to: "/admin/newsletter", key: "admin.nav.newsletter", Icon: RiMailSendLine },
  { to: "/admin/contests", key: "admin.nav.contests", Icon: RiTrophyLine },
  { to: "/admin/settings", key: "admin.nav.settings", Icon: RiSettings4Line },
  { to: "/admin/logs", key: "admin.nav.logs", Icon: RiFileList3Line },
];

const AdminLayout = () => {
  const { t } = useTranslation();
  const { userInfo } = useSelector((state) => state.auth);
  const isModeratorOnly = userInfo?.role === "moderateur";
  const links = isModeratorOnly ? LINKS.filter((l) => l.mod) : LINKS;

  return (
    <div className="dl-admin">
      <aside className="dl-admin__sidebar">
        <span className="dl-admin__label">{t("admin.title")}</span>
        <nav className="dl-admin__nav" aria-label={t("admin.title")}>
          {links.map(({ to, end, key, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `dl-admin__link${isActive ? " is-active" : ""}`
              }
            >
              <Icon aria-hidden="true" />
              <span>{t(key)}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="dl-admin__content">
        <Outlet />
      </div>
    </div>
  );
};

export default AdminLayout;
