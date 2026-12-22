// screens/HomeScreen/sections/SignupCta.jsx — Section 11 : appel à l'inscription.
// Les inscriptions sont ouvertes depuis la PHASE 2.
import { useTranslation } from "react-i18next";
import Button from "../../../components/common/Button/Button";
import Waveform from "../../../components/common/Waveform/Waveform";
import "./SignupCta.scss";

const SignupCta = () => {
  const { t } = useTranslation();

  return (
    <section id="signup" className="dl-cta">
      <div className="dl-cta__inner container">
        <h2 className="dl-cta__title">{t("cta.title")}</h2>
        <p className="dl-cta__desc">{t("cta.desc")}</p>
        <Button variant="primary" to="/register">
          {t("cta.button")}
        </Button>
        <Waveform height={80} />
      </div>
    </section>
  );
};

export default SignupCta;
