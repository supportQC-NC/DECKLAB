// screens/admin/AdminPromoTargetsScreen.jsx — annuaire des cibles d'outreach
// Promo Studio (DEC-081) : labels, médias, radios, blogs, curateurs.
// Contacts PROFESSIONNELS PUBLICS uniquement — droit de retrait sur demande.
import { useState } from "react";
import { useTranslation } from "react-i18next";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import Button from "../../components/common/Button/Button";
import {
  useGetAdminPromoTargetsQuery,
  useCreatePromoTargetMutation,
  useUpdatePromoTargetMutation,
  useDeletePromoTargetMutation,
  useTriggerPromoSweepMutation,
} from "../../slices/promoApiSlice";

const TYPES = ["label", "media", "radio", "blog", "curator", "platform"];
const EMPTY = { name: "", type: "label", styles: "", country: "", website: "", contactEmail: "", submitUrl: "", notes: "", isActive: true };

const AdminPromoTargetsScreen = () => {
  const { t } = useTranslation();
  const { data: targets, isLoading } = useGetAdminPromoTargetsQuery();
  const [createTarget, { isLoading: creating }] = useCreatePromoTargetMutation();
  const [updateTarget, { isLoading: updating }] = useUpdatePromoTargetMutation();
  const [deleteTarget] = useDeletePromoTargetMutation();
  const [triggerSweep, { isLoading: sweeping }] = useTriggerPromoSweepMutation();
  const [form, setForm] = useState(null);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  const set = (field) => (e) =>
    setForm({ ...form, [field]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (form.id) {
        const { id, ...body } = form;
        await updateTarget({ id, ...body }).unwrap();
      } else {
        await createTarget(form).unwrap();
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
          {form.id ? t("admin.articles.edit") : t("promo.admin.create")}
        </h1>
        {error && <p className="dl-admin-page__error">{error}</p>}
        <form className="dl-admin-form" onSubmit={submit}>
          <div className="dl-admin-form__row">
            <input type="text" placeholder={t("promo.admin.name")} value={form.name} onChange={set("name")} required maxLength={120} style={{ flexGrow: 2 }} />
            <select value={form.type} onChange={set("type")}>
              {TYPES.map((type) => (<option key={type} value={type}>{t(`promo.targetTypes.${type}`)}</option>))}
            </select>
            <input type="text" placeholder={t("promo.admin.country")} value={form.country} onChange={set("country")} maxLength={60} />
          </div>
          <input type="text" placeholder={t("promo.admin.styles")} value={form.styles} onChange={set("styles")} />
          <div className="dl-admin-form__row">
            <input type="url" placeholder={t("promo.admin.website")} value={form.website} onChange={set("website")} style={{ flexGrow: 2 }} />
            <input type="email" placeholder={t("promo.admin.contactEmail")} value={form.contactEmail} onChange={set("contactEmail")} />
          </div>
          <input type="url" placeholder={t("promo.admin.submitUrl")} value={form.submitUrl} onChange={set("submitUrl")} />
          <textarea rows={2} placeholder={t("promo.admin.notes")} value={form.notes} onChange={set("notes")} maxLength={500} />
          <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
            <input type="checkbox" checked={form.isActive} onChange={set("isActive")} style={{ width: "auto" }} />
            <span>{t("promo.admin.active")}</span>
          </label>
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
      <h1 className="dl-admin-page__title">{t("admin.nav.promo")}</h1>
      <p className="dl-tool__hint">{t("promo.admin.hint")}</p>
      <div className="dl-admin-page__toolbar">
        <Button variant="primary" onClick={() => setForm({ ...EMPTY })}>{t("promo.admin.create")}</Button>
        <Button
          variant="ghost"
          disabled={sweeping}
          onClick={async () => {
            setNotice(null);
            try {
              const res = await triggerSweep().unwrap();
              setNotice(res.message);
            } catch (err) {
              setError(err?.data?.message || t("auth.errors.generic"));
            }
          }}
        >
          ⚡ {t("promo.admin.runSweep")}
        </Button>
      </div>
      {notice && <p className="dl-auth__success">{notice}</p>}
      {error && <p className="dl-admin-page__error">{error}</p>}
      {isLoading && <WaveLoader />}
      {targets && (
        <div className="dl-admin-page__table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t("promo.admin.name")}</th>
                <th>Type</th>
                <th>{t("promo.admin.country")}</th>
                <th>{t("promo.admin.scope")}</th>
                <th>Contact</th>
                <th>{t("admin.articles.status")}</th>
                <th>{t("admin.users.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {targets.length === 0 && (<tr><td colSpan={7}>{t("promo.admin.empty")}</td></tr>)}
              {targets.map((target) => (
                <tr key={target._id}>
                  <td>
                    {target.website ? (
                      <a href={target.website} target="_blank" rel="noreferrer noopener">{target.name}</a>
                    ) : target.name}
                  </td>
                  <td>{t(`promo.targetTypes.${target.type}`)}</td>
                  <td>{target.country || "—"}</td>
                  <td>
                    {target.owner ? (
                      <span className="dl-pill" title={target.owner.email}>🔒 {target.owner.name}</span>
                    ) : (
                      <span className="dl-pill dl-pill--ok">{t("promo.admin.global")}</span>
                    )}
                  </td>
                  <td>{target.contactEmail || (target.submitUrl ? "↗ démo" : "—")}</td>
                  <td>
                    <span className={`dl-pill${target.isActive ? " dl-pill--ok" : " dl-pill--off"}`}>
                      {target.isActive ? t("promo.admin.active") : t("admin.articles.draft")}
                    </span>
                  </td>
                  <td>
                    <button type="button" className="dl-pill" onClick={() => setForm({
                      id: target._id,
                      name: target.name,
                      type: target.type,
                      styles: (target.styles || []).join(", "),
                      country: target.country || "",
                      website: target.website || "",
                      contactEmail: target.contactEmail || "",
                      submitUrl: target.submitUrl || "",
                      notes: target.notes || "",
                      isActive: target.isActive,
                    })}>
                      {t("admin.articles.edit")}
                    </button>{" "}
                    <button type="button" className="dl-pill dl-pill--off" onClick={() => {
                      if (window.confirm(t("promo.admin.confirmDelete", { name: target.name }))) {
                        deleteTarget(target._id);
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

export default AdminPromoTargetsScreen;
