// screens/admin/AdminCategoriesScreen.jsx — catégories du blog (FR/EN + slug).
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  useGetBlogCategoriesQuery,
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
} from "../../slices/blogApiSlice";
import Button from "../../components/common/Button/Button";

const AdminCategoriesScreen = () => {
  const { t } = useTranslation();
  const { data: categories, isLoading } = useGetBlogCategoriesQuery();
  const [createCategory, { isLoading: creating }] = useCreateCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();

  const [nameFr, setNameFr] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [slug, setSlug] = useState("");
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await createCategory({ nameFr, nameEn, slug }).unwrap();
      setNameFr("");
      setNameEn("");
      setSlug("");
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const confirmDelete = async (category) => {
    if (window.confirm(t("admin.categories.confirmDelete", { name: category.nameFr }))) {
      try {
        await deleteCategory(category._id).unwrap();
      } catch (err) {
        setError(err?.data?.message || t("auth.errors.generic"));
      }
    }
  };

  return (
    <div className="dl-admin-page">
      <h1 className="dl-admin-page__title">{t("admin.nav.categories")}</h1>

      <form className="dl-admin-page__toolbar" onSubmit={submit}>
        <input
          type="text"
          placeholder={t("admin.categories.nameFr")}
          value={nameFr}
          onChange={(e) => setNameFr(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder={t("admin.categories.nameEn")}
          value={nameEn}
          onChange={(e) => setNameEn(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="slug"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          pattern="[a-z0-9\-]+"
          required
        />
        <Button variant="primary" type="submit" disabled={creating}>
          {t("admin.categories.add")}
        </Button>
      </form>

      {error && <p className="dl-admin-page__error">{error}</p>}
      {isLoading && <WaveLoader />}

      {categories && (
        <div className="dl-admin-page__table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t("admin.categories.nameFr")}</th>
                <th>{t("admin.categories.nameEn")}</th>
                <th>Slug</th>
                <th>{t("admin.users.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {categories.length === 0 && (
                <tr>
                  <td colSpan={4}>{t("admin.categories.empty")}</td>
                </tr>
              )}
              {categories.map((category) => (
                <tr key={category._id}>
                  <td>{category.nameFr}</td>
                  <td>{category.nameEn}</td>
                  <td>
                    <code>{category.slug}</code>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="dl-pill dl-pill--off"
                      onClick={() => confirmDelete(category)}
                    >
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

export default AdminCategoriesScreen;
