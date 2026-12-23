// screens/HomeScreen/sections/TrialSection.jsx — refonte accueil : l'essai
// gratuit mis en scène (durée lue depuis la config serveur — masqué si 0).
// Règle : UN SEUL essai par adresse e-mail, à vie.
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { RiCheckLine } from "react-icons/ri";
import Button from "../../../components/common/Button/Button";
import Reveal from "../../../components/common/Reveal/Reveal";
import { useGetTrialInfoQuery } from "../../../slices/paymentsApiSlice";
import "./TrialSection.scss";

const TrialSection = () => {
  const { t } = useTranslation();
  const { userInfo } = useSelector((state) => state.auth);
  const { data: trialInfo } = useGetTrialInfoQuery();
  if (!trialInfo || trialInfo.days <= 0 || userInfo) return null;

  const points = ["full", "noCommit", "oncePerEmail"];

  return (
    <section className="dl-trial">
      <Reveal>
        <div className="dl-trial__inner container">
        <div className="dl-trial__content">
          <span className="dl-trial__eyebrow">{t("landing.trial.eyebrow")}</span>
          <h2>{t("landing.trial.title", { days: trialInfo.days })}</h2>
          <p>{t("landing.trial.text", { days: trialInfo.days })}</p>
          <ul>
            {points.map((point) => (
              <li key={point}>
                <RiCheckLine aria-hidden="true" /> {t(`landing.trial.points.${point}`)}
              </li>
            ))}
          </ul>
          <Button variant="primary" to="/register?trial=1">
            {t("landing.trial.cta", { days: trialInfo.days })}
          </Button>
        </div>
          <div className="dl-trial__visual" aria-hidden="true">
            <span className="dl-trial__days">{trialInfo.days}</span>
            <span className="dl-trial__daysLabel">{t("landing.trial.daysLabel")}</span>
          </div>
        </div>
      </Reveal>
    </section>
  );
};

export default TrialSection;
