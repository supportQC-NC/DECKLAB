// screens/party/PartyHostScreen.jsx — côté DJ des Live Requests (DEC-044) :
// ouvrir une soirée, partager le code/lien, piloter la file en direct.
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  RiQrCodeLine,
  RiShareForwardLine,
  RiCheckLine,
  RiCloseLine,
  RiArrowGoBackLine,
  RiFullscreenLine,
  RiForbid2Line,
  RiTvLine,
} from "react-icons/ri";
import {
  useCreatePartyMutation,
  useGetMyPartiesQuery,
  useGetPartyAsHostQuery,
  useUpdatePartyMutation,
  useUpdatePartyRequestMutation,
  useBanPartyClientMutation,
  useUnbanPartyClientMutation,
} from "../../slices/partyApiSlice";
import Button from "../../components/common/Button/Button";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import QrCode from "../../components/common/QrCode/QrCode";
import useSse from "../../hooks/useSse";
import "./Party.scss";

const PartyHostScreen = () => {
  const { t } = useTranslation();
  const { data: parties, isLoading } = useGetMyPartiesQuery();
  const [createParty, { isLoading: creating }] = useCreatePartyMutation();
  const [name, setName] = useState("");
  const [activeId, setActiveId] = useState(null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const open = (parties || []).filter((p) => p.status === "open");
  const current = activeId
    ? parties?.find((p) => p._id === activeId)
    : open[0];

  const create = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const party = await createParty({ name }).unwrap();
      setActiveId(party._id);
      setName("");
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  return (
    <div className="dl-tool container">
      <div className="dl-tool__card">
        <h1 className="dl-tool__title">
          <RiQrCodeLine aria-hidden="true" /> {t("party.host.title")}
        </h1>
        <p className="dl-tool__hint">{t("party.host.hint")}</p>

        {isLoading && <WaveLoader />}
        {error && <p className="dl-admin-page__error">{error}</p>}

        {!current && !isLoading && (
          <form onSubmit={create} className="dl-tool__row">
            <div className="dl-tool__field">
              <label htmlFor="party-name">{t("party.host.name")}</label>
              <input
                id="party-name"
                type="text"
                maxLength={80}
                placeholder={t("party.host.namePlaceholder")}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <Button variant="primary" type="submit" disabled={creating}>
              {t("party.host.create")}
            </Button>
          </form>
        )}

        {current && (
          <HostPanel
            partyId={current._id}
            copied={copied}
            setCopied={setCopied}
            onClosed={() => setActiveId(null)}
          />
        )}
      </div>
    </div>
  );
};

const HostPanel = ({ partyId, copied, setCopied, onClosed }) => {
  const { t } = useTranslation();
  // Temps réel SSE (IDEA-021) ; polling long en secours.
  const { data, isLoading, refetch } = useGetPartyAsHostQuery(partyId, {
    pollingInterval: 30000,
  });
  useSse(
    data ? `/api/party/${data.party.code}/stream` : null,
    refetch,
    Boolean(data)
  );
  const [updateParty] = useUpdatePartyMutation();
  const [updateRequest] = useUpdatePartyRequestMutation();
  const [banClient] = useBanPartyClientMutation();
  const [unbanClient] = useUnbanPartyClientMutation();
  const [banTarget, setBanTarget] = useState(null);

  if (isLoading || !data) return <WaveLoader />;
  const { party, requests } = data;
  const url = `${window.location.origin}/p/${party.code}`;
  const pending = requests.filter((r) => r.status === "pending");
  const handled = requests.filter((r) => r.status !== "pending");
  const activeBans = (party.bans || []).filter(
    (ban) => !ban.until || new Date(ban.until) > new Date()
  );

  const doBan = async (minutes) => {
    if (!banTarget) return;
    await banClient({ id: party._id, clientToken: banTarget.clientToken, minutes });
    setBanTarget(null);
  };

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: party.name, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // partage annulé
    }
  };

  return (
    <div className="dl-partyhost">
      {/* ===== Affiche : code géant + lien ===== */}
      <div className="dl-partyhost__display">
        <span className="dl-partyhost__label">{party.name}</span>
        {/* QR généré maison (DEC-053) — le public scanne et participe. */}
        <QrCode value={url} size={230} label={t("party.host.qrLabel")} />
        <strong className="dl-partyhost__code">{party.code}</strong>
        <span className="dl-partyhost__url">{url.replace(/^https?:\/\//, "")}</span>
        <div className="dl-tool__row" style={{ justifyContent: "center" }}>
          <Button variant="secondary" onClick={share}>
            <RiShareForwardLine aria-hidden="true" />{" "}
            {copied ? t("party.host.copied") : t("party.host.share")}
          </Button>
          <Button variant="ghost" to="/booth">
            <RiFullscreenLine aria-hidden="true" /> {t("party.host.booth")}
          </Button>
          <Button
            variant="ghost"
            onClick={() => window.open(`/p/${party.code}/screen`, "_blank")}
          >
            <RiTvLine aria-hidden="true" /> {t("party.host.display")}
          </Button>
        </div>
        <p className="dl-tool__hint">{t("party.host.displayHint")}</p>
      </div>

      {/* ===== Réglages ===== */}
      <div className="dl-tool__row">
        <Button
          variant="ghost"
          onClick={() =>
            updateParty({ id: party._id, requestsEnabled: !party.requestsEnabled })
          }
        >
          {party.requestsEnabled
            ? t("party.host.pauseRequests")
            : t("party.host.resumeRequests")}
        </Button>
        <Button
          variant="ghost"
          onClick={async () => {
            if (window.confirm(t("party.host.confirmClose"))) {
              await updateParty({ id: party._id, status: "closed" });
              onClosed();
            }
          }}
        >
          {t("party.host.close")}
        </Button>
      </div>

      {/* ===== File en direct ===== */}
      <h2 className="dl-stems__jobs-title">
        {t("party.queue", { count: pending.length })}
      </h2>
      {pending.length === 0 && <p className="dl-tool__hint">{t("party.empty")}</p>}

      {/* Choix de la durée d'exclusion (DEC-055) */}
      {banTarget && (
        <div className="dl-partyhost__banbox" role="alert">
          <span>
            {t("party.host.banAsk")} <strong>{banTarget.title}</strong>
          </span>
          <button type="button" className="dl-pill dl-pill--warn" onClick={() => doBan(15)}>
            15 min
          </button>
          <button type="button" className="dl-pill dl-pill--warn" onClick={() => doBan(60)}>
            1 h
          </button>
          <button type="button" className="dl-pill dl-pill--off" onClick={() => doBan(0)}>
            {t("party.host.banPerm")}
          </button>
          <button type="button" className="dl-pill" onClick={() => setBanTarget(null)}>
            {t("party.host.banCancel")}
          </button>
        </div>
      )}

      <div className="dl-partyhost__queue">
        {pending.map((request) => (
          <article key={request._id} className="dl-partyhost__item">
            <strong className="dl-partyhost__votes">{request.votes}</strong>
            <div className="dl-partyhost__body">
              <strong>{request.title}</strong>
              {request.artist && <span>{request.artist}</span>}
            </div>
            <div className="dl-partyhost__actions">
              <button
                type="button"
                className="dl-pill dl-pill--ok"
                title={t("party.host.markPlayed")}
                onClick={() =>
                  updateRequest({ id: party._id, requestId: request._id, status: "played" })
                }
              >
                <RiCheckLine aria-hidden="true" />
              </button>
              <button
                type="button"
                className="dl-pill"
                title={t("party.host.reject")}
                onClick={() =>
                  updateRequest({ id: party._id, requestId: request._id, status: "rejected" })
                }
              >
                <RiCloseLine aria-hidden="true" />
              </button>
              <button
                type="button"
                className="dl-pill dl-pill--off"
                title={t("party.host.ban")}
                onClick={() => setBanTarget(request)}
              >
                <RiForbid2Line aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* ===== Appareils exclus ===== */}
      {activeBans.length > 0 && (
        <>
          <h2 className="dl-stems__jobs-title">
            {t("party.host.bans", { count: activeBans.length })}
          </h2>
          <div className="dl-partyhost__bans">
            {activeBans.map((ban) => (
              <div key={ban.clientToken} className="dl-partyhost__ban">
                <code>{ban.clientToken.slice(0, 8)}…</code>
                <em>
                  {ban.until
                    ? t("party.host.banUntil", {
                        time: new Date(ban.until).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        }),
                      })
                    : t("party.host.banPerm")}
                </em>
                <button
                  type="button"
                  className="dl-pill dl-pill--ok"
                  onClick={() => unbanClient({ id: party._id, token: ban.clientToken })}
                >
                  {t("party.host.unban")}
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {handled.length > 0 && (
        <>
          <h2 className="dl-stems__jobs-title">{t("party.host.handled")}</h2>
          <div className="dl-partyhost__queue">
            {handled.slice(0, 20).map((request) => (
              <article key={request._id} className="dl-partyhost__item is-dim">
                <span className="dl-pill">
                  {request.status === "played" ? "✓" : "✗"}
                </span>
                <div className="dl-partyhost__body">
                  <strong>{request.title}</strong>
                  {request.artist && <span>{request.artist}</span>}
                </div>
                <button
                  type="button"
                  className="dl-pill"
                  title={t("party.host.restore")}
                  onClick={() =>
                    updateRequest({ id: party._id, requestId: request._id, status: "pending" })
                  }
                >
                  <RiArrowGoBackLine aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default PartyHostScreen;
