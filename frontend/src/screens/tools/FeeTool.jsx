// screens/tools/FeeTool.jsx — calculateur de cachet DJ (IDEA-007, DEC-033).
// Estimation purement indicative (annoncé) : taux horaire, préparation,
// déplacement, matériel, majorations → fourchette basse/haute + récap copiable.
import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import ToolLayout from "./ToolLayout";
import Button from "../../components/common/Button/Button";
import { downloadBlob } from "../../utils/audio";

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
  // Devis PDF (§6, DEC-087) : le cachet calculé devient un document pro.
  const { userInfo } = useSelector((state) => state.auth);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [clientName, setClientName] = useState("");
  const [clientLocation, setClientLocation] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventPlace, setEventPlace] = useState("");
  const [legal, setLegal] = useState("");
  const [notes, setNotes] = useState("");
  const [quoteBusy, setQuoteBusy] = useState(false);
  const [quoteError, setQuoteError] = useState(null);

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

  const generateQuote = async (e) => {
    e.preventDefault();
    setQuoteError(null);
    setQuoteBusy(true);
    try {
      const lines = [
        { label: t("tools.fee.base"), amount: result.base },
        result.surcharge > 0 && { label: t("tools.fee.surcharge"), amount: result.surcharge },
        result.travel > 0 && { label: t("tools.fee.travel"), amount: result.travel },
        result.gear > 0 && { label: t("tools.fee.gear"), amount: result.gear },
      ].filter(Boolean);
      const response = await fetch("/api/users/me/quote-pdf", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client: { name: clientName, location: clientLocation },
          event: { date: eventDate, place: eventPlace },
          lines,
          taxPct: n(taxPct),
          currency,
          notes,
          legal,
        }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || t("auth.errors.generic"));
      }
      const disposition = response.headers.get("Content-Disposition") || "";
      const name = disposition.match(/filename="([^"]+)"/)?.[1] || "devis-decklab.pdf";
      downloadBlob(await response.blob(), name);
    } catch (err) {
      setQuoteError(err.message);
    } finally {
      setQuoteBusy(false);
    }
  };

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
        {userInfo && (
          <Button variant="secondary" onClick={() => setQuoteOpen((o) => !o)}>
            📄 {t("tools.fee.quote.button")}
          </Button>
        )}
      </div>
      {!userInfo && <p className="dl-tool__hint">{t("tools.fee.quote.loginHint")}</p>}

      {/* ===== Devis PDF (§6, DEC-087) ===== */}
      {quoteOpen && userInfo && (
        <form className="dl-admin-form" onSubmit={generateQuote}>
          <p className="dl-tool__hint">{t("tools.fee.quote.hint")}</p>
          <div className="dl-admin-form__row">
            <input
              type="text"
              placeholder={t("tools.fee.quote.clientName")}
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              required
              maxLength={120}
            />
            <input
              type="text"
              placeholder={t("tools.fee.quote.clientLocation")}
              value={clientLocation}
              onChange={(e) => setClientLocation(e.target.value)}
              maxLength={110}
            />
          </div>
          <div className="dl-admin-form__row">
            <input
              type="text"
              placeholder={t("tools.fee.quote.eventDate")}
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              maxLength={40}
            />
            <input
              type="text"
              placeholder={t("tools.fee.quote.eventPlace")}
              value={eventPlace}
              onChange={(e) => setEventPlace(e.target.value)}
              maxLength={80}
            />
          </div>
          <input
            type="text"
            placeholder={t("tools.fee.quote.legal")}
            value={legal}
            onChange={(e) => setLegal(e.target.value)}
            maxLength={110}
          />
          <textarea
            rows={3}
            placeholder={t("tools.fee.quote.notes")}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={600}
          />
          {quoteError && <p className="dl-admin-page__error">{quoteError}</p>}
          <div className="dl-admin-form__row">
            <Button variant="primary" type="submit" disabled={quoteBusy || result.total <= 0}>
              {quoteBusy ? t("tools.fee.quote.generating") : t("tools.fee.quote.download")}
            </Button>
          </div>
        </form>
      )}

      <p className="dl-tool__hint">{t("tools.fee.disclaimer")}</p>
    </ToolLayout>
  );
};

export default FeeTool;
