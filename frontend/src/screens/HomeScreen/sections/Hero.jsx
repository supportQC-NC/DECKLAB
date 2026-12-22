// screens/HomeScreen/sections/Hero.jsx — Section 1 : hero et proposition de valeur.
import { useTranslation } from "react-i18next";
import Button from "../../../components/common/Button/Button";
import Waveform from "../../../components/common/Waveform/Waveform";
import "./Hero.scss";

const Hero = () => {
  const { t } = useTranslation();

  return (
    <section className="dl-hero">
      <div className="dl-hero__inner container">
        <span className="dl-hero__eyebrow">{t("hero.eyebrow")}</span>
        <h1 className="dl-hero__title">
          {t("hero.title1")} <span>{t("hero.title2")}</span>
        </h1>
        <p className="dl-hero__tagline">{t("hero.tagline")}</p>
        <div className="dl-hero__ctas">
          <Button variant="primary" to="/register">
            {t("hero.ctaPrimary")}
          </Button>
          <Button variant="secondary" href="#academy">
            {t("hero.ctaSecondary")}
          </Button>
        </div>
        <p className="dl-hero__note">{t("hero.note")}</p>
        <Waveform height={120} />
      </div>
    </section>
  );
};

export default Hero;
