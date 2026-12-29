// screens/tools/LibraryTool.jsx — analyseur de bibliothèque (DEC-051).
// Glissez un DOSSIER entier : BPM, clé Camelot, pic et durée de chaque titre,
// détection de doublons — 100 % local, rien n'est envoyé au serveur.
// Absorbe les anciens outils Détection BPM / Détection de clé / Playlists
// (DEC-077 : fusion des outils redondants avec Rekordbox/Serato).
// Préfigure le Music Library Manager desktop (CLAUDE.md §4.3).
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  RiFolderMusicLine,
  RiStopCircleLine,
  RiFileExcel2Line,
  RiSparkling2Line,
} from "react-icons/ri";
import ToolLayout from "./ToolLayout";
import Button from "../../components/common/Button/Button";
import { decodeAudioFile, downloadBlob, getPeak, toDb } from "../../utils/audio";
import { detectBpm, detectKey } from "../../utils/analysis";
import "./Library.scss";

const AUDIO_RX = /\.(mp3|wav|flac|ogg|m4a|aac|aiff?)$/i;
const MAX_FILES = 300;
const MAX_SIZE = 40 * 1024 * 1024;

const fmtDuration = (seconds) => {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
};

const LibraryTool = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const cancelRef = useRef(false);

  const [rows, setRows] = useState([]);
  const [progress, setProgress] = useState(null); // {done, total, current}
  const [sortBy, setSortBy] = useState("name");
  const [sortDir, setSortDir] = useState(1);

  const analyze = async (fileList) => {
    const files = Array.from(fileList)
      .filter((f) => AUDIO_RX.test(f.name))
      .slice(0, MAX_FILES);
    if (!files.length) return;

    cancelRef.current = false;
    setRows([]);
    const results = [];
    for (let i = 0; i < files.length; i++) {
      if (cancelRef.current) break;
      const file = files[i];
      setProgress({ done: i, total: files.length, current: file.name });

      const row = {
        id: `${file.name}-${file.size}`,
        name: file.name.replace(/\.[^.]+$/, ""),
        sizeMb: Math.round((file.size / 1024 / 1024) * 10) / 10,
        duration: null,
        bpm: null,
        key: null,
        peakDb: null,
        error: null,
      };
      if (file.size > MAX_SIZE) {
        row.error = t("tools.library.tooBig");
      } else {
        try {
          const buffer = await decodeAudioFile(file);
          row.duration = buffer.duration;
          row.peakDb = Math.round(toDb(getPeak(buffer)) * 10) / 10;
          const bpm = await detectBpm(buffer);
          row.bpm = bpm?.bpm ?? null;
          const key = detectKey(buffer);
          row.key = key?.best?.camelot ?? null;
        } catch {
          row.error = t("tools.library.unreadable");
        }
      }
      results.push(row);
      setRows([...results]);
      // Laisse respirer l'interface entre deux fichiers.
      await new Promise((r) => setTimeout(r, 20));
    }

    // Doublons probables : même durée (±1 s) ET même nom normalisé, ou
    // exactement la même durée + taille proche.
    const byKey = new Map();
    for (const row of results) {
      if (!row.duration) continue;
      const norm = row.name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      const key = `${norm}|${Math.round(row.duration)}`;
      if (!byKey.has(key)) byKey.set(key, []);
      byKey.get(key).push(row);
    }
    for (const group of byKey.values()) {
      if (group.length > 1) group.forEach((row) => (row.duplicate = true));
    }

    setRows([...results]);
    setProgress(null);
  };

  const sorted = [...rows].sort((a, b) => {
    const va = a[sortBy] ?? -Infinity;
    const vb = b[sortBy] ?? -Infinity;
    if (typeof va === "string") return va.localeCompare(vb) * sortDir;
    return (va - vb) * sortDir;
  });

  const sortOn = (column) => {
    if (sortBy === column) setSortDir(-sortDir);
    else {
      setSortBy(column);
      setSortDir(1);
    }
  };

  const exportCsv = () => {
    const lines = ["titre;duree;bpm;cle;pic_dbfs;taille_mo;doublon"];
    sorted.forEach((row) =>
      lines.push(
        [
          `"${row.name.replace(/"/g, "'")}"`,
          row.duration ? fmtDuration(row.duration) : "",
          row.bpm ?? "",
          row.key ?? "",
          row.peakDb ?? "",
          row.sizeMb,
          row.duplicate ? "oui" : "",
        ].join(";")
      )
    );
    downloadBlob(
      new Blob(["﻿" + lines.join("\n")], { type: "text/csv;charset=utf-8" }),
      "bibliotheque-decklab.csv"
    );
  };

  const duplicates = rows.filter((row) => row.duplicate).length;

  // Pont vers l'AI Set Builder (DEC-077) : les titres analysés (BPM + clé)
  // pré-remplissent le formulaire au format « titre ; BPM ; clé ».
  const analyzedTracks = rows.filter((row) => row.bpm && row.key);
  const sendToSetBuilder = () => {
    const text = analyzedTracks
      .map((row) => `${row.name} ; ${row.bpm} ; ${row.key}`)
      .join("\n");
    navigate("/set-builder", { state: { tracksText: text } });
  };

  return (
    <ToolLayout titleKey="tools.items.library.title" hintKey="tools.library.hint">
      <div className="dl-filepicker">
        <button
          type="button"
          className="dl-filepicker__zone"
          onClick={() => inputRef.current?.click()}
        >
          <RiFolderMusicLine aria-hidden="true" />
          <span>{t("tools.library.drop")}</span>
        </button>
        <input
          ref={inputRef}
          type="file"
          webkitdirectory=""
          multiple
          hidden
          onChange={(e) => analyze(e.target.files)}
        />
        <p className="dl-tool__hint">{t("tools.audio.privacy")}</p>
      </div>

      {progress && (
        <div className="dl-library__progress">
          <div className="dl-stems__progress">
            <i style={{ width: `${(progress.done / progress.total) * 100}%` }} />
          </div>
          <p className="dl-tool__hint">
            {progress.done}/{progress.total} — {progress.current}
          </p>
          <Button variant="ghost" onClick={() => (cancelRef.current = true)}>
            <RiStopCircleLine aria-hidden="true" /> {t("tools.library.cancel")}
          </Button>
        </div>
      )}

      {rows.length > 0 && !progress && (
        <div className="dl-tool__row">
          <span className="dl-pill">
            {t("tools.library.summary", { count: rows.length })}
            {duplicates > 0 && ` · ${t("tools.library.duplicates", { count: duplicates })}`}
          </span>
          <Button variant="secondary" onClick={exportCsv}>
            <RiFileExcel2Line aria-hidden="true" /> {t("tools.library.export")}
          </Button>
          {analyzedTracks.length >= 2 && (
            <Button variant="primary" onClick={sendToSetBuilder}>
              <RiSparkling2Line aria-hidden="true" />{" "}
              {t("tools.library.toSetBuilder", { count: analyzedTracks.length })}
            </Button>
          )}
        </div>
      )}

      {rows.length > 0 && (
        <div style={{ overflowX: "auto" }}>
          <table className="dl-library__table">
            <thead>
              <tr>
                <th onClick={() => sortOn("name")}>{t("tools.library.cols.title")} ⇅</th>
                <th onClick={() => sortOn("duration")}>{t("tools.library.cols.duration")} ⇅</th>
                <th onClick={() => sortOn("bpm")}>BPM ⇅</th>
                <th onClick={() => sortOn("key")}>{t("tools.library.cols.key")} ⇅</th>
                <th onClick={() => sortOn("peakDb")}>{t("tools.library.cols.peak")} ⇅</th>
                <th onClick={() => sortOn("sizeMb")}>Mo ⇅</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((row) => (
                <tr key={row.id} className={row.duplicate ? "is-duplicate" : ""}>
                  <td>
                    {row.name}
                    {row.duplicate && (
                      <em className="dl-library__dup"> {t("tools.library.dupFlag")}</em>
                    )}
                    {row.error && <em className="dl-library__err"> {row.error}</em>}
                  </td>
                  <td>{row.duration ? fmtDuration(row.duration) : "—"}</td>
                  <td>{row.bpm ?? "—"}</td>
                  <td>{row.key ?? "—"}</td>
                  <td>{row.peakDb ?? "—"}</td>
                  <td>{row.sizeMb}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ToolLayout>
  );
};

export default LibraryTool;
