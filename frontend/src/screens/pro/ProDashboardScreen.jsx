// screens/pro/ProDashboardScreen.jsx — tableau de bord pro unifié (§7,
// DEC-087) : TOUTES les fiches agrégées — candidatures à traiter, avis sans
// réponse, vues 30 j, campagnes actives. L'équivalent pro de « Mon espace ».
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  RiMegaphoneLine,
  RiStarSmileLine,
  RiEyeLine,
  RiBuilding2Line,
  RiCalendarEventLine,
  RiAdvertisementLine,
} from "react-icons/ri";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import usePageTitle from "../../hooks/usePageTitle";
import { useGetProOverviewQuery } from "../../slices/venuesApiSlice";
import "../dashboard/Dashboard.scss";

const ProDashboardScreen = () => {
  const { t } = useTranslation();
  usePageTitle(t("proDash.title"));
  const { data, isLoading } = useGetProOverviewQuery();

  if (isLoading) return <div className="dl-dash container"><WaveLoader /></div>;

  return (
    <div className="dl-dash container">
      <header className="dl-dash__head">
        <h1>{t("proDash.title")}</h1>
        <p>{t("proDash.subtitle")}</p>
      </header>

      <div className="dl-dash__grid">
        {/* 📣 Candidatures à traiter — le nerf de la guerre */}
        <section className="dl-dash__card">
          <h2><RiMegaphoneLine aria-hidden="true" /> {t("proDash.applications")}</h2>
          <p className="dl-dash__big">{data?.pendingApplications ?? 0}</p>
          <p className="dl-tool__hint">{t("proDash.applicationsHint")}</p>
          {(data?.latestApplications || []).length > 0 && (
            <ul className="dl-dash__list">
              {data.latestApplications.map((app) => (
                <li key={app.id}>
                  <strong>{app.dj}</strong>
                  <span>{app.gig} — {app.venue}</span>
                </li>
              ))}
            </ul>
          )}
          <Link to="/pro/offres" className="dl-dash__more">{t("proDash.manageGigs")} →</Link>
        </section>

        {/* ⭐ Avis sans réponse — droit de réponse (§5.7) */}
        <section className="dl-dash__card">
          <h2><RiStarSmileLine aria-hidden="true" /> {t("proDash.reviews")}</h2>
          <p className="dl-dash__big">{data?.reviewsNoReply?.length ?? 0}</p>
          <p className="dl-tool__hint">{t("proDash.reviewsHint")}</p>
          {(data?.reviewsNoReply || []).slice(0, 3).map((review) => (
            <Link
              key={review.id}
              to={`/map?venue=${review.venueId}`}
              className="dl-dash__more"
              style={{ display: "block" }}
            >
              {"★".repeat(review.rating)} {review.author} · {review.venue} →
            </Link>
          ))}
        </section>

        {/* 👁 Audience */}
        <section className="dl-dash__card">
          <h2><RiEyeLine aria-hidden="true" /> {t("proDash.audience")}</h2>
          <p className="dl-dash__big">{data?.views30 ?? 0}</p>
          <p className="dl-tool__hint">{t("proDash.audienceHint")}</p>
        </section>

        {/* 🏢 Mes fiches */}
        <section className="dl-dash__card">
          <h2><RiBuilding2Line aria-hidden="true" /> {t("proDash.venues")}</h2>
          <p className="dl-dash__big">{data?.venuesCount ?? 0}</p>
          <ul className="dl-dash__list">
            {(data?.venues || []).slice(0, 4).map((venue) => (
              <li key={venue._id}>
                <strong>{venue.name}</strong>
                <span>
                  {venue.city}
                  {venue.reviewStats?.avg ? ` · ★ ${venue.reviewStats.avg}` : ""}
                </span>
              </li>
            ))}
          </ul>
          <Link to="/pro/etablissements" className="dl-dash__more">{t("proDash.manageVenues")} →</Link>
        </section>

        {/* 📅 Offres ouvertes */}
        <section className="dl-dash__card">
          <h2><RiCalendarEventLine aria-hidden="true" /> {t("proDash.openGigs")}</h2>
          <p className="dl-dash__big">{data?.openGigs ?? 0}</p>
          <p className="dl-tool__hint">{t("proDash.openGigsHint")}</p>
          <Link to="/pro/offres" className="dl-dash__more">{t("proDash.postGig")} →</Link>
        </section>

        {/* 📣 Campagnes sponsorisées */}
        <section className="dl-dash__card">
          <h2><RiAdvertisementLine aria-hidden="true" /> {t("proDash.campaigns")}</h2>
          {(data?.activeCampaigns || []).length === 0 ? (
            <>
              <p className="dl-tool__hint">{t("proDash.noCampaign")}</p>
              <Link to="/pro/etablissements" className="dl-dash__more">{t("proDash.boost")} →</Link>
            </>
          ) : (
            <ul className="dl-dash__list">
              {data.activeCampaigns.map((campaign) => (
                <li key={campaign._id}>
                  <strong>{campaign.venue?.name}</strong>
                  <span>
                    {t(`venues.sponsor.placements.${campaign.placement || "map"}`)} ·{" "}
                    {t("proDash.until", { date: new Date(campaign.endAt).toLocaleDateString() })} ·{" "}
                    {campaign.stats?.impressions || 0} imp. / {campaign.stats?.clicks || 0} clics
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};

export default ProDashboardScreen;
