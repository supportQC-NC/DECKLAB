// components/common/ShareBar/ShareBar.jsx — partage social d'une page
// (blog « média DeckLab »). Aucune dépendance : URLs d'intention officielles
// (Facebook, X, WhatsApp, LinkedIn, Telegram), partage natif sur mobile
// (navigator.share) et copie du lien. Les cartes riches viennent des balises
// Open Graph déjà injectées côté serveur (seoService).
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  RiFacebookCircleFill,
  RiTwitterXFill,
  RiWhatsappFill,
  RiLinkedinBoxFill,
  RiTelegramFill,
  RiLinkM,
  RiShareForwardLine,
} from "react-icons/ri";
import "./ShareBar.scss";

const ShareBar = ({ title, label }) => {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const url = typeof window !== "undefined" ? window.location.href : "";
  const eUrl = encodeURIComponent(url);
  const eTitle = encodeURIComponent(title || "DeckLab");

  const networks = [
    {
      key: "facebook",
      Icon: RiFacebookCircleFill,
      href: `https://www.facebook.com/sharer/sharer.php?u=${eUrl}`,
    },
    {
      key: "x",
      Icon: RiTwitterXFill,
      href: `https://twitter.com/intent/tweet?url=${eUrl}&text=${eTitle}`,
    },
    {
      key: "whatsapp",
      Icon: RiWhatsappFill,
      href: `https://wa.me/?text=${eTitle}%20${eUrl}`,
    },
    {
      key: "linkedin",
      Icon: RiLinkedinBoxFill,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${eUrl}`,
    },
    {
      key: "telegram",
      Icon: RiTelegramFill,
      href: `https://t.me/share/url?url=${eUrl}&text=${eTitle}`,
    },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // presse-papiers indisponible : rien à casser
    }
  };

  const nativeShare = () => {
    navigator.share({ title: title || "DeckLab", url }).catch(() => {});
  };

  return (
    <div className="dl-share" role="group" aria-label={t("share.label")}>
      {label !== false && <span className="dl-share__label">{t("share.label")}</span>}
      {typeof navigator !== "undefined" && typeof navigator.share === "function" && (
        <button
          type="button"
          className="dl-share__btn dl-share__btn--native"
          onClick={nativeShare}
          aria-label={t("share.native")}
          title={t("share.native")}
        >
          <RiShareForwardLine aria-hidden="true" />
        </button>
      )}
      {networks.map(({ key, Icon, href }) => (
        <a
          key={key}
          className={`dl-share__btn dl-share__btn--${key}`}
          href={href}
          target="_blank"
          rel="noreferrer noopener"
          aria-label={t(`share.on`, { network: t(`share.networks.${key}`) })}
          title={t(`share.on`, { network: t(`share.networks.${key}`) })}
        >
          <Icon aria-hidden="true" />
        </a>
      ))}
      <button
        type="button"
        className={`dl-share__btn dl-share__btn--copy${copied ? " is-ok" : ""}`}
        onClick={copy}
        aria-label={t("share.copy")}
        title={t("share.copy")}
      >
        <RiLinkM aria-hidden="true" />
      </button>
      <span className="dl-share__feedback" role="status">
        {copied ? t("share.copied") : ""}
      </span>
    </div>
  );
};

export default ShareBar;
