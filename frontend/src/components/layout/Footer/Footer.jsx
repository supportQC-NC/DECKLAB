// components/layout/Footer/Footer.jsx
// Footer : baseline, colonnes de liens (modules à venir marqués), mentions.
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import SoonBadge from "../../common/SoonBadge/SoonBadge";
import "./Footer.scss";

const Footer = () => {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  const moduleLinks = [
    { href: "/#academy", label: t("modules.academy.title") },
    { href: "/#tools", label: t("modules.tools.title") },
    { href: "/#map", label: t("modules.map.title") },
    { href: "/#booking", label: t("modules.booking.title") },
  ];

  const platformLinks = [
    { label: t("footer.community") },
    { label: t("footer.equipment") },
    { label: t("footer.mixanalyzer") },
  ];

  return (
    <footer className="dl-footer">
      <div className="dl-footer__inner container">
        <div className="dl-footer__brand">
          <div className="dl-footer__logo">
            Deck<span>Lab</span>
          </div>
          <p className="dl-footer__baseline">{t("footer.baseline")}</p>
        </div>

        <nav className="dl-footer__col" aria-label={t("footer.modules")}>
          <h3>{t("footer.modules")}</h3>
          {moduleLinks.map(({ href, label }) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>

        <div className="dl-footer__col">
          <h3>{t("footer.platform")}</h3>
          <Link to="/blog">{t("footer.blog")}</Link>
          {platformLinks.map(({ label }) => (
            <span key={label} className="dl-footer__soon-item">
              {label} <SoonBadge />
            </span>
          ))}
        </div>
      </div>

      <div className="dl-footer__bottom container">
        <p>{t("footer.legal")}</p>
        <p>
          © {year} DeckLab — {t("footer.rights")}
        </p>
      </div>
    </footer>
  );
};

export default Footer;
