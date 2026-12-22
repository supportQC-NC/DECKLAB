// screens/admin/AdminDashboardScreen.jsx — statistiques réelles uniquement.
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useTranslation } from "react-i18next";
import { useGetAdminStatsQuery } from "../../slices/adminApiSlice";

const AdminDashboardScreen = () => {
  const { t } = useTranslation();
  const { data, isLoading, error } = useGetAdminStatsQuery();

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
          <div className="dl-stat-grid">
            <div className="dl-stat">
              <span className="dl-stat__value">{data.users.total}</span>
              <span className="dl-stat__label">{t("admin.stats.total")}</span>
            </div>
            <div className="dl-stat">
              <span className="dl-stat__value">{data.users.verified}</span>
              <span className="dl-stat__label">{t("admin.stats.verified")}</span>
            </div>
            <div className="dl-stat">
              <span className="dl-stat__value">{data.users.active}</span>
              <span className="dl-stat__label">{t("admin.stats.active")}</span>
            </div>
            <div className="dl-stat">
              <span className="dl-stat__value">{data.users.last7days}</span>
              <span className="dl-stat__label">{t("admin.stats.last7days")}</span>
            </div>
          </div>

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
