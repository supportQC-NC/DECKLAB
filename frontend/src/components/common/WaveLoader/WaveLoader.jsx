// components/common/WaveLoader/WaveLoader.jsx — chargement waveform (DEC-029).
import { useTranslation } from "react-i18next";
import "./WaveLoader.scss";

const WaveLoader = ({ label }) => {
  const { t } = useTranslation();
  return (
    <div className="dl-waveloader" role="status" aria-label={label || t("admin.loading")}>
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} style={{ animationDelay: `${i * 0.12}s` }} />
      ))}
    </div>
  );
};

export default WaveLoader;
