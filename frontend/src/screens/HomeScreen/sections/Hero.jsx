// screens/HomeScreen/sections/Hero.jsx — Section 1 : hero « vendeur » (refonte
// accueil) : promesse émotionnelle, halo scène, marquee de styles, CTA essai
// gratuit (jours lus depuis la config serveur — rien d'inventé).
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import Button from "../../../components/common/Button/Button";
import Waveform from "../../../components/common/Waveform/Waveform";
import { useGetTrialInfoQuery } from "../../../slices/paymentsApiSlice";
import "./Hero.scss";

const GENRES = [
  "House", "Techno", "Hip-Hop", "Open Format", "Drum & Bass",
  "Afro", "Latino", "Funk", "Disco", "Trance", "Bass", "Garage",
];

const Hero = () => {
  const { t } = useTranslation();
  const { userInfo } = useSelector((state) => state.auth);
  const { data: trialInfo } = useGetTrialInfoQuery();
  const trialDays = trialInfo?.days > 0 ? trialInfo.days : null;

  return (
    <section className="dl-hero">
      <div className="dl-hero__glow dl-hero__glow--left" aria-hidden="true" />
      <div className="dl-hero__glow dl-hero__glow--right" aria-hidden="true" />

      <div className="dl-hero__inner container">
        <span className="dl-hero__eyebrow">{t("landing.hero.eyebrow")}</span>
        <h1 className="dl-hero__title">
          {t("landing.hero.title1")} <span>{t("landing.hero.title2")}</span>
        </h1>
        <p className="dl-hero__tagline">{t("landing.hero.tagline")}</p>

        <div className="dl-hero__ctas">
          {userInfo ? (
            <Button variant="primary" to="/community">
              {t("landing.hero.ctaLogged")}
            </Button>
          ) : (
            <Button variant="primary" to={trialDays ? "/register?trial=1" : "/register"}>
              {trialDays
                ? t("landing.hero.ctaTrial", { days: trialDays })
                : t("landing.hero.ctaSignup")}
            </Button>
          )}
          <Button variant="secondary" to="/pricing">
            {t("landing.hero.ctaPlans")}
          </Button>
        </div>
        {!userInfo && trialDays && (
          <p className="dl-hero__note">{t("landing.hero.trialNote")}</p>
        )}

        <Waveform height={120} />
      </div>

      <div className="dl-hero__marquee" aria-hidden="true">
        <div className="dl-hero__marquee-track">
          {[...GENRES, ...GENRES].map((genre, i) => (
            <span key={`${genre}-${i}`}>{genre}</span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Hero;
