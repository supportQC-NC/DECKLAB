// screens/contest/ContestScreen.jsx — concours de mix mensuel (DEC-050) :
// thème du mois, participation par lien, vote communautaire, palmarès.
import { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import ReactMarkdown from "react-markdown";
import { RiTrophyLine, RiHeadphoneLine, RiThumbUpLine, RiThumbUpFill } from "react-icons/ri";
import { apiSlice } from "../../slices/apiSlice";
import SectionTitle from "../../components/common/SectionTitle/SectionTitle";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import Button from "../../components/common/Button/Button";
import MixEmbed from "../../components/common/MixEmbed/MixEmbed";
import "./Contest.scss";

const contestApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCurrentContest: builder.query({
      query: () => "/api/contests/current",
      providesTags: ["Contest"],
    }),
    getLastWinner: builder.query({ query: () => "/api/contests/last-winner" }),
    submitEntry: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/api/contests/${id}/entries`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Contest"],
    }),
    voteEntry: builder.mutation({
      query: ({ id, entryId }) => ({
        url: `/api/contests/${id}/vote`,
        method: "POST",
        body: { entryId },
      }),
      invalidatesTags: ["Contest"],
    }),
  }),
  overrideExisting: false,
});
const {
  useGetCurrentContestQuery,
  useGetLastWinnerQuery,
  useSubmitEntryMutation,
  useVoteEntryMutation,
} = contestApi;

const ContestScreen = () => {
  const { t } = useTranslation();
  const { userInfo } = useSelector((state) => state.auth);
  const { data, isLoading } = useGetCurrentContestQuery();
  const { data: lastWinner } = useGetLastWinnerQuery();
  const [submitEntry, { isLoading: submitting }] = useSubmitEntryMutation();
  const [voteEntry] = useVoteEntryMutation();

  const [mixUrl, setMixUrl] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  const contest = data?.contest;
  const entries = data?.entries || [];

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await submitEntry({ id: contest._id, mixUrl, description }).unwrap();
      setNotice(t("contest.submitted"));
      setMixUrl("");
      setDescription("");
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const vote = async (entry) => {
    setError(null);
    try {
      await voteEntry({ id: contest._id, entryId: entry._id }).unwrap();
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  return (
    <div className="dl-contest container">
      <SectionTitle
        eyebrow={t("contest.eyebrow")}
        title={t("contest.title")}
        desc={t("contest.desc")}
      />

      {lastWinner?.winner && (
        <div className="dl-contest__winner">
          <RiTrophyLine aria-hidden="true" />
          <p>
            {t("contest.lastWinner", {
              name: lastWinner.winner.name,
              title: lastWinner.winner.contestTitle,
            })}{" "}
            <a href={lastWinner.winner.mixUrl} target="_blank" rel="noreferrer noopener">
              {t("contest.listen")}
            </a>
          </p>
        </div>
      )}

      {isLoading && <WaveLoader />}
      {!isLoading && !contest && <p className="dl-contest__empty">{t("contest.none")}</p>}

      {contest && (
        <>
          <article className="dl-contest__card">
            <span className="dl-pill dl-pill--admin">
              {contest.status === "open" ? t("contest.statusOpen") : t("contest.statusVoting")}
            </span>
            <h2>{contest.title}</h2>
            <div className="dl-contest__theme">
              <ReactMarkdown>{contest.theme}</ReactMarkdown>
            </div>
          </article>

          {/* ===== Participation ===== */}
          {contest.status === "open" && (
            <section className="dl-contest__card">
              <h3>{t("contest.participate")}</h3>
              {!userInfo ? (
                <p>
                  <Link to="/login">{t("contest.loginToEnter")}</Link>
                </p>
              ) : data.myEntry ? (
                <p className="dl-auth__success">{t("contest.alreadyIn")}</p>
              ) : (
                <form onSubmit={submit} className="dl-contest__form">
                  <input
                    type="url"
                    required
                    placeholder={t("contest.mixUrl")}
                    value={mixUrl}
                    onChange={(e) => setMixUrl(e.target.value)}
                  />
                  <input
                    type="text"
                    maxLength={500}
                    placeholder={t("contest.description")}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                  <Button variant="primary" type="submit" disabled={submitting}>
                    {t("contest.submit")}
                  </Button>
                </form>
              )}
              {notice && <p className="dl-auth__success">{notice}</p>}
            </section>
          )}

          {/* ===== Participations ===== */}
          <section className="dl-contest__entries">
            <h3>{t("contest.entries", { count: entries.length })}</h3>
            {entries.length === 0 && <p className="dl-contest__empty">{t("contest.noEntries")}</p>}
            {entries.map((entry) => (
              <article key={entry._id} className="dl-contest__entry">
                <RiHeadphoneLine className="dl-contest__entry-icon" aria-hidden="true" />
                <div className="dl-contest__entry-body">
                  <strong>
                    {entry.author?.isProfilePublic ? (
                      <Link to={`/dj/${entry.author._id}`}>{entry.author.name}</Link>
                    ) : (
                      entry.author?.name
                    )}
                  </strong>
                  {entry.description && <p>{entry.description}</p>}
                  {/* Lecteur intégré : le mix se joue sur place (SoundCloud,
                      Mixcloud, YouTube) — lien externe en secours. */}
                  <MixEmbed url={entry.mixUrl} />
                </div>
                {contest.status === "voting" && (
                  <button
                    type="button"
                    className={`dl-contest__vote${
                      data.myVote === entry._id ? " is-voted" : ""
                    }`}
                    disabled={!userInfo || data.myEntry === entry._id}
                    onClick={() => vote(entry)}
                    title={!userInfo ? t("contest.loginToVote") : t("contest.vote")}
                  >
                    {data.myVote === entry._id ? <RiThumbUpFill /> : <RiThumbUpLine />}
                    <strong>{entry.votes ?? 0}</strong>
                  </button>
                )}
              </article>
            ))}
          </section>
          {error && <p className="dl-admin-page__error">{error}</p>}
        </>
      )}
    </div>
  );
};

export default ContestScreen;
