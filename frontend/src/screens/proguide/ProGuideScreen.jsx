// screens/proguide/ProGuideScreen.jsx — guide des établissements (IDEA-039) :
// contenus pratiques pour les GÉRANTS (accueillir un DJ, sono, soirée,
// budget) avec appels à l'action vers le compte pro. Le miroir de l'Academy
// côté établissements — contenu éditorial honnête et générique.
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { RiStore2Line, RiArrowDownSLine } from "react-icons/ri";
import Button from "../../components/common/Button/Button";
import Reveal from "../../components/common/Reveal/Reveal";
import usePageTitle from "../../hooks/usePageTitle";
import { useSelector } from "react-redux";
import "./ProGuide.scss";

const SECTIONS = ["welcome", "sound", "night", "budget"];

const ProGuideScreen = () => {
  const { t } = useTranslation();
  usePageTitle(t("proguide.title"));
  const { userInfo } = useSelector((state) => state.auth);
  const [open, setOpen] = useState("welcome");

  return (
    <div className="dl-proguide container">
      <header className="dl-proguide__head">
        <span className="dl-proguide__eyebrow">{t("proguide.eyebrow")}</span>
        <h1>
          <RiStore2Line aria-hidden="true" /> {t("proguide.title")}
        </h1>
        <p>{t("proguide.subtitle")}</p>
      </header>

      <div className="dl-proguide__grid">
        {SECTIONS.map((section, index) => (
          <Reveal key={section} delay={index * 80}>
            <article className={`dl-proguide__card${open === section ? " is-open" : ""}`}>
              <button
                type="button"
                className="dl-proguide__toggle"
                onClick={() => setOpen(open === section ? null : section)}
              >
                <span>{t(`proguide.sections.${section}.title`)}</span>
                <RiArrowDownSLine aria-hidden="true" />
              </button>
              {open === section && (
                <div className="dl-proguide__body">
                  {[1, 2, 3, 4].map((n) => (
                    <p key={n}>
                      <strong>{t(`proguide.sections.${section}.p${n}t`)}</strong>{" "}
                      {t(`proguide.sections.${section}.p${n}`)}
                    </p>
                  ))}
                </div>
              )}
            </article>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <section className="dl-proguide__cta">
          <h2>{t("proguide.ctaTitle")}</h2>
          <p>{t("proguide.ctaText")}</p>
          <div className="dl-tool__row" style={{ justifyContent: "center" }}>
            {userInfo ? (
              <Button variant="primary" to="/pro/etablissements">
                {t("proguide.ctaManage")}
              </Button>
            ) : (
              <Button variant="primary" to="/register">
                {t("proguide.ctaRegister")}
              </Button>
            )}
            <Button variant="secondary" to="/pricing#pro">
              {t("proguide.ctaPlans")}
            </Button>
          </div>
        </section>
      </Reveal>
    </div>
  );
};

export default ProGuideScreen;
