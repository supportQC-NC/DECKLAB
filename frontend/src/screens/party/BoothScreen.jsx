// screens/party/BoothScreen.jsx — Mode cabine (DEC-045) : l'écran du set.
// Minuteur géant + file Live Requests en direct + notes rapides, plein écran,
// écran maintenu allumé (Wake Lock). Pensé tablette/téléphone posé en cabine.
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  RiFullscreenLine,
  RiFullscreenExitLine,
  RiCheckLine,
  RiCloseLine,
  RiTvLine,
} from "react-icons/ri";
import QrCode from "../../components/common/QrCode/QrCode";
import useSse from "../../hooks/useSse";
import {
  useGetMyPartiesQuery,
  useGetPartyAsHostQuery,
  useUpdatePartyRequestMutation,
} from "../../slices/partyApiSlice";
import Button from "../../components/common/Button/Button";
import "./Party.scss";
import "./Booth.scss";

const NOTES_KEY = "dl-booth-notes";
const PRESETS = [30, 60, 90, 120];

const fmt = (seconds) => {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(sec).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
};

const BoothScreen = () => {
  const { t } = useTranslation();
  const wrapRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // ===== Minuteur compact =====
  const [minutes, setMinutes] = useState(60);
  const [remaining, setRemaining] = useState(60 * 60);
  const [running, setRunning] = useState(false);
  const endAtRef = useRef(null);
  const wakeLockRef = useRef(null);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      const left = (endAtRef.current - Date.now()) / 1000;
      setRemaining(Math.max(0, left));
      if (left <= 0) setRunning(false);
    }, 500);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    const release = () => {
      wakeLockRef.current?.release().catch(() => {});
      wakeLockRef.current = null;
    };
    if (running && navigator.wakeLock) {
      navigator.wakeLock.request("screen").then((lock) => {
        wakeLockRef.current = lock;
      }).catch(() => {});
    } else {
      release();
    }
    return release;
  }, [running]);

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const start = () => {
    const base = remaining > 0 && remaining < minutes * 60 ? remaining : minutes * 60;
    endAtRef.current = Date.now() + base * 1000;
    setRemaining(base);
    setRunning(true);
  };

  // ===== Live Requests (soirée active) =====
  const { data: parties } = useGetMyPartiesQuery();
  const activeParty = (parties || []).find((p) => p.status === "open");
  // Temps réel SSE (IDEA-021) ; polling long en secours.
  const { data: partyData, refetch: refetchParty } = useGetPartyAsHostQuery(
    activeParty?._id,
    {
      skip: !activeParty,
      pollingInterval: 30000,
    }
  );
  useSse(
    activeParty ? `/api/party/${activeParty.code}/stream` : null,
    refetchParty,
    Boolean(activeParty)
  );
  const [updateRequest] = useUpdatePartyRequestMutation();
  const pending = (partyData?.requests || []).filter((r) => r.status === "pending");

  // ===== Notes rapides (localStorage) =====
  const [notes, setNotes] = useState(() => {
    try {
      return localStorage.getItem(NOTES_KEY) || "";
    } catch {
      return "";
    }
  });
  const saveNotes = (value) => {
    setNotes(value);
    try {
      localStorage.setItem(NOTES_KEY, value);
    } catch {
      // stockage indisponible
    }
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else wrapRef.current?.requestFullscreen().catch(() => {});
  };

  const warning = remaining <= 300 && remaining > 0;

  return (
    <div className="dl-booth-page container">
      <div className="dl-booth" ref={wrapRef}>
        <header className="dl-booth__bar">
          <span className="dl-booth__brand">Deck<em>Lab</em> · {t("booth.title")}</span>
          <button type="button" className="dl-pill" onClick={toggleFullscreen}>
            {isFullscreen ? <RiFullscreenExitLine /> : <RiFullscreenLine />}{" "}
            {isFullscreen ? t("tools.settimer.exitFullscreen") : t("tools.settimer.fullscreen")}
          </button>
        </header>

        <div className="dl-booth__grid">
          {/* ===== Minuteur ===== */}
          <section className="dl-booth__panel dl-booth__timer">
            <h2>{t("booth.timer")}</h2>
            <div className={`dl-booth__clock${warning ? " is-warning" : ""}`}>
              {fmt(remaining)}
            </div>
            <div className="dl-booth__presets">
              {PRESETS.map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`dl-pill${m === minutes ? " dl-pill--ok" : ""}`}
                  onClick={() => {
                    setMinutes(m);
                    setRunning(false);
                    setRemaining(m * 60);
                  }}
                >
                  {m}′
                </button>
              ))}
            </div>
            <div className="dl-tool__row" style={{ justifyContent: "center" }}>
              {!running ? (
                <Button variant="primary" onClick={start}>
                  {t("tools.settimer.start")}
                </Button>
              ) : (
                <Button variant="secondary" onClick={() => setRunning(false)}>
                  {t("tools.settimer.pause")}
                </Button>
              )}
              <Button
                variant="ghost"
                onClick={() => {
                  setRunning(false);
                  setRemaining(minutes * 60);
                }}
              >
                {t("tools.settimer.reset")}
              </Button>
            </div>
          </section>

          {/* ===== Demandes du public ===== */}
          <section className="dl-booth__panel dl-booth__requests">
            <h2>{t("booth.requests")}</h2>
            {!activeParty && (
              <p className="dl-tool__hint">
                {t("booth.noParty")}{" "}
                <Button variant="secondary" to="/party">
                  {t("party.host.create")}
                </Button>
              </p>
            )}
            {activeParty && (
              <>
                {/* QR scannable depuis la cabine + lien écran de salle (DEC-055) */}
                <div className="dl-booth__qr-row">
                  <QrCode
                    value={`${window.location.origin}/p/${activeParty.code}`}
                    size={110}
                  />
                  <div className="dl-booth__qr-side">
                    <p className="dl-booth__code">
                      {t("booth.code")} : <strong>{activeParty.code}</strong>
                    </p>
                    <button
                      type="button"
                      className="dl-pill"
                      onClick={() =>
                        window.open(`/p/${activeParty.code}/screen`, "_blank")
                      }
                    >
                      <RiTvLine aria-hidden="true" /> {t("party.host.display")}
                    </button>
                  </div>
                </div>
                {pending.length === 0 && (
                  <p className="dl-tool__hint">{t("party.empty")}</p>
                )}
                <div className="dl-booth__queue">
                  {pending.slice(0, 8).map((request) => (
                    <article key={request._id} className="dl-booth__request">
                      <strong className="dl-booth__votes">{request.votes}</strong>
                      <div className="dl-booth__req-body">
                        <strong>{request.title}</strong>
                        {request.artist && <span>{request.artist}</span>}
                      </div>
                      <button
                        type="button"
                        className="dl-pill dl-pill--ok"
                        onClick={() =>
                          updateRequest({
                            id: activeParty._id,
                            requestId: request._id,
                            status: "played",
                          })
                        }
                      >
                        <RiCheckLine aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="dl-pill"
                        onClick={() =>
                          updateRequest({
                            id: activeParty._id,
                            requestId: request._id,
                            status: "rejected",
                          })
                        }
                      >
                        <RiCloseLine aria-hidden="true" />
                      </button>
                    </article>
                  ))}
                </div>
              </>
            )}
          </section>

          {/* ===== Notes ===== */}
          <section className="dl-booth__panel dl-booth__notes">
            <h2>{t("booth.notes")}</h2>
            <textarea
              value={notes}
              placeholder={t("booth.notesPlaceholder")}
              onChange={(e) => saveNotes(e.target.value)}
            />
          </section>
        </div>
      </div>
    </div>
  );
};

export default BoothScreen;
