// screens/admin/AdminSponsorScreen.jsx — campagnes sponsorisées (DEC-083, §8) :
// vue d'ensemble, stats, annulation. Le tarif/jour se règle dans Paramètres
// (clé sponsor.pricePerDayEur).
import { useTranslation } from "react-i18next";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import {
  useGetAdminSponsorCampaignsQuery,
  useCancelSponsorCampaignMutation,
} from "../../slices/sponsorApiSlice";

const AdminSponsorScreen = () => {
  const { t } = useTranslation();
  const { data: campaigns, isLoading } = useGetAdminSponsorCampaignsQuery();
  const [cancelCampaign] = useCancelSponsorCampaignMutation();

  const cancel = async (campaign) => {
    const reason = window.prompt(t("admin.sponsor.cancelPrompt"));
    if (reason === null) return;
    try {
      await cancelCampaign({ id: campaign._id, reason }).unwrap();
    } catch {
      /* l'erreur serveur s'affiche au refetch suivant */
    }
  };

  const active = (campaigns || []).filter((c) => c.status === "active");
  const revenue = (campaigns || [])
    .filter((c) => ["active", "ended"].includes(c.status))
    .reduce((sum, c) => sum + (c.priceEur || 0), 0);

  return (
    <div className="dl-admin-page">
      <h1 className="dl-admin-page__title">📣 {t("admin.sponsor.title")}</h1>
      <p className="dl-tool__hint">{t("admin.sponsor.hint")}</p>
      {isLoading && <WaveLoader />}

      {campaigns && (
        <>
          <div className="dl-stat-grid">
            <div className="dl-stat">
              <span className="dl-stat__value">{active.length}</span>
              <span className="dl-stat__label">{t("admin.sponsor.active")}</span>
            </div>
            <div className="dl-stat">
              <span className="dl-stat__value">{campaigns.length}</span>
              <span className="dl-stat__label">{t("admin.sponsor.total")}</span>
            </div>
            <div className="dl-stat">
              <span className="dl-stat__value">{Math.round(revenue)} €</span>
              <span className="dl-stat__label">{t("admin.sponsor.revenue")}</span>
            </div>
          </div>

          {campaigns.length === 0 ? (
            <p className="dl-pro__empty">{t("admin.sponsor.empty")}</p>
          ) : (
            <div className="dl-admin-page__table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{t("admin.nav.venues")}</th>
                    <th>{t("venues.pro.title")}</th>
                    <th>{t("venues.sponsor.placement")}</th>
                    <th>{t("venues.sponsor.period")}</th>
                    <th>€</th>
                    <th>{t("venues.sponsor.stats")}</th>
                    <th>{t("venues.sponsor.status")}</th>
                    <th>{t("admin.users.actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {campaigns.map((campaign) => (
                    <tr key={campaign._id}>
                      <td>
                        {campaign.venue?.name}
                        <br />
                        <span className="dl-tool__hint">{campaign.venue?.city}</span>
                      </td>
                      <td>{campaign.owner?.name || "—"}</td>
                      <td>{t(`venues.sponsor.placements.${campaign.placement || "map"}`)}</td>
                      <td>
                        {campaign.endAt
                          ? `${new Date(campaign.startAt).toLocaleDateString()} → ${new Date(campaign.endAt).toLocaleDateString()}`
                          : t("venues.sponsor.daysLabel", { days: campaign.days })}
                      </td>
                      <td>{campaign.priceEur}</td>
                      <td>
                        {t("venues.sponsor.statLine", {
                          impressions: campaign.stats?.impressions || 0,
                          clicks: campaign.stats?.clicks || 0,
                        })}
                      </td>
                      <td>
                        <span
                          className={`dl-pill ${
                            campaign.status === "active"
                              ? "dl-pill--ok"
                              : campaign.status === "cancelled"
                              ? "dl-pill--off"
                              : ""
                          }`}
                        >
                          {t(`venues.sponsor.statuses.${campaign.status}`)}
                        </span>
                      </td>
                      <td>
                        {["pending", "active"].includes(campaign.status) && (
                          <button
                            type="button"
                            className="dl-pill dl-pill--off"
                            onClick={() => cancel(campaign)}
                          >
                            {t("admin.sponsor.cancel")}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="dl-tool__hint">{t("admin.sponsor.priceHint")}</p>
        </>
      )}
    </div>
  );
};

export default AdminSponsorScreen;
