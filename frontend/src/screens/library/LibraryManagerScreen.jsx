// screens/library/LibraryManagerScreen.jsx — MUSIC LIBRARY MANAGER
// (CLAUDE.md §4.3, version web). TOUT est exécuté en local dans le
// navigateur : lecture du dossier, tags ID3, empreintes de doublons,
// analyse BPM/clé — aucun fichier audio ne quitte la machine.
// Réservé aux offres DJ Plus / DJ Pro (fonctionnalité d'abonnement).
import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  RiFolderMusicLine,
  RiStopCircleLine,
  RiFileExcel2Line,
  RiPlayListLine,
  RiToolsLine,
  RiVipCrownLine,
} from "react-icons/ri";
import Button from "../../components/common/Button/Button";
import usePageTitle from "../../hooks/usePageTitle";
import { decodeAudioFile, downloadBlob } from "../../utils/audio";
import { detectBpm, detectKey } from "../../utils/analysis";
import { readAudioTags, quickHash, suggestFileName } from "../../utils/id3";
import "./LibraryManager.scss";

const AUDIO_RX = /\.(mp3|wav|flac|ogg|m4a|aac|aiff?)$/i;
const MAX_FILES = 2000; // passe rapide (tags + doublons)
const MAX_DEEP = 300; // analyse audio (BPM/clé) — décodage coûteux
const MAX_DECODE_SIZE = 40 * 1024 * 1024;

