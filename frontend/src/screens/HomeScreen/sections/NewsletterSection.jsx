// screens/HomeScreen/sections/NewsletterSection.jsx — section dédiée à la
// newsletter sur la page d'accueil (en plus du footer). Inscription sans
// compte ; l'e-mail de bienvenue part automatiquement (DEC-042).
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { RiMailSendLine, RiCheckboxCircleFill } from "react-icons/ri";
import { useSubscribeNewsletterMutation } from "../../../slices/newsletterApiSlice";
import SectionTitle from "../../../components/common/SectionTitle/SectionTitle";
import "./NewsletterSection.scss";

const NewsletterSection = () => {
  const { t, i18n } = useTranslation();
  const [subscribe, { isLoading }] = useSubscribeNewsletterMutation();
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await subscribe({
        email,
        locale: (i18n.resolvedLanguage || "fr").slice(0, 2),
        source: "homepage",
      }).unwrap();
      setDone(true);
      setEmail("");
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  return (
    <section className="dl-nlsection">
      <div className="container">
        <div className="dl-nlsection__card">
          <RiMailSendLine className="dl-nlsection__icon" aria-hidden="true" />
          <SectionTitle
            eyebrow={t("nlsection.eyebrow")}
            title={t("nlsection.title")}
            desc={t("nlsection.desc")}
            align="center"
          />
          {done ? (
            <p className="dl-nlsection__done">
              <RiCheckboxCircleFill aria-hidden="true" /> {t("nlsection.done")}
            </p>
          ) : (
            <form className="dl-nlsection__form" onSubmit={submit}>
              <input
                type="email"
                required
                placeholder={t("footer.newsletterPlaceholder")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label={t("footer.newsletterTitle")}
              />
              <button type="submit" disabled={isLoading}>
                {t("footer.newsletterButton")}
              </button>
            </form>
          )}
          {error && <p className="dl-admin-page__error">{error}</p>}
          <p className="dl-nlsection__hint">{t("footer.newsletterHint")}</p>
        </div>
      </div>
    </section>
  );
};

export default NewsletterSection;
