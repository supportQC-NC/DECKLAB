// screens/admin/AdminPlansScreen.jsx — configuration des offres (CLAUDE.md §9) :
// noms, accroches et fonctionnalités bilingues, activation, mise en avant.
import { useState } from "react";
import { useTranslation } from "react-i18next";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import {
  useGetAdminPlansQuery,
  useUpdatePlanMutation,
  useCreatePlanMutation,
  useDeletePlanMutation,
} from "../../slices/plansApiSlice";
import {
  useGetAdminPromosQuery,
  useCreatePromoMutation,
  useUpdatePromoMutation,
  useDeletePromoMutation,
} from "../../slices/paymentsApiSlice";
import Button from "../../components/common/Button/Button";

// Offres de base (seed) : non supprimables — la logique de quotas y réfère.
const CORE_KEYS = ["free", "academy", "dj_plus", "dj_pro", "venue_free", "venue_premium"];

const AdminPlansScreen = () => {
  const { t } = useTranslation();
  const { data: plans, isLoading } = useGetAdminPlansQuery();
  const [updatePlan, { isLoading: saving }] = useUpdatePlanMutation();
  const [createPlan, { isLoading: creating }] = useCreatePlanMutation();
  const [deletePlan] = useDeletePlanMutation();
  const [form, setForm] = useState(null);
  const [creation, setCreation] = useState(null); // formulaire « nouvelle offre »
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
      yearlyFreeMonths: plan.yearlyFreeMonths ?? 2,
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
        yearlyFreeMonths: Math.min(Math.max(Number(form.yearlyFreeMonths) || 0, 0), 3),
      }).unwrap();
      setForm(null);
      setNotice(t("plans.admin.saved"));
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const submitCreation = async (e) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      await createPlan({
        ...creation,
        priceMonthly: Number(creation.priceMonthly) || 0,
        yearlyFreeMonths: Math.min(Math.max(Number(creation.yearlyFreeMonths) || 0, 0), 3),
      }).unwrap();
      setCreation(null);
      setNotice(t("plans.admin.created"));
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const setC = (field) => (e) => setCreation({ ...creation, [field]: e.target.value });

  if (creation) {
    return (
      <div className="dl-admin-page">
        <h1 className="dl-admin-page__title">{t("plans.admin.newTitle")}</h1>
        {error && <p className="dl-admin-page__error">{error}</p>}

        <form className="dl-admin-form" onSubmit={submitCreation}>
          <div className="dl-admin-form__row">
            <div className="dl-tool__field">
              <label>{t("plans.admin.keyLabel")}</label>
              <input
                type="text"
                value={creation.key}
                onChange={(e) =>
                  setCreation({
                    ...creation,
                    key: e.target.value.toLowerCase().replace(/[^a-z0-9_]+/g, "_"),
                  })
                }
                placeholder="dj_studio"
                maxLength={40}
                required
                style={{ fontFamily: "monospace" }}
              />
            </div>
            <div className="dl-tool__field" style={{ maxWidth: 240 }}>
              <label>{t("plans.admin.audience")}</label>
              <select value={creation.audience} onChange={setC("audience")}>
                <option value="dj">{t("plans.admin.audiences.dj")}</option>
                <option value="venue">{t("plans.admin.audiences.venue")}</option>
              </select>
            </div>
          </div>
          <div className="dl-admin-form__row">
            <input type="text" placeholder={t("plans.admin.nameFr")} value={creation.nameFr} onChange={setC("nameFr")} required />
            <input type="text" placeholder={t("plans.admin.nameEn")} value={creation.nameEn} onChange={setC("nameEn")} required />
          </div>
          <div className="dl-admin-form__row">
            <input type="text" placeholder={t("plans.admin.taglineFr")} value={creation.taglineFr} onChange={setC("taglineFr")} />
            <input type="text" placeholder={t("plans.admin.taglineEn")} value={creation.taglineEn} onChange={setC("taglineEn")} />
          </div>
          <div className="dl-admin-form__row">
            <div className="dl-tool__field" style={{ maxWidth: 220 }}>
              <label>{t("plans.admin.price")}</label>
              <input type="number" min="0" step="0.01" value={creation.priceMonthly} onChange={setC("priceMonthly")} />
            </div>
            <div className="dl-tool__field" style={{ maxWidth: 220 }}>
              <label>{t("plans.admin.yearlyFreeMonths")}</label>
              <input type="number" min="0" max="3" step="1" value={creation.yearlyFreeMonths} onChange={setC("yearlyFreeMonths")} />
            </div>
          </div>
          <label>{t("plans.admin.featuresFr")}</label>
          <textarea rows={5} value={creation.featuresFr} onChange={setC("featuresFr")} />
          <label>{t("plans.admin.featuresEn")}</label>
          <textarea rows={5} value={creation.featuresEn} onChange={setC("featuresEn")} />

          <div className="dl-admin-form__row">
            <Button variant="primary" type="submit" disabled={creating}>
              {t("plans.admin.createButton")}
            </Button>
            <Button variant="ghost" onClick={() => setCreation(null)}>
              {t("admin.articles.cancel")}
            </Button>
          </div>
        </form>
      </div>
    );
  }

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
            <div className="dl-tool__field" style={{ maxWidth: 220 }}>
              <label>{t("plans.admin.yearlyFreeMonths")}</label>
              <input
                type="number"
                min="0"
                max="3"
                step="1"
                value={form.yearlyFreeMonths}
                onChange={set("yearlyFreeMonths")}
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
      {error && <p className="dl-admin-page__error">{error}</p>}
      {isLoading && <WaveLoader />}

      <div style={{ margin: "10px 0 16px" }}>
        <Button
          variant="secondary"
          onClick={() =>
            setCreation({
              key: "",
              audience: "dj",
              nameFr: "",
              nameEn: "",
              taglineFr: "",
              taglineEn: "",
              priceMonthly: "",
              yearlyFreeMonths: 2,
              featuresFr: "",
              featuresEn: "",
            })
          }
        >
          + {t("plans.admin.newTitle")}
        </Button>
      </div>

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
                    <div className="dl-status-cell">
                      <button type="button" className="dl-pill" onClick={() => openEditor(plan)}>
                        {t("plans.admin.edit")}
                      </button>
                      {!CORE_KEYS.includes(plan.key) && (
                        <button
                          type="button"
                          className="dl-pill dl-pill--off"
                          title={t("plans.admin.delete")}
                          onClick={async () => {
                            if (!window.confirm(t("plans.admin.confirmDelete", { name: plan.nameFr }))) return;
                            setError(null);
                            try {
                              await deletePlan(plan.key).unwrap();
                              setNotice(t("plans.admin.deleted"));
                            } catch (err) {
                              setError(err?.data?.message || t("auth.errors.generic"));
                            }
                          }}
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ===== Codes promo (IDEA-023) ===== */}
      <PromoSection />
    </div>
  );
};

