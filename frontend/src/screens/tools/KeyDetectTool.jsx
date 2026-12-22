// screens/tools/KeyDetectTool.jsx — détection de tonalité Camelot (IDEA-002,
// DEC-033). Chromagramme local corrélé aux profils de Krumhansl-Schmuckler.
import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ToolLayout from "./ToolLayout";
import FilePicker from "./FilePicker";
import {
  detectKey,
  camelotToOpenKey,
  NOTE_NAMES,
  NOTE_NAMES_FR,
} from "../../utils/analysis";

const KeyDetectTool = () => {
  const { t, i18n } = useTranslation();
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [failed, setFailed] = useState(false);

  const noteName = (tonic) => {
    const intl = NOTE_NAMES[tonic];
    return i18n.language === "fr" ? `${intl} (${NOTE_NAMES_FR[tonic]})` : intl;
  };
  const keyLabel = (r) =>
    `${noteName(r.tonic)} ${t(`tools.keydetect.${r.mode}`)}`;

  const analyze = async (buffer) => {
    setAnalyzing(true);
    setResult(null);
    setFailed(false);
    try {
      await new Promise((r) => setTimeout(r, 30));
      const res = detectKey(buffer);
      if (res) setResult(res);
      else setFailed(true);
    } catch {
      setFailed(true);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <ToolLayout titleKey="tools.items.keydetect.title" hintKey="tools.keydetect.hint">
      <FilePicker onLoaded={(buffer) => analyze(buffer)} />

      {analyzing && <p className="dl-tool__hint">{t("tools.keydetect.analyzing")}</p>}
      {failed && <p className="dl-admin-page__error">{t("tools.keydetect.failed")}</p>}

      {result && (
        <>
          <div className="dl-tool__display">
            {result.best.camelot}
            <small> {keyLabel(result.best)}</small>
          </div>

          <table>
            <tbody>
              <tr>
                <td>Open Key</td>
                <td>{camelotToOpenKey(result.best.camelot)}</td>
              </tr>
              {result.alternatives.map((alt) => (
                <tr key={alt.camelot + alt.mode}>
                  <td>{t("tools.keydetect.alternative")}</td>
                  <td>
                    {alt.camelot} — {keyLabel(alt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="dl-tool__hint">
            {t("tools.keydetect.estimate")}{" "}
            <Link to="/tools/camelot">{t("tools.keydetect.wheelLink")}</Link>
          </p>
        </>
      )}
    </ToolLayout>
  );
};

export default KeyDetectTool;
