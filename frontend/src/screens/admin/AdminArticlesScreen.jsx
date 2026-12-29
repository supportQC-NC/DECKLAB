// screens/admin/AdminArticlesScreen.jsx — gestion des articles du blog :
// liste + éditeur Markdown (création/édition), upload de couverture,
// publication/brouillon, suppression avec confirmation.
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  useGetAdminArticlesQuery,
  useCreateArticleMutation,
  useUpdateArticleMutation,
  useDeleteArticleMutation,
  useUploadBlogImageMutation,
  useTranslateArticleMutation,
  useGetBlogCategoriesQuery,
} from "../../slices/blogApiSlice";
import Button from "../../components/common/Button/Button";

const EMPTY = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  coverImage: "",
  category: "",
  language: "fr",
  status: "draft",
};

const slugify = (text) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 80);

const AdminArticlesScreen = () => {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(null); // null = liste ; objet = éditeur
  const [error, setError] = useState(null);

  const { data, isLoading } = useGetAdminArticlesQuery({ page, search });
  const { data: categories } = useGetBlogCategoriesQuery();
  const [createArticle, { isLoading: creating }] = useCreateArticleMutation();
  const [updateArticle, { isLoading: updating }] = useUpdateArticleMutation();
  const [deleteArticle] = useDeleteArticleMutation();
  const [uploadImage, { isLoading: uploading }] = useUploadBlogImageMutation();
  // Traduction IA (IDEA-026)
  const [translateArticle] = useTranslateArticleMutation();
  const [translatingId, setTranslatingId] = useState(null);

  const doTranslate = async (article) => {
    if (
      article.translations?.en?.title &&
      !window.confirm(t("i18nContent.confirmRetranslate"))
    ) {
      return;
    }
    setTranslatingId(article._id);
    setError(null);
    try {
      await translateArticle(article._id).unwrap();
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    } finally {
      setTranslatingId(null);
    }
  };

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const openEditor = (article) =>
    setForm(
      article
        ? {
            id: article._id,
            title: article.title,
            slug: article.slug,
            excerpt: article.excerpt || "",
            content: article.content || "",
            coverImage: article.coverImage || "",
            category: article.category?._id || "",
            language: article.language,
            status: article.status,
          }
        : { ...EMPTY }
    );

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (form.id) {
        const { id, ...body } = form;
        await updateArticle({ id, ...body }).unwrap();
      } else {
        await createArticle(form).unwrap();
      }
      setForm(null);
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const onUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    const fd = new FormData();
    fd.append("image", file);
    try {
      const res = await uploadImage(fd).unwrap();
      setForm({ ...form, coverImage: res.path });
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const confirmDelete = async (article) => {
    if (window.confirm(t("admin.articles.confirmDelete", { title: article.title }))) {
      try {
        await deleteArticle(article._id).unwrap();
      } catch (err) {
        setError(err?.data?.message || t("auth.errors.generic"));
      }
    }
  };

  // ===== Éditeur =====
  if (form) {
    return (
      <div className="dl-admin-page">
        <h1 className="dl-admin-page__title">
          {form.id ? t("admin.articles.edit") : t("admin.articles.create")}
        </h1>
        {error && <p className="dl-admin-page__error">{error}</p>}

        <form className="dl-admin-form" onSubmit={submit}>
          <input
            type="text"
            placeholder={t("admin.articles.title")}
            value={form.title}
            onChange={(e) =>
              setForm({
                ...form,
                title: e.target.value,
                slug: form.id ? form.slug : slugify(e.target.value),
              })
            }
            required
            maxLength={160}
          />
          <input
            type="text"
            placeholder="slug-de-l-article"
            value={form.slug}
            onChange={set("slug")}
            pattern="[a-z0-9\-]+"
            required
          />
          <textarea
            rows={2}
            placeholder={t("admin.articles.excerpt")}
            value={form.excerpt}
            onChange={set("excerpt")}
            maxLength={300}
          />
          <textarea
            rows={14}
            placeholder={t("admin.articles.content")}
            value={form.content}
            onChange={set("content")}
            required
          />

          <div className="dl-admin-form__row">
            <select value={form.category} onChange={set("category")}>
              <option value="">{t("admin.articles.noCategory")}</option>
              {(categories || []).map((c) => (
                <option key={c._id} value={c._id}>
                  {c.nameFr} / {c.nameEn}
                </option>
              ))}
            </select>
            <select value={form.language} onChange={set("language")}>
              <option value="fr">Français</option>
              <option value="en">English</option>
            </select>
            <select value={form.status} onChange={set("status")}>
              <option value="draft">{t("admin.articles.draft")}</option>
              <option value="published">{t("admin.articles.published")}</option>
            </select>
          </div>

          <div className="dl-admin-form__row">
            <label className="dl-pill" style={{ cursor: "pointer" }}>
              {uploading ? t("admin.loading") : t("admin.articles.upload")}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={onUpload}
                hidden
              />
            </label>
            {form.coverImage && (
              <img
                src={form.coverImage}
                alt=""
                style={{ height: 60, borderRadius: 8 }}
              />
            )}
          </div>

          <div className="dl-admin-form__row">
            <Button variant="primary" type="submit" disabled={creating || updating}>
              {t("admin.articles.save")}
            </Button>
            <Button variant="ghost" onClick={() => setForm(null)}>
              {t("admin.articles.cancel")}
            </Button>
          </div>
        </form>
      </div>
    );
  }

  // ===== Liste =====
  return (
    <div className="dl-admin-page">
      <h1 className="dl-admin-page__title">{t("admin.nav.articles")}</h1>

      <div className="dl-admin-page__toolbar">
        <input
          type="search"
          placeholder={t("admin.articles.search")}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <Button variant="primary" onClick={() => openEditor(null)}>
          {t("admin.articles.create")}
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
                  <th>{t("admin.articles.title")}</th>
                  <th>{t("admin.articles.status")}</th>
                  <th>{t("admin.articles.category")}</th>
                  <th>{t("admin.articles.views")}</th>
                  <th>{t("admin.users.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {data.articles.length === 0 && (
                  <tr>
                    <td colSpan={5}>{t("admin.articles.empty")}</td>
                  </tr>
                )}
                {data.articles.map((article) => (
                  <tr key={article._id}>
                    <td>{article.title}</td>
                    <td>
                      <span
                        className={`dl-pill ${
                          article.status === "published"
                            ? "dl-pill--ok"
                            : ""
                        }`}
                      >
                        {t(`admin.articles.${article.status}`)}
                      </span>
                    </td>
                    <td>{article.category?.nameFr || "—"}</td>
                    <td>{article.views}</td>
                    <td>
                      {/* Épingle « sélection de la rédaction » (DEC-079) */}
                      <button
                        type="button"
                        className={`dl-pill${article.isFeatured ? " dl-pill--ok" : ""}`}
                        title={t("admin.articles.featureHint")}
                        onClick={() =>
                          updateArticle({ id: article._id, isFeatured: !article.isFeatured })
                        }
                      >
                        {article.isFeatured ? "★" : "☆"}
                      </button>{" "}
                      <button
                        type="button"
                        className="dl-pill"
                        onClick={() => openEditor(article)}
                      >
                        {t("admin.articles.edit")}
                      </button>{" "}
                      <button
                        type="button"
                        className={`dl-pill${article.translations?.en?.title ? " dl-pill--ok" : ""}`}
                        title={t("i18nContent.translateHint")}
                        disabled={translatingId === article._id}
                        onClick={() => doTranslate(article)}
                      >
                        {translatingId === article._id
                          ? "…"
                          : article.translations?.en?.title
                          ? "EN ✓"
                          : "🌍 EN"}
                      </button>{" "}
                      <button
                        type="button"
                        className="dl-pill dl-pill--off"
                        onClick={() => confirmDelete(article)}
                      >
                        {t("admin.users.delete")}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="dl-admin-page__pager">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              ←
            </button>
            <span>
              {page} / {data.pages} — {data.total}
            </span>
            <button
              type="button"
              disabled={page >= data.pages}
              onClick={() => setPage((p) => p + 1)}
            >
              →
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminArticlesScreen;
