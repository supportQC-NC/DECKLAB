// screens/admin/AdminPlansScreen.jsx — configuration des offres (CLAUDE.md §9) :
// noms, accroches et fonctionnalités bilingues, activation, mise en avant.
import { useState } from "react";
import { useTranslation } from "react-i18next";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import {
  useGetAdminPlansQuery,
  useUpdatePlanMutation,
} from "../../slices/plansApiSlice";
import Button from "../../components/common/Button/Button";

const AdminPlansScreen = () => {
  const { t } = useTranslation();
  const { data: plans, isLoading } = useGetAdminPlansQuery();
  const [updatePlan, { isLoading: saving }] = useUpdatePlanMutation();
  const [form, setForm] = useState(null);
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState(null);

  const openEditor = (plan) =>
    setForm({
      key: plan.key,
      nameFr: plan.nameFr,
      nameEn: plan.nameEn,
      taglineFr: plan.taglineFr || "",
      taglineEn: plan.taglineEn || "",
      featuresFr: (plan.featuresFr || []).join("\n"),
      featuresEn: (plan.featuresEn || []).join("\n"),
      priceMonthly: plan.priceMonthly ?? "",
      isEnabled: plan.isEnabled,
      isFeatured: plan.isFeatured,
    });

  const set = (field) => (e) =>
    setForm({
      ...form,
      [field]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
    });

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      await updatePlan({
        ...form,
        priceMonthly: form.priceMonthly === "" ? 0 : Number(form.priceMonthly),
      }).unwrap();
      setForm(null);
      setNotice(t("plans.admin.saved"));
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  if (form) {
    return (
      <div className="dl-admin-page">
        <h1 className="dl-admin-page__title">
          {t("plans.admin.edit")} — {form.nameFr}
        </h1>
        {error && <p className="dl-admin-page__error">{error}</p>}

        <form className="dl-admin-form" onSubmit={submit}>
          <div className="dl-admin-form__row">
            <input type="text" placeholder={t("plans.admin.nameFr")} value={form.nameFr} onChange={set("nameFr")} required />
            <input type="text" placeholder={t("plans.admin.nameEn")} value={form.nameEn} onChange={set("nameEn")} required />
          </div>
          <div className="dl-admin-form__row">
            <input type="text" placeholder={t("plans.admin.taglineFr")} value={form.taglineFr} onChange={set("taglineFr")} />
            <input type="text" placeholder={t("plans.admin.taglineEn")} value={form.taglineEn} onChange={set("taglineEn")} />
          </div>
          <div className="dl-admin-form__row">
            <div className="dl-tool__field" style={{ maxWidth: 220 }}>
              <label>{t("plans.admin.price")}</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.priceMonthly}
                onChange={(e) =>
                  setForm({
                    ...form,
                    priceMonthly: e.target.value === "" ? "" : Number(e.target.value),
                  })
                }
              />
            </div>
          </div>
          <label>{t("plans.admin.featuresFr")}</label>
          <textarea rows={6} value={form.featuresFr} onChange={set("featuresFr")} />
          <label>{t("plans.admin.featuresEn")}</label>
          <textarea rows={6} value={form.featuresEn} onChange={set("featuresEn")} />

          <div className="dl-admin-form__row">
            <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
              <input type="checkbox" checked={form.isEnabled} onChange={set("isEnabled")} style={{ width: "auto" }} />
              <span>{t("plans.admin.enabled")}</span>
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
              <input type="checkbox" checked={form.isFeatured} onChange={set("isFeatured")} style={{ width: "auto" }} />
              <span>{t("plans.admin.featured")}</span>
            </label>
          </div>

          <div className="dl-admin-form__row">
            <Button variant="primary" type="submit" disabled={saving}>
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

  return (
    <div className="dl-admin-page">
      <h1 className="dl-admin-page__title">{t("admin.nav.plans")}</h1>
      <p style={{ color: "var(--muted, #CAC2E0)" }}>{t("plans.admin.hint")}</p>
      {notice && <p className="dl-auth__success">{notice}</p>}
      {isLoading && <WaveLoader />}

      {plans && (
        <div className="dl-admin-page__table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t("plans.admin.plan")}</th>
                <th>{t("plans.admin.audience")}</th>
                <th>{t("plans.admin.features")}</th>
                <th>{t("admin.users.status")}</th>
                <th>{t("admin.users.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {plans.map((plan) => (
                <tr key={plan.key}>
                  <td>
                    {plan.nameFr}
                    {plan.isFeatured && <span className="dl-pill dl-pill--admin"> ★</span>}
                  </td>
                  <td>{t(`plans.admin.audiences.${plan.audience}`)}</td>
                  <td>{plan.featuresFr?.length || 0}</td>
                  <td>
                    <span className={`dl-pill ${plan.isEnabled ? "dl-pill--ok" : "dl-pill--off"}`}>
                      {plan.isEnabled ? t("plans.admin.enabledShort") : t("plans.admin.disabledShort")}
                    </span>
                  </td>
                  <td>
                    <button type="button" className="dl-pill" onClick={() => openEditor(plan)}>
                      {t("plans.admin.edit")}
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

export default AdminPlansScreen;
