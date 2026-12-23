// screens/wrapped/WrappedScreen.jsx — DeckLab Wrapped (IDEA-044) :
// rétrospective annuelle du DJ en cartes « Néon Club », calculée sur ses
// données réelles. Partage via Web Share API ou copie du texte.
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { apiSlice } from "../../slices/apiSlice";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import Button from "../../components/common/Button/Button";
import usePageTitle from "../../hooks/usePageTitle";
import "./Wrapped.scss";

const wrappedApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getWrapped: builder.query({
      query: () => "/api/gamify/wrapped",
      providesTags: ["Gamify"],
    }),
  }),
  overrideExisting: false,
});
const { useGetWrappedQuery } = wrappedApi;

const WrappedScreen = () => {
  const { t } = useTranslation();
  usePageTitle("DeckLab Wrapped");
  const { data, isLoading } = useGetWrappedQuery();
  const [copied, setCopied] = useState(false);

  if (isLoading || !data) {
    return (
      <div className="dl-wrapped container">
        <WaveLoader />
      </div>
    );
  }

  const cards = [
    { key: "xp", value: data.xp, emoji: "⚡", accent: "violet" },
    { key: "lessons", value: data.lessonsDone, emoji: "🎓", accent: "magenta" },
    { key: "gigs", value: data.applicationsAccepted, emoji: "📅", accent: "cyan", sub: t("wrapped.gigsSub", { count: data.applicationsSent }) },
    { key: "parties", value: data.parties, emoji: "🎉", accent: "violet", sub: t("wrapped.partiesSub", { count: data.partyRequests }) },
    { key: "contest", value: data.contestVotes, emoji: "🏆", accent: "magenta", sub: t("wrapped.contestSub", { count: data.contestEntries }) },
    { key: "posts", value: data.posts, emoji: "📣", accent: "cyan", sub: t("wrapped.postsSub", { count: data.likesReceived }) },
    { key: "friends", value: data.friends, emoji: "🤝", accent: "violet" },
    { key: "streak", value: data.streakDays, emoji: "🔥", accent: "magenta" },
  ];

  const shareText = [
    t("wrapped.shareIntro", { year: data.year, name: data.artistName }),
    ...cards
      .filter((c) => c.value > 0)
      .map((c) => `${c.emoji} ${t(`wrapped.cards.${c.key}`)} : ${c.value}`),
    "decklab.app",
  ].join("\n");

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: `DeckLab Wrapped ${data.year}`, text: shareText });
        return;
      } catch {
        /* annulé par l'utilisateur */
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* presse-papiers indisponible */
    }
  };

  return (
    <div className="dl-wrapped container">
      <header className="dl-wrapped__header">
        <span className="dl-wrapped__year">{data.year}</span>
        <h1>DeckLab Wrapped</h1>
        <p>{t("wrapped.subtitle", { name: data.artistName })}</p>
      </header>

      <div className="dl-wrapped__grid">
        {cards.map((card) => (
          <article key={card.key} className={`dl-wrapped__card is-${card.accent}`}>
            <span className="dl-wrapped__emoji" aria-hidden="true">
              {card.emoji}
            </span>
            <strong className="dl-wrapped__value">{card.value}</strong>
            <span className="dl-wrapped__label">{t(`wrapped.cards.${card.key}`)}</span>
            {card.sub && <span className="dl-wrapped__sub">{card.sub}</span>}
          </article>
        ))}
      </div>

      {data.badges.length > 0 && (
        <p className="dl-wrapped__badges">
          {t("wrapped.badges", { count: data.badges.length })} · {t("wrapped.level")} :{" "}
          <strong>{t(`gamify.levels.${data.level}`, data.level)}</strong>
        </p>
      )}

      <div className="dl-wrapped__actions">
        <Button variant="primary" onClick={share}>
          {copied ? t("wrapped.copied") : t("wrapped.share")}
        </Button>
      </div>
    </div>
  );
};

export default WrappedScreen;
