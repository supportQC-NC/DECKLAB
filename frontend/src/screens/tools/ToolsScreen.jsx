// screens/tools/ToolsScreen.jsx — hub DJ Tools (DEC-021, redesign DEC-032,
// 7 outils ajoutés DEC-033, favoris/récents IDEA-046) : outils groupés par
// catégorie, étoile de favori et section « Favoris & récents » en tête
// (mémorisés sur l'appareil — localStorage).
import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  RiFingerprint2Line,
  RiPulseLine,
  RiDonutChartLine,
  RiSpeedUpLine,
  RiTimer2Line,
  RiRhythmLine,
  RiFileMusicLine,
  RiScissorsCutLine,
  RiEqualizer2Line,
  RiVolumeUpLine,
  RiSplitCellsHorizontal,
  RiPlayListLine,
  RiMagicLine,
  RiSparkling2Line,
  RiArrowRightLine,
  RiKey2Line,
  RiExchangeLine,
  RiSoundModuleLine,
  RiFileList3Line,
  RiTimerFlashLine,
  RiMoneyEuroCircleLine,
  RiQrCodeLine,
  RiDashboard3Line,
  RiFolderMusicLine,
} from "react-icons/ri";
import SectionTitle from "../../components/common/SectionTitle/SectionTitle";
import "./Tools.scss";

// badges : local = traitement navigateur (confidentialité), ai = IA serveur,
// auth = réservé aux connectés.
const GROUPS = [
  {
    key: "rhythm",
    tools: [
      { to: "/tools/tap-bpm", key: "tapbpm", Icon: RiFingerprint2Line, badges: ["local"] },
      { to: "/tools/bpm-detect", key: "bpmdetect", Icon: RiPulseLine, badges: ["local"] },
      { to: "/tools/pitch", key: "pitch", Icon: RiSpeedUpLine, badges: ["local"] },
      { to: "/tools/bars", key: "bars", Icon: RiTimer2Line, badges: ["local"] },
      { to: "/tools/metronome", key: "metronome", Icon: RiRhythmLine, badges: ["local"] },
    ],
  },
  {
    key: "harmony",
    tools: [
      { to: "/tools/camelot", key: "camelot", Icon: RiDonutChartLine, badges: ["local"] },
      { to: "/tools/key-detect", key: "keydetect", Icon: RiKey2Line, badges: ["local"] },
      { to: "/tools/keys", key: "keys", Icon: RiExchangeLine, badges: ["local"] },
    ],
  },
  {
    key: "audio",
    tools: [
      { to: "/tools/converter", key: "converter", Icon: RiFileMusicLine, badges: ["local"] },
      { to: "/tools/sampler", key: "sampler", Icon: RiScissorsCutLine, badges: ["local"] },
      { to: "/tools/normalize", key: "normalize", Icon: RiEqualizer2Line, badges: ["local"] },
      { to: "/tools/loudness", key: "loudness", Icon: RiVolumeUpLine, badges: ["local"] },
      { to: "/tools/stems", key: "stems", Icon: RiSplitCellsHorizontal, badges: ["ai", "auth"] },
      { to: "/mix-analyzer", key: "mixanalyzer", Icon: RiSoundModuleLine, badges: ["ai", "auth"] },
      { to: "/tools/library", key: "library", Icon: RiFolderMusicLine, badges: ["local"] },
    ],
  },
  {
    key: "prep",
    tools: [
      { to: "/tools/playlists", key: "playlists", Icon: RiPlayListLine, badges: ["local"] },
      { to: "/tools/tracklist", key: "tracklist", Icon: RiFileList3Line, badges: ["local"] },
      { to: "/tools/routines", key: "routines", Icon: RiMagicLine, badges: ["local"] },
      { to: "/tools/settimer", key: "settimer", Icon: RiTimerFlashLine, badges: ["local"] },
      { to: "/tools/fee", key: "fee", Icon: RiMoneyEuroCircleLine, badges: ["local"] },
      { to: "/set-builder", key: "setbuilder", Icon: RiSparkling2Line, badges: ["ai", "auth"] },
      { to: "/party", key: "party", Icon: RiQrCodeLine, badges: ["auth"] },
      { to: "/booth", key: "booth", Icon: RiDashboard3Line, badges: ["auth"] },
    ],
  },
];

