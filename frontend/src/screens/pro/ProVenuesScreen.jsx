// screens/pro/ProVenuesScreen.jsx — espace pro « Mes établissements » :
// fiches créées/contrôlées, création, édition, revendication d'une fiche existante.
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  useGetMyVenuesQuery,
  useCreateVenueMutation,
  useUpdateVenueMutation,
  useLazySearchVenuesQuery,
  useClaimVenueMutation,
  useGetMyClaimsQuery,
  useAddVenueManagerMutation,
  useRemoveVenueManagerMutation,
} from "../../slices/venuesApiSlice";
import {
  useGetSponsorConfigQuery,
  useCheckoutSponsorMutation,
  useGetMySponsorCampaignsQuery,
} from "../../slices/sponsorApiSlice";
import { useGetMyGigsQuery } from "../../slices/bookingApiSlice";
import VenueForm, { emptyVenue, venueToForm } from "../../components/venues/VenueForm";
import VenueStatsPanel from "../../components/pro/VenueStatsPanel";
import Button from "../../components/common/Button/Button";
import "../../components/Admin/AdminLayout.scss";
import "./ProVenues.scss";

const ProVenuesScreen = () => {
  const { t } = useTranslation();
  const { data: venues, isLoading } = useGetMyVenuesQuery();
  const { data: myClaims } = useGetMyClaimsQuery();
  const [createVenue, { isLoading: creating }] = useCreateVenueMutation();
  const [updateVenue, { isLoading: updating }] = useUpdateVenueMutation();
  const [searchVenues, { data: searchResults, isFetching: searching }] =
    useLazySearchVenuesQuery();
  const [claimVenue] = useClaimVenueMutation();
  const [addManager] = useAddVenueManagerMutation();
  const [removeManager] = useRemoveVenueManagerMutation();
  const { data: sponsorConfig } = useGetSponsorConfigQuery();
  const { data: campaigns } = useGetMySponsorCampaignsQuery();
  const [checkoutSponsor, { isLoading: sponsoring }] = useCheckoutSponsorMutation();

  const [form, setForm] = useState(null);
  const [statsFor, setStatsFor] = useState(null); // fiche dont on affiche les stats
  const [sponsorFor, setSponsorFor] = useState(null); // fiche à sponsoriser
  const [placement, setPlacement] = useState("map"); // carte / actus / offre (§8)
  const [gigId, setGigId] = useState("");
  const { data: myGigs } = useGetMyGigsQuery(undefined, { skip: !sponsorFor });
  const [managersFor, setManagersFor] = useState(null); // fiche dont on gère l'équipe
  const [managerEmail, setManagerEmail] = useState("");
  const [query, setQuery] = useState("");
  const [claimTarget, setClaimTarget] = useState(null);
  const [claimMessage, setClaimMessage] = useState("");
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState(null);

  // Lance le paiement MobuPay d'une campagne (redirection checkout).
  const startSponsor = async (days) => {
    setError(null);
    try {
      const res = await checkoutSponsor({
        venueId: sponsorFor._id,
        days,
        placement,
        ...(placement === "gig" && { gigId }),
      }).unwrap();
      window.location.href = res.checkoutUrl;
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  // Offres OUVERTES de la fiche sélectionnée (placement « offre »).
  const openGigs = (myGigs || []).filter(
    (gig) =>
      gig.status === "open" &&
      String(gig.venue?._id || gig.venue) === String(sponsorFor?._id)
  );

  const inviteManager = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await addManager({ id: managersFor._id, email: managerEmail }).unwrap();
      setManagerEmail("");
      setNotice(t("venues.managers.added"));
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (form.id) {
        const { id, ...body } = form;
        await updateVenue({ id, ...body }).unwrap();
      } else {
        await createVenue(form).unwrap();
      }
      setForm(null);
      setNotice(t("venues.pro.saved"));
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const runSearch = (e) => {
    e.preventDefault();
    if (query.trim().length >= 2) searchVenues(query.trim());
  };

  const sendClaim = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await claimVenue({
        id: claimTarget._id,
        message: claimMessage,
      }).unwrap();
      setNotice(res.message);
      setClaimTarget(null);
      setClaimMessage("");
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  if (form) {
    return (
      <div className="dl-pro container">
        <h1 className="dl-admin-page__title">
          {form.id ? t("venues.pro.edit") : t("venues.pro.create")}
        </h1>
        <VenueForm
          form={form}
          setForm={setForm}
          onSubmit={submit}
          onCancel={() => setForm(null)}
          saving={creating || updating}
        />
      </div>
    );
  }

  return (
    <div className="dl-pro container">
      <div className="dl-admin-page">
        <h1 className="dl-admin-page__title">{t("venues.pro.title")}</h1>
        {notice && <p className="dl-auth__success">{notice}</p>}
        {error && <p className="dl-admin-page__error">{error}</p>}

        <div className="dl-admin-page__toolbar">
          <Button variant="primary" onClick={() => setForm({ ...emptyVenue })}>
            {t("venues.pro.create")}
          </Button>
        </div>

        {isLoading && <WaveLoader />}

        {venues && venues.length === 0 && (
          <p className="dl-pro__empty">{t("venues.pro.empty")}</p>
        )}

        {venues && venues.length > 0 && (
          <div className="dl-admin-page__table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t("venues.form.name")}</th>
                  <th>{t("venues.pro.type")}</th>
                  <th>{t("venues.form.city")}</th>
                  <th>{t("venues.pro.verification")}</th>
                  <th>{t("admin.users.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {venues.map((venue) => (
                  <tr key={venue._id}>
                    <td>{venue.name}</td>
                    <td>{t(`venues.types.${venue.type}`)}</td>
                    <td>{venue.city}, {venue.country}</td>
                    <td>
                      <span
                        className={`dl-pill ${
                          venue.verificationStatus === "verified" ? "dl-pill--ok" : ""
                        }`}
                      >
                        {t(`venues.verification.${venue.verificationStatus}`)}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="dl-pill"
                        onClick={() => setForm(venueToForm(venue))}
                      >
                        {t("venues.pro.edit")}
                      </button>{" "}
                      <button
                        type="button"
                        className={`dl-pill${statsFor?._id === venue._id ? " dl-pill--ok" : ""}`}
                        onClick={() =>
                          setStatsFor(statsFor?._id === venue._id ? null : venue)
                        }
                      >
                        {t("venues.stats.button")}
                      </button>{" "}
                      <button
                        type="button"
                        className={`dl-pill${sponsorFor?._id === venue._id ? " dl-pill--ok" : ""}`}
                        onClick={() => {
                          setSponsorFor(sponsorFor?._id === venue._id ? null : venue);
                          setManagersFor(null);
                        }}
                      >
                        📣 {t("venues.sponsor.button")}
                      </button>{" "}
                      <button
                        type="button"
                        className={`dl-pill${managersFor?._id === venue._id ? " dl-pill--ok" : ""}`}
                        onClick={() => {
                          setManagersFor(managersFor?._id === venue._id ? null : venue);
                          setSponsorFor(null);
                        }}
                      >
                        🤝 {t("venues.managers.button")}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ===== Statistiques de la fiche sélectionnée (DEC-040) ===== */}
        {statsFor && (
          <VenueStatsPanel venueId={statsFor._id} venueName={statsFor.name} />
        )}

        {/* ===== Sponsoriser la fiche sélectionnée (DEC-083, §8) ===== */}
        {sponsorFor && (
          <div className="dl-admin-form">
            <h2 className="dl-pro__subtitle">📣 {t("venues.sponsor.title", { name: sponsorFor.name })}</h2>
            <p className="dl-tool__hint">{t("venues.sponsor.hint")}</p>

            {/* Emplacement de la mise en avant (§8, DEC-084) */}
            <div className="dl-admin-form__row">
              <select
                value={placement}
                onChange={(e) => setPlacement(e.target.value)}
                aria-label={t("venues.sponsor.placement")}
              >
                <option value="map">{t("venues.sponsor.placements.map")}</option>
                <option value="news">{t("venues.sponsor.placements.news")}</option>
                <option value="gig">{t("venues.sponsor.placements.gig")}</option>
              </select>
              {placement === "gig" && (
                <select value={gigId} onChange={(e) => setGigId(e.target.value)} aria-label={t("venues.sponsor.pickGig")}>
                  <option value="">{t("venues.sponsor.pickGig")}</option>
                  {openGigs.map((gig) => (
                    <option key={gig._id} value={gig._id}>
                      {gig.title} — {new Date(gig.date).toLocaleDateString()}
                    </option>
                  ))}
                </select>
              )}
            </div>
            {placement === "gig" && openGigs.length === 0 && (
              <p className="dl-tool__hint">{t("venues.sponsor.noOpenGigs")}</p>
            )}
            <div className="dl-admin-form__row">
              {(sponsorConfig?.durations || []).map(({ days, priceEur }) => (
                <Button
                  key={days}
                  variant="secondary"
                  disabled={sponsoring || (placement === "gig" && !gigId)}
                  onClick={() => startSponsor(days)}
                >
                  {t("venues.sponsor.option", { days, price: priceEur })}
                </Button>
              ))}
            </div>
            <p className="dl-tool__hint">{t("venues.sponsor.rules")}</p>
          </div>
        )}

        {/* ===== Co-gestionnaires de la fiche sélectionnée (DEC-083, §7) ===== */}
        {managersFor && (() => {
          const live = (venues || []).find((v) => v._id === managersFor._id) || managersFor;
          return (
            <div className="dl-admin-form">
              <h2 className="dl-pro__subtitle">🤝 {t("venues.managers.title", { name: live.name })}</h2>
              <p className="dl-tool__hint">{t("venues.managers.hint")}</p>
              {(live.managers || []).length > 0 && (
                <ul className="dl-pro__managers">
                  {live.managers.map((manager) => (
                    <li key={manager._id}>
                      <span>{manager.name} — {manager.email}</span>
                      <button
                        type="button"
                        className="dl-pill dl-pill--off"
                        onClick={() => removeManager({ id: live._id, userId: manager._id })}
                      >
                        {t("venues.managers.remove")}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <form className="dl-admin-form__row" onSubmit={inviteManager}>
                <input
                  type="email"
                  placeholder={t("venues.managers.emailPh")}
                  value={managerEmail}
                  onChange={(e) => setManagerEmail(e.target.value)}
                  required
                />
                <Button variant="primary" type="submit">{t("venues.managers.invite")}</Button>
              </form>
            </div>
          );
        })()}

        {/* ===== Mes campagnes sponsorisées ===== */}
        {campaigns && campaigns.length > 0 && (
          <>
            <h2 className="dl-pro__subtitle">{t("venues.sponsor.myCampaigns")}</h2>
            <div className="dl-admin-page__table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{t("venues.form.name")}</th>
                    <th>{t("venues.sponsor.placement")}</th>
                    <th>{t("venues.sponsor.period")}</th>
                    <th>{t("venues.sponsor.status")}</th>
                    <th>{t("venues.sponsor.stats")}</th>
                  </tr>
                </thead>
                <tbody>
                  {campaigns.map((campaign) => (
                    <tr key={campaign._id}>
                      <td>{campaign.venue?.name}</td>
                      <td>{t(`venues.sponsor.placements.${campaign.placement || "map"}`)}</td>
                      <td>
                        {campaign.endAt
                          ? `${new Date(campaign.startAt).toLocaleDateString()} → ${new Date(campaign.endAt).toLocaleDateString()}`
                          : t("venues.sponsor.daysLabel", { days: campaign.days })}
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
                        {t("venues.sponsor.statLine", {
                          impressions: campaign.stats?.impressions || 0,
                          clicks: campaign.stats?.clicks || 0,
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ===== Widget embarquable « nos offres DJ » (IDEA-035) ===== */}
        {statsFor && (
          <div className="dl-tool__field" style={{ maxWidth: 720 }}>
            <label>{t("venues.pro.widgetLabel", { name: statsFor.name })}</label>
            <textarea
              readOnly
              rows={3}
              value={`<iframe src="${window.location.origin}/embed/venue/${statsFor._id}" width="360" height="320" style="border:0;border-radius:14px" title="DeckLab"></iframe>`}
              onFocus={(e) => e.target.select()}
            />
            <p className="dl-tool__hint">{t("venues.pro.widgetHint")}</p>
          </div>
        )}

        {/* ===== Revendication d'une fiche existante ===== */}
        <h2 className="dl-pro__subtitle">{t("venues.pro.claimTitle")}</h2>
        <p className="dl-pro__hint">{t("venues.pro.claimHint")}</p>

        <form className="dl-admin-page__toolbar" onSubmit={runSearch}>
          <input
            type="search"
            placeholder={t("venues.pro.claimSearch")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            minLength={2}
          />
          <Button variant="secondary" type="submit" disabled={searching}>
            {t("venues.pro.search")}
          </Button>
        </form>

        {searchResults && searchResults.length > 0 && (
          <div className="dl-admin-page__table-wrap">
            <table>
              <tbody>
                {searchResults.map((venue) => (
                  <tr key={venue._id}>
                    <td>{venue.name}</td>
                    <td>{venue.city}, {venue.country}</td>
                    <td>
                      {venue.claimedBy ? (
                        <span className="dl-pill">{t("venues.pro.alreadyClaimed")}</span>
                      ) : (
                        <button
                          type="button"
                          className="dl-pill"
                          onClick={() => setClaimTarget(venue)}
                        >
                          {t("venues.pro.claim")}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {claimTarget && (
          <form className="dl-admin-form" onSubmit={sendClaim}>
            <p>
              {t("venues.pro.claiming")} <strong>{claimTarget.name}</strong>
            </p>
            <textarea
              rows={3}
              placeholder={t("venues.pro.claimMessage")}
              value={claimMessage}
              onChange={(e) => setClaimMessage(e.target.value)}
              required
              maxLength={1000}
            />
            <div className="dl-admin-form__row">
              <Button variant="primary" type="submit">
                {t("venues.pro.claimSend")}
              </Button>
              <Button variant="ghost" onClick={() => setClaimTarget(null)}>
                {t("admin.articles.cancel")}
              </Button>
            </div>
          </form>
        )}

        {myClaims && myClaims.length > 0 && (
          <>
            <h2 className="dl-pro__subtitle">{t("venues.pro.myClaims")}</h2>
            <div className="dl-admin-page__table-wrap">
              <table>
                <tbody>
                  {myClaims.map((claim) => (
                    <tr key={claim._id}>
                      <td>{claim.venue?.name}</td>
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
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ProVenuesScreen;
