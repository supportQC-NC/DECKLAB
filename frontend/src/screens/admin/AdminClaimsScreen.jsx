// screens/admin/AdminClaimsScreen.jsx — revendications de fiches :
// examen des demandes des comptes pro, approbation / rejet (journalisés).
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  useGetModerationClaimsQuery,
  useHandleModerationClaimMutation,
} from "../../slices/moderationApiSlice";

const AdminClaimsScreen = () => {
  const { t, i18n } = useTranslation();
  const [status, setStatus] = useState("pending");
  const [error, setError] = useState(null);
  const { data: claims, isLoading } = useGetModerationClaimsQuery({ status });
  const [handleClaim] = useHandleModerationClaimMutation();

  const decide = async (claim, decision) => {
    setError(null);
    const confirmKey =
      decision === "approved"
        ? "venues.admin.confirmApprove"
        : "venues.admin.confirmReject";
    if (!window.confirm(t(confirmKey, { venue: claim.venue?.name, user: claim.user?.name }))) {
      return;
    }
    try {
      await handleClaim({ id: claim._id, decision }).unwrap();
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const formatDate = (iso) =>
    new Date(iso).toLocaleString(i18n.resolvedLanguage === "en" ? "en-GB" : "fr-FR");

  return (
    <div className="dl-admin-page">
      <h1 className="dl-admin-page__title">{t("admin.nav.claims")}</h1>

      <div className="dl-admin-page__toolbar">
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="pending">{t("venues.claims.pending")}</option>
          <option value="approved">{t("venues.claims.approved")}</option>
          <option value="rejected">{t("venues.claims.rejected")}</option>
          <option value="">{t("venues.admin.allClaims")}</option>
        </select>
      </div>

      {error && <p className="dl-admin-page__error">{error}</p>}
      {isLoading && <WaveLoader />}

      {claims && (
        <div className="dl-admin-page__table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t("admin.logs.date")}</th>
                <th>{t("venues.admin.venue")}</th>
                <th>{t("venues.admin.claimant")}</th>
                <th>{t("venues.admin.message")}</th>
                <th>{t("admin.users.status")}</th>
                <th>{t("admin.users.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {claims.length === 0 && (
                <tr><td colSpan={6}>{t("venues.admin.noClaims")}</td></tr>
              )}
              {claims.map((claim) => (
                <tr key={claim._id}>
                  <td>{formatDate(claim.createdAt)}</td>
                  <td>{claim.venue?.name} — {claim.venue?.city}</td>
                  <td>{claim.user?.name}<br /><span style={{ fontSize: "0.8em" }}>{claim.user?.email}</span></td>
                  <td style={{ whiteSpace: "normal", maxWidth: 320 }}>{claim.message}</td>
                  <td>
                    <span
                      className={`dl-pill ${
                        claim.status === "approved"
                          ? "dl-pill--ok"
                          : claim.status === "rejected"
                          ? "dl-pill--off"
                          : ""
                      }`}
                    >
                      {t(`venues.claims.${claim.status}`)}
                    </span>
                  </td>
                  <td>
                    {claim.status === "pending" && (
                      <>
                        <button
                          type="button"
                          className="dl-pill dl-pill--ok"
                          onClick={() => decide(claim, "approved")}
                        >
                          {t("venues.admin.approve")}
                        </button>{" "}
                        <button
                          type="button"
                          className="dl-pill dl-pill--off"
                          onClick={() => decide(claim, "rejected")}
                        >
                          {t("venues.admin.reject")}
                        </button>
                      </>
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

export default AdminClaimsScreen;
