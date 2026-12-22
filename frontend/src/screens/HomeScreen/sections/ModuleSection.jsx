// screens/HomeScreen/sections/ModuleSection.jsx
// Section générique pour les 7 modules (sections 2 à 8 de la homepage).
// Alternance gauche/droite en desktop, badge « à venir » systématique.
import { useTranslation } from "react-i18next";
import { RiCheckLine } from "react-icons/ri";
import SectionTitle from "../../../components/common/SectionTitle/SectionTitle";
import Button from "../../../components/common/Button/Button";
import "./ModuleSection.scss";

const ModuleSection = ({ module, index }) => {
  const { t } = useTranslation();
  const { key, id, Icon, link } = module;
  const features = t(`modules.${key}.features`, { returnObjects: true });
  const reversed = index % 2 === 1;

  return (
    <section id={id} className={`dl-module${reversed ? " dl-module--rev" : ""}`}>
      <div className="dl-module__inner container">
        <div className="dl-module__content">
          <SectionTitle
            eyebrow={`0${index + 2}`}
            title={t(`modules.${key}.title`)}
            desc={t(`modules.${key}.desc`)}
            soon={!link}
          />
          <ul className="dl-module__features">
            {features.map((feature) => (
              <li key={feature}>
                <RiCheckLine aria-hidden="true" />
                {feature}
              </li>
            ))}
          </ul>
          {link && (
            <div style={{ marginTop: 24 }}>
              <Button variant="secondary" to={link}>
                {t("common.explore")}
              </Button>
            </div>
          )}
        </div>
        <div className="dl-module__visual" aria-hidden="true">
          <Icon />
        </div>
      </div>
    </section>
  );
};

export default ModuleSection;
