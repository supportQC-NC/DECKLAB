// screens/admin/AdminResourcesScreen.jsx — gestion du module Ressources
// (DEC-078) : modération des propositions, CRUD des ressources, gestion des
// thèmes et badges.
import { useState } from "react";
import { useTranslation } from "react-i18next";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import Button from "../../components/common/Button/Button";
import {
  useGetAdminResourceLinksQuery,
  useCreateResourceLinkMutation,
  useUpdateResourceLinkMutation,
  useDeleteResourceLinkMutation,
  useModerateResourceLinkMutation,
  useTogglePickResourceLinkMutation,
  useTriggerResourceLinkCheckMutation,
  useGetAdminResourceCollectionsQuery,
  useCreateResourceCollectionMutation,
  useUpdateResourceCollectionMutation,
  useDeleteResourceCollectionMutation,
  useGetAdminResourceTagsQuery,
  useCreateResourceTagMutation,
  useUpdateResourceTagMutation,
  useDeleteResourceTagMutation,
} from "../../slices/resourcesApiSlice";
import "../resources/Resources.scss"; // classes dl-resources__status--*

const EMPTY = { title: "", url: "", description: "", theme: "", badges: [] };
const EMPTY_TAG = { kind: "theme", nameFr: "", nameEn: "", slug: "", color: "#8B2FF5", order: 0 };
const EMPTY_COL = { nameFr: "", nameEn: "", slug: "", descFr: "", descEn: "", order: 0, isPublished: true, resources: [] };

