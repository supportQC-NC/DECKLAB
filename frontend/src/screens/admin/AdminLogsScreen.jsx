// screens/admin/AdminLogsScreen.jsx — journal d'administration (lecture seule).
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useGetAdminLogsQuery } from "../../slices/adminApiSlice";

const AdminLogsScreen = () => {
  const { t, i18n } = useTranslation();
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGetAdminLogsQuery({ page });

  const formatDate = (iso) =>
    new Date(iso).toLocaleString(i18n.resolvedLanguage === "en" ? "en-GB" : "fr-FR");

  return (
    <div className="dl-admin-page">
      <h1 className="dl-admin-page__title">{t("admin.nav.logs")}</h1>

      {isLoading && <WaveLoader />}

      {data && (
        <>
          <div className="dl-admin-page__table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t("admin.logs.date")}</th>
                  <th>{t("admin.logs.actor")}</th>
                  <th>{t("admin.logs.action")}</th>
                  <th>{t("admin.logs.target")}</th>
                  <th>{t("admin.logs.details")}</th>
                </tr>
              </thead>
              <tbody>
                {data.logs.length === 0 && (
                  <tr>
                    <td colSpan={5}>{t("admin.logs.empty")}</td>
                  </tr>
                )}
                {data.logs.map((log) => (
                  <tr key={log._id}>
                    <td>{formatDate(log.createdAt)}</td>
                    <td>{log.actorEmail}</td>
                    <td>
                      <span className="dl-pill">{log.action}</span>
                    </td>
                    <td>
                      {log.targetType || "—"}
                    </td>
                    <td>
                      <code>{log.details ? JSON.stringify(log.details) : "—"}</code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="dl-admin-page__pager">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              ←
            </button>
            <span>
              {page} / {data.pages} — {data.total}
            </span>
            <button
              type="button"
              disabled={page >= data.pages}
              onClick={() => setPage((p) => p + 1)}
            >
              →
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminLogsScreen;
