// screens/tools/TapBpmTool.jsx — Tap BPM : cliquez ou barre espace en rythme.
// Moyenne glissante sur les 8 derniers intervalles ; reset après 2,5 s de pause.
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import ToolLayout from "./ToolLayout";

const MAX_INTERVALS = 8;
const RESET_GAP_MS = 2500;

const TapBpmTool = () => {
  const { t } = useTranslation();
  const [bpm, setBpm] = useState(null);
  const [taps, setTaps] = useState(0);
  const timesRef = useRef([]);

  const tap = useCallback(() => {
    const now = performance.now();
    const times = timesRef.current;

    if (times.length && now - times[times.length - 1] > RESET_GAP_MS) {
      times.length = 0; // pause trop longue : nouvelle mesure
    }
    times.push(now);
    if (times.length > MAX_INTERVALS + 1) times.shift();

    setTaps(times.length);
    if (times.length >= 2) {
      const intervals = times.slice(1).map((tms, i) => tms - times[i]);
      const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      setBpm(60000 / avg);
    }
  }, []);

  const reset = () => {
    timesRef.current = [];
    setBpm(null);
    setTaps(0);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        tap();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tap]);

  return (
    <ToolLayout titleKey="tools.items.tapbpm.title" hintKey="tools.tapbpm.hint">
      <div className="dl-tool__display">
        {bpm ? bpm.toFixed(1) : "—"} <small>BPM</small>
      </div>
      <button type="button" className="dl-tool__big-btn" onClick={tap}>
        {t("tools.tapbpm.tap")}
      </button>
      <div className="dl-tool__row">
        <span className="dl-tool__hint">
          {t("tools.tapbpm.taps", { count: taps })}
        </span>
        <button type="button" className="dl-pill" onClick={reset}>
          {t("tools.tapbpm.reset")}
        </button>
      </div>
    </ToolLayout>
  );
};

export default TapBpmTool;
