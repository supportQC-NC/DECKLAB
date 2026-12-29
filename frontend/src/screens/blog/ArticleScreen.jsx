// screens/blog/ArticleScreen.jsx — lecture d'un article, mode « média »
// (DEC-079) : chapo, signature avec temps de lecture, partage social,
// articles liés et encart d'inscription. Les cartes de partage (Open Graph)
// sont injectées côté serveur par seoService.
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import ReactMarkdown from "react-markdown";
import usePageTitle from "../../hooks/usePageTitle";
import { useGetArticleQuery, useGetArticlesQuery } from "../../slices/blogApiSlice";
import { useGetResourceTeaserQuery } from "../../slices/resourcesApiSlice";
import ReportButton from "../../components/common/ReportButton/ReportButton";
import ShareBar from "../../components/common/ShareBar/ShareBar";
import Button from "../../components/common/Button/Button";
import "./Blog.scss";

// ~200 mots/minute : ordre de grandeur de lecture d'un article web.
const readingMinutes = (text) =>
  Math.max(1, Math.round(String(text || "").split(/\s+/).filter(Boolean).length / 200));

// ===== Mise en page « journal » dans le Markdown (DEC-079) =====
// Vidéo intégrée : ![video](https://www.youtube.com/watch?v=…) ou lien Vimeo.
// Image alignée : ![légende|left](url), ![légende|right](url), ![légende|center](url)
// — le texte s'enroule autour des images left/right, comme dans un journal.
const videoEmbedUrl = (src) => {
  const yt = String(src).match(
    /(?:youtube(?:-nocookie)?\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,20})/
  );
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vimeo = String(src).match(/vimeo\.com\/(\d{6,12})/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return null;
};

const MarkdownImg = ({ src, alt }) => {
  const [caption, align] = String(alt || "").split("|");
  if (caption.trim().toLowerCase() === "video") {
    const embed = videoEmbedUrl(src);
    if (embed) {
      return (
        <span className="dl-article__video">
          <iframe
            src={embed}
            title="Vidéo intégrée"
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </span>
      );
    }
  }
  const side = ["left", "right", "center"].includes((align || "").trim()) ? align.trim() : "center";
  return (
    <span className={`dl-article__img dl-article__img--${side}`}>
      <img src={src} alt={caption} loading="lazy" />
      {caption && <span className="dl-article__caption">{caption}</span>}
    </span>
  );
};

// Ancres du sommaire : mêmes ids côté rendu (h2) et côté liste (TOC).
const slugifyHeading = (text) =>
  String(text)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const MarkdownH2 = ({ children }) => {
  const text = Array.isArray(children) ? children.join("") : String(children ?? "");
  return <h2 id={slugifyHeading(text)}>{children}</h2>;
};

const markdownComponents = { img: MarkdownImg, h2: MarkdownH2 };

