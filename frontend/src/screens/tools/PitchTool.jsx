// screens/tools/PitchTool.jsx — calculateur de pitch :
// BPM + % → BPM résultant, et BPM cible → % à appliquer (+ demi-tons).
import { useState } from "react";
import { useTranslation } from "react-i18next";
import ToolLayout from "./ToolLayout";

const PitchTool = () => {
  const { t } = useTranslation();
  const [bpm, setBpm] = useState("128");
  const [pitch, setPitch] = useState("0");
  const [targetBpm, setTargetBpm] = useState("126");

  const bpmNum = parseFloat(bpm) || 0;
  const pitchNum = parseFloat(pitch) || 0;
  const targetNum = parseFloat(targetBpm) || 0;

  const resultBpm = bpmNum * (1 + pitchNum / 100);
  const neededPitch = bpmNum > 0 ? (targetNum / bpmNum - 1) * 100 : 0;
  const semitones =
    bpmNum > 0 && targetNum > 0 ? 12 * Math.log2(targetNum / bpmNum) : 0;

  return (
    <ToolLayout titleKey="tools.items.pitch.title" hintKey="tools.pitch.hint">
      <div className="dl-tool__row">
        <div className="dl-tool__field">
          <label htmlFor="pitch-bpm">{t("tools.pitch.sourceBpm")}</label>
          <input id="pitch-bpm" type="number" step="0.1" min="1" value={bpm} onChange={(e) => setBpm(e.target.value)} />
        </div>
        <div className="dl-tool__field">
          <label htmlFor="pitch-pct">{t("tools.pitch.pitchPct")}</label>
          <input id="pitch-pct" type="number" step="0.1" value={pitch} onChange={(e) => setPitch(e.target.value)} />
        </div>
      </div>
      <div className="dl-tool__display">
        {resultBpm > 0 ? resultBpm.toFixed(2) : "—"} <small>BPM</small>
      </div>

      <hr style={{ border: "none", borderTop: "1px solid rgba(185,160,255,.12)" }} />

      <div className="dl-tool__row">
        <div className="dl-tool__field">
          <label htmlFor="pitch-target">{t("tools.pitch.targetBpm")}</label>
          <input id="pitch-target" type="number" step="0.1" min="1" value={targetBpm} onChange={(e) => setTargetBpm(e.target.value)} />
        </div>
      </div>
      <table>
        <tbody>
          <tr>
            <td>{t("tools.pitch.neededPitch")}</td>
            <td>{neededPitch >= 0 ? "+" : ""}{neededPitch.toFixed(2)} %</td>
          </tr>
          <tr>
            <td>{t("tools.pitch.semitones")}</td>
            <td>{semitones >= 0 ? "+" : ""}{semitones.toFixed(2)}</td>
          </tr>
        </tbody>
      </table>
    </ToolLayout>
  );
};

export default PitchTool;
