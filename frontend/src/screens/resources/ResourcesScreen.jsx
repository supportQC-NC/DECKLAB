// screens/resources/ResourcesScreen.jsx — module Ressources (DEC-078).
// Bibliothèque de liens de référence réservée aux abonnés : tutos, guides,
// sites de musique et de mashups. Classement par thèmes, badges colorés,
// recherche, tri, propositions des abonnés validées par un admin.
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  RiBookmark3Line,
  RiExternalLinkLine,
  RiAddLine,
  RiSendPlaneLine,
  RiVipCrownLine,
  RiFireLine,
  RiTimeLine,
  RiHeartLine,
  RiHeartFill,
  RiErrorWarningLine,
} from "react-icons/ri";
import Button from "../../components/common/Button/Button";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import usePageTitle from "../../hooks/usePageTitle";
import {
  useGetResourceMetaQuery,
  useGetResourceLinksQuery,
  useGetResourceCollectionsQuery,
  useClickResourceLinkMutation,
  useToggleResourceFavoriteMutation,
  useReportResourceBrokenMutation,
  useProposeResourceMutation,
  useGetMyResourceProposalsQuery,
} from "../../slices/resourcesApiSlice";
import "./Resources.scss";

const EMPTY_FORM = { title: "", url: "", description: "", theme: "", badges: [] };

const domainOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

