// screens/features/FeatureScreen.jsx — page détaillée d'un module (demande
// propriétaire : « en savoir plus » depuis chaque section de l'accueil).
// Une seule page gabarit, très travaillée : hero immersif avec icône
// lumineuse et puces, bénéfices, « comment ça marche », détail des
// fonctionnalités (source admin), CTA. Modules à venir honnêtement signalés.
import { Link, Navigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { RiCheckLine, RiArrowRightLine } from "react-icons/ri";
import FEATURE_PAGES, { FEATURE_KEYS } from "../../config/featurePages";
import Button from "../../components/common/Button/Button";
import Reveal from "../../components/common/Reveal/Reveal";
import SoonBadge from "../../components/common/SoonBadge/SoonBadge";
import usePageTitle from "../../hooks/usePageTitle";
import "./Feature.scss";

const BENEFITS = [1, 2, 3];
const STEPS = [1, 2, 3];

const FeatureScreen = () => {
  const { t } = useTranslation();
  const { key } = useParams();
  const { userInfo } = useSelector((state) => state.auth);
  const config = FEATURE_PAGES[key];
  usePageTitle(config ? t(`modules.${key}.title`) : "DeckLab");
  if (!config) return <Navigate to="/" replace />;

  const { Icon, accent, link } = config;
  const chips = t(`feature.${key}.chips`, { returnObjects: true });
  const features = t(`modules.${key}.features`, { returnObjects: true });
  const index = FEATURE_KEYS.indexOf(key);
  const nextKey = FEATURE_KEYS[(index + 1) % FEATURE_KEYS.length];

  return (
    <div className={`dl-feature is-${accent}`}>
      {/* ===== Hero ===== */}
      <header className="dl-feature__hero">
        <div className="container">
          <Link to="/" className="dl-lesson__breadcrumb">
            ← {t("feature.backHome")}
          </Link>
          <div className="dl-feature__hero-grid">
            <div className="dl-feature__hero-content">
              <span className="dl-feature__eyebrow">{t("feature.eyebrow")}</span>
              <h1>{t(`modules.${key}.title`)}</h1>
              <p className="dl-feature__tagline">{t(`feature.${key}.tagline`)}</p>
              <p className="dl-feature__intro">{t(`feature.${key}.intro`)}</p>

              <div className="dl-feature__ctas">
                {link ? (
                  <Button variant="primary" to={link}>
                    {t("feature.open")} <RiArrowRightLine aria-hidden="true" />
                  </Button>
                ) : (
                  <>
                    <SoonBadge />
                    {!userInfo && (
                      <Button variant="primary" to="/register?trial=1">
                        {t("feature.notify")}
                      </Button>
                    )}
                  </>
                )}
                {!userInfo && (
                  <Button variant="secondary" to="/pricing">
                    {t("landing.hero.ctaPlans")}
                  </Button>
                )}
              </div>
            </div>

            <div className="dl-feature__orb" aria-hidden="true">
              <span className="dl-feature__orb-glow" />
              <Icon />
            </div>
          </div>

          {Array.isArray(chips) && (
            <div className="dl-feature__chips">
              {chips.map((chip) => (
                <span key={chip} className="dl-feature__chip">
                  {chip}
                </span>
              ))}
            </div>
          )}
        </div>
      </header>

      <div className="container">
        {/* ===== Ce que ça change ===== */}
        <section className="dl-feature__section">
          <Reveal>
            <h2>{t("feature.benefitsTitle")}</h2>
          </Reveal>
          <div className="dl-feature__benefits">
            {BENEFITS.map((n, i) => (
              <Reveal key={n} delay={i * 110}>
                <article className="dl-feature__benefit">
                  <span aria-hidden="true">{t(`feature.${key}.b${n}e`)}</span>
                  <h3>{t(`feature.${key}.b${n}t`)}</h3>
                  <p>{t(`feature.${key}.b${n}`)}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ===== Comment ça marche ===== */}
        <section className="dl-feature__section">
          <Reveal>
            <h2>{t("feature.stepsTitle")}</h2>
          </Reveal>
          <ol className="dl-feature__steps">
            {STEPS.map((n, i) => (
              <Reveal key={n} delay={i * 110}>
                <li>
                  <span className="dl-feature__step-num">0{n}</span>
                  <div>
                    <h3>{t(`feature.${key}.s${n}t`)}</h3>
                    <p>{t(`feature.${key}.s${n}`)}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </section>

        {/* ===== Dans le détail (liste gérée en admin — source unique) ===== */}
        {Array.isArray(features) && features.length > 0 && (
          <section className="dl-feature__section">
            <Reveal>
              <h2>{t("feature.detailTitle")}</h2>
            </Reveal>
            <Reveal delay={90}>
              <ul className="dl-feature__checklist">
                {features.map((feature) => (
                  <li key={feature}>
                    <RiCheckLine aria-hidden="true" /> {feature}
                  </li>
                ))}
              </ul>
            </Reveal>
          </section>
        )}

        {/* ===== CTA final ===== */}
        <Reveal>
          <section className="dl-feature__cta">
            <h2>{t(`feature.${key}.ctaTitle`)}</h2>
            <div className="dl-tool__row" style={{ justifyContent: "center" }}>
              {link ? (
                <Button variant="primary" to={link}>
                  {t("feature.open")}
                </Button>
              ) : (
                <Button variant="primary" to={userInfo ? "/profile" : "/register?trial=1"}>
                  {t("feature.notify")}
                </Button>
              )}
              <Button variant="ghost" to={`/features/${nextKey}`}>
                {t("feature.next", { module: t(`modules.${nextKey}.title`) })} →
              </Button>
            </div>
          </section>
        </Reveal>
      </div>
    </div>
  );
};

export default FeatureScreen;
