// screens/admin/AdminDiscoveryScreen.jsx — gestion de l'annuaire Discovery.
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  useGetAdminResourcesQuery,
  useCreateResourceMutation,
  useUpdateResourceMutation,
  useDeleteResourceMutation,
} from "../../slices/discoveryApiSlice";
import Button from "../../components/common/Button/Button";

const TYPES = ["remix_pack", "mashup", "bootleg", "acapella", "scratch_tool", "sample_pack", "riser", "record_pool", "promo"];
const EMPTY = { title: "", type: "sample_pack", artist: "", url: "", description: "", musicStyles: "", isFree: true, status: "published" };

const AdminDiscoveryScreen = () => {
  const { t } = useTranslation();
  const { data: resources, isLoading } = useGetAdminResourcesQuery();
  const [createResource, { isLoading: creating }] = useCreateResourceMutation();
  const [updateResource, { isLoading: updating }] = useUpdateResourceMutation();
  const [deleteResource] = useDeleteResourceMutation();
  const [form, setForm] = useState(null);
  const [error, setError] = useState(null);

  const set = (field) => (e) =>
    setForm({ ...form, [field]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (form.id) {
        const { id, ...body } = form;
        await updateResource({ id, ...body }).unwrap();
      } else {
        await createResource(form).unwrap();
      }
      setForm(null);
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  if (form) {
    return (
      <div className="dl-admin-page">
        <h1 className="dl-admin-page__title">
          {form.id ? t("admin.articles.edit") : t("discovery.admin.create")}
        </h1>
        {error && <p className="dl-admin-page__error">{error}</p>}
        <form className="dl-admin-form" onSubmit={submit}>
          <div className="dl-admin-form__row">
            <input type="text" placeholder={t("admin.articles.title")} value={form.title} onChange={set("title")} required maxLength={160} style={{ flexGrow: 2 }} />
            <select value={form.type} onChange={set("type")}>
              {TYPES.map((tp) => (
                <option key={tp} value={tp}>{t(`discovery.types.${tp}`)}</option>
              ))}
            </select>
          </div>
          <div className="dl-admin-form__row">
            <input type="text" placeholder={t("discovery.admin.artist")} value={form.artist} onChange={set("artist")} />
            <input type="url" placeholder={t("discovery.admin.url")} value={form.url} onChange={set("url")} required style={{ flexGrow: 2 }} />
          </div>
          <textarea rows={2} placeholder={t("academy.admin.description")} value={form.description} onChange={set("description")} maxLength={600} />
          <input type="text" placeholder={t("venues.form.musicStyles")} value={form.musicStyles} onChange={set("musicStyles")} />
          <div className="dl-admin-form__row">
            <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
              <input type="checkbox" checked={form.isFree} onChange={set("isFree")} style={{ width: "auto" }} />
              <span>{t("discovery.free")}</span>
            </label>
            <select value={form.status} onChange={set("status")}>
              <option value="published">{t("admin.articles.published")}</option>
              <option value="draft">{t("admin.articles.draft")}</option>
            </select>
          </div>
          <div className="dl-admin-form__row">
            <Button variant="primary" type="submit" disabled={creating || updating}>{t("admin.articles.save")}</Button>
            <Button variant="ghost" onClick={() => setForm(null)}>{t("admin.articles.cancel")}</Button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="dl-admin-page">
      <h1 className="dl-admin-page__title">{t("admin.nav.discovery")}</h1>
      <p className="dl-tool__hint">{t("discovery.admin.hint")}</p>
      <div className="dl-admin-page__toolbar">
        <Button variant="primary" onClick={() => setForm({ ...EMPTY })}>{t("discovery.admin.create")}</Button>
      </div>
      {error && <p className="dl-admin-page__error">{error}</p>}
      {isLoading && <WaveLoader />}
      {resources && (
        <div className="dl-admin-page__table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t("admin.articles.title")}</th>
                <th>Type</th>
                <th>{t("discovery.admin.artist")}</th>
                <th>{t("admin.articles.status")}</th>
                <th>{t("admin.users.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {resources.length === 0 && (
                <tr><td colSpan={5}>{t("discovery.admin.empty")}</td></tr>
              )}
              {resources.map((resource) => (
                <tr key={resource._id}>
                  <td>{resource.title}</td>
                  <td>{t(`discovery.types.${resource.type}`)}</td>
                  <td>{resource.artist || "—"}</td>
                  <td>
                    <span className={`dl-pill ${resource.status === "published" ? "dl-pill--ok" : ""}`}>
                      {t(`admin.articles.${resource.status}`)}
                    </span>
                  </td>
                  <td>
                    <button type="button" className="dl-pill" onClick={() => setForm({
                      id: resource._id,
                      title: resource.title,
                      type: resource.type,
                      artist: resource.artist || "",
                      url: resource.url,
                      description: resource.description || "",
                      musicStyles: (resource.musicStyles || []).join(", "),
                      isFree: resource.isFree,
                      status: resource.status,
                    })}>
                      {t("admin.articles.edit")}
                    </button>{" "}
                    <button type="button" className="dl-pill dl-pill--off" onClick={() => {
                      if (window.confirm(t("discovery.admin.confirmDelete", { title: resource.title }))) {
                        deleteResource(resource._id);
                      }
                    }}>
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

export default AdminDiscoveryScreen;
