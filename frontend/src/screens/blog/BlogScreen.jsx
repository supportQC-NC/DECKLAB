// screens/blog/BlogScreen.jsx — le média DeckLab (DEC-079).
// Maquette « journal d'actu » : manchette datée, une + colonne de brèves,
// puis grille éditoriale avec filets. Accessible gratuitement (porte
// d'entrée marketing de la plateforme).
import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import Button from "../../components/common/Button/Button";
import {
  useGetArticlesQuery,
  useGetBlogCategoriesQuery,
  useGetBlogArchivesQuery,
} from "../../slices/blogApiSlice";
import { useSubscribeNewsletterMutation } from "../../slices/newsletterApiSlice";
import { useGetNewsSponsorsQuery } from "../../slices/sponsorApiSlice";
import "./Blog.scss";

const BlogScreen = () => {
  const { t, i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage || "fr").slice(0, 2);
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState("");
  const [month, setMonth] = useState(""); // archives mensuelles (AAAA-MM)
  const [nlEmail, setNlEmail] = useState("");
  const [nlFeedback, setNlFeedback] = useState(null);
  const [subscribe, { isLoading: subscribing }] = useSubscribeNewsletterMutation();

  const { data, isLoading } = useGetArticlesQuery({
    page,
    category,
    month,
    lang: lang === "en" ? "en" : "",
  });
  const { data: categories } = useGetBlogCategoriesQuery();
  const { data: archives } = useGetBlogArchivesQuery();
  // Sélection de la rédaction — articles épinglés par l'admin.
  const { data: featuredData } = useGetArticlesQuery({
    page: 1,
    featured: "1",
    lang: lang === "en" ? "en" : "",
  });
  // « Les plus lus » — classement réel par vues (tri serveur).
  const { data: mostReadData } = useGetArticlesQuery({
    page: 1,
    sort: "views",
    lang: lang === "en" ? "en" : "",
  });

  const locale = lang === "en" ? "en-GB" : "fr-FR";
  const catName = (c) => (lang === "en" ? c.nameEn : c.nameFr);
  const fmtDate = (d) => new Date(d).toLocaleDateString(locale);
  const metaLine = (article) =>
    [
      article.author?.name,
      fmtDate(article.publishedAt),
      article.readingMinutes ? t("blog.readMin", { minutes: article.readingMinutes }) : null,
    ]
      .filter(Boolean)
      .join(" · ");

  const mostRead = (mostReadData?.articles || []).filter((a) => a.views > 0).slice(0, 5);
  const selection = (featuredData?.articles || []).slice(0, 4);

  const fmtMonth = (ym) => {
    const [y, m] = ym.split("-").map(Number);
    const label = new Date(y, m - 1, 1).toLocaleDateString(locale, { month: "long", year: "numeric" });
    return label.charAt(0).toUpperCase() + label.slice(1);
  };

  const submitNewsletter = async (e) => {
    e.preventDefault();
    setNlFeedback(null);
    try {
      const res = await subscribe({
        email: nlEmail,
        locale: lang,
        source: "blog",
      }).unwrap();
      setNlFeedback({ ok: true, text: res.message });
      setNlEmail("");
    } catch (err) {
      setNlFeedback({ ok: false, text: err?.data?.message || t("auth.errors.generic") });
    }
  };

  // La « édition du jour » n'apparaît qu'en page 1 sans filtre ni archive.
  const isFrontPage = page === 1 && category === "" && month === "";
  const articles = data?.articles || [];
  const une = isFrontPage ? articles[0] : null;
  const briefs = isFrontPage ? articles.slice(1, 3) : [];
  // Encarts sponsorisés (§8, DEC-084) : en une seulement, toujours badgés.
  const { data: sponsors } = useGetNewsSponsorsQuery(undefined, { skip: !isFrontPage });
  const rest = isFrontPage ? articles.slice(3) : articles;

  const kicker = (article) =>
    article.category ? catName(article.category) : t("blog.eyebrow");

  return (
    <div className="dl-blog dl-blog--journal container">
      {/* ===== Manchette ===== */}
      <header className="dl-blog__masthead">
        <span className="dl-blog__masthead-top">{t("blog.eyebrow")}</span>
        <h1>{t("blog.title")}</h1>
        <div className="dl-blog__masthead-rule">
          <span className="dl-blog__masthead-date">
            {new Date().toLocaleDateString(locale, {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </span>
          <span className="dl-blog__masthead-claim">{t("blog.desc")}</span>
        </div>
      </header>

      {categories && categories.length > 0 && (
        <nav className="dl-blog__rubriques" aria-label={t("blog.title")}>
          <button
            type="button"
            className={`dl-blog__rubrique${category === "" ? " is-active" : ""}`}
            onClick={() => {
              setCategory("");
              setPage(1);
            }}
          >
            {t("blog.all")}
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              className={`dl-blog__rubrique${category === c.slug ? " is-active" : ""}`}
              onClick={() => {
                setCategory(c.slug);
                setPage(1);
              }}
            >
              {catName(c)}
            </button>
          ))}

          {/* ===== Archives mensuelles ===== */}
          {archives && archives.length > 0 && (
            <select
              className="dl-blog__archives"
              value={month}
              onChange={(e) => {
                setMonth(e.target.value);
                setPage(1);
              }}
              aria-label={t("blog.archives")}
            >
              <option value="">{t("blog.archives")}</option>
              {archives.map((entry) => (
                <option key={entry.month} value={entry.month}>
                  {fmtMonth(entry.month)} ({entry.count})
                </option>
              ))}
            </select>
          )}
        </nav>
      )}

      {/* ===== Bandeau d'archive active ===== */}
      {month && (
        <p className="dl-blog__archive-note">
          📅 {t("blog.archiveNote", { month: fmtMonth(month) })}{" "}
          <button type="button" onClick={() => { setMonth(""); setPage(1); }}>
            {t("blog.archiveClear")}
          </button>
        </p>
      )}

      {/* ===== Ticker « dernière minute » ===== */}
      {isFrontPage && articles.length > 1 && (
        <div className="dl-blog__ticker" aria-hidden="true">
          <span className="dl-blog__ticker-label">⚡ {t("blog.ticker")}</span>
          <div className="dl-blog__ticker-viewport">
            <div className="dl-blog__ticker-track">
              {[...articles, ...articles].map((article, i) => (
                <Link key={`${article.slug}-${i}`} to={`/blog/${article.slug}`} tabIndex={-1}>
                  <em>{article.category ? catName(article.category) : ""}</em> {article.title}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===== La sélection de la rédaction (articles épinglés) ===== */}
      {isFrontPage && selection.length > 0 && (
        <section className="dl-blog__selection">
          <h2 className="dl-blog__selection-title">★ {t("blog.selection")}</h2>
          <div className="dl-blog__selection-row">
            {selection.map((article) => (
              <Link key={article.slug} to={`/blog/${article.slug}`} className="dl-blog__selection-card">
                {article.coverImage && <img src={article.coverImage} alt="" loading="lazy" />}
                <span className="dl-blog__kicker">{kicker(article)}</span>
                <h3>{article.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}

      {isLoading && <WaveLoader />}

      {data && articles.length === 0 && (
        <p className="dl-blog__empty">{t("blog.empty")}</p>
      )}

      {/* ===== La une + brèves ===== */}
      {une && (
        <section className="dl-blog__front">
          <Link to={`/blog/${une.slug}`} className="dl-blog__une-story">
            <span className="dl-blog__kicker">
              {t("blog.une")} · {kicker(une)}
            </span>
            <h2>{une.title}</h2>
            {une.excerpt && <p className="dl-blog__une-excerpt">{une.excerpt}</p>}
            {une.coverImage && <img src={une.coverImage} alt="" />}
            <span className="dl-blog__meta">{metaLine(une)}</span>
          </Link>

          <aside className="dl-blog__briefs">
            {briefs.map((article) => (
              <Link
                key={article.slug}
                to={`/blog/${article.slug}`}
                className="dl-blog__brief"
              >
                <span className="dl-blog__kicker">{kicker(article)}</span>
                <h3>{article.title}</h3>
                {article.excerpt && <p>{article.excerpt}</p>}
                <span className="dl-blog__meta">
                  {fmtDate(article.publishedAt)}
                  {article.readingMinutes ? ` · ${t("blog.readMin", { minutes: article.readingMinutes })}` : ""}
                </span>
              </Link>
            ))}

            {/* ===== Les plus lus (classement réel par vues) ===== */}
            {mostRead.length >= 3 && (
              <div className="dl-blog__mostread">
                <h3 className="dl-blog__mostread-title">🔥 {t("blog.mostRead")}</h3>
                <ol>
                  {mostRead.map((article, i) => (
                    <li key={article.slug}>
                      <Link to={`/blog/${article.slug}`}>
                        <span className="dl-blog__mostread-rank">{i + 1}</span>
                        <span>{article.title}</span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </aside>
        </section>
      )}

      {/* ===== Encarts sponsorisés (§8, DEC-084) — TOUJOURS badgés ===== */}
      {isFrontPage && sponsors?.length > 0 && (
        <section className="dl-blog__sponsors">
          {sponsors.map((item) => (
            <Link
              key={item.id}
              to={`/map?venue=${item.venue._id}`}
              className="dl-blog__sponsor-card"
            >
              <em className="dl-pill dl-pill--sponsored">{t("map.sponsored")}</em>
              {item.venue.coverPhoto && <img src={item.venue.coverPhoto} alt="" loading="lazy" />}
              <strong>{item.venue.name}</strong>
              <span>
                {t(`venues.types.${item.venue.type}`)} · {item.venue.city}, {item.venue.country}
              </span>
            </Link>
          ))}
        </section>
      )}

      {/* ===== Encart newsletter (porte d'entrée du média) ===== */}
      {isFrontPage && (
        <section className="dl-blog__nl">
          <div className="dl-blog__nl-text">
            <h2>{t("blog.nl.title")}</h2>
            <p>{t("blog.nl.text")}</p>
          </div>
          <form className="dl-blog__nl-form" onSubmit={submitNewsletter}>
            <input
              type="email"
              required
              placeholder={t("footer.newsletterPlaceholder")}
              value={nlEmail}
              onChange={(e) => setNlEmail(e.target.value)}
              aria-label={t("footer.newsletterTitle")}
            />
            <Button variant="primary" type="submit" disabled={subscribing}>
              {t("footer.newsletterButton")}
            </Button>
          </form>
          {nlFeedback && (
            <p className={nlFeedback.ok ? "dl-auth__success" : "dl-admin-page__error"}>
              {nlFeedback.text}
            </p>
          )}
        </section>
      )}

      {/* ===== Le reste de l'édition ===== */}
      {rest.length > 0 && (
        <section className="dl-blog__edition">
          {isFrontPage && <h2 className="dl-blog__edition-title">{t("blog.more")}</h2>}
          <div className="dl-blog__columns">
            {rest.map((article) => (
              <Link
                key={article.slug}
                to={`/blog/${article.slug}`}
                className="dl-blog__story"
              >
                <span className="dl-blog__kicker">{kicker(article)}</span>
                <h3>{article.title}</h3>
                {article.coverImage && (
                  <img src={article.coverImage} alt="" loading="lazy" />
                )}
                {article.excerpt && <p>{article.excerpt}</p>}
                <span className="dl-blog__meta">{metaLine(article)}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {data?.pages > 1 && (
        <div className="dl-admin-page__pager">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            ←
          </button>
          <span>
            {page} / {data.pages}
          </span>
          <button
            type="button"
            disabled={page >= data.pages}
            onClick={() => setPage((p) => p + 1)}
          >
            →
          </button>
        </div>
      )}
    </div>
  );
};

export default BlogScreen;
