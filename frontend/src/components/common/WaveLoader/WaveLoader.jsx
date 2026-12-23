// components/common/WaveLoader/WaveLoader.jsx — loader « platine CDJ » :
// un jog wheel qui tourne (vinyle strié, anneau lumineux, repère de cue).
// Même nom de composant que l'ancien loader waveform (DEC-029) : tous les
// écrans qui l'utilisent héritent automatiquement du nouveau design.
import { useTranslation } from "react-i18next";
import "./WaveLoader.scss";

const WaveLoader = ({ label, size = 72 }) => {
  const { t } = useTranslation();
  return (
    <div
      className="dl-deckloader"
      role="status"
      aria-label={label || t("admin.loading")}
      style={{ "--deck-size": `${size}px` }}
    >
      <div className="dl-deckloader__platter">
        <span className="dl-deckloader__grooves" />
        <span className="dl-deckloader__marker" />
        <span className="dl-deckloader__label">
          <em />
        </span>
      </div>
      <span className="dl-deckloader__ring" />
    </div>
  );
};

export default WaveLoader;
