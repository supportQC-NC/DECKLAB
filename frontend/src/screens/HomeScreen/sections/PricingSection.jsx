// screens/HomeScreen/sections/PricingSection.jsx — Section 10 : formules.
// Dynamique depuis la configuration admin (DEC-019) — une seule source de
// vérité. Pas de tarifs : non définis à ce jour (CLAUDE.md §9).
import { useState } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { RiCheckLine } from "react-icons/ri";
import { useGetPlansQuery } from "../../../slices/plansApiSlice";
import { useCheckoutMutation } from "../../../slices/paymentsApiSlice";
import Button from "../../../components/common/Button/Button";
import SectionTitle from "../../../components/common/SectionTitle/SectionTitle";
import SoonBadge from "../../../components/common/SoonBadge/SoonBadge";
import "./PricingSection.scss";

const PricingSection = () => {
  const { t, i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage || "fr").slice(0, 2);
  const { data: plans, isLoading } = useGetPlansQuery();
  const { userInfo } = useSelector((state) => state.auth);
  const [checkout, { isLoading: paying }] = useCheckoutMutation();
  const [payError, setPayError] = useState(null);

  const subscribe = async (plan) => {
    setPayError(null);
    try {
      const res = await checkout({ plan: plan.key }).unwrap();
      window.location.href = res.checkoutUrl;
    } catch (err) {
      setPayError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const pick = (plan, fr, en) => (lang === "en" ? plan[en] || plan[fr] : plan[fr]);

  return (
    <section id="pricing" className="dl-pricing">
      <div className="container">
        <SectionTitle
          eyebrow={t("pricing.eyebrow")}
          title={t("pricing.title")}
          desc={t("pricing.desc")}
          align="center"
        />

        {isLoading && <p className="dl-pricing__disclaimer">{t("admin.loading")}</p>}

        {plans && plans.length > 0 && (
          <div className="dl-pricing__grid">
            {plans.map((plan) => (
              <article
                key={plan.key}
                className={`dl-pricing__card${
                  plan.isFeatured ? " dl-pricing__card--featured" : ""
                }`}
              >
                <h3>{pick(plan, "nameFr", "nameEn")}</h3>
                <p className="dl-pricing__for">{pick(plan, "taglineFr", "taglineEn")}</p>
                <p className="dl-pricing__price">
                  {plan.priceMonthly ? (
                    <>
                      {plan.priceMonthly.toFixed(2).replace(".00", "")} €
                      <span> / {t("pricing.perMonth")}</span>
                    </>
                  ) : (
                    t("pricing.free")
                  )}
                </p>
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
                {userInfo && plan.priceMonthly > 0 ? (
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
                  <SoonBadge />
                )}
              </article>
            ))}
          </div>
        )}

        {payError && <p className="dl-admin-page__error" style={{ maxWidth: 560, margin: "18px auto 0" }}>{payError}</p>}
        <p className="dl-pricing__disclaimer">{t("pricing.disclaimer")}</p>
      </div>
    </section>
  );
};

export default PricingSection;
