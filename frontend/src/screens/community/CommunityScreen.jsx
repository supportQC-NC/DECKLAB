// screens/community/CommunityScreen.jsx — réseau social DJ (IDEA-030, v2) :
// mise en page PLEINE LARGEUR 3 colonnes (profil | fil | contacts),
// filtres du fil, photos dans les publications, lecteur de mix intégré,
// commentaires, suggestions d'amis. Freemium serveur (DEC-065) :
// gratuit = 2 publications/semaine, sondages et discussions payants.
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  RiGroupLine,
  RiHeartLine,
  RiHeartFill,
  RiDeleteBinLine,
  RiBarChartHorizontalLine,
  RiUserAddLine,
  RiChat3Line,
  RiImageAddLine,
  RiSendPlaneFill,
  RiVipCrownLine,
} from "react-icons/ri";
import {
  useGetFeedQuery,
  useCreatePostMutation,
  useDeletePostMutation,
  useLikePostMutation,
  useVotePollMutation,
  useUploadPostImageMutation,
  useAddCommentMutation,
  useDeleteCommentMutation,
  useGetSuggestionsQuery,
  useGetCommunityFriendsQuery,
  useRespondFriendMutation,
  useRemoveFriendMutation,
  useRequestFriendMutation,
  useGetCrewsQuery,
  useCreateCrewMutation,
  useJoinCrewMutation,
  useLeaveCrewMutation,
  useGetCrewRequestsQuery,
  useHandleCrewRequestMutation,
} from "../../slices/communityApiSlice";
import { useGetDjDirectoryQuery } from "../../slices/usersApiSlice";
import { useStartConversationMutation } from "../../slices/messagesApiSlice";
import { useGetMyGamifyQuery } from "../../components/gamify/GamifyPanel";
import MixEmbed, { toMixEmbed } from "../../components/common/MixEmbed/MixEmbed";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import Button from "../../components/common/Button/Button";
import usePageTitle from "../../hooks/usePageTitle";
import OnboardingChecklist from "../../components/gamify/OnboardingChecklist";
import "./Community.scss";

