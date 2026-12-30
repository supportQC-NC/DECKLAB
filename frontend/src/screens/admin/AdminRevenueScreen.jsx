// screens/admin/AdminRevenueScreen.jsx — revenus (DEC-087) : 12 mois par
// source (abonnements, crédits, campagnes), MRR approché, conversion
// essai→payant, abonnements expirant sous 7 jours.
import { useTranslation } from "react-i18next";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useGetAdminRevenueQuery } from "../../slices/adminApiSlice";

const SOURCES = [
  { key: "subscription", color: "#8b2ff5" },
  { key: "credits", color: "#e879f9" },
  { key: "sponsor", color: "#ffd98a" },
];

const AdminRevenueScreen = () => {
  const { t, i18n } = useTranslation();
  const { data, isLoading } = useGetAdminRevenueQuery();
  const locale = i18n.resolvedLanguage === "en" ? "en-GB" : "fr-FR";

  const maxMonth = Math.max(1, ...(data?.months || []).map((m) => m.total));

  return (
    <div className="dl-admin-page">
      <h1 className="dl-admin-page__title">💶 {t("admin.revenue.title")}</h1>
      <p className="dl-tool__hint">{t("admin.revenue.hint")}</p>
      {isLoading && <WaveLoader />}

      {data && (
        <>
          <div className="dl-stat-grid">
            <div className="dl-stat">
              <span className="dl-stat__value">{data.mrr} €</span>
              <span className="dl-stat__label">{t("admin.revenue.mrr")}</span>
            </div>
            {data.activeByPlan.map((row) => (
              <div className="dl-stat" key={row.plan}>
                <span className="dl-stat__value">{row.count}</span>
                <span className="dl-stat__label">{t("admin.revenue.active", { plan: row.plan })}</span>
              </div>
            ))}
            <div className="dl-stat">
              <span className="dl-stat__value">{data.trial.pct} %</span>
              <span className="dl-stat__label">
                {t("admin.revenue.trialConv", { converted: data.trial.converted, total: data.trial.total })}
              </span>
            </div>
          </div>

          {/* ===== 12 mois empilés par source ===== */}
          <h2 className="dl-pro__subtitle">{t("admin.revenue.last12")}</h2>
          <div className="dl-revenue__chart" role="img" aria-label={t("admin.revenue.last12")}>
            {data.months.map((month) => (
              <div key={month.month} className="dl-revenue__col" title={`${month.month} — ${month.total} €`}>
                <div className="dl-revenue__bar">
                  {SOURCES.map(({ key, color }) =>
                    month[key] > 0 ? (
                      <i
                        key={key}
                        style={{
                          height: `${(month[key] / maxMonth) * 100}%`,
                          background: color,
                        }}
                        title={`${t(`admin.revenue.sources.${key}`)} : ${month[key]} €`}
                      />
                    ) : null
                  )}
                </div>
                <span>{month.month.slice(5)}</span>
                <strong>{Math.round(month.total)}</strong>
              </div>
            ))}
          </div>
          <div className="dl-tool__row">
            {SOURCES.map(({ key, color }) => (
              <span key={key} className="dl-pill">
                <i style={{ display: "inline-block", width: 9, height: 9, borderRadius: 2, background: color, marginRight: 6 }} />
                {t(`admin.revenue.sources.${key}`)}
              </span>
            ))}
          </div>

          {/* ===== Expirations sous 7 jours ===== */}
          <h2 className="dl-pro__subtitle">{t("admin.revenue.expiring")}</h2>
          {data.expiring.length === 0 ? (
            <p className="dl-tool__hint">{t("admin.revenue.noExpiring")}</p>
          ) : (
            <div className="dl-admin-page__table-wrap">
              <table>
                <tbody>
                  {data.expiring.map((user) => (
                    <tr key={user.email}>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td><span className="dl-pill dl-pill--violet">{user.plan}</span></td>
                      <td>{new Date(user.until).toLocaleDateString(locale)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="dl-tool__hint">{t("admin.revenue.expiringHint")}</p>
        </>
      )}
    </div>
  );
};

export default AdminRevenueScreen;
