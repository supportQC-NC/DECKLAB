// screens/pricing/PricingScreen.jsx — page des offres (demande propriétaire) :
// bascule mensuel/annuel (mois offerts par offre, configurable en admin),
// offres DJ et Établissements clairement séparées, tarifs affichés en XPF
// (parité fixe CFP, identique au montant facturé MobuPay) avec l'EUR en rappel.
import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { RiCheckLine } from "react-icons/ri";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import Button from "../../components/common/Button/Button";
import Reveal from "../../components/common/Reveal/Reveal";
import { useGetPlansQuery } from "../../slices/plansApiSlice";
import {
  useCheckoutMutation,
  useCheckPromoMutation,
  useGetTrialInfoQuery,
  useStartTrialMutation,
} from "../../slices/paymentsApiSlice";
import { setCredentials } from "../../slices/authSlice";
import { toast } from "../../components/common/Toaster/toast";
import { detectCurrency, rememberCurrency, formatPrice } from "../../constants";
import usePageTitle from "../../hooks/usePageTitle";
import "./Pricing.scss";

const CURRENCIES = ["XPF", "EUR", "USD"];

const PricingScreen = () => {
  const { t, i18n } = useTranslation();
  usePageTitle(t("pricing.pageTitle"));
  const lang = (i18n.resolvedLanguage || "fr").slice(0, 2);
  const { data: plans, isLoading } = useGetPlansQuery();
  const { userInfo } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const [checkout, { isLoading: paying }] = useCheckoutMutation();
  const [billing, setBilling] = useState("monthly");
  // Devise d'affichage selon la localisation (NC → XPF, Europe → EUR,
  // reste → USD) — modifiable, choix mémorisé. Le débit réel reste en XPF.
  const [currency, setCurrency] = useState(detectCurrency);
  const changeCurrency = (next) => {
    setCurrency(next);
    rememberCurrency(next);
  };
  const [payError, setPayError] = useState(null);

  const [promoCode, setPromoCode] = useState("");
  const [promoInfo, setPromoInfo] = useState(null);
  const [checkPromo, { isLoading: checkingPromo }] = useCheckPromoMutation();
  const { data: trial } = useGetTrialInfoQuery();
  const [startTrial, { isLoading: startingTrial }] = useStartTrialMutation();
  const trialEligible =
    trial?.days > 0 &&
    userInfo &&
    !userInfo.trialUsed &&
    userInfo.subscription?.status !== "active";

  const groups = useMemo(() => {
    const list = plans || [];
    return {
      dj: list.filter((plan) => plan.audience === "dj"),
      venue: list.filter((plan) => plan.audience === "venue"),
    };
  }, [plans]);

  const maxFreeMonths = useMemo(
    () =>
      Math.max(
        0,
        ...(plans || [])
          .filter((plan) => plan.priceMonthly > 0)
          .map((plan) => plan.yearlyFreeMonths ?? 2)
      ),
    [plans]
  );

  const pick = (plan, fr, en) => (lang === "en" ? plan[en] || plan[fr] : plan[fr]);

  const subscribe = async (plan) => {
    setPayError(null);
    try {
      const res = await checkout({
        plan: plan.key,
        billing,
        promoCode: promoInfo?.code || undefined,
      }).unwrap();
      window.location.href = res.checkoutUrl;
    } catch (err) {
      setPayError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const applyPromo = async () => {
    setPayError(null);
    setPromoInfo(null);
    const target =
      (plans || []).find((plan) => plan.isFeatured && plan.priceMonthly > 0) ||
      (plans || []).find((plan) => plan.priceMonthly > 0);
    if (!target) return;
    try {
      const res = await checkPromo({ code: promoCode, plan: target.key }).unwrap();
      setPromoInfo(res);
      toast(t("pricing.promoApplied", { percent: res.percentOff }));
    } catch (err) {
      setPayError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const renderCard = (plan, index) => {
    const freeMonths = Math.min(Math.max(plan.yearlyFreeMonths ?? 2, 0), 3);
    const yearlyEur = plan.priceMonthly
      ? Math.round(plan.priceMonthly * (12 - freeMonths) * 100) / 100
      : 0;
    const shownMonthlyEur =
      billing === "yearly" && plan.priceMonthly ? yearlyEur / 12 : plan.priceMonthly;

    return (
      <Reveal key={plan.key} delay={index * 90}>
        <article
          className={`dl-pricing-page__card${plan.isFeatured ? " is-featured" : ""}`}
        >
          {plan.isFeatured && (
            <span className="dl-pricing-page__badge">{t("pricing.popular")}</span>
          )}
          <h3>{pick(plan, "nameFr", "nameEn")}</h3>
          <p className="dl-pricing-page__for">{pick(plan, "taglineFr", "taglineEn")}</p>

          {plan.priceMonthly ? (
            <div className="dl-pricing-page__price">
              <strong>{formatPrice(shownMonthlyEur, currency)}</strong>
              <span>/ {t("pricing.perMonth")}</span>
              <em>
                {billing === "yearly"
                  ? t("pricing.billedYearLine", {
                      price: `${formatPrice(yearlyEur, currency)}${
                        currency !== "XPF" ? ` (${formatPrice(yearlyEur, "XPF")})` : ""
                      }`,
                    })
                  : currency === "XPF"
                    ? t("pricing.equivLine", { price: formatPrice(plan.priceMonthly, "EUR") })
                    : t("pricing.chargedLine", { price: formatPrice(plan.priceMonthly, "XPF") })}
              </em>
              {billing === "yearly" && freeMonths > 0 && (
                <span className="dl-pricing-page__gift">
                  🎁 {t("pricing.freeMonths", { count: freeMonths })}
                </span>
              )}
            </div>
          ) : (
            <div className="dl-pricing-page__price">
              <strong>{t("pricing.free")}</strong>
            </div>
          )}

          <ul>
            {(lang === "en" && plan.featuresEn?.length
              ? plan.featuresEn
              : plan.featuresFr
            ).map((feature) => (
              <li key={feature}>
                <RiCheckLine aria-hidden="true" />
                {feature}
              </li>
            ))}
          </ul>

          {plan.priceMonthly > 0 ? (
            userInfo ? (
              <Button
                variant={plan.isFeatured ? "primary" : "secondary"}
                onClick={() => subscribe(plan)}
                disabled={paying}
              >
                {userInfo.subscription?.status === "active" &&
                userInfo.subscription?.plan === plan.key
                  ? t("payment.current")
                  : t("payment.subscribe")}
              </Button>
            ) : (
              <Button variant={plan.isFeatured ? "primary" : "secondary"} to="/register">
                {t("pricing.createAccount")}
              </Button>
            )
          ) : (
            <Button variant="ghost" to={userInfo ? "/community" : "/register"}>
              {t("pricing.startFree")}
            </Button>
          )}
        </article>
      </Reveal>
    );
  };

  return (
    <div className="dl-pricing-page">
      <div className="container">
        <header className="dl-pricing-page__head">
          <span className="dl-pricing-page__eyebrow">{t("pricing.eyebrow")}</span>
          <h1>{t("pricing.pageTitle")}</h1>
          <p>{t("pricing.pageSub")}</p>

          <div className="dl-pricing-page__toggle" role="tablist">
            <button
              type="button"
              className={billing === "monthly" ? "is-active" : ""}
              onClick={() => setBilling("monthly")}
            >
              {t("pricing.monthly")}
            </button>
            <button
              type="button"
              className={billing === "yearly" ? "is-active" : ""}
              onClick={() => setBilling("yearly")}
            >
              {t("pricing.yearly")}
              {maxFreeMonths > 0 && (
                <span className="dl-pricing-page__save">
                  {t("pricing.upToFree", { count: maxFreeMonths })}
                </span>
              )}
            </button>
          </div>

          <div className="dl-pricing-page__currency">
            <span>{t("pricing.currencyLabel")}</span>
            {CURRENCIES.map((code) => (
              <button
                key={code}
                type="button"
                className={currency === code ? "is-active" : ""}
                onClick={() => changeCurrency(code)}
              >
                {code === "XPF" ? "XPF" : code === "EUR" ? "€ EUR" : "$ USD"}
              </button>
            ))}
          </div>
        </header>

        {isLoading && <WaveLoader />}

        {groups.dj.length > 0 && (
          <section id="dj" className="dl-pricing-page__group">
            <h2>🎧 {t("pricing.forDjs")}</h2>
            <div className="dl-pricing-page__grid">{groups.dj.map(renderCard)}</div>
          </section>
        )}

        {groups.venue.length > 0 && (
          <section id="pro" className="dl-pricing-page__group">
            <h2>🏟️ {t("pricing.forVenues")}</h2>
            <div className="dl-pricing-page__grid dl-pricing-page__grid--venues">
              {groups.venue.map(renderCard)}
            </div>
          </section>
        )}

        {trialEligible && (
          <div className="dl-pricing-page__trial">
            <span>🎁 {t("pricing.trialOffer", { days: trial.days })}</span>
            <Button
              variant="secondary"
              disabled={startingTrial}
              onClick={async () => {
                setPayError(null);
                try {
                  await startTrial().unwrap();
                  dispatch(
                    setCredentials({
                      ...userInfo,
                      trialUsed: true,
                      subscription: { ...userInfo.subscription, status: "active" },
                    })
                  );
                  toast(t("pricing.trialStarted"));
                } catch (err) {
                  setPayError(err?.data?.message || t("auth.errors.generic"));
                }
              }}
            >
              {t("pricing.trialButton")}
            </Button>
          </div>
        )}

        {userInfo && (plans || []).some((plan) => plan.priceMonthly > 0) && (
          <div className="dl-pricing-page__promo">
            <input
              type="text"
              placeholder={t("pricing.promoPlaceholder")}
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
              maxLength={24}
            />
            <Button
              variant="ghost"
              disabled={checkingPromo || promoCode.length < 3}
              onClick={applyPromo}
            >
              {t("pricing.promoApply")}
            </Button>
            {promoInfo && (
              <span className="dl-pill dl-pill--ok">
                {promoInfo.code} : -{promoInfo.percentOff}%
              </span>
            )}
          </div>
        )}

        {payError && (
          <p className="dl-admin-page__error" style={{ maxWidth: 560, margin: "18px auto 0" }}>
            {payError}
          </p>
        )}
        <p className="dl-pricing-page__disclaimer">{t("pricing.disclaimer")}</p>
      </div>
    </div>
  );
};

export default PricingScreen;
