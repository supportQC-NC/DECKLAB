// screens/radio/RadioScreen.jsx — DeckLab Radio (IDEA-038) : le flux des
// mixes publics de la communauté (concours + démos des profils), joués par
// les lecteurs intégrés existants. Zéro hébergement audio.
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { RiRadioLine, RiSkipForwardFill, RiSkipBackFill, RiShuffleLine } from "react-icons/ri";
import { apiSlice } from "../../slices/apiSlice";
import MixEmbed, { toMixEmbed } from "../../components/common/MixEmbed/MixEmbed";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import usePageTitle from "../../hooks/usePageTitle";
import "./Radio.scss";

const radioApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getRadio: builder.query({ query: () => "/api/radio" }),
  }),
  overrideExisting: false,
});
const { useGetRadioQuery } = radioApi;

const RadioScreen = () => {
  const { t } = useTranslation();
  usePageTitle("DeckLab Radio");
  const { data, isLoading } = useGetRadioQuery();
  const [index, setIndex] = useState(0);
  const [seed, setSeed] = useState(0); // re-mélange

  // Uniquement les liens que le lecteur intégré sait jouer.
  const tracks = useMemo(() => {
    const playable = (data?.tracks || []).filter((track) => toMixEmbed(track.url));
    if (seed === 0) return playable;
    // Mélange déterministe simple à partir du seed (bouton shuffle).
    return [...playable].sort(
      (a, b) => ((a.url.length * seed) % 97) - ((b.url.length * seed) % 97)
    );
  }, [data, seed]);

  if (isLoading) return <div className="dl-radio container"><WaveLoader /></div>;

  const current = tracks[index];

  return (
    <div className="dl-radio container">
      <header className="dl-radio__head">
        <h1>
          <RiRadioLine aria-hidden="true" /> DeckLab Radio
        </h1>
        <p>{t("radio.subtitle")}</p>
      </header>

      {tracks.length === 0 && <p className="dl-tool__hint">{t("radio.empty")}</p>}

      {current && (
        <section className="dl-radio__player">
          <div className="dl-radio__now">
            <span className="dl-radio__live">● {t("radio.nowPlaying")}</span>
            <strong>{current.title}</strong>
            <span className="dl-radio__artist">
              {current.djId ? (
                <Link to={`/dj/${current.djId}`}>{current.artist}</Link>
              ) : (
                current.artist
              )}
              {current.source === "contest" && current.votes > 0 && (
                <> · 🏆 {t("radio.votes", { count: current.votes })}</>
              )}
            </span>
          </div>

          <MixEmbed url={current.url} autoOpen />

          <div className="dl-radio__controls">
            <button
              type="button"
              className="dl-pill"
              disabled={index === 0}
              onClick={() => setIndex(Math.max(0, index - 1))}
            >
              <RiSkipBackFill aria-hidden="true" /> {t("radio.prev")}
            </button>
            <button
              type="button"
              className="dl-pill dl-pill--violet"
              disabled={index >= tracks.length - 1}
              onClick={() => setIndex(index + 1)}
            >
              {t("radio.next")} <RiSkipForwardFill aria-hidden="true" />
            </button>
            <button
              type="button"
              className="dl-pill"
              onClick={() => {
                setSeed(Math.floor(Math.random() * 95) + 1);
                setIndex(0);
              }}
            >
              <RiShuffleLine aria-hidden="true" /> {t("radio.shuffle")}
            </button>
            <span className="dl-tool__hint">
              {index + 1} / {tracks.length}
            </span>
          </div>
        </section>
      )}

      {/* ===== File d'attente ===== */}
      {tracks.length > 1 && (
        <section className="dl-radio__queue">
          <h2>{t("radio.queue")}</h2>
          {tracks.map((track, i) => (
            <button
              key={track.url}
              type="button"
              className={`dl-radio__row${i === index ? " is-active" : ""}`}
              onClick={() => setIndex(i)}
            >
              <span className="dl-radio__num">{i + 1}</span>
              <span className="dl-community__avatar" style={{ width: 34, height: 34 }}>
                {track.avatar ? <img src={track.avatar} alt="" /> : <em>{track.artist?.[0]}</em>}
              </span>
              <span className="dl-radio__meta">
                <strong>{track.title}</strong>
                <em>{track.artist}</em>
              </span>
              {track.source === "contest" && <span className="dl-pill">🏆</span>}
            </button>
          ))}
        </section>
      )}
    </div>
  );
};

export default RadioScreen;
