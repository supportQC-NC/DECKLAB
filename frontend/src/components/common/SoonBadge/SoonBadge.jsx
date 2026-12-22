// components/common/SoonBadge/SoonBadge.jsx
// Badge « à venir » — obligatoire sur toute fonctionnalité non disponible
// (CLAUDE.md §11 : honnêteté du contenu public, DEC-006).
import { useTranslation } from "react-i18next";
import "./SoonBadge.scss";

const SoonBadge = () => {
  const { t } = useTranslation();
  return <span className="dl-soon">{t("common.soon")}</span>;
};

export default SoonBadge;
