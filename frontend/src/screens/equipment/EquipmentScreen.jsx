// screens/equipment/EquipmentScreen.jsx — catalogue DJ Equipment (§4.7,
// DEC-084) : base de données publique du matériel, filtres par catégorie,
// marque et recherche. Chaque fiche est une page SEO.
import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import usePageTitle from "../../hooks/usePageTitle";
import { useGetEquipmentQuery } from "../../slices/equipmentApiSlice";
import "./Equipment.scss";

export const CATEGORIES = [
  "controller",
  "turntable",
  "mixer",
  "speakers",
  "software",
  "computer",
  "accessory",
];

const EquipmentScreen = () => {
  const { t } = useTranslation();
  usePageTitle(t("equipment.title"));
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [q, setQ] = useState("");

  const { data, isLoading } = useGetEquipmentQuery({
    ...(category && { category }),
    ...(brand && { brand }),
    ...(q.trim().length >= 2 && { q: q.trim() }),
  });

  return (
    <div className="dl-equipment container">
      <header className="dl-equipment__head">
        <h1>{t("equipment.title")}</h1>
        <p>{t("equipment.subtitle")}</p>
      </header>

      {/* ===== Filtres ===== */}
      <div className="dl-equipment__filters">
        <input
          type="search"
          placeholder={t("equipment.searchPh")}
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label={t("equipment.category")}>
          <option value="">{t("equipment.allCategories")}</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{t(`equipment.categories.${c}`)}</option>
          ))}
        </select>
        <select value={brand} onChange={(e) => setBrand(e.target.value)} aria-label={t("equipment.brand")}>
          <option value="">{t("equipment.allBrands")}</option>
          {(data?.brands || []).map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
      </div>

      {isLoading && <WaveLoader />}
      {data && data.items.length === 0 && (
        <p className="dl-tool__hint">{t("equipment.empty")}</p>
      )}

      <div className="dl-equipment__grid">
        {(data?.items || []).map((item) => (
          <Link key={item.slug} to={`/equipment/${item.slug}`} className="dl-equipment__card">
            {item.photo ? (
              <img src={item.photo} alt={item.name} loading="lazy" />
            ) : (
              <div className="dl-equipment__placeholder" aria-hidden="true">🎛</div>
            )}
            <span className="dl-equipment__brand">{item.brand}</span>
            <strong>{item.name}</strong>
            <span className="dl-equipment__meta">
              <em className="dl-pill">{t(`equipment.categories.${item.category}`)}</em>
              {item.priceEur > 0 && (
                <em className="dl-pill dl-pill--violet">≈ {item.priceEur} €</em>
              )}
            </span>
          </Link>
        ))}
      </div>

      <p className="dl-tool__hint">{t("equipment.disclaimer")}</p>
    </div>
  );
};

export default EquipmentScreen;
