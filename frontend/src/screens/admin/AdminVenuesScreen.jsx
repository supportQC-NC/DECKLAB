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
  useOsmPreviewMutation,
  useOsmImportMutation,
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

      {/* ===== Import OpenStreetMap (IDEA-027) ===== */}
      <OsmImportSection />
    </div>
  );
};

// Import de lieux depuis OpenStreetMap : prévisualisation, sélection, import.
// Attribution ODbL portée automatiquement sur chaque fiche.
const OsmImportSection = () => {
  const { t } = useTranslation();
  const [osmPreview, { isLoading: previewing }] = useOsmPreviewMutation();
  const [osmImport, { isLoading: importing }] = useOsmImportMutation();
  const [query, setQuery] = useState({ city: "", country: "" });
  const [preview, setPreview] = useState(null);
  const [selected, setSelected] = useState(new Set());
  const [result, setResult] = useState(null);
  const [osmError, setOsmError] = useState(null);

  const runPreview = async (e) => {
    e.preventDefault();
    setOsmError(null);
    setResult(null);
    try {
      const res = await osmPreview(query).unwrap();
      setPreview(res);
      setSelected(
        new Set(res.items.filter((i) => !i.alreadyImported).map((i) => i.sourceId))
      );
    } catch (err) {
      setOsmError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const runImport = async () => {
    setOsmError(null);
    try {
      const items = preview.items.filter((i) => selected.has(i.sourceId));
      const res = await osmImport({
        city: preview.city,
        country: query.country || preview.country,
        items,
      }).unwrap();
      setResult(res);
      setPreview(null);
    } catch (err) {
      setOsmError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  return (
    <div style={{ marginTop: 30, display: "grid", gap: 14 }}>
      <h2 className="dl-admin-page__title" style={{ fontSize: "1.05rem" }}>
        {t("osm.title")}
      </h2>
      <p className="dl-tool__hint">{t("osm.hint")}</p>
      {osmError && <p className="dl-admin-page__error">{osmError}</p>}
      {result && (
        <p className="dl-auth__success">
          {t("osm.done", { created: result.created, skipped: result.skipped })}
        </p>
      )}

      <form onSubmit={runPreview} className="dl-admin-page__toolbar">
        <input
          type="text"
          placeholder={t("venues.form.city")}
          value={query.city}
          onChange={(e) => setQuery({ ...query, city: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder={t("venues.form.country")}
          value={query.country}
          onChange={(e) => setQuery({ ...query, country: e.target.value })}
          required
        />
        <Button variant="secondary" type="submit" disabled={previewing}>
          {previewing ? "…" : t("osm.preview")}
        </Button>
      </form>

      {preview && (
        <>
          <p className="dl-tool__hint">
            {t("osm.found", { count: preview.items.length })} — {preview.city}
          </p>
          <div className="dl-admin-page__table-wrap" style={{ maxHeight: 360, overflowY: "auto" }}>
            <table>
              <thead>
                <tr>
                  <th />
                  <th>{t("venues.form.name")}</th>
                  <th>{t("osm.type")}</th>
                  <th>{t("venues.form.address")}</th>
                </tr>
              </thead>
              <tbody>
                {preview.items.map((item) => (
                  <tr key={item.sourceId} style={item.alreadyImported ? { opacity: 0.45 } : undefined}>
                    <td>
                      <input
                        type="checkbox"
                        disabled={item.alreadyImported}
                        checked={selected.has(item.sourceId)}
                        onChange={() => {
                          const next = new Set(selected);
                          if (next.has(item.sourceId)) next.delete(item.sourceId);
                          else next.add(item.sourceId);
                          setSelected(next);
                        }}
                      />
                    </td>
                    <td>
                      {item.name}
                      {item.alreadyImported && (
                        <span className="dl-pill dl-pill--ok" style={{ marginLeft: 8 }}>
                          {t("osm.imported")}
                        </span>
                      )}
                    </td>
                    <td>{t(`venues.types.${item.type}`)}</td>
                    <td>{item.address || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <Button
              variant="primary"
              disabled={importing || selected.size === 0}
              onClick={runImport}
            >
              {importing ? "…" : t("osm.import", { count: selected.size })}
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminVenuesScreen;
