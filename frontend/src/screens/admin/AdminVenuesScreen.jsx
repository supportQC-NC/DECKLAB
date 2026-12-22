// screens/admin/AdminVenuesScreen.jsx — gestion admin des établissements :
// liste filtrée, création/édition (formulaire partagé), vérification, suppression.
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  useGetAdminVenuesQuery,
  useCreateVenueMutation,
  useUpdateVenueMutation,
  useDeleteVenueMutation,
} from "../../slices/venuesApiSlice";
import VenueForm, {
  VENUE_TYPES,
  emptyVenue,
  venueToForm,
} from "../../components/venues/VenueForm";
import Button from "../../components/common/Button/Button";

const AdminVenuesScreen = () => {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [verification, setVerification] = useState("");
  const [form, setForm] = useState(null);
  const [error, setError] = useState(null);

  const { data, isLoading } = useGetAdminVenuesQuery({ page, search, type, verification });
  const [createVenue, { isLoading: creating }] = useCreateVenueMutation();
  const [updateVenue, { isLoading: updating }] = useUpdateVenueMutation();
  const [deleteVenue] = useDeleteVenueMutation();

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
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const confirmDelete = async (venue) => {
    if (window.confirm(t("venues.admin.confirmDelete", { name: venue.name }))) {
      try {
        await deleteVenue(venue._id).unwrap();
      } catch (err) {
        setError(err?.data?.message || t("auth.errors.generic"));
      }
    }
  };

  if (form) {
    return (
      <div className="dl-admin-page">
        <h1 className="dl-admin-page__title">
          {form.id ? t("venues.pro.edit") : t("venues.pro.create")}
        </h1>
        {error && <p className="dl-admin-page__error">{error}</p>}
        <VenueForm
          form={form}
          setForm={setForm}
          onSubmit={submit}
          onCancel={() => setForm(null)}
          saving={creating || updating}
          adminFields
        />
      </div>
    );
  }

  return (
    <div className="dl-admin-page">
      <h1 className="dl-admin-page__title">{t("admin.nav.venues")}</h1>

      <div className="dl-admin-page__toolbar">
        <input
          type="search"
          placeholder={t("venues.admin.search")}
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
        <select value={type} onChange={(e) => { setType(e.target.value); setPage(1); }}>
          <option value="">{t("venues.admin.allTypes")}</option>
          {VENUE_TYPES.map((vt) => (
            <option key={vt} value={vt}>{t(`venues.types.${vt}`)}</option>
          ))}
        </select>
        <select value={verification} onChange={(e) => { setVerification(e.target.value); setPage(1); }}>
          <option value="">{t("venues.admin.allVerifications")}</option>
          {["unverified", "pending", "verified"].map((status) => (
            <option key={status} value={status}>{t(`venues.verification.${status}`)}</option>
          ))}
        </select>
        <Button variant="primary" onClick={() => setForm({ ...emptyVenue })}>
          {t("venues.pro.create")}
        </Button>
      </div>

      {error && <p className="dl-admin-page__error">{error}</p>}
      {isLoading && <WaveLoader />}

      {data && (
        <>
          <div className="dl-admin-page__table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t("venues.form.name")}</th>
                  <th>{t("venues.pro.type")}</th>
                  <th>{t("venues.form.city")}</th>
                  <th>{t("venues.pro.verification")}</th>
                  <th>{t("venues.admin.owner")}</th>
                  <th>{t("admin.users.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {data.venues.length === 0 && (
                  <tr><td colSpan={6}>{t("venues.admin.empty")}</td></tr>
                )}
                {data.venues.map((venue) => (
                  <tr key={venue._id}>
                    <td>{venue.name}</td>
                    <td>{t(`venues.types.${venue.type}`)}</td>
                    <td>{venue.city}, {venue.country}</td>
                    <td>
                      <span className={`dl-pill ${venue.verificationStatus === "verified" ? "dl-pill--ok" : ""}`}>
                        {t(`venues.verification.${venue.verificationStatus}`)}
                      </span>
                      {!venue.isPublished && (
                        <span className="dl-pill dl-pill--off"> {t("venues.admin.unpublished")}</span>
                      )}
                    </td>
                    <td>{venue.claimedBy?.name || venue.createdBy?.name || "—"}</td>
                    <td>
                      <button type="button" className="dl-pill" onClick={() => setForm(venueToForm(venue))}>
                        {t("venues.pro.edit")}
                      </button>{" "}
                      <button type="button" className="dl-pill dl-pill--off" onClick={() => confirmDelete(venue)}>
                        {t("admin.users.delete")}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="dl-admin-page__pager">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>←</button>
            <span>{page} / {data.pages} — {data.total}</span>
            <button type="button" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>→</button>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminVenuesScreen;
