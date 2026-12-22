// screens/tools/NormalizeTool.jsx — normalisation de pic (DEC-022) :
// analyse le pic du fichier, applique le gain vers la cible, exporte en WAV.
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import ToolLayout from "./ToolLayout";
import FilePicker from "./FilePicker";
import Button from "../../components/common/Button/Button";
import {
  audioBufferToWav,
  downloadBlob,
  baseName,
  getPeak,
  toDb,
} from "../../utils/audio";

const TARGETS = [-0.1, -1, -3];

const NormalizeTool = () => {
  const { t } = useTranslation();
  const [buffer, setBuffer] = useState(null);
  const [name, setName] = useState("audio");
  const [target, setTarget] = useState(-1);
  const [exporting, setExporting] = useState(false);

  const peak = useMemo(() => (buffer ? getPeak(buffer) : null), [buffer]);
  const gain = peak ? Math.pow(10, target / 20) / peak : 1;

  const exportWav = () => {
    setExporting(true);
    setTimeout(() => {
      downloadBlob(audioBufferToWav(buffer, { gain }), `${name}-normalise.wav`);
      setExporting(false);
    }, 30);
  };

  return (
    <ToolLayout titleKey="tools.items.normalize.title" hintKey="tools.normalize.hint">
      <FilePicker
        onLoaded={(buf, file) => {
          setBuffer(buf);
          setName(baseName(file.name));
        }}
      />

      {buffer && peak !== null && (
        <>
          <table>
            <tbody>
              <tr>
                <td>{t("tools.normalize.currentPeak")}</td>
                <td>{toDb(peak).toFixed(2)} dBFS</td>
              </tr>
              <tr>
                <td>{t("tools.normalize.appliedGain")}</td>
                <td>
                  {toDb(gain) >= 0 ? "+" : ""}
                  {toDb(gain).toFixed(2)} dB
                </td>
              </tr>
            </tbody>
          </table>

          <div className="dl-tool__field">
            <label htmlFor="norm-target">{t("tools.normalize.target")}</label>
            <select
              id="norm-target"
              value={target}
              onChange={(e) => setTarget(Number(e.target.value))}
            >
              {TARGETS.map((db) => (
                <option key={db} value={db}>
                  {db} dBFS
                </option>
              ))}
            </select>
          </div>

          <Button variant="primary" onClick={exportWav} disabled={exporting}>
            {exporting ? t("admin.loading") : t("tools.normalize.export")}
          </Button>
        </>
      )}
    </ToolLayout>
  );
};

export default NormalizeTool;