const ArticleScreen = () => {
  const { t, i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage || "fr").slice(0, 2);
  const { slug } = useParams();
  const { userInfo } = useSelector((state) => state.auth);
  const { data: article, isLoading, error } = useGetArticleQuery({
    slug,
    lang: lang === "en" ? "en" : "",
  });
  // « À lire aussi » : derniers articles de la même catégorie (sinon récents).
  const { data: related } = useGetArticlesQuery(
    {
      page: 1,
      category: article?.category?.slug || "",
      lang: lang === "en" ? "en" : "",
    },
    { skip: !article }
  );
  // Fil chronologique complet (page 1) pour la navigation précédent/suivant.
  const { data: latest } = useGetArticlesQuery(
    { page: 1, lang: lang === "en" ? "en" : "" },
    { skip: !article }
  );
  // Passerelle blog → ressources : teaser public (liens réservés aux abonnés).
  const { data: teaser } = useGetResourceTeaserQuery(undefined, { skip: !article });
  usePageTitle(article?.title);

  // Barre de progression de lecture (feature presse).
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement;
      const total = el.scrollHeight - el.clientHeight;
      setProgress(total > 0 ? Math.min(100, (el.scrollTop / total) * 100) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [slug]);

  // Sommaire automatique depuis les intertitres « ## » du Markdown.
  const tocItems = useMemo(
    () =>
      (article?.content.match(/^## .+$/gm) || []).map((line) => {
        const text = line.slice(3).trim();
        return { text, id: slugifyHeading(text) };
      }),
    [article]
  );

  if (isLoading) {
    return <div className="dl-article container"><WaveLoader /></div>;
  }
  if (error || !article) {
    return (
      <div className="dl-article container">
        <p className="dl-admin-page__error">{t("blog.notFound")}</p>
        <Link to="/blog">← {t("blog.back")}</Link>
      </div>
    );
  }

  const dateStr = new Date(article.publishedAt).toLocaleDateString(
    lang === "en" ? "en-GB" : "fr-FR",
    { day: "numeric", month: "long", year: "numeric" }
  );
  const others = (related?.articles || []).filter((a) => a.slug !== article.slug).slice(0, 3);

  // Navigation chronologique : suivant = plus récent, précédent = plus ancien.
  const feed = latest?.articles || [];
  const feedIndex = feed.findIndex((a) => a.slug === article.slug);
  const newer = feedIndex > 0 ? feed[feedIndex - 1] : null;
  const older = feedIndex >= 0 && feedIndex < feed.length - 1 ? feed[feedIndex + 1] : null;

  return (
    <article className="dl-article container">
      {/* ===== Barre de progression de lecture ===== */}
      <div className="dl-article__progress" aria-hidden="true">
        <i style={{ width: `${progress}%` }} />
      </div>

      <Link to="/blog" className="dl-article__back">
        ← {t("blog.back")}
      </Link>

      <header className="dl-article__header">
        {article.category && (
          <span className="dl-blog__tag">
            {lang === "en" ? article.category.nameEn : article.category.nameFr}
          </span>
        )}
        <h1>{article.title}</h1>
        {article.excerpt && <p className="dl-article__lede">{article.excerpt}</p>}
        <div className="dl-article__byline">
          <span className="dl-blog__meta">
            {t("blog.byline", {
              author: article.author?.name || "DeckLab",
              date: dateStr,
              minutes: readingMinutes(article.content),
            })}
            {article.views >= 20 && <> · {t("blog.views", { count: article.views })}</>}
          </span>
          <ShareBar title={article.title} />
        </div>
      </header>

      {article.coverImage && (
        <img className="dl-article__cover" src={article.coverImage} alt="" />
      )}

      {/* ===== Colonne de lecture + rail latéral (grand écran) ===== */}
      <div className="dl-article__layout">
        <div className="dl-article__main">
          <div className="dl-article__content dl-article__content--journal">
            <ReactMarkdown components={markdownComponents}>{article.content}</ReactMarkdown>
          </div>

          {/* ===== Partage de fin d'article ===== */}
          <div className="dl-article__share-end">
            <p>{t("blog.shareEnd")}</p>
            <ShareBar title={article.title} label={false} />
          </div>

          {/* ===== Article précédent / suivant ===== */}
          {(older || newer) && (
            <nav className="dl-article__pn" aria-label={t("blog.related")}>
              {older ? (
                <Link to={`/blog/${older.slug}`} className="dl-article__pn-card">
                  <span>← {t("blog.prevArticle")}</span>
                  <strong>{older.title}</strong>
                </Link>
              ) : (
                <span />
              )}
              {newer && (
                <Link to={`/blog/${newer.slug}`} className="dl-article__pn-card is-next">
                  <span>{t("blog.nextArticle")} →</span>
                  <strong>{newer.title}</strong>
                </Link>
              )}
            </nav>
          )}
        </div>

        <aside className="dl-article__rail">
          {/* ===== Sommaire automatique ===== */}
          {tocItems.length >= 3 && (
            <nav className="dl-article__toc" aria-label={t("blog.toc")}>
              <h2>{t("blog.toc")}</h2>
              <ol>
                {tocItems.map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`}>{item.text}</a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          {/* ===== La boîte à outils du DJ (passerelle Ressources) ===== */}
          {teaser?.items?.length > 0 && (
            <section className="dl-article__toolbox">
              <h2>🧰 {t("blog.toolbox.title")}</h2>
              <ul>
                {teaser.items.map((item) =>
                  item.url ? (
                    <li key={item._id}>
                      <a href={item.url} target="_blank" rel="noreferrer noopener">
                        <strong>{item.title}</strong>
                        <span>{item.domain}</span>
                      </a>
                    </li>
                  ) : (
                    <li key={item._id} className="is-locked">
                      <strong>🔒 {item.title}</strong>
                      <span>{item.domain}</span>
                    </li>
                  )
                )}
              </ul>
              {teaser.unlocked ? (
                <Link to="/resources" className="dl-article__toolbox-cta">
                  {t("blog.toolbox.browse")} →
                </Link>
              ) : (
                <>
                  <p className="dl-tool__hint">{t("blog.toolbox.locked")}</p>
                  <div className="dl-tool__row">
                    <Button variant="primary" to="/pricing">{t("community.seePlans")}</Button>
                    <Button variant="ghost" to="/resources">{t("blog.toolbox.discover")}</Button>
                  </div>
                </>
              )}
            </section>
          )}

          {others.length > 0 && (
            <section className="dl-article__related">
              <h2>{t("blog.related")}</h2>
              {others.map((a) => (
                <Link key={a.slug} to={`/blog/${a.slug}`} className="dl-blog__brief">
                  {a.coverImage && <img src={a.coverImage} alt="" loading="lazy" />}
                  <h3>{a.title}</h3>
                  {a.excerpt && <p>{a.excerpt}</p>}
                </Link>
              ))}
            </section>
          )}

          {/* ===== Porte d'entrée DeckLab (visiteurs non connectés) ===== */}
          {!userInfo && (
            <div className="dl-article__promo">
              <h2>{t("blog.promo.title")}</h2>
              <p>{t("blog.promo.text")}</p>
              <div className="dl-tool__row">
                <Button variant="primary" to="/register">{t("blog.promo.cta")}</Button>
                <Button variant="ghost" to="/pricing">{t("blog.promo.plans")}</Button>
              </div>
            </div>
          )}
        </aside>
      </div>

      <ReportButton targetType="article" targetId={article._id} />
    </article>
  );
};

export default ArticleScreen;
