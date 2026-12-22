// screens/tools/SetTimerTool.jsx — minuteur de set pensé cabine (IDEA-005,
// DEC-033) : gros affichage mono avec centièmes (rafraîchi par
// requestAnimationFrame), mode plein écran, alertes mi-set/10 min/5 min/fin
// (bips + flash), écran maintenu allumé via l'API Wake Lock si disponible.
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { RiFullscreenLine, RiFullscreenExitLine } from "react-icons/ri";
import ToolLayout from "./ToolLayout";
import Button from "../../components/common/Button/Button";

const PRESETS = [30, 60, 90, 120];

// Bips discrets (Web Audio) : count bips courts, ou un bip long pour la fin.
const beep = (count = 2, long = false) => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    for (let i = 0; i < count; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = long ? 660 : 880;
      osc.connect(gain);
      gain.connect(ctx.destination);
      const start = ctx.currentTime + i * 0.35;
      const dur = long ? 0.9 : 0.18;
      gain.gain.setValueAtTime(0.25, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.start(start);
      osc.stop(start + dur);
    }
    setTimeout(() => ctx.close(), (count * 0.35 + 1.2) * 1000);
  } catch {
    // Pas d'audio disponible : les alertes restent visuelles.
  }
};

const fmtMain = (seconds) => {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(sec).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
};

const fmtCs = (seconds) => {
  const left = Math.max(0, seconds);
  return String(Math.floor((left % 1) * 100)).padStart(2, "0");
};

const SetTimerTool = () => {
  const { t } = useTranslation();
  const [minutes, setMinutes] = useState(60);
  const [remaining, setRemaining] = useState(60 * 60);
  const [running, setRunning] = useState(false);
  const [flash, setFlash] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const wrapRef = useRef(null);
  const endAtRef = useRef(null);
  const firedRef = useRef(new Set());
  const wakeLockRef = useRef(null);

  const total = minutes * 60;

  const alert = (count, long = false) => {
    beep(count, long);
    setFlash(true);
    setTimeout(() => setFlash(false), 1800);
  };

  // Décompte fluide (centièmes) par requestAnimationFrame.
  useEffect(() => {
    if (!running) return undefined;
    let raf;
    const marks = [
      total >= 1200 ? Math.floor(total / 2) : null,
      total > 600 ? 600 : null,
      total > 300 ? 300 : null,
      0,
    ].filter((m) => m !== null);

    const tick = () => {
      const left = (endAtRef.current - Date.now()) / 1000;
      setRemaining(Math.max(0, left));

      for (const mark of marks) {
        if (left <= mark && !firedRef.current.has(mark)) {
          firedRef.current.add(mark);
          alert(mark === 0 ? 1 : 2, mark === 0);
        }
      }
      if (left <= 0) {
        setRunning(false);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, total]);

  // Wake Lock : écran maintenu allumé pendant le décompte.
  useEffect(() => {
    const release = () => {
      wakeLockRef.current?.release().catch(() => {});
      wakeLockRef.current = null;
    };
    if (running && navigator.wakeLock) {
      navigator.wakeLock
        .request("screen")
        .then((lock) => {
          wakeLockRef.current = lock;
        })
        .catch(() => {});
    } else {
      release();
    }
    return release;
  }, [running]);

  // Suit l'état plein écran (la touche Échap sort sans passer par le bouton).
  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      wrapRef.current?.requestFullscreen().catch(() => {});
    }
  };

  const start = () => {
    const base = remaining > 0 && remaining < total ? remaining : total;
    endAtRef.current = Date.now() + base * 1000;
    if (base === total) firedRef.current = new Set();
    setRemaining(base);
    setRunning(true);
  };

  const reset = () => {
    setRunning(false);
    setRemaining(total);
    firedRef.current = new Set();
  };

  const pickMinutes = (m) => {
    const v = Math.max(1, Math.min(600, m));
    setMinutes(v);
    setRunning(false);
    setRemaining(v * 60);
    firedRef.current = new Set();
  };

  const progress = total > 0 ? ((total - remaining) / total) * 100 : 0;
  const warning = remaining <= 300 && remaining > 0;

  return (
    <ToolLayout titleKey="tools.items.settimer.title" hintKey="tools.settimer.hint">
      <div className="dl-settimer" ref={wrapRef}>
        <div className="dl-tool__row dl-settimer__config">
          {PRESETS.map((m) => (
            <Button
              key={m}
              variant={m === minutes ? "primary" : "ghost"}
              onClick={() => pickMinutes(m)}
            >
              {m} min
            </Button>
          ))}
          <div className="dl-tool__field" style={{ maxWidth: 160 }}>
            <label htmlFor="timer-min">{t("tools.settimer.custom")}</label>
            <input
              id="timer-min"
              type="number"
              min="1"
              max="600"
              value={minutes}
              onChange={(e) => pickMinutes(Number(e.target.value) || 1)}
            />
          </div>
        </div>

        <div
          className={`dl-tool__display dl-settimer__display${
            warning ? " dl-settimer__display--warning" : ""
          }${flash ? " dl-settimer__display--flash" : ""}`}
          role="timer"
          aria-live="off"
        >
          {fmtMain(remaining)}
          <span className="dl-settimer__cs">.{fmtCs(remaining)}</span>
          {remaining === 0 && <small> {t("tools.settimer.done")}</small>}
        </div>

        <div className="dl-stems__progress dl-settimer__progress" aria-hidden="true">
          <i style={{ width: `${progress}%` }} />
        </div>

        <div className="dl-tool__row dl-settimer__controls">
          {!running ? (
            <Button variant="primary" onClick={start}>
              {remaining > 0 && remaining < total
                ? t("tools.settimer.resume")
                : t("tools.settimer.start")}
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => setRunning(false)}>
              {t("tools.settimer.pause")}
            </Button>
          )}
          <Button variant="ghost" onClick={reset}>
            {t("tools.settimer.reset")}
          </Button>
          <Button variant="ghost" onClick={toggleFullscreen}>
            {isFullscreen ? (
              <>
                <RiFullscreenExitLine aria-hidden="true" />{" "}
                {t("tools.settimer.exitFullscreen")}
              </>
            ) : (
              <>
                <RiFullscreenLine aria-hidden="true" />{" "}
                {t("tools.settimer.fullscreen")}
              </>
            )}
          </Button>
        </div>

        <p className="dl-tool__hint dl-settimer__hint">
          {t("tools.settimer.alerts")}
        </p>
      </div>
    </ToolLayout>
  );
};

export default SetTimerTool;
