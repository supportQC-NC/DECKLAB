// screens/tools/SamplerTool.jsx — découpe de samples (DEC-022) :
// waveform sur canvas, sélection début/fin, pré-écoute, export WAV du passage.
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import ToolLayout from "./ToolLayout";
import FilePicker from "./FilePicker";
import Button from "../../components/common/Button/Button";
import {
  audioBufferToWav,
  downloadBlob,
  baseName,
  drawWaveform,
} from "../../utils/audio";

const SamplerTool = () => {
  const { t } = useTranslation();
  const canvasRef = useRef(null);
  const audioCtxRef = useRef(null);
  const sourceRef = useRef(null);

  const [buffer, setBuffer] = useState(null);
  const [name, setName] = useState("sample");
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (buffer && canvasRef.current) {
      drawWaveform(canvasRef.current, buffer);
    }
  }, [buffer]);

  useEffect(() => () => sourceRef.current?.stop(), []);

  const stopPreview = () => {
    try {
      sourceRef.current?.stop();
    } catch {
      // déjà arrêté
    }
    setPlaying(false);
  };

  const preview = async () => {
    if (playing) return stopPreview();
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    const ctx = audioCtxRef.current;
    await ctx.resume();
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(ctx.destination);
    src.onended = () => setPlaying(false);
    src.start(0, start, Math.max(0.05, end - start));
    sourceRef.current = src;
    setPlaying(true);
  };

  const exportSlice = () => {
    downloadBlob(
      audioBufferToWav(buffer, { start, end }),
      `${name}-${start.toFixed(1)}s-${end.toFixed(1)}s.wav`
    );
  };

  const duration = buffer?.duration || 0;
  const selectionPct = duration
    ? { left: `${(start / duration) * 100}%`, width: `${((end - start) / duration) * 100}%` }
    : null;

  return (
    <ToolLayout titleKey="tools.items.sampler.title" hintKey="tools.sampler.hint">
      <FilePicker
        onLoaded={(buf, file) => {
          setBuffer(buf);
          setName(baseName(file.name));
          setStart(0);
          setEnd(Math.min(4, buf.duration));
          stopPreview();
        }}
      />

      {buffer && (
        <>
          <div className="dl-wave">
            <canvas ref={canvasRef} className="dl-wave__canvas" />
            {selectionPct && <div className="dl-wave__selection" style={selectionPct} />}
          </div>

          <div className="dl-tool__row">
            <div className="dl-tool__field">
              <label htmlFor="slice-start">{t("tools.sampler.start")}</label>
              <input
                id="slice-start"
                type="number"
                min="0"
                max={duration.toFixed(2)}
                step="0.05"
                value={start}
                onChange={(e) =>
                  setStart(Math.max(0, Math.min(Number(e.target.value) || 0, end - 0.05)))
                }
              />
            </div>
            <div className="dl-tool__field">
              <label htmlFor="slice-end">{t("tools.sampler.end")}</label>
              <input
                id="slice-end"
                type="number"
                min="0"
                max={duration.toFixed(2)}
                step="0.05"
                value={end}
                onChange={(e) =>
                  setEnd(Math.min(duration, Math.max(Number(e.target.value) || 0, start + 0.05)))
                }
              />
            </div>
            <div className="dl-tool__field">
              <label>{t("tools.sampler.length")}</label>
              <input type="text" readOnly value={`${(end - start).toFixed(2)} s`} />
            </div>
          </div>

          <input
            type="range"
            min="0"
            max={duration}
            step="0.05"
            value={start}
            onChange={(e) => setStart(Math.min(Number(e.target.value), end - 0.05))}
            aria-label={t("tools.sampler.start")}
          />
          <input
            type="range"
            min="0"
            max={duration}
            step="0.05"
            value={end}
            onChange={(e) => setEnd(Math.max(Number(e.target.value), start + 0.05))}
            aria-label={t("tools.sampler.end")}
          />

          <div className="dl-tool__row">
            <Button variant="secondary" onClick={preview}>
              {playing ? t("tools.sampler.stop") : t("tools.sampler.preview")}
            </Button>
            <Button variant="primary" onClick={exportSlice}>
              {t("tools.sampler.export")}
            </Button>
          </div>
        </>
      )}
    </ToolLayout>
  );
};

export default SamplerTool;
