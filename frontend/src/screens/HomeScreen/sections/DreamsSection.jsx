// screens/HomeScreen/sections/DreamsSection.jsx — refonte accueil :
// trois promesses émotionnelles (apprendre, jouer, rayonner) plutôt qu'un
// catalogue de fonctionnalités.
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { RiGraduationCapLine, RiMapPin2Line, RiLiveLine } from "react-icons/ri";
import Reveal from "../../../components/common/Reveal/Reveal";
import "./DreamsSection.scss";

const DREAMS = [
  { key: "learn", Icon: RiGraduationCapLine, to: "/academy", accent: "violet" },
  { key: "play", Icon: RiMapPin2Line, to: "/map", accent: "magenta" },
  { key: "shine", Icon: RiLiveLine, to: "/community", accent: "cyan" },
];

const DreamsSection = () => {
  const { t } = useTranslation();

  return (
    <section className="dl-dreams">
      <div className="container">
        <Reveal>
          <h2 className="dl-dreams__title">{t("landing.dreams.title")}</h2>
        </Reveal>
        <div className="dl-dreams__grid">
          {DREAMS.map(({ key, Icon, to, accent }, index) => (
            <Reveal key={key} delay={index * 110}>
              <Link to={to} className={`dl-dreams__card is-${accent}`}>
                <span className="dl-dreams__icon" aria-hidden="true">
                  <Icon />
                </span>
                <h3>{t(`landing.dreams.${key}.title`)}</h3>
                <p>{t(`landing.dreams.${key}.text`)}</p>
                <span className="dl-dreams__more">{t(`landing.dreams.${key}.cta`)} →</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default DreamsSection;
