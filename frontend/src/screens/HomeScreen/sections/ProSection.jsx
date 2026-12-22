// screens/HomeScreen/sections/ProSection.jsx — Section 9 : services établissements.
import { useTranslation } from "react-i18next";
import { RiBuilding2Line, RiCheckLine } from "react-icons/ri";
import SectionTitle from "../../../components/common/SectionTitle/SectionTitle";
import "./ProSection.scss";

const ProSection = () => {
  const { t } = useTranslation();
  const features = t("pros.features", { returnObjects: true });

  return (
    <section id="pros" className="dl-pros">
      <div className="dl-pros__inner container">
        <div className="dl-pros__icon" aria-hidden="true">
          <RiBuilding2Line />
        </div>
        <SectionTitle
          eyebrow={t("pros.eyebrow")}
          title={t("pros.title")}
          desc={t("pros.desc")}
          soon
          align="center"
        />
        <ul className="dl-pros__features">
          {features.map((feature) => (
            <li key={feature}>
              <RiCheckLine aria-hidden="true" />
              {feature}
            </li>
          ))}
        </ul>
        <p className="dl-pros__note">{t("pros.note")}</p>
      </div>
    </section>
  );
};

export default ProSection;