const AdminResourcesScreen = () => {
  const { t, i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage || "fr").slice(0, 2);
  const tagName = (tag) => (lang === "en" ? tag?.nameEn : tag?.nameFr) || tag?.nameFr || "";

  const [view, setView] = useState("links"); // links | collections | tags
  const [status, setStatus] = useState("");
  const [form, setForm] = useState(null);
  const [tagForm, setTagForm] = useState(null);
  const [colForm, setColForm] = useState(null);
  const [colSearch, setColSearch] = useState("");
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  const { data, isLoading } = useGetAdminResourceLinksQuery({ status });
  const { data: tags } = useGetAdminResourceTagsQuery();
  const { data: adminCollections } = useGetAdminResourceCollectionsQuery();
  const [createLink, { isLoading: creating }] = useCreateResourceLinkMutation();
  const [updateLink, { isLoading: updating }] = useUpdateResourceLinkMutation();
  const [deleteLink] = useDeleteResourceLinkMutation();
  const [moderate] = useModerateResourceLinkMutation();
  const [togglePick] = useTogglePickResourceLinkMutation();
  const [triggerCheck, { isLoading: checking }] = useTriggerResourceLinkCheckMutation();
  const [createCollection, { isLoading: creatingCol }] = useCreateResourceCollectionMutation();
  const [updateCollection, { isLoading: updatingCol }] = useUpdateResourceCollectionMutation();
  const [deleteCollection] = useDeleteResourceCollectionMutation();
  const [createTag, { isLoading: creatingTag }] = useCreateResourceTagMutation();
  const [updateTag, { isLoading: updatingTag }] = useUpdateResourceTagMutation();
  const [deleteTag] = useDeleteResourceTagMutation();

  const themes = (tags || []).filter((tag) => tag.kind === "theme");
  const badges = (tags || []).filter((tag) => tag.kind === "badge");
  const counts = data?.counts || {};

  const run = async (promise) => {
    setError(null);
    try {
      await promise.unwrap();
      return true;
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
      return false;
    }
  };

  const submitLink = async (e) => {
    e.preventDefault();
    const ok = form.id
      ? await run(updateLink(form))
      : await run(createLink(form));
    if (ok) setForm(null);
  };

  const submitTag = async (e) => {
    e.preventDefault();
    const ok = tagForm.id
      ? await run(updateTag(tagForm))
      : await run(createTag(tagForm));
    if (ok) setTagForm(null);
  };

  const submitCollection = async (e) => {
    e.preventDefault();
    const ok = colForm.id
      ? await run(updateCollection(colForm))
      : await run(createCollection(colForm));
    if (ok) setColForm(null);
  };

  const toggleColResource = (id) =>
    setColForm((f) => ({
      ...f,
      resources: f.resources.includes(id)
        ? f.resources.filter((r) => r !== id)
        : [...f.resources, id].slice(0, 30),
    }));

  const launchCheck = async () => {
    setNotice(null);
    try {
      const res = await triggerCheck().unwrap();
      setNotice(res.message);
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const reject = (resource) => {
    const reason = window.prompt(t("resources.admin.rejectReason"), "");
    if (reason === null) return;
    run(moderate({ id: resource._id, action: "reject", reason }));
  };

  const toggleFormBadge = (id) =>
    setForm((f) => ({
      ...f,
      badges: f.badges.includes(id) ? f.badges.filter((b) => b !== id) : [...f.badges, id].slice(0, 5),
    }));

  // ===== Formulaire ressource =====
  if (form) {
    return (
      <div className="dl-admin-page">
        <h1 className="dl-admin-page__title">
          {form.id ? t("admin.articles.edit") : t("resources.admin.create")}
        </h1>
        {error && <p className="dl-admin-page__error">{error}</p>}
        <form className="dl-admin-form" onSubmit={submitLink}>
          <div className="dl-admin-form__row">
            <input type="text" placeholder={t("resources.form.title")} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required maxLength={160} style={{ flexGrow: 2 }} />
            <select value={form.theme} onChange={(e) => setForm({ ...form, theme: e.target.value })} required aria-label={t("resources.form.theme")}>
              <option value="" disabled>{t("resources.form.theme")}</option>
              {themes.map((tag) => (
                <option key={tag._id} value={tag._id}>{tagName(tag)}</option>
              ))}
            </select>
          </div>
          <input type="url" placeholder={t("resources.form.url")} value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} required maxLength={500} />
          <textarea rows={2} placeholder={t("resources.form.description")} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={600} />
          <div className="dl-admin-form__row" style={{ flexWrap: "wrap" }}>
            {badges.map((tag) => (
              <button key={tag._id} type="button" className={`dl-pill${form.badges.includes(tag._id) ? " dl-pill--ok" : ""}`} onClick={() => toggleFormBadge(tag._id)}>
                {tagName(tag)}
              </button>
            ))}
          </div>
          <div className="dl-admin-form__row">
            <Button variant="primary" type="submit" disabled={creating || updating}>{t("admin.articles.save")}</Button>
            <Button variant="ghost" onClick={() => setForm(null)}>{t("admin.articles.cancel")}</Button>
          </div>
        </form>
      </div>
    );
  }

  // ===== Formulaire thème/badge =====
  if (tagForm) {
    return (
      <div className="dl-admin-page">
        <h1 className="dl-admin-page__title">
          {tagForm.id ? t("admin.articles.edit") : t("resources.admin.createTag")}
        </h1>
        {error && <p className="dl-admin-page__error">{error}</p>}
        <form className="dl-admin-form" onSubmit={submitTag}>
          <div className="dl-admin-form__row">
            <select value={tagForm.kind} onChange={(e) => setTagForm({ ...tagForm, kind: e.target.value })} disabled={!!tagForm.id} aria-label="Type">
              <option value="theme">{t("resources.admin.kindTheme")}</option>
              <option value="badge">{t("resources.admin.kindBadge")}</option>
            </select>
            <input type="text" placeholder="Slug (a-z, 0-9, -)" value={tagForm.slug} onChange={(e) => setTagForm({ ...tagForm, slug: e.target.value })} required pattern="[a-z0-9-]+" />
          </div>
          <div className="dl-admin-form__row">
            <input type="text" placeholder={t("resources.admin.nameFr")} value={tagForm.nameFr} onChange={(e) => setTagForm({ ...tagForm, nameFr: e.target.value })} required maxLength={60} />
            <input type="text" placeholder={t("resources.admin.nameEn")} value={tagForm.nameEn} onChange={(e) => setTagForm({ ...tagForm, nameEn: e.target.value })} required maxLength={60} />
          </div>
          <div className="dl-admin-form__row">
            <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span>{t("resources.admin.color")}</span>
              <input type="color" value={tagForm.color} onChange={(e) => setTagForm({ ...tagForm, color: e.target.value })} style={{ width: 48, padding: 2 }} />
            </label>
            <input type="number" placeholder={t("resources.admin.order")} value={tagForm.order} onChange={(e) => setTagForm({ ...tagForm, order: e.target.value })} style={{ maxWidth: 110 }} />
          </div>
          <div className="dl-admin-form__row">
            <Button variant="primary" type="submit" disabled={creatingTag || updatingTag}>{t("admin.articles.save")}</Button>
            <Button variant="ghost" onClick={() => setTagForm(null)}>{t("admin.articles.cancel")}</Button>
          </div>
        </form>
      </div>
    );
  }

  // ===== Formulaire collection =====
  if (colForm) {
    const approved = (data?.resources || []).filter((r) => r.status === "approved");
    const needle = colSearch.trim().toLowerCase();
    const pickable = needle
      ? approved.filter((r) => r.title.toLowerCase().includes(needle))
      : approved;
    return (
      <div className="dl-admin-page">
        <h1 className="dl-admin-page__title">
          {colForm.id ? t("admin.articles.edit") : t("resources.admin.createCollection")}
        </h1>
        {error && <p className="dl-admin-page__error">{error}</p>}
        <form className="dl-admin-form" onSubmit={submitCollection}>
          <div className="dl-admin-form__row">
            <input type="text" placeholder={t("resources.admin.nameFr")} value={colForm.nameFr} onChange={(e) => setColForm({ ...colForm, nameFr: e.target.value })} required maxLength={80} />
            <input type="text" placeholder={t("resources.admin.nameEn")} value={colForm.nameEn} onChange={(e) => setColForm({ ...colForm, nameEn: e.target.value })} required maxLength={80} />
            <input type="text" placeholder="Slug (a-z, 0-9, -)" value={colForm.slug} onChange={(e) => setColForm({ ...colForm, slug: e.target.value })} required pattern="[a-z0-9-]+" />
          </div>
          <div className="dl-admin-form__row">
            <input type="text" placeholder={t("resources.admin.descFr")} value={colForm.descFr} onChange={(e) => setColForm({ ...colForm, descFr: e.target.value })} maxLength={300} />
            <input type="text" placeholder={t("resources.admin.descEn")} value={colForm.descEn} onChange={(e) => setColForm({ ...colForm, descEn: e.target.value })} maxLength={300} />
          </div>
          <div className="dl-admin-form__row">
            <input type="number" placeholder={t("resources.admin.order")} value={colForm.order} onChange={(e) => setColForm({ ...colForm, order: e.target.value })} style={{ maxWidth: 110 }} />
            <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
              <input type="checkbox" checked={colForm.isPublished} onChange={(e) => setColForm({ ...colForm, isPublished: e.target.checked })} style={{ width: "auto" }} />
              <span>{t("resources.admin.published")}</span>
            </label>
            <span className="dl-pill">{t("resources.collectionCount", { count: colForm.resources.length })}</span>
          </div>

          {/* Sélection des ressources de la collection */}
          <input
            type="search"
            placeholder={t("resources.searchPlaceholder")}
            value={colSearch}
            onChange={(e) => setColSearch(e.target.value)}
          />
          <div className="dl-admin-page__table-wrap" style={{ maxHeight: 320, overflowY: "auto" }}>
            <table>
              <tbody>
                {pickable.map((resource) => (
                  <tr key={resource._id}>
                    <td style={{ width: 40 }}>
                      <input
                        type="checkbox"
                        checked={colForm.resources.includes(resource._id)}
                        onChange={() => toggleColResource(resource._id)}
                        style={{ width: "auto" }}
                        aria-label={resource.title}
                      />
                    </td>
                    <td>{resource.title}</td>
                    <td className="dl-tool__hint">{tagName(resource.theme)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="dl-admin-form__row">
            <Button variant="primary" type="submit" disabled={creatingCol || updatingCol}>{t("admin.articles.save")}</Button>
            <Button variant="ghost" onClick={() => setColForm(null)}>{t("admin.articles.cancel")}</Button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="dl-admin-page">
      <h1 className="dl-admin-page__title">{t("admin.nav.resources")}</h1>
      <p className="dl-tool__hint">{t("resources.admin.hint")}</p>

      <div className="dl-admin-page__toolbar">
        <button type="button" className={`dl-pill${view === "links" ? " dl-pill--ok" : ""}`} onClick={() => setView("links")}>
          {t("resources.admin.tabLinks")}
          {counts.pending > 0 && ` (${counts.pending} ⏳)`}
        </button>
        <button type="button" className={`dl-pill${view === "collections" ? " dl-pill--ok" : ""}`} onClick={() => setView("collections")}>
          {t("resources.admin.tabCollections")}
        </button>
        <button type="button" className={`dl-pill${view === "tags" ? " dl-pill--ok" : ""}`} onClick={() => setView("tags")}>
          {t("resources.admin.tabTags")}
        </button>
      </div>

      {error && <p className="dl-admin-page__error">{error}</p>}
      {notice && <p className="dl-auth__success">{notice}</p>}
      {isLoading && <WaveLoader />}

      {view === "links" && data && (
        <>
          <div className="dl-admin-page__toolbar">
            <Button variant="primary" onClick={() => setForm({ ...EMPTY, theme: themes[0]?._id || "" })}>
              {t("resources.admin.create")}
            </Button>
            <Button variant="ghost" onClick={launchCheck} disabled={checking}>
              🔎 {t("resources.admin.checkLinks")}
            </Button>
            {["", "pending", "approved", "rejected"].map((s) => (
              <button key={s || "all"} type="button" className={`dl-pill${status === s ? " dl-pill--ok" : ""}`} onClick={() => setStatus(s)}>
                {s ? t(`resources.status.${s}`) : t("resources.admin.all")}
                {s && counts[s] ? ` (${counts[s]})` : ""}
              </button>
            ))}
          </div>

          <div className="dl-admin-page__table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t("resources.form.title")}</th>
                  <th>{t("resources.form.theme")}</th>
                  <th>{t("resources.admin.proposedBy")}</th>
                  <th>{t("admin.articles.status")}</th>
                  <th>{t("admin.users.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {data.resources.length === 0 && (
                  <tr><td colSpan={5}>{t("resources.admin.empty")}</td></tr>
                )}
                {data.resources.map((resource) => (
                  <tr key={resource._id}>
                    <td>
                      <a href={resource.url} target="_blank" rel="noreferrer noopener">{resource.title}</a>
                      {resource.clicks > 0 && <span className="dl-tool__hint"> · {resource.clicks} clics</span>}
                      {resource.brokenCount > 0 && (
                        <span className="dl-pill dl-pill--off" title={t("resources.admin.brokenFlag")}>
                          {" "}⚠ {resource.brokenCount}
                        </span>
                      )}
                      {resource.lastCheck && resource.lastCheck.ok === false && (
                        <span className="dl-pill dl-pill--off" title={t("resources.admin.autoDeadFlag", { status: resource.lastCheck.httpStatus || "réseau" })}>
                          {" "}💀 auto
                        </span>
                      )}
                    </td>
                    <td>{tagName(resource.theme)}</td>
                    <td>{resource.proposedBy?.name || "—"}</td>
                    <td>
                      <span className={`dl-pill dl-resources__status--${resource.status}`}>
                        {t(`resources.status.${resource.status}`)}
                      </span>
                    </td>
                    <td>
                      {resource.status === "approved" && (
                        <>
                          <button
                            type="button"
                            className={`dl-pill${resource.isPick ? " dl-pill--ok" : ""}`}
                            title={t("resources.admin.pickHint")}
                            onClick={() => run(togglePick(resource._id))}
                          >
                            ⭐
                          </button>{" "}
                        </>
                      )}
                      {resource.status === "pending" && (
                        <>
                          <button type="button" className="dl-pill dl-pill--ok" onClick={() => run(moderate({ id: resource._id, action: "approve" }))}>
                            ✓ {t("resources.admin.approve")}
                          </button>{" "}
                          <button type="button" className="dl-pill dl-pill--off" onClick={() => reject(resource)}>
                            ✕ {t("resources.admin.reject")}
                          </button>{" "}
                        </>
                      )}
                      <button type="button" className="dl-pill" onClick={() => setForm({
                        id: resource._id,
                        title: resource.title,
                        url: resource.url,
                        description: resource.description || "",
                        theme: resource.theme?._id || "",
                        badges: (resource.badges || []).map((tag) => tag._id),
                      })}>
                        {t("admin.articles.edit")}
                      </button>{" "}
                      <button type="button" className="dl-pill dl-pill--off" onClick={() => {
                        if (window.confirm(t("resources.admin.confirmDelete", { title: resource.title }))) {
                          run(deleteLink(resource._id));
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
        </>
      )}

      {view === "collections" && (
        <>
          <div className="dl-admin-page__toolbar">
            <Button variant="primary" onClick={() => { setColSearch(""); setColForm({ ...EMPTY_COL }); }}>
              {t("resources.admin.createCollection")}
            </Button>
          </div>
          <div className="dl-admin-page__table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t("resources.admin.nameFr")}</th>
                  <th>Slug</th>
                  <th>{t("resources.admin.tabLinks")}</th>
                  <th>{t("admin.articles.status")}</th>
                  <th>{t("admin.users.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {(adminCollections || []).length === 0 && (
                  <tr><td colSpan={5}>{t("resources.admin.empty")}</td></tr>
                )}
                {(adminCollections || []).map((collection) => (
                  <tr key={collection._id}>
                    <td>{collection.nameFr}</td>
                    <td><code>{collection.slug}</code></td>
                    <td>{collection.resources?.length || 0}</td>
                    <td>
                      <span className={`dl-pill${collection.isPublished ? " dl-pill--ok" : " dl-pill--off"}`}>
                        {collection.isPublished ? t("resources.admin.published") : t("admin.articles.draft")}
                      </span>
                    </td>
                    <td>
                      <button type="button" className="dl-pill" onClick={() => { setColSearch(""); setColForm({
                        id: collection._id,
                        nameFr: collection.nameFr,
                        nameEn: collection.nameEn,
                        slug: collection.slug,
                        descFr: collection.descFr || "",
                        descEn: collection.descEn || "",
                        order: collection.order,
                        isPublished: collection.isPublished,
                        resources: (collection.resources || []).map((r) => r._id || r),
                      }); }}>
                        {t("admin.articles.edit")}
                      </button>{" "}
                      <button type="button" className="dl-pill dl-pill--off" onClick={() => {
                        if (window.confirm(t("resources.admin.confirmDeleteTag", { name: collection.nameFr }))) {
                          run(deleteCollection(collection._id));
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
        </>
      )}

      {view === "tags" && (
        <>
          <div className="dl-admin-page__toolbar">
            <Button variant="primary" onClick={() => setTagForm({ ...EMPTY_TAG })}>{t("resources.admin.createTag")}</Button>
          </div>
          <div className="dl-admin-page__table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>{t("resources.admin.nameFr")}</th>
                  <th>{t("resources.admin.nameEn")}</th>
                  <th>Slug</th>
                  <th>{t("resources.admin.color")}</th>
                  <th>{t("admin.users.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {(tags || []).map((tag) => (
                  <tr key={tag._id}>
                    <td>{tag.kind === "theme" ? t("resources.admin.kindTheme") : t("resources.admin.kindBadge")}</td>
                    <td>{tag.nameFr}</td>
                    <td>{tag.nameEn}</td>
                    <td><code>{tag.slug}</code></td>
                    <td>
                      <span className="dl-pill" style={{ borderColor: tag.color, color: tag.color }}>{tag.color}</span>
                    </td>
                    <td>
                      <button type="button" className="dl-pill" onClick={() => setTagForm({
                        id: tag._id,
                        kind: tag.kind,
                        nameFr: tag.nameFr,
                        nameEn: tag.nameEn,
                        slug: tag.slug,
                        color: tag.color,
                        order: tag.order,
                      })}>
                        {t("admin.articles.edit")}
                      </button>{" "}
                      <button type="button" className="dl-pill dl-pill--off" onClick={() => {
                        if (window.confirm(t("resources.admin.confirmDeleteTag", { name: tag.nameFr }))) {
                          run(deleteTag(tag._id));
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
        </>
      )}
    </div>
  );
};

export default AdminResourcesScreen;
