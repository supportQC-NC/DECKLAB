// components/common/MixEmbed/MixEmbed.jsx — lecteur intégré pour les mix :
// SoundCloud, Mixcloud et YouTube se jouent directement sur l'interface
// (widgets publics officiels, aucune clé API). Autre lien : repli sur l'ancre.
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { RiPlayCircleLine, RiExternalLinkLine } from "react-icons/ri";
import "./MixEmbed.scss";

// Convertit une URL publique en URL d'intégration (null si non supportée).
export const toMixEmbed = (url) => {
  const clean = String(url || "").trim();
  if (/^https?:\/\/(www\.)?(soundcloud\.com|on\.soundcloud\.com)\//.test(clean)) {
    return {
      kind: "soundcloud",
      src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(clean)}&color=%238b2ff5&auto_play=false&show_user=true`,
      height: 166,
    };
  }
  const mixcloud = clean.match(/^https?:\/\/(?:www\.)?mixcloud\.com(\/[^?#]+)/);
  if (mixcloud) {
    return {
      kind: "mixcloud",
      src: `https://www.mixcloud.com/widget/iframe/?feed=${encodeURIComponent(mixcloud[1])}&hide_cover=1&light=0`,
      height: 120,
    };
  }
  const youtube = clean.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{6,})/);
  if (youtube) {
    return {
      kind: "youtube",
      src: `https://www.youtube.com/embed/${youtube[1]}`,
      height: 240,
    };
  }
  return null;
};

// Affiche un bouton « Écouter » qui déplie le lecteur (iframe chargée à la
// demande — pas de dizaines de widgets au chargement de la page).
const MixEmbed = ({ url, autoOpen = false }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(autoOpen);
  const embed = toMixEmbed(url);

  if (!embed) {
    return (
      <a className="dl-mixembed__link" href={url} target="_blank" rel="noreferrer noopener">
        <RiExternalLinkLine aria-hidden="true" /> {t("contest.listen")}
      </a>
    );
  }

  return (
    <div className="dl-mixembed">
      {!open ? (
        <button type="button" className="dl-mixembed__play" onClick={() => setOpen(true)}>
          <RiPlayCircleLine aria-hidden="true" /> {t("contest.listen")}
        </button>
      ) : (
        <div className="dl-mixembed__frame" style={{ height: embed.height }}>
          <iframe
            title="Lecteur de mix"
            src={embed.src}
            allow="autoplay; encrypted-media"
            allowFullScreen
            loading="lazy"
          />
        </div>
      )}
      <a className="dl-mixembed__link" href={url} target="_blank" rel="noreferrer noopener">
        <RiExternalLinkLine aria-hidden="true" /> {t("mixembed.openExternal")}
      </a>
    </div>
  );
};

export default MixEmbed;
