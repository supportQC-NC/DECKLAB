// screens/HomeScreen/sections/ShowcaseSection.jsx — refonte accueil :
// les 7 modules (ordre imposé CLAUDE.md §11) en vitrine compacte — un teaser
// par module, badge « à venir » quand il n'est pas encore disponible.
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import homeModules from "../../../config/homeModules";
import Reveal from "../../../components/common/Reveal/Reveal";
import "./ShowcaseSection.scss";

const ShowcaseSection = () => {
  const { t } = useTranslation();

  return (
    <section className="dl-showcase" id="academy">
      <div className="container">
        <Reveal>
          <span className="dl-showcase__eyebrow">{t("landing.showcase.eyebrow")}</span>
          <h2 className="dl-showcase__title">{t("landing.showcase.title")}</h2>
          <p className="dl-showcase__sub">{t("landing.showcase.sub")}</p>
        </Reveal>

        <div className="dl-showcase__grid">
          {homeModules.map(({ key, Icon, link }, index) => {
            const inner = (
              <>
                <span className="dl-showcase__num">0{index + 1}</span>
                <span className="dl-showcase__icon" aria-hidden="true">
                  <Icon />
                </span>
                <h3>{t(`modules.${key}.title`)}</h3>
                <p>{t(`landing.showcase.items.${key}`)}</p>
                {!link && <span className="dl-showcase__soon">{t("common.soon")}</span>}
              </>
            );
            return (
              <Reveal key={key} delay={(index % 4) * 80}>
                {link ? (
                  <Link to={link} className="dl-showcase__card">
                    {inner}
                  </Link>
                ) : (
                  <div className="dl-showcase__card is-soon">{inner}</div>
                )}
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ShowcaseSection;
