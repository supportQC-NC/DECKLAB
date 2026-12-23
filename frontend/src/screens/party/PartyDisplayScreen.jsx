// screens/party/PartyDisplayScreen.jsx — écran de SALLE (DEC-055) : page
// publique plein écran à diffuser sur les écrans/projecteurs du club.
// QR géant + code + top des demandes en direct. Hors layout, pensée TV :
// gros caractères, écran maintenu allumé, bouton plein écran discret.
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { RiFullscreenLine, RiFullscreenExitLine, RiArrowUpLine } from "react-icons/ri";
import { useGetPartyQuery } from "../../slices/partyApiSlice";
import QrCode from "../../components/common/QrCode/QrCode";
import useSse from "../../hooks/useSse";
import "./Party.scss";

const PartyDisplayScreen = () => {
  const { t } = useTranslation();
  const { code } = useParams();
  // Temps réel SSE (IDEA-021) ; polling long en secours.
  const { data, error, refetch } = useGetPartyQuery({ code }, { pollingInterval: 30000 });
  useSse(`/api/party/${code}/stream`, refetch, Boolean(data));
  const [isFullscreen, setIsFullscreen] = useState(false);
  const wakeLockRef = useRef(null);

  // Écran maintenu allumé (diffusion continue en soirée).
  useEffect(() => {
    const request = () => {
      if (navigator.wakeLock && document.visibilityState === "visible") {
        navigator.wakeLock
          .request("screen")
          .then((lock) => {
            wakeLockRef.current = lock;
          })
          .catch(() => {});
      }
    };
    request();
    document.addEventListener("visibilitychange", request);
    return () => {
      document.removeEventListener("visibilitychange", request);
      wakeLockRef.current?.release().catch(() => {});
    };
  }, []);

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen().catch(() => {});
  };

  if (error || (data && !data.party)) {
    return (
      <div className="dl-partydisplay">
        <p className="dl-party__info">{t("party.notFound")}</p>
      </div>
    );
  }
  if (!data) return <div className="dl-partydisplay" />;

  const { party, requests } = data;
  const url = `${window.location.origin}/p/${party.code}`;
  const top = requests.filter((r) => r.status === "pending").slice(0, 8);

  return (
    <div className="dl-partydisplay">
      <button
        type="button"
        className="dl-partydisplay__fs"
        onClick={toggleFullscreen}
        aria-label={t("tools.settimer.fullscreen")}
      >
        {isFullscreen ? <RiFullscreenExitLine /> : <RiFullscreenLine />}
      </button>

      {/* ===== Colonne scan : QR géant + code ===== */}
      <section className="dl-partydisplay__scan">
        <span className="dl-party__logo">Deck<em>Lab</em></span>
        <h1>{party.name}</h1>
        <QrCode value={url} size={Math.min(420, window.innerWidth * 0.55)} />
        <strong className="dl-partydisplay__code">{party.code}</strong>
        <span className="dl-partydisplay__url">{url.replace(/^https?:\/\//, "")}</span>
        <p className="dl-partydisplay__hint">
          {party.status === "open" && party.requestsEnabled
            ? t("party.display.scan")
            : t("party.closed")}
        </p>
      </section>

      {/* ===== Colonne file : top des demandes ===== */}
      <section className="dl-partydisplay__queue">
        <h2>{t("party.display.top")}</h2>
        {top.length === 0 && <p className="dl-party__info">{t("party.empty")}</p>}
        {top.map((request, index) => (
          <article
            key={request._id}
            className={`dl-partydisplay__item${index === 0 ? " is-first" : ""}`}
          >
            <span className="dl-partydisplay__rank">{index + 1}</span>
            <div className="dl-partydisplay__body">
              <strong>{request.title}</strong>
              {request.artist && <span>{request.artist}</span>}
            </div>
            <span className="dl-partydisplay__votes">
              <RiArrowUpLine aria-hidden="true" /> {request.votes}
            </span>
          </article>
        ))}
      </section>
    </div>
  );
};

export default PartyDisplayScreen;
