// components/credits/CreditsPanel.jsx — crédits IA (DEC-037).
// Deux usages : panneau complet (profil : solde + packs de recharge) et
// bandeau compact (outils IA : solde + coût de l'action + lien recharge).
import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { RiFlashlightLine, RiAddCircleLine } from "react-icons/ri";
import { useGetMyCreditsQuery } from "../../slices/creditsApiSlice";
import { useCheckoutMutation } from "../../slices/paymentsApiSlice";
import Button from "../common/Button/Button";
import "./Credits.scss";

// Bandeau compact pour les outils consommateurs (stems, set builder…).
export const CreditsBar = ({ action }) => {
  const { t } = useTranslation();
  const { data } = useGetMyCreditsQuery();
  if (!data?.balance) return null;
  const cost = data.costs?.[action];

  return (
    <div className="dl-credits__bar">
      <span className="dl-credits__amount">
        <RiFlashlightLine aria-hidden="true" /> {data.balance.total}{" "}
        {t("credits.unit")}
      </span>
      {cost > 0 && (
        <span className="dl-credits__cost">
          {t("credits.actionCost", { count: cost })}
        </span>
      )}
      <Link to="/profile#credits" className="dl-credits__recharge">
        <RiAddCircleLine aria-hidden="true" /> {t("credits.recharge")}
      </Link>
    </div>
  );
};

// Panneau complet (page profil).
const CreditsPanel = () => {
  const { t, i18n } = useTranslation();
  const { data, isLoading } = useGetMyCreditsQuery();
  const [checkout, { isLoading: paying }] = useCheckoutMutation();
  const [error, setError] = useState(null);

  if (isLoading || !data?.balance) return null;
  const { balance, costs, packs } = data;

  const buyPack = async (index) => {
    setError(null);
    try {
      const res = await checkout({ creditPack: index }).unwrap();
      window.location.href = res.checkoutUrl;
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const resetDate = balance.monthlyResetAt
    ? new Date(balance.monthlyResetAt).toLocaleDateString(
        i18n.resolvedLanguage === "en" ? "en-GB" : "fr-FR"
      )
    : null;

  return (
    <section id="credits" className="dl-credits">
      <h2 className="dl-credits__title">
        <RiFlashlightLine aria-hidden="true" /> {t("credits.title")}
      </h2>

      <div className="dl-credits__balance">
        <strong>{balance.total}</strong>
        <span>{t("credits.unit")}</span>
      </div>
      <p className="dl-credits__detail">
        {t("credits.detail", {
          monthly: balance.monthly,
          purchased: balance.purchased,
        })}
        {resetDate && <> · {t("credits.resetOn", { date: resetDate })}</>}
      </p>

      <p className="dl-credits__costs">
        {t("credits.costs")} :{" "}
        {[
          costs.setbuilder && `${t("credits.actions.setbuilder")} ${costs.setbuilder}`,
          costs.stems && `${t("credits.actions.stems")} ${costs.stems}`,
          costs.mixreport && `${t("credits.actions.mixreport")} ${costs.mixreport}`,
        ]
          .filter(Boolean)
          .join(" · ")}
      </p>

      <h3 className="dl-credits__subtitle">{t("credits.rechargeTitle")}</h3>
      <div className="dl-credits__packs">
        {packs.map((pack, index) => (
          <div key={index} className="dl-credits__pack">
            <strong>{pack.credits}</strong>
            <span>{t("credits.unit")}</span>
            <em>{pack.priceEur} €</em>
            <Button
              variant="secondary"
              onClick={() => buyPack(index)}
              disabled={paying}
            >
              {t("credits.buy")}
            </Button>
          </div>
        ))}
      </div>
      <p className="dl-credits__hint">{t("credits.hint")}</p>
      {error && <p className="dl-admin-page__error">{error}</p>}
    </section>
  );
};

export default CreditsPanel;