const ResourcesScreen = () => {
  const { t, i18n } = useTranslation();
  usePageTitle(t("resources.title"));
  const { userInfo } = useSelector((state) => state.auth);
  const lang = (i18n.resolvedLanguage || "fr").slice(0, 2);
  const tagName = (tag) => (lang === "en" ? tag?.nameEn : tag?.nameFr) || tag?.nameFr || "";

  const isPaid =
    (userInfo?.subscription?.status === "active" &&
      userInfo?.subscription?.plan &&
      userInfo.subscription.plan !== "free") ||
    ["moderateur", "admin", "superadmin"].includes(userInfo?.role);

  const [theme, setTheme] = useState("");
  const [badge, setBadge] = useState("");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("");
  const [favOnly, setFavOnly] = useState(false); // « Ma sélection »
  const [activeCollection, setActiveCollection] = useState(null); // vue collection
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(null); // null = formulaire fermé
  const [feedback, setFeedback] = useState(null);

  const { data: meta } = useGetResourceMetaQuery(undefined, { skip: !isPaid });
  const { data, isLoading, isFetching } = useGetResourceLinksQuery(
    { page, theme, badge, q, sort, favorite: favOnly ? "1" : "" },
    { skip: !isPaid }
  );
  const { data: collections } = useGetResourceCollectionsQuery(undefined, { skip: !isPaid });
  const { data: myProposals } = useGetMyResourceProposalsQuery(undefined, { skip: !isPaid });
  const [clickResource] = useClickResourceLinkMutation();
  const [toggleFavorite] = useToggleResourceFavoriteMutation();
  const [reportBroken] = useReportResourceBrokenMutation();
  const [propose, { isLoading: proposing }] = useProposeResourceMutation();

  const favoriteClick = (e, id) => {
    e.preventDefault(); // la carte est un lien — ne pas ouvrir la ressource
    e.stopPropagation();
    toggleFavorite(id);
  };

  const brokenClick = async (e, resource) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm(t("resources.brokenConfirm", { title: resource.title }))) return;
    try {
      const res = await reportBroken(resource._id).unwrap();
      setFeedback({ ok: true, text: res.message });
    } catch {
      /* non bloquant */
    }
  };

  const themes = useMemo(() => meta?.themes || [], [meta]);
  const badges = useMemo(() => meta?.badges || [], [meta]);

  const pick = (setter, current, value) => {
    setter(current === value ? "" : value);
    setPage(1);
  };

  const submitProposal = async (e) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const res = await propose(form).unwrap();
      setFeedback({ ok: true, text: res.message });
      setForm(null);
    } catch (err) {
      setFeedback({ ok: false, text: err?.data?.message || t("auth.errors.generic") });
    }
  };

  const toggleFormBadge = (id) =>
    setForm((f) => ({
      ...f,
      badges: f.badges.includes(id) ? f.badges.filter((b) => b !== id) : [...f.badges, id].slice(0, 5),
    }));

  // ===== Portes d'accès =====
  if (!userInfo || !isPaid) {
    return (
      <div className="dl-resources container">
        <header className="dl-resources__head">
          <h1>
            <RiBookmark3Line aria-hidden="true" /> {t("resources.title")}
          </h1>
          <p>{t("resources.subtitle")}</p>
        </header>
        <div className="dl-resources__gate">
          <ul className="dl-feature__checklist">
            {[1, 2, 3, 4].map((n) => (
              <li key={n}>✓ {t(`resources.gate.f${n}`)}</li>
            ))}
          </ul>
          {!userInfo ? (
            <p className="dl-auth__success">
              {t("booking.loginGate")} <Link to="/login">{t("auth.header.login")}</Link>
            </p>
          ) : (
            <>
              <p className="dl-pill dl-pill--violet dl-resources__gate-pill">
                <RiVipCrownLine aria-hidden="true" /> {t("resources.paidOnly")}
              </p>
              <div className="dl-tool__row">
                <Button variant="primary" to="/pricing">{t("community.seePlans")}</Button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  const resources = data?.resources || [];
  const weeklyPick = meta?.weeklyPick;

  // Carte de ressource — partagée entre la bibliothèque et les collections.
  const renderCard = (resource) => (
    <a
      key={resource._id}
      className="dl-resources__card"
      href={resource.url}
      target="_blank"
      rel="noreferrer noopener"
      onClick={() => clickResource(resource._id)}
    >
      <div className="dl-resources__card-top">
        <span className="dl-resources__theme">{tagName(resource.theme)}</span>
        <button
          type="button"
          className={`dl-resources__fav${resource.isFavorite ? " is-on" : ""}`}
          onClick={(e) => favoriteClick(e, resource._id)}
          aria-label={t("resources.favToggle")}
          title={t("resources.favToggle")}
        >
          {resource.isFavorite ? <RiHeartFill aria-hidden="true" /> : <RiHeartLine aria-hidden="true" />}
          {resource.favoritesCount > 0 && <i>{resource.favoritesCount}</i>}
        </button>
      </div>
      <div className="dl-resources__identity">
        <img
          className="dl-resources__favicon"
          src={`https://www.google.com/s2/favicons?domain=${domainOf(resource.url)}&sz=64`}
          alt=""
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
        <div>
          <h3>{resource.title}</h3>
          <span className="dl-resources__domain">
            {domainOf(resource.url)} <RiExternalLinkLine aria-hidden="true" />
          </span>
        </div>
      </div>
      {resource.description && <p>{resource.description}</p>}
      <div className="dl-resources__card-foot">
        {resource.badges?.length > 0 && (
          <div className="dl-resources__card-badges">
            {resource.badges.map((tag) => (
              <span key={tag._id} className="dl-resources__badge is-static" style={{ "--badge-color": tag.color }}>
                {tagName(tag)}
              </span>
            ))}
          </div>
        )}
        <button
          type="button"
          className="dl-resources__broken"
          onClick={(e) => brokenClick(e, resource)}
          title={t("resources.brokenButton")}
          aria-label={t("resources.brokenButton")}
        >
          <RiErrorWarningLine aria-hidden="true" />
        </button>
      </div>
    </a>
  );

  // ===== Vue collection (sélection éditoriale ouverte) =====
  if (activeCollection) {
    return (
      <div className="dl-resources container">
        <header className="dl-resources__head">
          <button
            type="button"
            className="dl-resources__back"
            onClick={() => setActiveCollection(null)}
          >
            ← {t("resources.collectionBack")}
          </button>
          <h1>📦 {lang === "en" ? activeCollection.nameEn : activeCollection.nameFr}</h1>
          <p>{lang === "en" ? activeCollection.descEn : activeCollection.descFr}</p>
        </header>
        <div className="dl-resources__grid">{activeCollection.resources.map(renderCard)}</div>
      </div>
    );
  }

  return (
    <div className="dl-resources container">
      <header className="dl-resources__head">
        <h1>
          <RiBookmark3Line aria-hidden="true" /> {t("resources.title")}
        </h1>
        <p>{t("resources.subtitle")}</p>
      </header>

      {/* ===== ⭐ Ressource de la semaine ===== */}
      {weeklyPick && (
        <a
          className="dl-resources__pick"
          href={weeklyPick.url}
          target="_blank"
          rel="noreferrer noopener"
          onClick={() => clickResource(weeklyPick._id)}
        >
          <span className="dl-resources__pick-label">⭐ {t("resources.weeklyPick")}</span>
          <div className="dl-resources__pick-body">
            <img
              className="dl-resources__favicon"
              src={`https://www.google.com/s2/favicons?domain=${domainOf(weeklyPick.url)}&sz=64`}
              alt=""
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <div>
              <h2>{weeklyPick.title}</h2>
              <p>{weeklyPick.description}</p>
              <span className="dl-resources__domain">
                {domainOf(weeklyPick.url)} <RiExternalLinkLine aria-hidden="true" />
              </span>
            </div>
          </div>
        </a>
      )}

      {/* ===== Collections éditoriales ===== */}
      {collections?.length > 0 && (
        <div className="dl-resources__collections">
          {collections.map((collection) => (
            <button
              key={collection._id}
              type="button"
              className="dl-resources__collection"
              onClick={() => setActiveCollection(collection)}
            >
              <strong>📦 {lang === "en" ? collection.nameEn : collection.nameFr}</strong>
              <span>{lang === "en" ? collection.descEn : collection.descFr}</span>
              <em>{t("resources.collectionCount", { count: collection.resources.length })}</em>
            </button>
          ))}
        </div>
      )}

      {/* ===== Filtres ===== */}
      <div className="dl-resources__filters">
        <input
          type="search"
          className="dl-resources__search"
          placeholder={t("resources.searchPlaceholder")}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          aria-label={t("resources.searchPlaceholder")}
        />
        <div className="dl-resources__chips" role="group" aria-label={t("resources.themes")}>
          <button
            type="button"
            className={`dl-blog__filter${theme === "" ? " is-active" : ""}`}
            onClick={() => pick(setTheme, theme, "")}
          >
            {t("resources.allThemes")}
          </button>
          {themes.map((tag) => (
            <button
              key={tag._id}
              type="button"
              className={`dl-blog__filter${theme === tag.slug ? " is-active" : ""}`}
              onClick={() => pick(setTheme, theme, tag.slug)}
            >
              {tagName(tag)}
              {tag.count > 0 && <span className="dl-resources__count">{tag.count}</span>}
            </button>
          ))}
          <button
            type="button"
            className={`dl-blog__filter dl-resources__favfilter${favOnly ? " is-active" : ""}`}
            onClick={() => {
              setFavOnly(!favOnly);
              setPage(1);
            }}
          >
            {favOnly ? <RiHeartFill aria-hidden="true" /> : <RiHeartLine aria-hidden="true" />}{" "}
            {t("resources.mySelection")}
          </button>
        </div>
        <div className="dl-resources__chips dl-resources__chips--badges" role="group" aria-label={t("resources.badges")}>
          {badges.map((tag) => (
            <button
              key={tag._id}
              type="button"
              className={`dl-resources__badge${badge === tag.slug ? " is-active" : ""}`}
              style={{ "--badge-color": tag.color }}
              onClick={() => pick(setBadge, badge, tag.slug)}
            >
              {tagName(tag)}
            </button>
          ))}
          <span className="dl-resources__spacer" />
          <button
            type="button"
            className={`dl-blog__filter${sort === "" ? " is-active" : ""}`}
            onClick={() => setSort("")}
          >
            <RiTimeLine aria-hidden="true" /> {t("resources.sortRecent")}
          </button>
          <button
            type="button"
            className={`dl-blog__filter${sort === "popular" ? " is-active" : ""}`}
            onClick={() => setSort("popular")}
          >
            <RiFireLine aria-hidden="true" /> {t("resources.sortPopular")}
          </button>
          <button
            type="button"
            className={`dl-blog__filter${sort === "favorites" ? " is-active" : ""}`}
            onClick={() => setSort("favorites")}
          >
            <RiHeartLine aria-hidden="true" /> {t("resources.sortFavorites")}
          </button>
        </div>
      </div>

      {feedback && (
        <p className={feedback.ok ? "dl-auth__success" : "dl-admin-page__error"}>{feedback.text}</p>
      )}

      {/* ===== Liste ===== */}
      {(isLoading || isFetching) && <WaveLoader />}
      {!isLoading && resources.length === 0 && (
        <p className="dl-tool__hint dl-resources__empty">{t("resources.empty")}</p>
      )}
      <div className="dl-resources__grid">{resources.map(renderCard)}</div>

      {/* ===== Pagination ===== */}
      {data?.pages > 1 && (
        <div className="dl-tool__row dl-resources__pager">
          <Button variant="ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            ← {t("resources.prev")}
          </Button>
          <span className="dl-pill">{t("resources.pageOf", { page: data.page, pages: data.pages })}</span>
          <Button variant="ghost" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>
            {t("resources.next")} →
          </Button>
        </div>
      )}

      {/* ===== Proposer une ressource ===== */}
      <section className="dl-resources__propose">
        {!form ? (
          <div className="dl-tool__row">
            <Button variant="secondary" onClick={() => setForm({ ...EMPTY_FORM, theme: themes[0]?._id || "" })}>
              <RiAddLine aria-hidden="true" /> {t("resources.proposeButton")}
            </Button>
            <p className="dl-tool__hint">{t("resources.proposeHint")}</p>
          </div>
        ) : (
          <form className="dl-admin-form" onSubmit={submitProposal}>
            <h2>{t("resources.proposeTitle")}</h2>
            <div className="dl-admin-form__row">
              <input
                type="text"
                placeholder={t("resources.form.title")}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
                maxLength={160}
                style={{ flexGrow: 2 }}
              />
              <select
                value={form.theme}
                onChange={(e) => setForm({ ...form, theme: e.target.value })}
                required
                aria-label={t("resources.form.theme")}
              >
                {themes.map((tag) => (
                  <option key={tag._id} value={tag._id}>{tagName(tag)}</option>
                ))}
              </select>
            </div>
            <input
              type="url"
              placeholder={t("resources.form.url")}
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              required
              maxLength={500}
            />
            <textarea
              rows={2}
              placeholder={t("resources.form.description")}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              maxLength={600}
            />
            <div className="dl-resources__chips">
              {badges.map((tag) => (
                <button
                  key={tag._id}
                  type="button"
                  className={`dl-resources__badge${form.badges.includes(tag._id) ? " is-active" : ""}`}
                  style={{ "--badge-color": tag.color }}
                  onClick={() => toggleFormBadge(tag._id)}
                >
                  {tagName(tag)}
                </button>
              ))}
            </div>
            <div className="dl-admin-form__row">
              <Button variant="primary" type="submit" disabled={proposing}>
                <RiSendPlaneLine aria-hidden="true" /> {t("resources.form.submit")}
              </Button>
              <Button variant="ghost" onClick={() => setForm(null)}>{t("admin.articles.cancel")}</Button>
            </div>
            <p className="dl-tool__hint">{t("resources.form.reviewNote")}</p>
          </form>
        )}

        {/* ===== Mes propositions ===== */}
        {myProposals?.length > 0 && (
          <div className="dl-resources__mine">
            <h2>{t("resources.mineTitle")}</h2>
            {myProposals.map((proposal) => (
              <div key={proposal._id} className="dl-resources__mine-row">
                <span className="dl-resources__mine-title">{proposal.title}</span>
                <span className="dl-resources__mine-theme">{tagName(proposal.theme)}</span>
                <span className={`dl-pill dl-resources__status--${proposal.status}`}>
                  {t(`resources.status.${proposal.status}`)}
                </span>
                {proposal.status === "rejected" && proposal.rejectReason && (
                  <em className="dl-resources__reason">{proposal.rejectReason}</em>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default ResourcesScreen;
