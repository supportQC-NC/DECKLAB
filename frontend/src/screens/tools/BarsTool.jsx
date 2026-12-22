// screens/tools/BarsTool.jsx — durées des mesures et divisions Beat FX.
// BPM → durée d'un temps, d'une mesure (4/4) et de 4/8/16/32 mesures ;
// millisecondes par division pour caler délais et effets.
import { useState } from "react";
import { useTranslation } from "react-i18next";
import ToolLayout from "./ToolLayout";

const fmtMs = (ms) => `${ms.toFixed(1)} ms`;
const fmtS = (ms) =>
  ms >= 10000 ? `${(ms / 1000).toFixed(1)} s` : `${(ms / 1000).toFixed(2)} s`;

const BarsTool = () => {
  const { t } = useTranslation();
  const [bpm, setBpm] = useState("128");
  const bpmNum = parseFloat(bpm) || 0;
  const beat = bpmNum > 0 ? 60000 / bpmNum : 0;
  const bar = beat * 4;

  const divisions = [
    { label: "1/1", ms: beat * 4 },
    { label: "1/2", ms: beat * 2 },
    { label: "1/4", ms: beat },
    { label: "1/4.", ms: beat * 1.5 },
    { label: "1/4T", ms: (beat * 2) / 3 },
    { label: "1/8", ms: beat / 2 },
    { label: "1/8.", ms: beat * 0.75 },
    { label: "1/8T", ms: beat / 3 },
    { label: "1/16", ms: beat / 4 },
    { label: "1/32", ms: beat / 8 },
  ];

  return (
    <ToolLayout titleKey="tools.items.bars.title" hintKey="tools.bars.hint">
      <div className="dl-tool__row">
        <div className="dl-tool__field">
          <label htmlFor="bars-bpm">BPM</label>
          <input id="bars-bpm" type="number" step="0.1" min="1" value={bpm} onChange={(e) => setBpm(e.target.value)} />
        </div>
      </div>

      {bpmNum > 0 && (
        <>
          <table>
            <thead>
              <tr>
                <th>{t("tools.bars.duration")}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              <tr><td>{t("tools.bars.beat")}</td><td>{fmtMs(beat)}</td></tr>
              <tr><td>{t("tools.bars.bar")}</td><td>{fmtS(bar)}</td></tr>
              {[4, 8, 16, 32].map((n) => (
                <tr key={n}>
                  <td>{t("tools.bars.bars", { count: n })}</td>
                  <td>{fmtS(bar * n)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <table>
            <thead>
              <tr>
                <th>{t("tools.bars.beatFx")}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {divisions.map(({ label, ms }) => (
                <tr key={label}>
                  <td>{label}</td>
                  <td>{fmtMs(ms)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </ToolLayout>
  );
};

export default BarsTool;
