// screens/tools/PlaylistTool.jsx — générateur de playlists harmoniques (DEC-022).
// Collez vos morceaux (titre ; BPM ; clé Camelot) : l'outil les ordonne par
// compatibilité harmonique (mêmes règles que la roue) et proximité de BPM.
import { useState } from "react";
import { useTranslation } from "react-i18next";
import ToolLayout from "./ToolLayout";
import Button from "../../components/common/Button/Button";
import { downloadBlob } from "../../utils/audio";

const KEY_RX = /^(1[0-2]|[1-9])\s*([ABab])$/;

const parseTracks = (text) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const parts = line.split(/[;,\t]/).map((p) => p.trim());
      if (parts.length < 3) return { index, raw: line, error: true };
      const bpm = parseFloat(parts[1].replace(",", "."));
      const keyMatch = parts[2].match(KEY_RX);
      if (!parts[0] || !bpm || !keyMatch) return { index, raw: line, error: true };
      return {
        index,
        title: parts[0],
        bpm,
        num: Number(keyMatch[1]),
        ring: keyMatch[2].toUpperCase(),
      };
    });

// Score de transition harmonique : plus petit = meilleur. null = incompatible.
const harmonicScore = (from, to) => {
  const diff = (to.num - from.num + 12) % 12;
  if (to.ring === from.ring) {
    if (diff === 0) return 0; // même tonalité
    if (diff === 1 || diff === 11) return 1; // ±1
    if (diff === 2) return 2; // energy boost
    if (diff === 7) return 3; // quinte
  } else if (diff === 0) {
    return 1; // relative A↔B
  }
  return null;
};

const RULE_LABELS = {
  0: "=", 1: "±1 / rel.", 2: "+2 ⚡", 3: "+7", none: "✗",
};

// Ordonnancement glouton : départ au BPM le plus bas, puis à chaque étape le
// morceau compatible au BPM le plus proche (à défaut, le BPM le plus proche).
const orderTracks = (tracks) => {
  const pool = [...tracks];
  pool.sort((a, b) => a.bpm - b.bpm);
  const result = [{ ...pool.shift(), rule: null }];

  while (pool.length) {
    const current = result[result.length - 1];
    let best = null;
    for (const candidate of pool) {
      const h = harmonicScore(current, candidate);
      const bpmGap = Math.abs(candidate.bpm - current.bpm);
      const score = h === null ? 1000 + bpmGap : h * 10 + bpmGap;
      if (!best || score < best.score) best = { candidate, score, h };
    }
    pool.splice(pool.indexOf(best.candidate), 1);
    result.push({ ...best.candidate, rule: best.h === null ? "none" : best.h });
  }
  return result;
};

const EXAMPLE = `One More Time ; 123 ; 2B
Levels ; 126 ; 11B
Strobe ; 128 ; 12A
Animals ; 128 ; 9A
Titanium ; 126 ; 12B`;

const PlaylistTool = () => {
  const { t } = useTranslation();
  const [text, setText] = useState("");
  const [ordered, setOrdered] = useState(null);
  const [errors, setErrors] = useState([]);

  const generate = () => {
    const parsed = parseTracks(text);
    const bad = parsed.filter((p) => p.error);
    const good = parsed.filter((p) => !p.error);
    setErrors(bad.map((b) => b.raw));
    setOrdered(good.length >= 2 ? orderTracks(good) : null);
  };

  const exportCsv = () => {
    const lines = ["ordre;titre;bpm;cle;transition"];
    ordered.forEach((trk, i) =>
      lines.push(
        `${i + 1};${trk.title};${trk.bpm};${trk.num}${trk.ring};${trk.rule === null ? "" : RULE_LABELS[trk.rule]}`
      )
    );
    downloadBlob(
      new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" }),
      "playlist-decklab.csv"
    );
  };

  return (
    <ToolLayout titleKey="tools.items.playlists.title" hintKey="tools.playlist.hint">
      <textarea
        rows={8}
        className="dl-playlist-input"
        placeholder={EXAMPLE}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="dl-tool__row">
        <Button variant="primary" onClick={generate}>
          {t("tools.playlist.generate")}
        </Button>
        <Button variant="ghost" onClick={() => setText(EXAMPLE)}>
          {t("tools.playlist.example")}
        </Button>
      </div>

      {errors.length > 0 && (
        <p className="dl-admin-page__error">
          {t("tools.playlist.parseErrors", { count: errors.length })}{" "}
          <code>{errors[0]}</code>
        </p>
      )}

      {ordered && (
        <>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>{t("tools.playlist.track")}</th>
                <th>BPM</th>
                <th>{t("tools.playlist.key")}</th>
                <th>{t("tools.playlist.transition")}</th>
              </tr>
            </thead>
            <tbody>
              {ordered.map((trk, i) => (
                <tr key={trk.index}>
                  <td>{i + 1}</td>
                  <td>{trk.title}</td>
                  <td>{trk.bpm}</td>
                  <td>{trk.num}{trk.ring}</td>
                  <td>{trk.rule === null ? "—" : RULE_LABELS[trk.rule]}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="dl-tool__row">
            <Button variant="secondary" onClick={exportCsv}>
              {t("tools.playlist.export")}
            </Button>
            <span className="dl-tool__hint">{t("tools.playlist.legend")}</span>
          </div>
        </>
      )}
    </ToolLayout>
  );
};

export default PlaylistTool;
