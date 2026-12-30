// screens/tools/FeeTool.jsx — calculateur de cachet DJ (IDEA-007, DEC-033).
// Estimation purement indicative (annoncé) : taux horaire, préparation,
// déplacement, matériel, majorations → fourchette basse/haute + récap copiable.
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import ToolLayout from "./ToolLayout";
import Button from "../../components/common/Button/Button";

const CURRENCIES = ["EUR", "XPF", "USD", "CHF", "CAD"];

const FeeTool = () => {
  const { t, i18n } = useTranslation();
  const [currency, setCurrency] = useState("EUR");
  const [hourlyRate, setHourlyRate] = useState("80");
  const [setHours, setSetHours] = useState("2");
  const [prepHours, setPrepHours] = useState("2");
  const [km, setKm] = useState("0");
  const [ratePerKm, setRatePerKm] = useState("0.5");
  const [gearFlat, setGearFlat] = useState("0");
  const [nightPct, setNightPct] = useState("0");
  const [holidayPct, setHolidayPct] = useState("0");
  // Taxe sur la vente (demande propriétaire) : TVA, TGC… en % — le cachet
  // calculé est HT, la taxe donne le TTC à facturer.
  const [taxPct, setTaxPct] = useState("0");
  const [copied, setCopied] = useState(false);

  const n = (v) => Math.max(0, Number(String(v).replace(",", ".")) || 0);

  const result = useMemo(() => {
    const base = n(hourlyRate) * (n(setHours) + n(prepHours));
    const surcharge = base * ((n(nightPct) + n(holidayPct)) / 100);
    const travel = n(km) * n(ratePerKm);
    const total = base + surcharge + travel + n(gearFlat); // HT
    const tax = total * (n(taxPct) / 100);
    const totalTtc = total + tax;
    return {
      base,
      surcharge,
      travel,
      gear: n(gearFlat),
      total,
      tax,
      totalTtc,
      low: totalTtc * 0.9,
      high: totalTtc * 1.15,
    };
  }, [hourlyRate, setHours, prepHours, km, ratePerKm, gearFlat, nightPct, holidayPct, taxPct]);

  const fmt = (v) =>
    new Intl.NumberFormat(i18n.language === "fr" ? "fr-FR" : "en-GB", {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "XPF" ? 0 : 2,
    }).format(v);

  const field = (id, label, value, setter, step = "1") => (
    <div className="dl-tool__field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="number"
        min="0"
        step={step}
        value={value}
        onChange={(e) => setter(e.target.value)}
      />
    </div>
  );

  const copy = async () => {
    const lines = [
      `${t("tools.fee.base")} : ${fmt(result.base)}`,
      result.surcharge > 0 && `${t("tools.fee.surcharge")} : ${fmt(result.surcharge)}`,
      result.travel > 0 && `${t("tools.fee.travel")} : ${fmt(result.travel)}`,
      result.gear > 0 && `${t("tools.fee.gear")} : ${fmt(result.gear)}`,
      `${t("tools.fee.totalHt")} : ${fmt(result.total)}`,
      result.tax > 0 && `${t("tools.fee.tax", { pct: taxPct })} : ${fmt(result.tax)}`,
      `${result.tax > 0 ? t("tools.fee.recommendedTtc") : t("tools.fee.recommended")} : ${fmt(result.totalTtc)}`,
      `${t("tools.fee.floor")} : ${fmt(result.low)}`,
      `${t("tools.fee.ceiling")} : ${fmt(result.high)}`,
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard indisponible : le récapitulatif reste sélectionnable.
    }
  };

  return (
    <ToolLayout titleKey="tools.items.fee.title" hintKey="tools.fee.hint">
      <div className="dl-tool__row">
        <div className="dl-tool__field" style={{ maxWidth: 140 }}>
          <label htmlFor="fee-currency">{t("tools.fee.currency")}</label>
          <select
            id="fee-currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        {field("fee-rate", t("tools.fee.hourlyRate"), hourlyRate, setHourlyRate)}
        {field("fee-set", t("tools.fee.setHours"), setHours, setSetHours, "0.5")}
        {field("fee-prep", t("tools.fee.prepHours"), prepHours, setPrepHours, "0.5")}
      </div>

      <div className="dl-tool__row">
        {field("fee-km", t("tools.fee.km"), km, setKm)}
        {field("fee-kmrate", t("tools.fee.ratePerKm"), ratePerKm, setRatePerKm, "0.1")}
        {field("fee-gear", t("tools.fee.gearFlat"), gearFlat, setGearFlat)}
        {field("fee-night", t("tools.fee.nightPct"), nightPct, setNightPct, "5")}
        {field("fee-holiday", t("tools.fee.holidayPct"), holidayPct, setHolidayPct, "5")}
        {field("fee-tax", t("tools.fee.taxPct"), taxPct, setTaxPct, "0.5")}
      </div>

      {/* ===== UN chiffre conseillé, la fourchette expliquée en dessous ===== */}
      <p className="dl-tool__hint" style={{ marginBottom: 0 }}>
        {result.tax > 0 ? t("tools.fee.recommendedTtc") : t("tools.fee.recommended")}
      </p>
      <div className="dl-tool__display">{fmt(result.totalTtc)}</div>

      <div className="dl-fee__range">
        <div className="dl-fee__range-item">
          <span>{t("tools.fee.floor")}</span>
          <strong>{fmt(result.low)}</strong>
          <small>{t("tools.fee.floorHint")}</small>
        </div>
        <div className="dl-fee__range-item">
          <span>{t("tools.fee.ceiling")}</span>
          <strong>{fmt(result.high)}</strong>
          <small>{t("tools.fee.ceilingHint")}</small>
        </div>
      </div>

      <h2 className="dl-pro__subtitle">{t("tools.fee.detailTitle")}</h2>
      <table>
        <tbody>
          <tr>
            <td>{t("tools.fee.base")}</td>
            <td>{fmt(result.base)}</td>
          </tr>
          <tr>
            <td>{t("tools.fee.surcharge")}</td>
            <td>{fmt(result.surcharge)}</td>
          </tr>
          <tr>
            <td>{t("tools.fee.travel")}</td>
            <td>{fmt(result.travel)}</td>
          </tr>
          <tr>
            <td>{t("tools.fee.gear")}</td>
            <td>{fmt(result.gear)}</td>
          </tr>
          <tr>
            <td><strong>{t("tools.fee.totalHt")}</strong></td>
            <td><strong>{fmt(result.total)}</strong></td>
          </tr>
          {result.tax > 0 && (
            <>
              <tr>
                <td>{t("tools.fee.tax", { pct: taxPct })}</td>
                <td>{fmt(result.tax)}</td>
              </tr>
              <tr>
                <td><strong>{t("tools.fee.totalTtc")}</strong></td>
                <td><strong>{fmt(result.totalTtc)}</strong></td>
              </tr>
            </>
          )}
        </tbody>
      </table>

      <div className="dl-tool__row">
        <Button variant="primary" onClick={copy}>
          {copied ? t("tools.fee.copied") : t("tools.fee.copy")}
        </Button>
      </div>

      <p className="dl-tool__hint">{t("tools.fee.disclaimer")}</p>
    </ToolLayout>
  );
};

export default FeeTool;
