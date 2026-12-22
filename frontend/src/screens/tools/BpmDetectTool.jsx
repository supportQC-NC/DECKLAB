// screens/tools/BpmDetectTool.jsx — détection automatique de BPM (IDEA-001,
// DEC-033). Analyse 100 % locale : passe-bas + pics d'énergie + histogramme.
import { useState } from "react";
import { useTranslation } from "react-i18next";
import ToolLayout from "./ToolLayout";
import FilePicker from "./FilePicker";
import { detectBpm } from "../../utils/analysis";

const BpmDetectTool = () => {
  const { t } = useTranslation();
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [failed, setFailed] = useState(false);

  const analyze = async (buffer) => {
    setAnalyzing(true);
    setResult(null);
    setFailed(false);
    try {
      // Laisse le temps au navigateur d'afficher l'état « analyse en cours ».
      await new Promise((r) => setTimeout(r, 30));
      const res = await detectBpm(buffer);
      if (res) setResult(res);
      else setFailed(true);
    } catch {
      setFailed(true);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <ToolLayout titleKey="tools.items.bpmdetect.title" hintKey="tools.bpmdetect.hint">
      <FilePicker onLoaded={(buffer) => analyze(buffer)} />

      {analyzing && <p className="dl-tool__hint">{t("tools.bpmdetect.analyzing")}</p>}
      {failed && <p className="dl-admin-page__error">{t("tools.bpmdetect.failed")}</p>}

      {result && (
        <>
          <div className="dl-tool__display">
            {result.bpm}
            <small> BPM</small>
          </div>

          <table>
            <thead>
              <tr>
                <th>{t("tools.bpmdetect.candidate")}</th>
                <th>{t("tools.bpmdetect.share")}</th>
              </tr>
            </thead>
            <tbody>
              {result.candidates.map((c) => (
                <tr key={c.bpm}>
                  <td>{c.bpm} BPM</td>
                  <td>{Math.round(c.share * 100)} %</td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="dl-tool__hint">{t("tools.bpmdetect.halfDouble")}</p>
        </>
      )}
    </ToolLayout>
  );
};

export default BpmDetectTool;