// Favoris et récents mémorisés sur l'appareil (IDEA-046).
const FAV_KEY = "dl-tools-favs";
const RECENT_KEY = "dl-tools-recent";
const readList = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};
const ALL_TOOLS = GROUPS.flatMap((g) => g.tools);

const ToolsScreen = () => {
  const { t } = useTranslation();
  const [favs, setFavs] = useState(() => readList(FAV_KEY));
  const recents = readList(RECENT_KEY);

  const toggleFav = (e, toolKey) => {
    e.preventDefault(); // n'ouvre pas l'outil
    const next = favs.includes(toolKey)
      ? favs.filter((k) => k !== toolKey)
      : [...favs, toolKey].slice(-12);
    setFavs(next);
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify(next));
    } catch {
      // stockage indisponible
    }
  };

  const recordRecent = (toolKey) => {
    try {
      const next = [toolKey, ...recents.filter((k) => k !== toolKey)].slice(0, 6);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // stockage indisponible
    }
  };

  // Section de tête : favoris puis récents non favoris.
  const pinned = [
    ...favs.map((k) => ALL_TOOLS.find((tool) => tool.key === k)),
    ...recents
      .filter((k) => !favs.includes(k))
      .map((k) => ALL_TOOLS.find((tool) => tool.key === k)),
  ].filter(Boolean);

  const renderCard = ({ to, key: toolKey, Icon, badges }) => (
    <Link
      key={toolKey}
      to={to}
      className="dl-tools__card"
      onClick={() => recordRecent(toolKey)}
    >
      <button
        type="button"
        className={`dl-tools__fav${favs.includes(toolKey) ? " is-on" : ""}`}
        title={t("tools.fav")}
        aria-label={t("tools.fav")}
        onClick={(e) => toggleFav(e, toolKey)}
      >
        {favs.includes(toolKey) ? "★" : "☆"}
      </button>
      <span className="dl-tools__icon" aria-hidden="true">
        <Icon />
      </span>
      <div className="dl-tools__body">
        <h3>{t(`tools.items.${toolKey}.title`)}</h3>
        <p>{t(`tools.items.${toolKey}.desc`)}</p>
      </div>
      <footer className="dl-tools__meta">
        {badges.map((b) => (
          <span key={b} className={`dl-tools__chip dl-tools__chip--${b}`}>
            {t(`tools.badges.${b}`)}
          </span>
        ))}
        <RiArrowRightLine className="dl-tools__arrow" aria-hidden="true" />
      </footer>
    </Link>
  );

  return (
    <div className="dl-tools container">
      <SectionTitle
        eyebrow={t("tools.eyebrow")}
        title={t("tools.title")}
        desc={t("tools.desc")}
      />

      {/* ===== Favoris & récents (IDEA-046) ===== */}
      {pinned.length > 0 && (
        <section className="dl-tools__group">
          <h2 className="dl-tools__group-title">
            ★ {t("tools.pinned")}
            <span className="dl-tools__group-count">
              {pinned.length.toString().padStart(2, "0")}
            </span>
          </h2>
          <div className="dl-tools__grid">{pinned.map(renderCard)}</div>
        </section>
      )}

      {GROUPS.map(({ key, tools }) => (
        <section key={key} className="dl-tools__group">
          <h2 className="dl-tools__group-title">
            {t(`tools.groups.${key}`)}
            <span className="dl-tools__group-count">
              {tools.length.toString().padStart(2, "0")}
            </span>
          </h2>

          <div className="dl-tools__grid">{tools.map(renderCard)}</div>
        </section>
      ))}
    </div>
  );
};

export default ToolsScreen;
