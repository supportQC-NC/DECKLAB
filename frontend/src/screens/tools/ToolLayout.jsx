// screens/tools/ToolLayout.jsx — gabarit commun : retour au hub + carte outil.
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "./Tools.scss";

const ToolLayout = ({ titleKey, hintKey, children }) => {
  const { t } = useTranslation();

  return (
    <div className="dl-tool container">
      <Link to="/tools" className="dl-tool__back">
        ← {t("tools.back")}
      </Link>
      <div className="dl-tool__card">
        <h1 className="dl-tool__title">{t(titleKey)}</h1>
        {hintKey && <p className="dl-tool__hint">{t(hintKey)}</p>}
        {children}
      </div>
    </div>
  );
};

export default ToolLayout;
