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
} from "../../slices/venuesApiSlice";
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

  const [form, setForm] = useState(null);
  const [statsFor, setStatsFor] = useState(null); // fiche dont on affiche les stats
  const [query, setQuery] = useState("");
  const [claimTarget, setClaimTarget] = useState(null);
  const [claimMessage, setClaimMessage] = useState("");
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState(null);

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
