// screens/HomeScreen/sections/PricingSection.jsx — Section 10 : TEASER des
// offres (demande propriétaire) : deux blocs bien séparés DJ / Établissements,
// « à partir de … XPF / mois », mention annuel avec mois offerts, boutons
// « En savoir plus » et « Découvrir les offres » vers /pricing.
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import WaveLoader from "../../../components/common/WaveLoader/WaveLoader";
import Button from "../../../components/common/Button/Button";
import Reveal from "../../../components/common/Reveal/Reveal";
import SectionTitle from "../../../components/common/SectionTitle/SectionTitle";
import { useGetPlansQuery } from "../../../slices/plansApiSlice";
import { useGetPublicConfigQuery } from "../../../slices/configApiSlice";
import { detectCurrency, formatPrice } from "../../../constants";
import "./PricingSection.scss";

const PricingSection = () => {
  const { t } = useTranslation();
  const { data: plans, isLoading } = useGetPlansQuery();
  // Devise selon la localisation (NC → XPF, Europe → EUR, reste → USD) ;
  // taux EUR→USD configurable en admin (pricing.usdPerEur).
  const currency = useMemo(detectCurrency, []);
  const { data: publicConfig } = useGetPublicConfigQuery();

  const teaser = useMemo(() => {
    const list = plans || [];
    const byAudience = (audience) => {
      const paid = list.filter(
        (plan) => plan.audience === audience && plan.priceMonthly > 0
      );
      const minEur = paid.length
        ? Math.min(...paid.map((plan) => plan.priceMonthly))
        : null;
      const freeMonths = paid.length
        ? Math.max(...paid.map((plan) => plan.yearlyFreeMonths ?? 2))
        : 0;
      const hasFree = list.some(
        (plan) => plan.audience === audience && !plan.priceMonthly
      );
      return { minEur, freeMonths, hasFree, count: list.filter((p) => p.audience === audience).length };
    };
    return { dj: byAudience("dj"), venue: byAudience("venue") };
  }, [plans]);

  const renderGroup = (groupKey, group, anchor, delay) => (
    <Reveal delay={delay}>
      <article className={`dl-pricing__teaser is-${groupKey}`}>
        <span className="dl-pricing__teaser-icon" aria-hidden="true">
          {groupKey === "dj" ? "🎧" : "🏟️"}
        </span>
        <h3>{t(`pricing.teaser.${groupKey}Title`)}</h3>
        <p>{t(`pricing.teaser.${groupKey}Text`)}</p>

        {group.hasFree && <span className="dl-pricing__teaser-free">{t("pricing.teaser.freeIncluded")}</span>}

        {group.minEur != null && (
          <p className="dl-pricing__teaser-price">
            {t("pricing.teaser.from")}{" "}
            <strong>{formatPrice(group.minEur, currency, publicConfig?.usdPerEur)}</strong>{" "}
            / {t("pricing.perMonth")}
          </p>
        )}
        {group.freeMonths > 0 && (
          <p className="dl-pricing__teaser-yearly">
            🎁 {t("pricing.teaser.yearly", { count: group.freeMonths })}
          </p>
        )}

        <Button variant="secondary" to={`/pricing#${anchor}`}>
          {t("pricing.teaser.more")}
        </Button>
      </article>
    </Reveal>
  );

  return (
    <section id="pricing" className="dl-pricing">
      <div className="container">
        <SectionTitle
          eyebrow={t("pricing.eyebrow")}
          title={t("pricing.title")}
          desc={t("pricing.teaser.desc")}
          align="center"
        />

        {isLoading && <WaveLoader />}

        {plans && plans.length > 0 && (
          <>
            <div className="dl-pricing__teasers">
              {renderGroup("dj", teaser.dj, "dj", 0)}
              {renderGroup("venue", teaser.venue, "pro", 120)}
            </div>

            <Reveal delay={200}>
              <div className="dl-pricing__cta">
                <Button variant="primary" to="/pricing">
                  {t("pricing.teaser.discover")}
                </Button>
              </div>
            </Reveal>
          </>
        )}

        <p className="dl-pricing__disclaimer">
          {t("pricing.disclaimer")}{" "}
          <Link to="/pricing">{t("pricing.teaser.allDetails")} →</Link>
        </p>
      </div>
    </section>
  );
};

export default PricingSection;
