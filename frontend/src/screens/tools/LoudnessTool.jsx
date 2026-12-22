// screens/tools/LoudnessTool.jsx — analyse de loudness (IDEA-006, DEC-033) :
// LUFS intégré approché (BS.1770 : pondération K + double gate), pic, PLR.
// Calcul 100 % local, présenté comme une estimation.
import { useState } from "react";
import { useTranslation } from "react-i18next";
import ToolLayout from "./ToolLayout";
import FilePicker from "./FilePicker";
import { computeLoudness } from "../../utils/analysis";

// Repères usuels (indicatifs) par contexte de diffusion.
const TARGETS = [
  { key: "club", lufs: -7 },
  { key: "streaming", lufs: -14 },
  { key: "broadcast", lufs: -23 },
];

const LoudnessTool = () => {
  const { t } = useTranslation();
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [failed, setFailed] = useState(false);

  const analyze = async (buffer) => {
    setAnalyzing(true);
    setResult(null);
    setFailed(false);
    try {
      await new Promise((r) => setTimeout(r, 30));
      const res = await computeLoudness(buffer);
      if (res) setResult(res);
      else setFailed(true);
    } catch {
      setFailed(true);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <ToolLayout titleKey="tools.items.loudness.title" hintKey="tools.loudness.hint">
      <FilePicker onLoaded={(buffer) => analyze(buffer)} />

      {analyzing && <p className="dl-tool__hint">{t("tools.loudness.analyzing")}</p>}
      {failed && <p className="dl-admin-page__error">{t("tools.loudness.failed")}</p>}

      {result && (
        <>
          <div className="dl-tool__display">
            {result.lufs.toFixed(1)}
            <small> LUFS</small>
          </div>

          <table>
            <tbody>
              <tr>
                <td>{t("tools.loudness.peak")}</td>
                <td>{result.peakDb.toFixed(2)} dBFS</td>
              </tr>
              <tr>
                <td>{t("tools.loudness.plr")}</td>
                <td>{result.plr.toFixed(1)} dB</td>
              </tr>
            </tbody>
          </table>

          <table>
            <thead>
              <tr>
                <th>{t("tools.loudness.context")}</th>
                <th>{t("tools.loudness.target")}</th>
                <th>{t("tools.loudness.delta")}</th>
              </tr>
            </thead>
            <tbody>
              {TARGETS.map(({ key, lufs }) => {
                const delta = result.lufs - lufs;
                return (
                  <tr key={key}>
                    <td>{t(`tools.loudness.targets.${key}`)}</td>
                    <td>{lufs} LUFS</td>
                    <td>
                      {delta >= 0 ? "+" : ""}
                      {delta.toFixed(1)} dB
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <p className="dl-tool__hint">{t("tools.loudness.estimate")}</p>
        </>
      )}
    </ToolLayout>
  );
};

export default LoudnessTool;