const timeAgo = (date, t) => {
  const minutes = Math.floor((Date.now() - new Date(date).getTime()) / 60000);
  if (minutes < 1) return t("community.justNow");
  if (minutes < 60) return t("community.minutesAgo", { count: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return t("community.hoursAgo", { count: hours });
  return new Date(date).toLocaleDateString();
};

const FEED_FILTERS = ["all", "friends", "public", "mine"];

const CommunityScreen = () => {
  const { t } = useTranslation();
  usePageTitle(t("community.title"));
  const { userInfo } = useSelector((state) => state.auth);
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = ["friends", "crew"].includes(searchParams.get("tab"))
    ? searchParams.get("tab")
    : "feed";
  const [page, setPage] = useState(1);
  const [feedFilter, setFeedFilter] = useState("all");

  const { data: feed, isLoading } = useGetFeedQuery({ page, filter: feedFilter });
  const quota = feed?.quota;

  return (
    <div className="dl-community container">
      <div className="dl-community__layout">
        {/* ===== Colonne gauche : mon profil ===== */}
        <aside className="dl-community__side dl-community__side--left">
          <ProfileCard userInfo={userInfo} quota={quota} t={t} />
          <OnboardingChecklist />
        </aside>

        {/* ===== Colonne centrale : fil / amis ===== */}
        <main className="dl-community__main">
          <header className="dl-community__head">
            <h1>
              <RiGroupLine aria-hidden="true" /> {t("community.title")}
            </h1>
            <div className="dl-profile__tabs">
              <button
                type="button"
                className={`dl-blog__filter${tab === "feed" ? " is-active" : ""}`}
                onClick={() => setSearchParams({})}
              >
                {t("community.tabFeed")}
              </button>
              <button
                type="button"
                className={`dl-blog__filter${tab === "friends" ? " is-active" : ""}`}
                onClick={() => setSearchParams({ tab: "friends" })}
              >
                {t("community.tabFriends")}
              </button>
              <button
                type="button"
                className={`dl-blog__filter${tab === "crew" ? " is-active" : ""}`}
                onClick={() => setSearchParams({ tab: "crew" })}
              >
                {t("community.tabCrew")}
              </button>
            </div>
          </header>

          {tab === "crew" && <CrewTab userInfo={userInfo} quota={quota} t={t} />}
          {tab === "friends" && <FriendsTab currentUserId={userInfo?._id} />}
          {tab === "feed" && (
            <FeedColumn
              feed={feed}
              isLoading={isLoading}
              page={page}
              setPage={setPage}
              feedFilter={feedFilter}
              setFeedFilter={(f) => {
                setFeedFilter(f);
                setPage(1);
              }}
              quota={quota}
              t={t}
            />
          )}
        </main>

        {/* ===== Colonne droite : demandes + suggestions ===== */}
        <aside className="dl-community__side dl-community__side--right">
          <RightRail t={t} setSearchParams={setSearchParams} />
        </aside>
      </div>
    </div>
  );
};

// ===== Carte profil (colonne gauche) =====
const ProfileCard = ({ userInfo, quota, t }) => {
  const { data: gamify } = useGetMyGamifyQuery();
  const name = userInfo?.profile?.artistName || userInfo?.name || "";
  return (
    <div className="dl-community__card dl-community__profile">
      <span className="dl-community__avatar dl-community__avatar--big">
        {userInfo?.avatar ? (
          <img src={userInfo.avatar} alt="" />
        ) : (
          <em>{name[0]?.toUpperCase()}</em>
        )}
      </span>
      <strong>{name}</strong>
      {gamify && (
        <span className="dl-pill dl-pill--ok">
          {t(`gamify.levels.${gamify.level}`)} · {gamify.xp ?? 0} XP
        </span>
      )}
      {quota &&
        (quota.paid ? (
          <span className="dl-pill dl-pill--violet">
            <RiVipCrownLine aria-hidden="true" /> {t("community.paidBadge")}
          </span>
        ) : (
          <span className="dl-pill">
            {t("community.quota", {
              left: Math.max(0, quota.maxFree - quota.postsThisWeek),
              max: quota.maxFree,
            })}
          </span>
        ))}
      <nav>
        {userInfo?.isProfilePublic && (
          <Link to={`/dj/${userInfo._id}`}>→ {t("profile.viewPublic")}</Link>
        )}
        <Link to="/djs">→ {t("djdir.title")}</Link>
        <Link to="/calendar">→ {t("calendar.title")}</Link>
        <Link to="/contest">→ {t("footer.contest")}</Link>
        <Link to="/messages">→ {t("community.chatLink")}</Link>
      </nav>
      {quota && !quota.paid && (
        <p className="dl-community__upsell">
          {t("community.upsell")} <Link to="/pricing">{t("academy.unlockAll")}</Link>
        </p>
      )}
    </div>
  );
};

// ===== Colonne droite : demandes reçues + suggestions =====
const RightRail = ({ t, setSearchParams }) => {
  const { data: friendsData } = useGetCommunityFriendsQuery();
  const { data: suggestions } = useGetSuggestionsQuery();
  const [respond] = useRespondFriendMutation();
  const [request, { isLoading: requesting }] = useRequestFriendMutation();
  const incoming = friendsData?.incoming || [];

  return (
    <>
      {incoming.length > 0 && (
        <div className="dl-community__card">
          <h3>{t("community.incoming", { count: incoming.length })}</h3>
          {incoming.slice(0, 4).map((row) => (
            <div key={row._id} className="dl-community__mini">
              <FriendIdentity user={row.user} />
              <div className="dl-status-cell">
                <button
                  type="button"
                  className="dl-pill dl-pill--ok"
                  onClick={() => respond({ id: row._id, accept: true })}
                >
                  ✓
                </button>
                <button
                  type="button"
                  className="dl-pill dl-pill--off"
                  onClick={() => respond({ id: row._id, accept: false })}
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
          <button
            type="button"
            className="dl-community__more"
            onClick={() => setSearchParams({ tab: "friends" })}
          >
            {t("community.seeAll")}
          </button>
        </div>
      )}

      <div className="dl-community__card">
        <h3>{t("community.suggestions")}</h3>
        {(suggestions || []).length === 0 && (
          <p className="dl-community__meta">{t("community.noSuggestions")}</p>
        )}
        {(suggestions || []).map((dj) => (
          <div key={dj._id} className="dl-community__mini">
            <FriendIdentity user={dj} sub={(dj.styles || []).join(" · ")} />
            <button
              type="button"
              className="dl-pill dl-pill--violet"
              disabled={requesting}
              title={t("community.add")}
              onClick={() => request(dj._id)}
            >
              <RiUserAddLine aria-hidden="true" />
            </button>
          </div>
        ))}
        <Link to="/djs" className="dl-community__more">
          {t("community.browseDirectory")}
        </Link>
      </div>
    </>
  );
};

// ===== Fil : filtres + composer + publications =====
const FeedColumn = ({ feed, isLoading, page, setPage, feedFilter, setFeedFilter, quota, t }) => {
  const [createPost, { isLoading: posting }] = useCreatePostMutation();
  const [uploadImage, { isLoading: uploading }] = useUploadPostImageMutation();

  const [text, setText] = useState("");
  const [link, setLink] = useState("");
  const [image, setImage] = useState("");
  const [visibility, setVisibility] = useState("friends");
  const [showPoll, setShowPoll] = useState(false);
  const [pollOptions, setPollOptions] = useState(["", ""]);
  const [error, setError] = useState(null);

  const quotaLeft =
    quota && !quota.paid ? Math.max(0, quota.maxFree - quota.postsThisWeek) : null;

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await createPost({
        text,
        link,
        image,
        visibility,
        pollOptions: showPoll ? pollOptions.filter((o) => o.trim()) : [],
      }).unwrap();
      setText("");
      setLink("");
      setImage("");
      setShowPoll(false);
      setPollOptions(["", ""]);
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const onImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await uploadImage(fd).unwrap();
      setImage(res.image);
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  return (
    <>
      {error && <p className="dl-admin-page__error">{error}</p>}

      {/* ===== Composer ===== */}
      <form className="dl-community__composer" onSubmit={submit}>
        <textarea
          rows={3}
          maxLength={1000}
          placeholder={t("community.placeholder")}
          value={text}
          onChange={(e) => setText(e.target.value)}
          required
        />
        <input
          type="url"
          placeholder={t("community.linkPlaceholder")}
          value={link}
          onChange={(e) => setLink(e.target.value)}
        />
        {image && (
          <div className="dl-community__img-preview">
            <img src={image} alt="" />
            <button type="button" className="dl-pill dl-pill--off" onClick={() => setImage("")}>
              ✕ {t("community.removeImage")}
            </button>
          </div>
        )}
        {showPoll && (
          <div className="dl-community__poll-builder">
            {pollOptions.map((option, index) => (
              <input
                key={index}
                type="text"
                maxLength={80}
                placeholder={`${t("community.pollOption")} ${index + 1}`}
                value={option}
                onChange={(e) =>
                  setPollOptions(pollOptions.map((o, i) => (i === index ? e.target.value : o)))
                }
              />
            ))}
            {pollOptions.length < 4 && (
              <button
                type="button"
                className="dl-pill"
                onClick={() => setPollOptions([...pollOptions, ""])}
              >
                ＋ {t("community.pollAdd")}
              </button>
            )}
          </div>
        )}
        <div className="dl-community__composer-row">
          <select value={visibility} onChange={(e) => setVisibility(e.target.value)}>
            <option value="friends">{t("community.visFriends")}</option>
            <option value="public">{t("community.visPublic")}</option>
          </select>
          <label className="dl-pill" style={{ cursor: "pointer" }}>
            <RiImageAddLine aria-hidden="true" /> {uploading ? "…" : t("community.addImage")}
            <input type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={onImage} />
          </label>
          <button
            type="button"
            className={`dl-pill${showPoll ? " dl-pill--violet" : ""}`}
            onClick={() => {
              if (quota && !quota.paid) {
                setError(t("community.pollPaid"));
                return;
              }
              setShowPoll(!showPoll);
            }}
          >
            <RiBarChartHorizontalLine aria-hidden="true" /> {t("community.pollButton")}
          </button>
          <Button variant="primary" type="submit" disabled={posting || !text.trim()}>
            {t("community.publish")}
          </Button>
        </div>
        {quotaLeft === 0 && (
          <p className="dl-tool__hint">
            {t("community.quotaFull")} <Link to="/pricing">{t("academy.unlockAll")}</Link>
          </p>
        )}
      </form>

      {/* ===== Filtres du fil ===== */}
      <div className="dl-community__filters" role="radiogroup">
        {FEED_FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            role="radio"
            aria-checked={feedFilter === f}
            className={`dl-blog__filter${feedFilter === f ? " is-active" : ""}`}
            onClick={() => setFeedFilter(f)}
          >
            {t(`community.filters.${f}`)}
          </button>
        ))}
      </div>

      {/* ===== Publications ===== */}
      {isLoading && <WaveLoader />}
      {feed && feed.posts.length === 0 && (
        <p className="dl-tool__hint">{t("community.emptyFeed")}</p>
      )}
      <div className="dl-community__feed">
        {(feed?.posts || []).map((post) => (
          <PostCard key={post._id} post={post} t={t} />
        ))}
      </div>

      {feed && feed.pages > 1 && (
        <div className="dl-admin-page__pager">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}>←</button>
          <span>{page} / {feed.pages}</span>
          <button disabled={page >= feed.pages} onClick={() => setPage(page + 1)}>→</button>
        </div>
      )}
    </>
  );
};

// ===== Une publication =====
const PostCard = ({ post, t }) => {
  const [deletePost] = useDeletePostMutation();
  const [likePost] = useLikePostMutation();
  const [votePoll] = useVotePollMutation();
  const [addComment, { isLoading: commenting }] = useAddCommentMutation();
  const [deleteComment] = useDeleteCommentMutation();
  const [commentText, setCommentText] = useState("");
  const [showAllComments, setShowAllComments] = useState(false);

  const mediaEmbed = post.link && toMixEmbed(post.link);
  const comments = post.comments || [];
  const visibleComments = showAllComments ? comments : comments.slice(-2);

  const sendComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    await addComment({ id: post._id, text: commentText });
    setCommentText("");
  };

  return (
    <article className="dl-community__post">
      <header>
        <span className="dl-community__avatar">
          {post.author.avatar ? (
            <img src={post.author.avatar} alt="" loading="lazy" />
          ) : (
            <em>{post.author.name[0]?.toUpperCase()}</em>
          )}
        </span>
        <div>
          {post.author.isProfilePublic ? (
            <Link to={`/dj/${post.author._id}`}>
              <strong>{post.author.name}</strong>
            </Link>
          ) : (
            <strong>{post.author.name}</strong>
          )}
          <span className="dl-community__meta">
            {timeAgo(post.createdAt, t)} ·{" "}
            {post.visibility === "public"
              ? t("community.visPublic")
              : t("community.visFriends")}
          </span>
        </div>
        {post.canDelete && (
          <button
            type="button"
            className="dl-community__delete"
            title={t("admin.users.delete")}
            onClick={() => {
              if (window.confirm(t("community.confirmDelete"))) deletePost(post._id);
            }}
          >
            <RiDeleteBinLine aria-hidden="true" />
          </button>
        )}
      </header>

      <p className="dl-community__text">{post.text}</p>

      {post.image && (
        <img className="dl-community__photo" src={post.image} alt="" loading="lazy" />
      )}

      {/* Lien média : lecteur intégré ; autre lien : ancre classique. */}
      {post.link &&
        (mediaEmbed ? (
          <MixEmbed url={post.link} />
        ) : (
          <a
            className="dl-community__link"
            href={post.link}
            target="_blank"
            rel="noreferrer noopener"
          >
            🔗 {post.link}
          </a>
        ))}

      {post.poll && (
        <div className="dl-community__pollview">
          {post.poll.options.map((option, index) => {
            const pct = post.poll.totalVotes
              ? Math.round((option.votes / post.poll.totalVotes) * 100)
              : 0;
            const mine = post.poll.myVote === index;
            return (
              <button
                key={index}
                type="button"
                className={`dl-community__poll-option${mine ? " is-mine" : ""}`}
                onClick={() => votePoll({ id: post._id, option: index })}
              >
                <span className="dl-community__poll-bar" style={{ width: `${pct}%` }} />
                <span className="dl-community__poll-label">
                  {mine ? "✓ " : ""}
                  {option.label}
                </span>
                <span className="dl-community__poll-pct">
                  {pct}% ({option.votes})
                </span>
              </button>
            );
          })}
          <span className="dl-community__meta">
            {t("community.pollVotes", { count: post.poll.totalVotes })}
          </span>
        </div>
      )}

      <footer>
        <button
          type="button"
          className={`dl-community__like${post.likedByMe ? " is-liked" : ""}`}
          onClick={() => likePost(post._id)}
        >
          {post.likedByMe ? <RiHeartFill /> : <RiHeartLine />} {post.likes}
        </button>
        <span className="dl-community__meta">
          <RiChat3Line aria-hidden="true" /> {comments.length}
        </span>
      </footer>

      {/* ===== Commentaires ===== */}
      <div className="dl-community__comments">
        {comments.length > 2 && !showAllComments && (
          <button
            type="button"
            className="dl-community__more"
            onClick={() => setShowAllComments(true)}
          >
            {t("community.showComments", { count: comments.length })}
          </button>
        )}
        {visibleComments.map((comment) => (
          <div key={comment._id} className="dl-community__comment">
            <span className="dl-community__avatar dl-community__avatar--small">
              {comment.author.avatar ? (
                <img src={comment.author.avatar} alt="" />
              ) : (
                <em>{comment.author.name[0]?.toUpperCase()}</em>
              )}
            </span>
            <div className="dl-community__comment-body">
              <strong>{comment.author.name}</strong>
              <p>{comment.text}</p>
            </div>
            <span className="dl-community__meta">{timeAgo(comment.createdAt, t)}</span>
            {comment.canDelete && (
              <button
                type="button"
                className="dl-community__delete"
                onClick={() => deleteComment({ id: post._id, commentId: comment._id })}
              >
                ✕
              </button>
            )}
          </div>
        ))}
        <form className="dl-community__comment-form" onSubmit={sendComment}>
          <input
            type="text"
            maxLength={300}
            placeholder={t("community.commentPlaceholder")}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
          />
          <button type="submit" disabled={commenting || !commentText.trim()} aria-label="OK">
            <RiSendPlaneFill aria-hidden="true" />
          </button>
        </form>
      </div>
    </article>
  );
};

// ===== Onglet Amis (gestion complète) =====
const FriendsTab = ({ currentUserId }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data, isLoading } = useGetCommunityFriendsQuery();
  const [respond] = useRespondFriendMutation();
  const [remove] = useRemoveFriendMutation();
  const [request] = useRequestFriendMutation();
  const [startConversation] = useStartConversationMutation();
  const [chatError, setChatError] = useState(null);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const { data: results } = useGetDjDirectoryQuery({ search: query }, { skip: !query });

  // « Discuter » ouvre (ou crée) directement LA conversation avec cet ami
  // (IDEA-046) — le serveur applique la règle « initiateur payant » (DEC-065).
  const openChat = async (friend) => {
    setChatError(null);
    try {
      const conversation = await startConversation({ userId: friend.user._id }).unwrap();
      navigate(`/messages?c=${conversation._id}`);
    } catch (err) {
      setChatError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  if (isLoading) return <WaveLoader />;
  const { friends = [], incoming = [], outgoing = [] } = data || {};
  const chatErrorBanner = chatError && (
    <p className="dl-admin-page__error">{chatError}</p>
  );
  const knownIds = new Set([
    ...friends.map((f) => String(f.user._id)),
    ...incoming.map((f) => String(f.user._id)),
    ...outgoing.map((f) => String(f.user._id)),
    String(currentUserId),
  ]);

  return (
    <div className="dl-community__friends">
      {chatErrorBanner}
      {incoming.length > 0 && (
        <section>
          <h2>{t("community.incoming", { count: incoming.length })}</h2>
          {incoming.map((row) => (
            <div key={row._id} className="dl-community__friend">
              <FriendIdentity user={row.user} />
              <div className="dl-status-cell">
                <button
                  type="button"
                  className="dl-pill dl-pill--ok"
                  onClick={() => respond({ id: row._id, accept: true })}
                >
                  {t("community.accept")}
                </button>
                <button
                  type="button"
                  className="dl-pill dl-pill--off"
                  onClick={() => respond({ id: row._id, accept: false })}
                >
                  {t("community.decline")}
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      <section>
        <h2>{t("community.myFriends", { count: friends.length })}</h2>
        {friends.length === 0 && <p className="dl-tool__hint">{t("community.noFriends")}</p>}
        {friends.map((row) => (
          <div key={row._id} className="dl-community__friend">
            <FriendIdentity user={row.user} />
            <div className="dl-status-cell">
              <button
                type="button"
                className="dl-pill"
                title={t("community.chat")}
                onClick={() => openChat(row)}
              >
                <RiChat3Line aria-hidden="true" />
              </button>
              <button
                type="button"
                className="dl-pill dl-pill--off"
                onClick={() => {
                  if (window.confirm(t("community.confirmRemove"))) remove(row._id);
                }}
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </section>

      {outgoing.length > 0 && (
        <section>
          <h2>{t("community.outgoing", { count: outgoing.length })}</h2>
          {outgoing.map((row) => (
            <div key={row._id} className="dl-community__friend">
              <FriendIdentity user={row.user} />
              <button type="button" className="dl-pill" onClick={() => remove(row._id)}>
                {t("community.cancel")}
              </button>
            </div>
          ))}
        </section>
      )}

      <section>
        <h2>{t("community.findDjs")}</h2>
        <form
          className="dl-community__search"
          onSubmit={(e) => {
            e.preventDefault();
            setQuery(search);
          }}
        >
          <input
            type="search"
            placeholder={t("djdir.searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Button variant="secondary" type="submit">{t("map.search")}</Button>
        </form>
        {(results?.djs || [])
          .filter((dj) => !knownIds.has(String(dj._id)))
          .map((dj) => (
            <div key={dj._id} className="dl-community__friend">
              <FriendIdentity
                user={{ ...dj, name: dj.artistName || dj.name, isProfilePublic: true }}
              />
              <button
                type="button"
                className="dl-pill dl-pill--violet"
                onClick={() => request(dj._id)}
              >
                <RiUserAddLine aria-hidden="true" /> {t("community.add")}
              </button>
            </div>
          ))}
      </section>
    </div>
  );
};

// ===== Crews (IDEA-043) : mon crew, demandes, annuaire des crews =====
const CrewTab = ({ userInfo, quota, t }) => {
  const { data: crews, isLoading } = useGetCrewsQuery();
  const { data: myRequests } = useGetCrewRequestsQuery();
  const [createCrew, { isLoading: creating }] = useCreateCrewMutation();
  const [joinCrew] = useJoinCrewMutation();
  const [leaveCrew] = useLeaveCrewMutation();
  const [handleRequest] = useHandleCrewRequestMutation();
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [error, setError] = useState(null);

  if (isLoading) return <WaveLoader />;

  const list = crews || [];
  const myCrew = list.find((crew) => crew.isMember || crew.isOwner);
  const isPaid = Boolean(quota?.paid);

  const submitCrew = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await createCrew({ name, bio }).unwrap();
      setName("");
      setBio("");
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const act = async (fn, arg) => {
    setError(null);
    try {
      await fn(arg).unwrap();
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  return (
    <div className="dl-community__friends">
      {error && <p className="dl-admin-page__error">{error}</p>}

      {myCrew ? (
        <section>
          <h2>
            <RiGroupLine aria-hidden="true" /> {myCrew.name}
          </h2>
          {myCrew.bio && <p className="dl-tool__hint">{myCrew.bio}</p>}
          <p className="dl-community__meta">
            {t("crews.members", { count: myCrew.members.length })}
          </p>
          {myCrew.members.map((member) => (
            <div key={member._id} className="dl-community__friend">
              <FriendIdentity user={member} />
              {String(member._id) === String(myCrew.owner) && (
                <span className="dl-pill dl-pill--violet">{t("crews.owner")}</span>
              )}
            </div>
          ))}

          {myCrew.isOwner && (myRequests?.requests || []).length > 0 && (
            <>
              <h3>{t("crews.requests", { count: myRequests.requests.length })}</h3>
              {myRequests.requests.map((user) => (
                <div key={user._id} className="dl-community__friend">
                  <FriendIdentity user={user} />
                  <div className="dl-status-cell">
                    <button
                      type="button"
                      className="dl-pill dl-pill--ok"
                      onClick={() =>
                        act(handleRequest, { id: myRequests.crew._id, userId: user._id, accept: true })
                      }
                    >
                      {t("community.accept")}
                    </button>
                    <button
                      type="button"
                      className="dl-pill dl-pill--off"
                      onClick={() =>
                        act(handleRequest, { id: myRequests.crew._id, userId: user._id, accept: false })
                      }
                    >
                      {t("community.decline")}
                    </button>
                  </div>
                </div>
              ))}
            </>
          )}

          <button
            type="button"
            className="dl-pill dl-pill--off"
            onClick={() => {
              const message = myCrew.isOwner ? t("crews.confirmDissolve") : t("crews.confirmLeave");
              if (window.confirm(message)) act(leaveCrew, myCrew._id);
            }}
          >
            {myCrew.isOwner ? t("crews.dissolve") : t("crews.leave")}
          </button>
        </section>
      ) : (
        <section>
          <h2>{t("crews.createTitle")}</h2>
          <p className="dl-tool__hint">{t("crews.intro")}</p>
          {isPaid ? (
            <form className="dl-community__search" onSubmit={submitCrew}>
              <input
                type="text"
                maxLength={60}
                required
                placeholder={t("crews.namePlaceholder")}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <input
                type="text"
                maxLength={600}
                placeholder={t("crews.bioPlaceholder")}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
              <Button variant="secondary" type="submit" disabled={creating}>
                {t("crews.create")}
              </Button>
            </form>
          ) : (
            <p className="dl-community__locked">
              <RiVipCrownLine aria-hidden="true" /> {t("crews.paidOnly")}{" "}
              <Link to="/pricing">{t("community.seePlans")}</Link>
            </p>
          )}
        </section>
      )}

      <section>
        <h2>{t("crews.browse", { count: list.length })}</h2>
        {list.length === 0 && <p className="dl-tool__hint">{t("crews.none")}</p>}
        {list.map((crew) => (
          <div key={crew._id} className="dl-community__friend">
            <div className="dl-community__identity">
              <span className="dl-community__avatar">
                <em>
                  <RiGroupLine aria-hidden="true" />
                </em>
              </span>
              <div>
                <strong>{crew.name}</strong>
                <span className="dl-community__meta">
                  {t("crews.members", { count: crew.members.length })}
                  {crew.bio ? ` — ${crew.bio.slice(0, 80)}` : ""}
                </span>
              </div>
            </div>
            {!myCrew && !crew.hasRequested && (
              <button
                type="button"
                className="dl-pill dl-pill--violet"
                onClick={() => act(joinCrew, crew._id)}
              >
                <RiUserAddLine aria-hidden="true" /> {t("crews.join")}
              </button>
            )}
            {crew.hasRequested && <span className="dl-pill">{t("crews.requested")}</span>}
          </div>
        ))}
      </section>
    </div>
  );
};

const FriendIdentity = ({ user, sub }) => (
  <div className="dl-community__identity">
    <span className="dl-community__avatar">
      {user.avatar ? <img src={user.avatar} alt="" /> : <em>{user.name?.[0]?.toUpperCase()}</em>}
    </span>
    <div>
      {user.isProfilePublic ? (
        <Link to={`/dj/${user._id}`}>
          <strong>{user.name}</strong>
        </Link>
      ) : (
        <strong>{user.name}</strong>
      )}
      {sub && <span className="dl-community__meta">{sub}</span>}
    </div>
  </div>
);

export default CommunityScreen;
