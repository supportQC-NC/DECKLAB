// screens/admin/AdminHealthScreen.jsx — Santé système (DEC-082) : la salle
// des machines de l'opérateur — base, secrets, balayages, process.
import { useTranslation } from "react-i18next";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useGetAdminHealthQuery } from "../../slices/adminApiSlice";

const Dot = ({ ok }) => (
  <span className={`dl-pill ${ok ? "dl-pill--ok" : "dl-pill--off"}`}>{ok ? "✓" : "✕"}</span>
);

const fmtUptime = (sec) => {
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return d > 0 ? `${d} j ${h} h` : h > 0 ? `${h} h ${m} min` : `${m} min`;
};

const AdminHealthScreen = () => {
  const { t } = useTranslation();
  const { data, isLoading, error, refetch } = useGetAdminHealthQuery(undefined, {
    pollingInterval: 30000,
  });

  return (
    <div className="dl-admin-page">
      <h1 className="dl-admin-page__title">🩺 {t("admin.nav.health")}</h1>
      <p className="dl-tool__hint">{t("admin.health.hint")}</p>
      {isLoading && <WaveLoader />}
      {error && <p className="dl-admin-page__error">{error?.data?.message || t("auth.errors.generic")}</p>}

      {data && (
        <>
          {/* ===== Vitals ===== */}
          <div className="dl-stat-grid">
            <div className="dl-stat">
              <span className={`dl-stat__value${data.db.pingMs < 0 ? " is-alert" : ""}`}>
                {data.db.pingMs < 0 ? "✕" : `${data.db.pingMs} ms`}
              </span>
              <span className="dl-stat__label">MongoDB ({data.db.state})</span>
            </div>
            <div className="dl-stat">
              <span className="dl-stat__value">{fmtUptime(data.process.uptimeSec)}</span>
              <span className="dl-stat__label">{t("admin.health.uptime")}</span>
            </div>
            <div className="dl-stat">
              <span className="dl-stat__value">{data.process.memoryMb} Mo</span>
              <span className="dl-stat__label">{t("admin.health.memory")} · {data.process.node}</span>
            </div>
            <div className="dl-stat">
              <span className={`dl-stat__value${data.env.NODE_ENV === "production" ? "" : " is-alert"}`}>
                {data.env.NODE_ENV}
              </span>
              <span className="dl-stat__label">NODE_ENV</span>
            </div>
          </div>

          {/* ===== Secrets & services ===== */}
          <h2 className="dl-pro__subtitle">{t("admin.health.secrets")}</h2>
          <div className="dl-admin-page__table-wrap">
            <table>
              <tbody>
                {Object.entries(data.env)
                  .filter(([key]) => key !== "NODE_ENV")
                  .map(([key, present]) => (
                    <tr key={key}>
                      <td><code>{key}</code></td>
                      <td><Dot ok={present} /></td>
                      <td className="dl-tool__hint">{t(`admin.health.keys.${key}`, "")}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {/* ===== Balayages ===== */}
          <h2 className="dl-pro__subtitle">{t("admin.health.sweeps")}</h2>
          <div className="dl-admin-page__table-wrap">
            <table>
              <tbody>
                <tr>
                  <td>{t("admin.health.linkCheck")}</td>
                  <td>
                    {data.sweeps.linkCheck
                      ? `${new Date(data.sweeps.linkCheck.at).toLocaleString()} — ${data.sweeps.linkCheck.checked} lien(s), ${data.sweeps.linkCheck.dead} mort(s)`
                      : t("admin.health.notYet")}
                  </td>
                </tr>
                <tr>
                  <td>{t("admin.health.promoSweep")}</td>
                  <td>
                    {data.sweeps.promoSweep
                      ? `${new Date(data.sweeps.promoSweep.at).toLocaleString()} — ${data.sweeps.promoSweep.followUps} relance(s), ${data.sweeps.promoSweep.reminders} rappel(s), ${data.sweeps.promoSweep.reports} rapport(s)`
                      : t("admin.health.notYet")}
                  </td>
                </tr>
                <tr>
                  <td>{t("admin.health.backup")}</td>
                  <td>
                    {data.sweeps.backup
                      ? `${new Date(data.sweeps.backup.at).toLocaleString()} — ${data.sweeps.backup.collections} collection(s), ${data.sweeps.backup.docs} doc(s)`
                      : data.sweeps.backupEnabled
                      ? t("admin.health.notYet")
                      : t("admin.health.backupOff")}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* ===== Chaîne audio locale (§2, DEC-086) ===== */}
          {data.audioTools && (
            <>
              <h2 className="dl-pro__subtitle">{t("admin.health.audioTools")}</h2>
              <div className="dl-admin-page__table-wrap">
                <table>
                  <tbody>
                    <tr>
                      <td>Python (venv Demucs)</td>
                      <td><Dot ok={Boolean(data.audioTools.python)} /> {data.audioTools.python || t("admin.health.audioMissingPython")}</td>
                    </tr>
                    <tr>
                      <td>FFmpeg</td>
                      <td><Dot ok={Boolean(data.audioTools.ffmpeg)} /> {data.audioTools.ffmpeg || t("admin.health.audioMissingFfmpeg")}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </>
          )}

          <div className="dl-tool__row">
            <button type="button" className="dl-pill" onClick={refetch}>↻ {t("admin.health.refresh")}</button>
            <span className="dl-tool__hint">{t("admin.health.backupHint")}</span>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminHealthScreen;
