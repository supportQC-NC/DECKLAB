// screens/admin/AdminDashboardScreen.jsx — tableau de bord global (DEC-052).
// Statistiques RÉELLES de toute la plateforme, cliquables vers chaque section.
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  RiGroupLine,
  RiBuilding2Line,
  RiMegaphoneLine,
  RiGraduationCapLine,
  RiStarSmileLine,
  RiFlag2Line,
  RiMailSendLine,
  RiQrCodeLine,
  RiBankCardLine,
  RiUserReceivedLine,
} from "react-icons/ri";
import { useGetAdminStatsQuery } from "../../slices/adminApiSlice";
import Sparkline from "../../components/Admin/Sparkline";

const AdminDashboardScreen = () => {
  const { t } = useTranslation();
  const { data, isLoading, error } = useGetAdminStatsQuery();

  const kpis = data
    ? [
        {
          to: "/admin/users",
          Icon: RiGroupLine,
          value: data.users.total,
          label: t("admin.stats.total"),
          sub: t("admin.dash.newUsers", { count: data.users.last7days }),
        },
        {
          to: "/admin/venues",
          Icon: RiBuilding2Line,
          value: data.platform.venuesTotal,
          label: t("admin.dash.venues"),
          sub: t("admin.dash.venuesVerified", { count: data.platform.venuesVerified }),
        },
        {
          to: "/admin/courses",
          Icon: RiGraduationCapLine,
          value: data.platform.coursesPublished,
          label: t("admin.dash.courses"),
        },
        {
          Icon: RiMegaphoneLine,
          value: data.platform.gigsOpen,
          label: t("admin.dash.gigsOpen"),
          sub: t("admin.dash.applications", { count: data.platform.applicationsPending }),
        },
        {
          to: "/admin/reviews",
          Icon: RiStarSmileLine,
          value: data.platform.reviewsPublished,
          label: t("admin.dash.reviews"),
        },
        {
          to: "/admin/reports",
          Icon: RiFlag2Line,
          value: data.platform.reportsPending,
          label: t("admin.dash.reports"),
          alert: data.platform.reportsPending > 0,
        },
        {
          to: "/admin/newsletter",
          Icon: RiMailSendLine,
          value: data.platform.subscribers,
          label: t("admin.dash.subscribers"),
        },
        {
          Icon: RiQrCodeLine,
          value: data.platform.partiesOpen,
          label: t("admin.dash.parties"),
        },
        {
          Icon: RiBankCardLine,
          value: data.platform.paymentsCaptured,
          label: t("admin.dash.payments"),
          sub: t("admin.dash.paymentsDetail", {
            xpf: data.platform.paymentsXpf.toLocaleString("fr-FR"),
            last7: data.platform.paymentsLast7,
          }),
        },
        {
          to: "/admin/users",
          Icon: RiUserReceivedLine,
          value: data.users.verified,
          label: t("admin.stats.verified"),
        },
      ]
    : [];

  return (
    <div className="dl-admin-page">
      <h1 className="dl-admin-page__title">{t("admin.nav.dashboard")}</h1>

      {isLoading && <WaveLoader />}
      {error && (
        <p className="dl-admin-page__error">
          {error?.data?.message || t("auth.errors.generic")}
        </p>
      )}

      {data && (
        <>
          {/* ===== File « À traiter » (DEC-080) — ce qui attend une action ===== */}
          {data.pending && (
            <section className="dl-admin-todo">
              <h2 className="dl-pro__subtitle">
                {data.pending.total > 0
                  ? `⚡ ${t("admin.todo.title", { count: data.pending.total })}`
                  : `✅ ${t("admin.todo.clear")}`}
              </h2>
              {data.pending.total > 0 && (
                <div className="dl-admin-todo__row">
                  {[
                    { n: data.pending.reports, key: "reports", to: "/admin/reports" },
                    { n: data.pending.claims, key: "claims", to: "/admin/claims" },
                    { n: data.pending.resourceProposals, key: "resourceProposals", to: "/admin/resources" },
                    { n: data.pending.deadLinks, key: "deadLinks", to: "/admin/resources" },
                    { n: data.pending.venuesToReview, key: "venuesToReview", to: "/admin/venues" },
                  ]
                    .filter((item) => item.n > 0)
                    .map((item) => (
                      <Link key={item.key} to={item.to} className="dl-admin-todo__card">
                        <strong>{item.n}</strong>
                        <span>{t(`admin.todo.${item.key}`)}</span>
                      </Link>
                    ))}
                </div>
              )}
            </section>
          )}

          {/* ===== Tendances 8 semaines + exports CSV (IDEA-046) ===== */}
          {data.series && (
            <div className="dl-stat-grid" style={{ marginBottom: 14 }}>
              <div className="dl-stat">
                <span className="dl-stat__label">{t("admin.dash.signupsTrend")}</span>
                <Sparkline data={data.series.signups} color="#a24bff" />
                <span className="dl-stat__sub">
                  {data.series.signups.reduce((a, b) => a + b, 0)} / 8 {t("admin.dash.weeks")}
                </span>
              </div>
              <div className="dl-stat">
                <span className="dl-stat__label">{t("admin.dash.revenueTrend")}</span>
                <Sparkline data={data.series.revenue} color="#46dc96" />
                <span className="dl-stat__sub">
                  {data.series.revenue.reduce((a, b) => a + b, 0).toFixed(2)} € / 8{" "}
                  {t("admin.dash.weeks")}
                </span>
              </div>
              <div className="dl-stat">
                <span className="dl-stat__label">{t("admin.dash.exports")}</span>
                <div style={{ display: "grid", gap: 6, justifyItems: "start" }}>
                  <a className="dl-pill" href="/api/admin/export/users.csv" download>
                    ⬇ {t("admin.dash.exportUsers")}
                  </a>
                  <a className="dl-pill" href="/api/admin/export/subscribers.csv" download>
                    ⬇ {t("admin.dash.exportSubscribers")}
                  </a>
                  <a className="dl-pill" href="/api/admin/export/payments.csv" download>
                    ⬇ {t("admin.dash.exportPayments")}
                  </a>
                </div>
              </div>
            </div>
          )}

          <div className="dl-stat-grid">
            {kpis.map((kpi, index) => {
              const content = (
                <>
                  <kpi.Icon className="dl-stat__icon" aria-hidden="true" />
                  <span className={`dl-stat__value${kpi.alert ? " is-alert" : ""}`}>
                    {kpi.value}
                  </span>
                  <span className="dl-stat__label">{kpi.label}</span>
                  {kpi.sub && <span className="dl-stat__sub">{kpi.sub}</span>}
                </>
              );
              return kpi.to ? (
                <Link key={index} to={kpi.to} className="dl-stat dl-stat--link">
                  {content}
                </Link>
              ) : (
                <div key={index} className="dl-stat">
                  {content}
                </div>
              );
            })}
          </div>

          <h2 className="dl-pro__subtitle">{t("admin.dash.byRole")}</h2>
          <div className="dl-admin-page__table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t("admin.users.role")}</th>
                  <th>{t("admin.stats.count")}</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(data.users.byRole).map(([role, count]) => (
                  <tr key={role}>
                    <td>{t(`auth.profile.roles.${role}`)}</td>
                    <td>{count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboardScreen;
