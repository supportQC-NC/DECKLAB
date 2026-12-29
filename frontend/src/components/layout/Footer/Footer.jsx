// components/layout/Footer/Footer.jsx
// Footer : baseline, colonnes de liens, newsletter publique (DEC-042)
// et liens légaux (DEC-043).
import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import SoonBadge from "../../common/SoonBadge/SoonBadge";
import { useSubscribeNewsletterMutation } from "../../../slices/newsletterApiSlice";
import "./Footer.scss";

const Footer = () => {
  const { t, i18n } = useTranslation();
  const year = new Date().getFullYear();
  const [subscribe, { isLoading }] = useSubscribeNewsletterMutation();
  const [email, setEmail] = useState("");
  const [feedback, setFeedback] = useState(null);

  const moduleLinks = [
    { href: "/academy", label: t("modules.academy.title") },
    { href: "/tools", label: t("modules.tools.title") },
    { href: "/library", label: t("modules.library.title") },
    { href: "/resources", label: t("resources.title") },
    { href: "/map", label: t("modules.map.title") },
    { href: "/booking", label: t("modules.booking.title") },
  ];

  const soonLinks = [{ label: t("footer.equipment") }];

  const submitNewsletter = async (e) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const res = await subscribe({
        email,
        locale: (i18n.resolvedLanguage || "fr").slice(0, 2),
        source: "footer",
      }).unwrap();
      setFeedback({ ok: true, text: res.message });
      setEmail("");
    } catch (err) {
      setFeedback({
        ok: false,
        text: err?.data?.message || t("auth.errors.generic"),
      });
    }
  };

  return (
    <footer className="dl-footer">
      <div className="dl-footer__inner container">
        <div className="dl-footer__brand">
          <div className="dl-footer__logo">
            Deck<span>Lab</span>
          </div>
          <p className="dl-footer__baseline">{t("footer.baseline")}</p>

          {/* ===== Newsletter (DEC-042) — ouverte à tous, compte ou non ===== */}
          <form className="dl-footer__newsletter" onSubmit={submitNewsletter}>
            <label htmlFor="footer-newsletter">{t("footer.newsletterTitle")}</label>
            <div className="dl-footer__newsletter-row">
              <input
                id="footer-newsletter"
                type="email"
                required
                placeholder={t("footer.newsletterPlaceholder")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button type="submit" disabled={isLoading}>
                {t("footer.newsletterButton")}
              </button>
            </div>
            {feedback && (
              <p className={feedback.ok ? "dl-footer__nl-ok" : "dl-footer__nl-err"}>
                {feedback.text}
              </p>
            )}
            <p className="dl-footer__nl-hint">{t("footer.newsletterHint")}</p>
          </form>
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
          <Link to="/mix-analyzer">{t("footer.mixanalyzer")}</Link>
          <Link to="/contest">{t("footer.contest")}</Link>
          <Link to="/community">{t("footer.community")}</Link>
          <Link to="/market">{t("footer.market")}</Link>
          <Link to="/scene">{t("footer.scene")}</Link>
          <Link to="/radio">{t("footer.radio")}</Link>
          <Link to="/guide-etablissements">{t("footer.proguide")}</Link>
          {soonLinks.map(({ label }) => (
            <span key={label} className="dl-footer__soon-item">
              {label} <SoonBadge />
            </span>
          ))}
        </div>

        <div className="dl-footer__col">
          <h3>{t("footer.legalCol")}</h3>
          <Link to="/legal/mentions">{t("legal.docs.mentions")}</Link>
          <Link to="/legal/cgu">{t("legal.docs.cgu")}</Link>
          <Link to="/legal/cgv">{t("legal.docs.cgv")}</Link>
        </div>
      </div>

      <div className="dl-footer__bottom container">
        <p>
          © {year} DeckLab — {t("footer.rights")}
        </p>
      </div>
    </footer>
  );
};

export default Footer;
