// screens/admin/AdminReportsScreen.jsx — file de modération des signalements.
// Accessible aux rôles moderateur, admin et superadmin (routes /api/moderation).
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  useGetReportsQuery,
  useHandleReportMutation,
} from "../../slices/moderationApiSlice";

const AdminReportsScreen = () => {
  const { t, i18n } = useTranslation();
  const [status, setStatus] = useState("pending");
  const [error, setError] = useState(null);
  const { data: reports, isLoading } = useGetReportsQuery({ status });
  const [handleReport] = useHandleReportMutation();

  const decide = async (report, decision) => {
    setError(null);
    try {
      await handleReport({ id: report._id, decision }).unwrap();
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const formatDate = (iso) =>
    new Date(iso).toLocaleString(i18n.resolvedLanguage === "en" ? "en-GB" : "fr-FR");

  return (
    <div className="dl-admin-page">
      <h1 className="dl-admin-page__title">{t("admin.nav.reports")}</h1>

      <div className="dl-admin-page__toolbar">
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="pending">{t("reports.status.pending")}</option>
          <option value="processed">{t("reports.status.processed")}</option>
          <option value="dismissed">{t("reports.status.dismissed")}</option>
          <option value="">{t("venues.admin.allClaims")}</option>
        </select>
      </div>

      {error && <p className="dl-admin-page__error">{error}</p>}
      {isLoading && <WaveLoader />}

      {reports && (
        <div className="dl-admin-page__table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t("admin.logs.date")}</th>
                <th>{t("reports.target")}</th>
                <th>{t("reports.category")}</th>
                <th>{t("reports.reporter")}</th>
                <th>{t("venues.admin.message")}</th>
                <th>{t("admin.users.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {reports.length === 0 && (
                <tr><td colSpan={6}>{t("reports.empty")}</td></tr>
              )}
              {reports.map((report) => (
                <tr key={report._id}>
                  <td>{formatDate(report.createdAt)}</td>
                  <td>
                    <span className="dl-pill">{t(`reports.targets.${report.targetType}`)}</span>
                    <br />{report.targetLabel}
                  </td>
                  <td>{t(`reports.categories.${report.category}`)}</td>
                  <td>{report.reporter?.name}</td>
                  <td style={{ whiteSpace: "normal", maxWidth: 280 }}>{report.message || "—"}</td>
                  <td>
                    {report.status === "pending" ? (
                      <>
                        <button
                          type="button"
                          className="dl-pill dl-pill--ok"
                          onClick={() => decide(report, "processed")}
                        >
                          {t("reports.process")}
                        </button>{" "}
                        <button
                          type="button"
                          className="dl-pill"
                          onClick={() => decide(report, "dismissed")}
                        >
                          {t("reports.dismiss")}
                        </button>
                      </>
                    ) : (
                      <span className={`dl-pill ${report.status === "processed" ? "dl-pill--ok" : ""}`}>
                        {t(`reports.status.${report.status}`)}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminReportsScreen;
