// screens/tools/TracklistTool.jsx — tracklist horodatée (IDEA-004, DEC-033) :
// « Artiste - Titre ; mm:ss » par ligne → tracklist « 00:00 Artiste - Titre »
// prête à coller sous un mix (Mixcloud, SoundCloud, YouTube…).
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import ToolLayout from "./ToolLayout";
import Button from "../../components/common/Button/Button";
import { downloadBlob } from "../../utils/audio";

const LINE_RX = /^(.*?)[;|\t]\s*(\d{1,3}):([0-5]\d)\s*$/;

const parse = (text) => {
  const tracks = [];
  const errors = [];
  text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .forEach((line) => {
      const m = line.match(LINE_RX);
      if (!m) return errors.push(line);
      tracks.push({
        title: m[1].trim(),
        seconds: parseInt(m[2], 10) * 60 + parseInt(m[3], 10),
      });
    });
  return { tracks, errors };
};

const fmt = (total) => {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
};

const TracklistTool = () => {
  const { t } = useTranslation();
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);

  const { tracks, errors } = useMemo(() => parse(text), [text]);

  const output = useMemo(() => {
    let cursor = 0;
    const lines = tracks.map(({ title, seconds }) => {
      const line = `${fmt(cursor)} ${title}`;
      cursor += seconds;
      return line;
    });
    return { text: lines.join("\n"), total: cursor };
  }, [tracks]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(output.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Navigateur sans clipboard API : l'utilisateur peut sélectionner le bloc.
    }
  };

  return (
    <ToolLayout titleKey="tools.items.tracklist.title" hintKey="tools.tracklist.hint">
      <textarea
        className="dl-playlist-input"
        rows={8}
        value={text}
        placeholder={t("tools.tracklist.example")}
        onChange={(e) => setText(e.target.value)}
      />

      {errors.length > 0 && (
        <p className="dl-admin-page__error">
          {t("tools.tracklist.parseErrors", { count: errors.length })}{" "}
          <code>{errors[0]}</code>
        </p>
      )}

      {tracks.length > 0 && (
        <>
          <pre className="dl-tracklist__output">{output.text}</pre>
          <p className="dl-tool__hint">
            {t("tools.tracklist.total", {
              count: tracks.length,
              duration: fmt(output.total),
            })}
          </p>
          <div className="dl-tool__row">
            <Button variant="primary" onClick={copy}>
              {copied ? t("tools.tracklist.copied") : t("tools.tracklist.copy")}
            </Button>
            <Button
              variant="ghost"
              onClick={() =>
                downloadBlob(
                  new Blob([output.text], { type: "text/plain;charset=utf-8" }),
                  "tracklist-decklab.txt"
                )
              }
            >
              {t("tools.tracklist.download")}
            </Button>
          </div>
        </>
      )}
    </ToolLayout>
  );
};

export default TracklistTool;