const fmtSize = (bytes) => {
  if (bytes > 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(2)} Go`;
  return `${Math.round(bytes / 1024 ** 2)} Mo`;
};
const fmtDuration = (seconds) => {
  const m = Math.floor(seconds / 60);
  return `${m}:${String(Math.round(seconds % 60)).padStart(2, "0")}`;
};

const TABS = ["files", "duplicates", "cleanup", "organize"];

const LibraryManagerScreen = () => {
  const { t } = useTranslation();
  usePageTitle("Music Library Manager");
  const { userInfo } = useSelector((state) => state.auth);
  const inputRef = useRef(null);
  const cancelRef = useRef(false);

  const [items, setItems] = useState([]);
  const [phase, setPhase] = useState("idle"); // idle | scanning | ready | deep
  const [progress, setProgress] = useState(null);
  const [tab, setTab] = useState("files");

  const isPaid =
    (userInfo?.subscription?.status === "active" &&
      ["dj_plus", "dj_pro"].includes(userInfo?.subscription?.plan)) ||
    ["moderateur", "admin", "superadmin"].includes(userInfo?.role);

  // ===== Passe 1 : scan rapide (tags + empreintes doublons), sans décodage =====
  const scan = async (fileList) => {
    const files = Array.from(fileList)
      .filter((f) => AUDIO_RX.test(f.name))
      .slice(0, MAX_FILES);
    if (!files.length) return;

    cancelRef.current = false;
    setPhase("scanning");
    setItems([]);
    const rows = [];

    for (let i = 0; i < files.length; i += 1) {
      if (cancelRef.current) break;
      const file = files[i];
      if (i % 10 === 0) {
        setProgress({ done: i, total: files.length, current: file.name });
        await new Promise((r) => setTimeout(r, 0)); // laisse respirer l'UI
      }
      const path = file.webkitRelativePath || file.name;
      const row = {
        id: `${path}-${file.size}`,
        file,
        path,
        folder: path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "",
        name: file.name,
        ext: (file.name.match(/\.[^.]+$/) || [""])[0].toLowerCase(),
        size: file.size,
        tags: null,
        hash: null,
        suggestedName: null,
        suspect: file.size < 100 * 1024 ? t("libman.suspects.tiny") : null,
        duration: null,
        bpm: null,
        key: null,
        corrupt: false,
        analyzed: false,
      };
      if (row.ext === ".mp3") {
        row.tags = await readAudioTags(file);
        row.suggestedName = suggestFileName(row.tags, file.name);
      }
      try {
        row.hash = await quickHash(file);
      } catch {
        /* empreinte indisponible : doublon par nom seulement */
      }
      rows.push(row);
    }

    // Doublons EXACTS (même empreinte) + doublons PROBABLES (même nom normalisé).
    const byHash = new Map();
    const byName = new Map();
    rows.forEach((row) => {
      if (row.hash) {
        if (!byHash.has(row.hash)) byHash.set(row.hash, []);
        byHash.get(row.hash).push(row);
      }
      const norm = row.name.toLowerCase().replace(/\.[^.]+$/, "").replace(/[^a-z0-9]+/g, " ").trim();
      if (!byName.has(norm)) byName.set(norm, []);
      byName.get(norm).push(row);
    });
    let group = 0;
    for (const list of byHash.values()) {
      if (list.length > 1) {
        group += 1;
        const groupId = group;
        list.forEach((row) => {
          row.dupExact = groupId;
        });
      }
    }
    for (const list of byName.values()) {
      if (list.length > 1 && !list.every((row) => row.dupExact)) {
        list.forEach((row) => {
          row.dupName = true;
        });
      }
    }

    setItems(rows);
    setProgress(null);
    setPhase("ready");
  };

  // ===== Passe 2 (optionnelle) : analyse audio BPM/clé/durée =====
  const deepAnalyze = async () => {
    const todo = items.filter((row) => !row.analyzed && row.size <= MAX_DECODE_SIZE).slice(0, MAX_DEEP);
    if (!todo.length) return;
    cancelRef.current = false;
    setPhase("deep");
    for (let i = 0; i < todo.length; i += 1) {
      if (cancelRef.current) break;
      const row = todo[i];
      setProgress({ done: i, total: todo.length, current: row.name });
      try {
        const buffer = await decodeAudioFile(row.file);
        row.duration = buffer.duration;
        row.bpm = (await detectBpm(buffer))?.bpm ?? null;
        row.key = detectKey(buffer)?.best?.camelot ?? null;
      } catch {
        row.corrupt = true; // illisible = fichier corrompu ou format exotique
      }
      row.analyzed = true;
      if (i % 3 === 0) setItems([...items]);
      await new Promise((r) => setTimeout(r, 15));
    }
    setItems([...items]);
    setProgress(null);
    setPhase("ready");
  };

  // ===== Statistiques dérivées =====
  const stats = useMemo(() => {
    const totalSize = items.reduce((sum, row) => sum + row.size, 0);
    const formats = {};
    items.forEach((row) => {
      formats[row.ext] = (formats[row.ext] || 0) + 1;
    });
    const exactGroups = new Map();
    items.forEach((row) => {
      if (row.dupExact) {
        if (!exactGroups.has(row.dupExact)) exactGroups.set(row.dupExact, []);
        exactGroups.get(row.dupExact).push(row);
      }
    });
    const wastedBytes = [...exactGroups.values()].reduce(
      (sum, list) => sum + list.slice(1).reduce((s, row) => s + row.size, 0),
      0
    );
    return {
      totalSize,
      formats,
      tagged: items.filter((row) => row.tags?.artist).length,
      exactDupGroups: exactGroups,
      dupNames: items.filter((row) => row.dupName).length,
      wastedBytes,
      suspects: items.filter((row) => row.suspect || row.corrupt).length,
      renames: items.filter((row) => row.suggestedName).length,
    };
  }, [items]);

  // ===== Exports (tout est généré localement) =====
  const exportCsv = () => {
    const lines = ["chemin;artiste;titre;album;bpm;cle;duree;taille_mo;doublon_exact;doublon_nom;suspect"];
    items.forEach((row) =>
      lines.push(
        [
          `"${row.path.replace(/"/g, "'")}"`,
          `"${(row.tags?.artist || "").replace(/"/g, "'")}"`,
          `"${(row.tags?.title || "").replace(/"/g, "'")}"`,
          `"${(row.tags?.album || "").replace(/"/g, "'")}"`,
          row.bpm ?? row.tags?.bpm ?? "",
          row.key ?? row.tags?.key ?? "",
          row.duration ? fmtDuration(row.duration) : "",
          (row.size / 1024 / 1024).toFixed(1),
          row.dupExact ? `groupe ${row.dupExact}` : "",
          row.dupName ? "oui" : "",
          row.corrupt ? "illisible" : row.suspect || "",
        ].join(";")
      )
    );
    downloadBlob(new Blob(["﻿" + lines.join("\n")], { type: "text/csv;charset=utf-8" }), "decklab-bibliotheque.csv");
  };

  const exportRenameScript = () => {
    const lines = [
      "@echo off",
      "chcp 65001 >nul",
      "rem Script de renommage DeckLab — à exécuter DEPUIS le dossier racine de votre musique.",
      "rem Vérifiez chaque ligne avant exécution. Rien n'a été modifié automatiquement.",
    ];
    items
      .filter((row) => row.suggestedName)
      .forEach((row) => lines.push(`ren "${row.path.replace(/\//g, "\\")}" "${row.suggestedName}"`));
    downloadBlob(new Blob([lines.join("\r\n")], { type: "text/plain;charset=utf-8" }), "decklab-renommage.bat");
  };

  const exportPlaylist = () => {
    const lines = ["#EXTM3U"];
    items.forEach((row) => {
      const label = row.tags?.artist ? `${row.tags.artist} - ${row.tags.title || row.name}` : row.name;
      lines.push(`#EXTINF:${row.duration ? Math.round(row.duration) : -1},${label}`);
      lines.push(row.path);
    });
    downloadBlob(new Blob([lines.join("\n")], { type: "audio/x-mpegurl" }), "decklab-bibliotheque.m3u8");
  };

  // ===== Portes d'accès =====
  if (!userInfo) {
    return (
      <div className="dl-libman container">
        <Gate t={t}>
          <p className="dl-auth__success">
            {t("booking.loginGate")} <Link to="/login">{t("auth.header.login")}</Link>
          </p>
        </Gate>
      </div>
    );
  }
  if (!isPaid) {
    return (
      <div className="dl-libman container">
        <Gate t={t}>
          <p className="dl-pill dl-pill--violet" style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>
            <RiVipCrownLine aria-hidden="true" /> {t("libman.paidOnly")}
          </p>
          <div className="dl-tool__row">
            <Button variant="primary" to="/pricing">{t("community.seePlans")}</Button>
            <Button variant="secondary" to="/features/library">{t("pricing.teaser.more")}</Button>
          </div>
        </Gate>
      </div>
    );
  }

  const dupGroups = [...stats.exactDupGroups.entries()];

  return (
    <div className="dl-libman container">
      <header className="dl-libman__head">
        <h1>
          <RiFolderMusicLine aria-hidden="true" /> Music Library Manager
        </h1>
        <p>{t("libman.subtitle")}</p>
        <p className="dl-pill dl-pill--ok">🔒 {t("libman.localBadge")}</p>
      </header>

      {/* ===== Sélecteur de dossier ===== */}
      <div className="dl-filepicker">
        <button type="button" className="dl-filepicker__zone" onClick={() => inputRef.current?.click()}>
          <RiFolderMusicLine aria-hidden="true" />
          <span>{items.length ? t("libman.pickAgain") : t("libman.pick")}</span>
        </button>
        <input ref={inputRef} type="file" webkitdirectory="" multiple hidden onChange={(e) => scan(e.target.files)} />
        <p className="dl-tool__hint">{t("libman.pickHint", { max: MAX_FILES })}</p>
      </div>

      {progress && (
        <div className="dl-libman__progress">
          <div className="dl-libman__bar">
            <i style={{ width: `${(progress.done / progress.total) * 100}%` }} />
          </div>
          <p className="dl-tool__hint">
            {phase === "deep" ? t("libman.deepRunning") : t("libman.scanning")} — {progress.done}/{progress.total} · {progress.current}
          </p>
          <Button variant="ghost" onClick={() => (cancelRef.current = true)}>
            <RiStopCircleLine aria-hidden="true" /> {t("tools.library.cancel")}
          </Button>
        </div>
      )}

      {items.length > 0 && !progress && (
        <>
          {/* ===== Tableau de bord ===== */}
          <div className="dl-stat-grid" style={{ marginTop: 22 }}>
            <div className="dl-stat"><span className="dl-stat__label">{t("libman.stats.files")}</span><span className="dl-stat__value">{items.length}</span><span className="dl-stat__sub">{fmtSize(stats.totalSize)} · {Object.entries(stats.formats).map(([ext, n]) => `${n} ${ext.slice(1)}`).join(" · ")}</span></div>
            <div className="dl-stat"><span className="dl-stat__label">{t("libman.stats.tagged")}</span><span className="dl-stat__value">{Math.round((stats.tagged / items.length) * 100)}%</span><span className="dl-stat__sub">{t("libman.stats.taggedSub", { count: stats.tagged })}</span></div>
            <div className="dl-stat"><span className="dl-stat__label">{t("libman.stats.dups")}</span><span className={`dl-stat__value${stats.exactDupGroups.size ? " is-alert" : ""}`}>{stats.exactDupGroups.size}</span><span className="dl-stat__sub">{t("libman.stats.dupsSub", { size: fmtSize(stats.wastedBytes) })}</span></div>
            <div className="dl-stat"><span className="dl-stat__label">{t("libman.stats.suspects")}</span><span className={`dl-stat__value${stats.suspects ? " is-alert" : ""}`}>{stats.suspects}</span><span className="dl-stat__sub">{t("libman.stats.suspectsSub")}</span></div>
          </div>

          {/* ===== Actions ===== */}
          <div className="dl-tool__row" style={{ marginTop: 18 }}>
            <Button variant="primary" onClick={deepAnalyze} disabled={items.every((row) => row.analyzed)}>
              <RiToolsLine aria-hidden="true" /> {t("libman.deepButton", { max: MAX_DEEP })}
            </Button>
            <Button variant="secondary" onClick={exportCsv}><RiFileExcel2Line aria-hidden="true" /> {t("libman.exportCsv")}</Button>
            <Button variant="secondary" onClick={exportPlaylist}><RiPlayListLine aria-hidden="true" /> {t("libman.exportM3u")}</Button>
            {stats.renames > 0 && (
              <Button variant="ghost" onClick={exportRenameScript}>{t("libman.exportBat", { count: stats.renames })}</Button>
            )}
          </div>

          {/* ===== Onglets ===== */}
          <div className="dl-profile__tabs" style={{ marginTop: 24 }}>
            {TABS.map((key) => (
              <button key={key} type="button" className={`dl-blog__filter${tab === key ? " is-active" : ""}`} onClick={() => setTab(key)}>
                {t(`libman.tabs.${key}`)}
                {key === "duplicates" && stats.exactDupGroups.size > 0 && ` (${stats.exactDupGroups.size})`}
                {key === "cleanup" && stats.suspects > 0 && ` (${stats.suspects})`}
                {key === "organize" && stats.renames > 0 && ` (${stats.renames})`}
              </button>
            ))}
          </div>

          {tab === "files" && (
            <div className="dl-admin-page__table-wrap">
              <table>
                <thead>
                  <tr><th>{t("libman.cols.file")}</th><th>{t("libman.cols.artist")}</th><th>{t("libman.cols.title")}</th><th>BPM</th><th>{t("tools.library.cols.key")}</th><th>{t("tools.library.cols.duration")}</th><th>Mo</th></tr>
                </thead>
                <tbody>
                  {items.slice(0, 500).map((row) => (
                    <tr key={row.id}>
                      <td title={row.path}>{row.name}{row.corrupt && <em className="dl-libman__flag"> ⚠ {t("libman.corrupt")}</em>}</td>
                      <td>{row.tags?.artist || "—"}</td>
                      <td>{row.tags?.title || "—"}</td>
                      <td>{row.bpm ?? row.tags?.bpm ?? "—"}</td>
                      <td>{row.key ?? row.tags?.key ?? "—"}</td>
                      <td>{row.duration ? fmtDuration(row.duration) : "—"}</td>
                      <td>{(row.size / 1024 / 1024).toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {items.length > 500 && <p className="dl-tool__hint" style={{ padding: 12 }}>{t("libman.truncated", { count: items.length - 500 })}</p>}
            </div>
          )}

          {tab === "duplicates" && (
            <div className="dl-libman__groups">
              {dupGroups.length === 0 && stats.dupNames === 0 && <p className="dl-auth__success">{t("libman.noDups")}</p>}
              {dupGroups.map(([groupId, list]) => (
                <div key={groupId} className="dl-libman__group">
                  <strong>💿 {t("libman.dupGroup", { count: list.length, size: fmtSize(list[0].size) })}</strong>
                  {list.map((row) => (<div key={row.id} className="dl-libman__dup-row"><span>{row.path}</span></div>))}
                  <p className="dl-tool__hint">{t("libman.dupAdvice", { size: fmtSize(list.slice(1).reduce((s, r) => s + r.size, 0)) })}</p>
                </div>
              ))}
              {stats.dupNames > 0 && (
                <div className="dl-libman__group">
                  <strong>❓ {t("libman.nameDups", { count: stats.dupNames })}</strong>
                  {items.filter((row) => row.dupName).slice(0, 60).map((row) => (
                    <div key={row.id} className="dl-libman__dup-row"><span>{row.path}</span></div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "cleanup" && (
            <div className="dl-libman__groups">
              {stats.suspects === 0 && <p className="dl-auth__success">{t("libman.noSuspects")}</p>}
              {items.filter((row) => row.suspect || row.corrupt).map((row) => (
                <div key={row.id} className="dl-libman__dup-row">
                  <span>{row.path}</span>
                  <em className="dl-libman__flag">{row.corrupt ? t("libman.corrupt") : row.suspect}</em>
                </div>
              ))}
              {items.some((row) => !row.analyzed) && <p className="dl-tool__hint">{t("libman.cleanupHint")}</p>}
            </div>
          )}

          {tab === "organize" && (
            <div className="dl-libman__groups">
              <p className="dl-tool__hint">{t("libman.organizeHint")}</p>
              {stats.renames === 0 && <p className="dl-auth__success">{t("libman.noRenames")}</p>}
              {items.filter((row) => row.suggestedName).slice(0, 200).map((row) => (
                <div key={row.id} className="dl-libman__rename">
                  <span className="is-old">{row.name}</span>
                  <span aria-hidden="true">→</span>
                  <span className="is-new">{row.suggestedName}</span>
                </div>
              ))}
              {stats.renames > 0 && (
                <Button variant="secondary" onClick={exportRenameScript}>{t("libman.exportBat", { count: stats.renames })}</Button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

// En-tête commun des états « porte » (connexion / offre requise).
const Gate = ({ t, children }) => (
  <div className="dl-libman__gate">
    <h1><RiFolderMusicLine aria-hidden="true" /> Music Library Manager</h1>
    <p>{t("libman.subtitle")}</p>
    <ul className="dl-feature__checklist" style={{ margin: "14px 0" }}>
      {[1, 2, 3, 4].map((n) => (<li key={n}>✓ {t(`libman.gate.f${n}`)}</li>))}
    </ul>
    {children}
  </div>
);

export default LibraryManagerScreen;
