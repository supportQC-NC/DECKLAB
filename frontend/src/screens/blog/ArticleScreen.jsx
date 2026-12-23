// screens/blog/ArticleScreen.jsx — lecture d'un article (Markdown rendu).
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import ReactMarkdown from "react-markdown";
import usePageTitle from "../../hooks/usePageTitle";
import { useGetArticleQuery } from "../../slices/blogApiSlice";
import ReportButton from "../../components/common/ReportButton/ReportButton";
import "./Blog.scss";

const ArticleScreen = () => {
  const { t, i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage || "fr").slice(0, 2);
  const { slug } = useParams();
  const { data: article, isLoading, error } = useGetArticleQuery({
    slug,
    lang: lang === "en" ? "en" : "",
  });
  usePageTitle(article?.title);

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

  return (
    <article className="dl-article container">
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
        <span className="dl-blog__meta">
          {article.author?.name} ·{" "}
          {new Date(article.publishedAt).toLocaleDateString(
            lang === "en" ? "en-GB" : "fr-FR"
          )}
        </span>
      </header>

      {article.coverImage && (
        <img className="dl-article__cover" src={article.coverImage} alt="" />
      )}

      <div className="dl-article__content">
        <ReactMarkdown>{article.content}</ReactMarkdown>
      </div>

      <ReportButton targetType="article" targetId={article._id} />
    </article>
  );
};

export default ArticleScreen;
