// screens/tools/ToolsScreen.jsx — hub DJ Tools (DEC-021, redesign DEC-032,
// 7 outils ajoutés DEC-033) : 18 outils + passerelle AI Set Builder, groupés
// par catégorie, cartes enrichies (pastille d'icône, badges, flèche au survol).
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

const ToolsScreen = () => {
  const { t } = useTranslation();

  return (
    <div className="dl-tools container">
      <SectionTitle
        eyebrow={t("tools.eyebrow")}
        title={t("tools.title")}
        desc={t("tools.desc")}
      />

      {GROUPS.map(({ key, tools }) => (
        <section key={key} className="dl-tools__group">
          <h2 className="dl-tools__group-title">
            {t(`tools.groups.${key}`)}
            <span className="dl-tools__group-count">
              {tools.length.toString().padStart(2, "0")}
            </span>
          </h2>

          <div className="dl-tools__grid">
            {tools.map(({ to, key: toolKey, Icon, badges }) => (
              <Link key={toolKey} to={to} className="dl-tools__card">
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
                  <RiArrowRightLine
                    className="dl-tools__arrow"
                    aria-hidden="true"
                  />
                </footer>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};

export default ToolsScreen;