// Gestion des codes promo : création, activation, suivi d'utilisation.
const PromoSection = () => {
  const { t } = useTranslation();
  const { data: promos } = useGetAdminPromosQuery();
  const [createPromo, { isLoading: creating }] = useCreatePromoMutation();
  const [updatePromo] = useUpdatePromoMutation();
  const [deletePromo] = useDeletePromoMutation();
  const [draft, setDraft] = useState({ code: "", percentOff: 10, maxUses: 0, validUntil: "" });
  const [promoError, setPromoError] = useState(null);

  const add = async (e) => {
    e.preventDefault();
    setPromoError(null);
    try {
      await createPromo({
        ...draft,
        validUntil: draft.validUntil || undefined,
      }).unwrap();
      setDraft({ code: "", percentOff: 10, maxUses: 0, validUntil: "" });
    } catch (err) {
      setPromoError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  return (
    <div style={{ marginTop: 30, display: "grid", gap: 14 }}>
      <h2 className="dl-admin-page__title" style={{ fontSize: "1.05rem" }}>
        {t("promos.title")}
      </h2>
      <p className="dl-tool__hint">{t("promos.hint")}</p>
      {promoError && <p className="dl-admin-page__error">{promoError}</p>}

      <form onSubmit={add} className="dl-admin-page__toolbar">
        <input
          type="text"
          placeholder={t("promos.codePh")}
          value={draft.code}
          maxLength={24}
          onChange={(e) => setDraft({ ...draft, code: e.target.value.toUpperCase() })}
          required
          style={{ textTransform: "uppercase", fontFamily: "monospace" }}
        />
        <input
          type="number"
          min={1}
          max={90}
          value={draft.percentOff}
          onChange={(e) => setDraft({ ...draft, percentOff: e.target.value })}
          title={t("promos.percent")}
          style={{ maxWidth: 90 }}
        />
        <input
          type="number"
          min={0}
          value={draft.maxUses}
          onChange={(e) => setDraft({ ...draft, maxUses: e.target.value })}
          title={t("promos.maxUses")}
          style={{ maxWidth: 110 }}
        />
        <input
          type="date"
          value={draft.validUntil}
          onChange={(e) => setDraft({ ...draft, validUntil: e.target.value })}
          title={t("promos.validUntil")}
        />
        <Button variant="secondary" type="submit" disabled={creating || draft.code.length < 3}>
          {t("promos.create")}
        </Button>
      </form>

      {promos?.length > 0 && (
        <div className="dl-admin-page__table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t("promos.code")}</th>
                <th>{t("promos.percent")}</th>
                <th>{t("promos.uses")}</th>
                <th>{t("promos.validUntil")}</th>
                <th>{t("admin.users.status")}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {promos.map((promo) => (
                <tr key={promo._id}>
                  <td style={{ fontFamily: "monospace" }}>{promo.code}</td>
                  <td>-{promo.percentOff}%</td>
                  <td>
                    {promo.uses}
                    {promo.maxUses > 0 ? ` / ${promo.maxUses}` : ""}
                  </td>
                  <td>
                    {promo.validUntil
                      ? new Date(promo.validUntil).toLocaleDateString()
                      : "—"}
                  </td>
                  <td>
                    <span className={`dl-pill ${promo.isActive ? "dl-pill--ok" : "dl-pill--off"}`}>
                      {promo.isActive ? t("plans.admin.enabledShort") : t("plans.admin.disabledShort")}
                    </span>
                  </td>
                  <td>
                    <div className="dl-status-cell">
                      <button
                        type="button"
                        className="dl-pill"
                        onClick={() => updatePromo({ id: promo._id, isActive: !promo.isActive })}
                      >
                        {promo.isActive ? t("promos.deactivate") : t("promos.activate")}
                      </button>
                      <button
                        type="button"
                        className="dl-pill dl-pill--off"
                        onClick={() => {
                          if (window.confirm(t("promos.confirmDelete", { code: promo.code }))) {
                            deletePromo(promo._id);
                          }
                        }}
                      >
                        ✕
                      </button>
                    </div>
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
