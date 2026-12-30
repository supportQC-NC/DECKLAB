// screens/admin/AdminGigsScreen.jsx — modération des offres de prestations
// (PHASE 3, DEC-085). Le backend existait (liste/suppression) sans AUCUNE
// interface : écran ajouté + fermeture d'offre.
import { useState } from "react";
import { useTranslation } from "react-i18next";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import {
  useGetAdminGigsQuery,
  useCloseAdminGigMutation,
  useDeleteAdminGigMutation,
} from "../../slices/adminApiSlice";

const AdminGigsScreen = () => {
  const { t } = useTranslation();
  const { data: gigs, isLoading } = useGetAdminGigsQuery();
  const [closeGig] = useCloseAdminGigMutation();
  const [deleteGig] = useDeleteAdminGigMutation();
  const [status, setStatus] = useState("");

  const filtered = (gigs || []).filter((gig) => !status || gig.status === status);

  const remove = async (gig) => {
    if (!window.confirm(t("admin.gigs.confirmDelete", { title: gig.title }))) return;
    await deleteGig(gig._id);
  };

  return (
    <div className="dl-admin-page">
      <h1 className="dl-admin-page__title">📅 {t("admin.gigs.title")}</h1>
      <p className="dl-tool__hint">{t("admin.gigs.hint")}</p>

      <div className="dl-admin-page__toolbar">
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label={t("admin.users.status")}>
          <option value="">{t("admin.gigs.all")}</option>
          <option value="open">{t("admin.gigs.open")}</option>
          <option value="closed">{t("admin.gigs.closed")}</option>
        </select>
      </div>

      {isLoading && <WaveLoader />}
      {gigs && filtered.length === 0 && <p className="dl-pro__empty">{t("admin.gigs.empty")}</p>}

      {filtered.length > 0 && (
        <div className="dl-admin-page__table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t("admin.gigs.gig")}</th>
                <th>{t("admin.nav.venues")}</th>
                <th>{t("admin.gigs.by")}</th>
                <th>{t("admin.gigs.date")}</th>
                <th>{t("admin.users.status")}</th>
                <th>{t("admin.users.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((gig) => (
                <tr key={gig._id}>
                  <td>
                    {gig.isSos && "🆘 "}
                    {gig.title}
                  </td>
                  <td>
                    {gig.venue?.name || "—"}
                    {gig.venue?.city ? ` (${gig.venue.city})` : ""}
                  </td>
                  <td>{gig.createdBy?.name || "—"}</td>
                  <td>{new Date(gig.date).toLocaleDateString()}</td>
                  <td>
                    <span className={`dl-pill ${gig.status === "open" ? "dl-pill--ok" : "dl-pill--off"}`}>
                      {t(`admin.gigs.${gig.status}`)}
                    </span>
                  </td>
                  <td>
                    {gig.status === "open" && (
                      <>
                        <button type="button" className="dl-pill" onClick={() => closeGig(gig._id)}>
                          {t("admin.gigs.close")}
                        </button>{" "}
                      </>
                    )}
                    <button type="button" className="dl-pill dl-pill--off" onClick={() => remove(gig)}>
                      {t("admin.users.delete")}
                    </button>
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

export default AdminGigsScreen;
