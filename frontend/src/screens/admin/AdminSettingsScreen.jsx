// screens/admin/AdminSettingsScreen.jsx — paramètres généraux clé/valeur.
// Squelette : accueillera la configuration des offres et quotas (CLAUDE.md §9).
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  useGetSettingsQuery,
  useUpsertSettingMutation,
} from "../../slices/adminApiSlice";
import Button from "../../components/common/Button/Button";

const AdminSettingsScreen = () => {
  const { t } = useTranslation();
  const { data: settings, isLoading } = useGetSettingsQuery();
  const [upsertSetting, { isLoading: isSaving }] = useUpsertSettingMutation();

  const [key, setKey] = useState("");
  const [value, setValue] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    // La valeur peut être du JSON (objet, nombre, booléen) ou du texte brut.
    let parsed = value;
    try {
      parsed = JSON.parse(value);
    } catch {
      // texte brut
    }
    try {
      await upsertSetting({ key, value: parsed, description }).unwrap();
      setKey("");
      setValue("");
      setDescription("");
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  return (
    <div className="dl-admin-page">
      <h1 className="dl-admin-page__title">{t("admin.nav.settings")}</h1>

      <form className="dl-admin-page__toolbar" onSubmit={submit}>
        <input
          type="text"
          placeholder={t("admin.settings.key")}
          value={key}
          onChange={(e) => setKey(e.target.value)}
          pattern="[a-z0-9_.\-]+"
          required
        />
        <input
          type="text"
          placeholder={t("admin.settings.value")}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder={t("admin.settings.description")}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <Button variant="primary" type="submit" disabled={isSaving}>
          {t("admin.settings.save")}
        </Button>
      </form>

      {error && <p className="dl-admin-page__error">{error}</p>}
      {isLoading && <WaveLoader />}

      {settings && (
        <div className="dl-admin-page__table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t("admin.settings.key")}</th>
                <th>{t("admin.settings.value")}</th>
                <th>{t("admin.settings.description")}</th>
              </tr>
            </thead>
            <tbody>
              {settings.length === 0 && (
                <tr>
                  <td colSpan={3}>{t("admin.settings.empty")}</td>
                </tr>
              )}
              {settings.map((setting) => (
                <tr key={setting.key}>
                  <td>{setting.key}</td>
                  <td>
                    <code>{JSON.stringify(setting.value)}</code>
                  </td>
                  <td>{setting.description || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminSettingsScreen;
