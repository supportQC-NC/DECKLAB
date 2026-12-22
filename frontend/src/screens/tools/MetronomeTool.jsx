// screens/tools/MetronomeTool.jsx — métronome Web Audio (DEC-021) :
// planification anticipée (lookahead) pour un tic stable, premier temps accentué.
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import ToolLayout from "./ToolLayout";

const LOOKAHEAD_MS = 25;
const SCHEDULE_AHEAD_S = 0.1;

const MetronomeTool = () => {
  const { t } = useTranslation();
  const [bpm, setBpm] = useState(120);
  const [beatsPerBar, setBeatsPerBar] = useState(4);
  const [running, setRunning] = useState(false);
  const [currentBeat, setCurrentBeat] = useState(-1);

  const audioRef = useRef(null);
  const nextTimeRef = useRef(0);
  const beatRef = useRef(0);
  const timerRef = useRef(null);
  const paramsRef = useRef({ bpm, beatsPerBar });
  paramsRef.current = { bpm, beatsPerBar };

  const scheduleClick = (time, accented) => {
    const ctx = audioRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = accented ? 1568 : 1046; // sol6 / do6
    gain.gain.setValueAtTime(accented ? 0.5 : 0.3, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.06);
    osc.connect(gain).connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.07);
  };

  const start = async () => {
    if (!audioRef.current) {
      audioRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    await audioRef.current.resume();
    nextTimeRef.current = audioRef.current.currentTime + 0.05;
    beatRef.current = 0;

    timerRef.current = setInterval(() => {
      const ctx = audioRef.current;
      const { bpm: curBpm, beatsPerBar: curBeats } = paramsRef.current;
      while (nextTimeRef.current < ctx.currentTime + SCHEDULE_AHEAD_S) {
        const beat = beatRef.current % curBeats;
        scheduleClick(nextTimeRef.current, beat === 0);
        const delay = (nextTimeRef.current - ctx.currentTime) * 1000;
        setTimeout(() => setCurrentBeat(beat), Math.max(0, delay));
        nextTimeRef.current += 60 / curBpm;
        beatRef.current += 1;
      }
    }, LOOKAHEAD_MS);
    setRunning(true);
  };

  const stop = () => {
    clearInterval(timerRef.current);
    setRunning(false);
    setCurrentBeat(-1);
  };

  useEffect(() => () => clearInterval(timerRef.current), []);

  return (
    <ToolLayout titleKey="tools.items.metronome.title" hintKey="tools.metronome.hint">
      <div className="dl-tool__display">
        {bpm} <small>BPM</small>
      </div>

      <input
        type="range"
        min="40"
        max="220"
        value={bpm}
        onChange={(e) => setBpm(Number(e.target.value))}
        aria-label="BPM"
      />

      <div className="dl-tool__row">
        <div className="dl-tool__field">
          <label htmlFor="metro-bpm">BPM</label>
          <input
            id="metro-bpm"
            type="number"
            min="40"
            max="220"
            value={bpm}
            onChange={(e) => setBpm(Math.min(220, Math.max(40, Number(e.target.value) || 40)))}
          />
        </div>
        <div className="dl-tool__field">
          <label htmlFor="metro-sig">{t("tools.metronome.signature")}</label>
          <select
            id="metro-sig"
            value={beatsPerBar}
            onChange={(e) => setBeatsPerBar(Number(e.target.value))}
          >
            <option value={4}>4/4</option>
            <option value={3}>3/4</option>
          </select>
        </div>
      </div>

      {/* Visualisation des temps */}
      <div className="dl-tool__row" aria-hidden="true">
        {Array.from({ length: beatsPerBar }, (_, i) => (
          <span
            key={i}
            style={{
              width: 18,
              height: 18,
              borderRadius: "50%",
              background:
                currentBeat === i
                  ? i === 0
                    ? "#E879F9"
                    : "#A24BFF"
                  : "#171129",
              border: "1px solid rgba(162,75,255,.35)",
              boxShadow: currentBeat === i ? "0 0 14px rgba(162,75,255,.8)" : "none",
              transition: "background .05s",
            }}
          />
        ))}
      </div>

      <button
        type="button"
        className="dl-tool__big-btn"
        onClick={running ? stop : start}
      >
        {running ? t("tools.metronome.stop") : t("tools.metronome.start")}
      </button>
    </ToolLayout>
  );
};

export default MetronomeTool;
