// screens/admin/AdminEquipmentScreen.jsx — CRUD du matériel DJ (§4.7, DEC-084).
import { useState } from "react";
import { useTranslation } from "react-i18next";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import Button from "../../components/common/Button/Button";
import {
  useGetAdminEquipmentQuery,
  useCreateEquipmentMutation,
  useUpdateEquipmentMutation,
  useDeleteEquipmentMutation,
} from "../../slices/equipmentApiSlice";
import { CATEGORIES } from "../equipment/EquipmentScreen";

const EMPTY = {
  name: "",
  brand: "",
  category: "controller",
  level: "intermediate",
  priceEur: "",
  description: "",
  photo: "",
  officialUrl: "",
  docUrl: "",
  specsText: "",
  published: true,
};

// specs ↔ texte « Label : valeur » (une par ligne) pour une édition simple.
const specsToText = (specs) => (specs || []).map((s) => `${s.label} : ${s.value}`).join("\n");
const textToSpecs = (text) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const i = line.indexOf(":");
      return i === -1
        ? { label: line, value: "" }
        : { label: line.slice(0, i).trim(), value: line.slice(i + 1).trim() };
    });

const AdminEquipmentScreen = () => {
  const { t } = useTranslation();
  const { data: items, isLoading } = useGetAdminEquipmentQuery();
  const [createEquipment, { isLoading: creating }] = useCreateEquipmentMutation();
  const [updateEquipment, { isLoading: updating }] = useUpdateEquipmentMutation();
  const [deleteEquipment] = useDeleteEquipmentMutation();

  const [form, setForm] = useState(null);
  const [error, setError] = useState(null);

  const field = (key) => ({
    value: form[key] ?? "",
    onChange: (e) => setForm({ ...form, [key]: e.target.value }),
  });

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    const { id, specsText, ...rest } = form;
    const body = { ...rest, specs: textToSpecs(specsText) };
    try {
      if (id) await updateEquipment({ id, ...body }).unwrap();
      else await createEquipment(body).unwrap();
      setForm(null);
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const remove = async (item) => {
    if (!window.confirm(t("admin.equipment.confirmDelete", { name: item.name }))) return;
    await deleteEquipment(item._id);
  };

  return (
    <div className="dl-admin-page">
      <h1 className="dl-admin-page__title">🎛 {t("admin.equipment.title")}</h1>
      <p className="dl-tool__hint">{t("admin.equipment.hint")}</p>
      {error && <p className="dl-admin-page__error">{error}</p>}

      <div className="dl-admin-page__toolbar">
        <Button variant="primary" onClick={() => setForm({ ...EMPTY })}>
          {t("admin.equipment.create")}
        </Button>
      </div>

      {form && (
        <form className="dl-admin-form" onSubmit={submit}>
          <div className="dl-admin-form__row">
            <input type="text" placeholder={t("admin.equipment.name")} required maxLength={120} {...field("name")} />
            <input type="text" placeholder={t("admin.equipment.brand")} required maxLength={60} {...field("brand")} />
          </div>
          <div className="dl-admin-form__row">
            <select {...field("category")}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{t(`equipment.categories.${c}`)}</option>
              ))}
            </select>
            <select {...field("level")}>
              {["beginner", "intermediate", "pro"].map((l) => (
                <option key={l} value={l}>{t(`equipment.levels.${l}`)}</option>
              ))}
            </select>
            <input type="number" min="0" step="1" placeholder={t("admin.equipment.price")} {...field("priceEur")} />
          </div>
          <textarea rows={4} placeholder={t("admin.equipment.description")} maxLength={4000} {...field("description")} />
          <textarea rows={5} placeholder={t("admin.equipment.specsPh")} {...field("specsText")} />
          <div className="dl-admin-form__row">
            <input type="text" placeholder={t("admin.equipment.photo")} {...field("photo")} />
          </div>
          <div className="dl-admin-form__row">
            <input type="url" placeholder={t("admin.equipment.officialUrl")} {...field("officialUrl")} />
            <input type="url" placeholder={t("admin.equipment.docUrl")} {...field("docUrl")} />
          </div>
          <label className="dl-tool__row" style={{ gap: 8 }}>
            <input
              type="checkbox"
              checked={Boolean(form.published)}
              onChange={(e) => setForm({ ...form, published: e.target.checked })}
            />
            <span>{t("admin.equipment.published")}</span>
          </label>
          <div className="dl-admin-form__row">
            <Button variant="primary" type="submit" disabled={creating || updating}>
              {t("admin.settings.save")}
            </Button>
            <Button variant="ghost" onClick={() => setForm(null)}>
              {t("admin.articles.cancel")}
            </Button>
          </div>
        </form>
      )}

      {isLoading && <WaveLoader />}
      {items && items.length === 0 && <p className="dl-pro__empty">{t("admin.equipment.empty")}</p>}

      {items && items.length > 0 && (
        <div className="dl-admin-page__table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t("admin.equipment.name")}</th>
                <th>{t("admin.equipment.brand")}</th>
                <th>{t("equipment.category")}</th>
                <th>€</th>
                <th>{t("admin.users.status")}</th>
                <th>{t("admin.users.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id}>
                  <td>{item.name}</td>
                  <td>{item.brand}</td>
                  <td>{t(`equipment.categories.${item.category}`)}</td>
                  <td>{item.priceEur ?? "—"}</td>
                  <td>
                    <span className={`dl-pill ${item.published ? "dl-pill--ok" : "dl-pill--off"}`}>
                      {item.published ? t("admin.equipment.online") : t("admin.equipment.draft")}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="dl-pill"
                      onClick={() =>
                        setForm({
                          id: item._id,
                          name: item.name,
                          brand: item.brand,
                          category: item.category,
                          level: item.level || "intermediate",
                          priceEur: item.priceEur ?? "",
                          description: item.description || "",
                          photo: item.photo || "",
                          officialUrl: item.officialUrl || "",
                          docUrl: item.docUrl || "",
                          specsText: specsToText(item.specs),
                          published: item.published,
                        })
                      }
                    >
                      {t("venues.pro.edit")}
                    </button>{" "}
                    <button type="button" className="dl-pill dl-pill--off" onClick={() => remove(item)}>
                      {t("admin.users.delete")}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="dl-tool__hint">{t("admin.equipment.seedHint")}</p>
    </div>
  );
};

export default AdminEquipmentScreen;
