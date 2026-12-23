// screens/party/PartyScreen.jsx — page PUBLIQUE Live Requests (DEC-044).
// Le public arrive par QR/lien court (/p/CODE) : propose un titre, vote.
// Aucun compte requis — un jeton local déduplique les votes par appareil.
// Hors layout principal (ni header ni footer) : légèreté maximale en soirée.
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  RiMusic2Line,
  RiArrowUpLine,
  RiCheckboxCircleFill,
  RiForbid2Line,
} from "react-icons/ri";
import {
  useGetPartyQuery,
  useSendRequestMutation,
  useVoteRequestMutation,
} from "../../slices/partyApiSlice";
import useSse from "../../hooks/useSse";
import "./Party.scss";

const TOKEN_KEY = "dl-party-token";
const getClientToken = () => {
  try {
    let token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      token = Array.from(crypto.getRandomValues(new Uint8Array(16)))
        .map((b) => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36])
        .join("");
      localStorage.setItem(TOKEN_KEY, token);
    }
    return token;
  } catch {
    return `anon${Date.now()}`;
  }
};

const PartyScreen = () => {
  const { t } = useTranslation();
  const { code } = useParams();
  const [token] = useState(getClientToken);
  // Temps réel SSE (IDEA-021) ; le polling long reste le filet de sécurité.
  const { data, isLoading, error, refetch } = useGetPartyQuery(
    { code, token },
    { pollingInterval: 30000 }
  );
  useSse(`/api/party/${code}/stream`, refetch, Boolean(data));
  const [sendRequest, { isLoading: sending }] = useSendRequestMutation();
  const [voteRequest] = useVoteRequestMutation();

  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (notice) {
      const timer = setTimeout(() => setNotice(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notice]);

  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await sendRequest({ code, title, artist, clientToken: token }).unwrap();
      setNotice({ ok: true, text: res.message || t("party.sent") });
      setTitle("");
      setArtist("");
      refetch();
    } catch (err) {
      setNotice({ ok: false, text: err?.data?.message || t("auth.errors.generic") });
    }
  };

  const vote = async (request) => {
    try {
      await voteRequest({ code, id: request._id, clientToken: token }).unwrap();
      refetch();
    } catch {
      // déjà voté : silencieux
    }
  };

  if (isLoading) return <div className="dl-party"><p className="dl-party__info">…</p></div>;
  if (error || !data) {
    return (
      <div className="dl-party">
        <div className="dl-party__head"><span className="dl-party__logo">Deck<em>Lab</em></span></div>
        <p className="dl-party__info">{t("party.notFound")}</p>
      </div>
    );
  }

  const { party, requests, banned } = data;
  const pending = requests.filter((r) => r.status === "pending");
  const played = requests.filter((r) => r.status === "played");

  return (
    <div className="dl-party">
      <header className="dl-party__head">
        <span className="dl-party__logo">Deck<em>Lab</em></span>
        <h1>{party.name}</h1>
        <p>{t("party.tagline")}</p>
      </header>

      {banned && (
        <div className="dl-party__banned" role="alert">
          <RiForbid2Line aria-hidden="true" />
          <strong>{t("party.banned.title")}</strong>
          <p>
            {banned.until
              ? t("party.banned.until", {
                  time: new Date(banned.until).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                })
              : t("party.banned.permanent")}
          </p>
        </div>
      )}

      {!banned &&
        (party.status === "open" && party.requestsEnabled ? (
        <form className="dl-party__form" onSubmit={submit}>
          <input
            type="text"
            required
            maxLength={120}
            placeholder={t("party.titlePlaceholder")}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            type="text"
            maxLength={80}
            placeholder={t("party.artistPlaceholder")}
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
          />
          <button type="submit" disabled={sending || title.trim().length < 2}>
            <RiMusic2Line aria-hidden="true" /> {t("party.send")}
          </button>
        </form>
        ) : (
          <p className="dl-party__info">{t("party.closed")}</p>
        ))}

      {notice && (
        <p className={`dl-party__notice${notice.ok ? "" : " is-error"}`}>{notice.text}</p>
      )}

      <section className="dl-party__list">
        <h2>{t("party.queue", { count: pending.length })}</h2>
        {pending.length === 0 && <p className="dl-party__info">{t("party.empty")}</p>}
        {pending.map((request) => (
          <article key={request._id} className="dl-party__item">
            <button
              type="button"
              className={`dl-party__vote${request.hasVoted ? " is-voted" : ""}`}
              onClick={() => vote(request)}
              disabled={request.hasVoted || Boolean(banned)}
              aria-label={t("party.vote")}
            >
              <RiArrowUpLine aria-hidden="true" />
              <strong>{request.votes}</strong>
            </button>
            <div className="dl-party__item-body">
              <strong>{request.title}</strong>
              {request.artist && <span>{request.artist}</span>}
            </div>
            {request.isMine && <em className="dl-party__mine">{t("party.mine")}</em>}
          </article>
        ))}
      </section>

      {played.length > 0 && (
        <section className="dl-party__list dl-party__list--played">
          <h2>{t("party.played")}</h2>
          {played.map((request) => (
            <article key={request._id} className="dl-party__item is-played">
              <RiCheckboxCircleFill className="dl-party__check" aria-hidden="true" />
              <div className="dl-party__item-body">
                <strong>{request.title}</strong>
                {request.artist && <span>{request.artist}</span>}
              </div>
            </article>
          ))}
        </section>
      )}

      <footer className="dl-party__foot">
        <a href="/">{t("party.poweredBy")}</a>
      </footer>
    </div>
  );
};

export default PartyScreen;
