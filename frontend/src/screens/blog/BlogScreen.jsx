// screens/blog/BlogScreen.jsx — liste publique des articles publiés.
import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import {
  useGetArticlesQuery,
  useGetBlogCategoriesQuery,
} from "../../slices/blogApiSlice";
import SectionTitle from "../../components/common/SectionTitle/SectionTitle";
import "./Blog.scss";

const BlogScreen = () => {
  const { t, i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage || "fr").slice(0, 2);
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState("");

  const { data, isLoading } = useGetArticlesQuery({
    page,
    category,
    lang: lang === "en" ? "en" : "",
  });
  const { data: categories } = useGetBlogCategoriesQuery();

  const catName = (c) => (lang === "en" ? c.nameEn : c.nameFr);

  return (
    <div className="dl-blog container">
      <SectionTitle
        eyebrow={t("blog.eyebrow")}
        title={t("blog.title")}
        desc={t("blog.desc")}
      />

      {categories && categories.length > 0 && (
        <div className="dl-blog__filters">
          <button
            type="button"
            className={`dl-blog__filter${category === "" ? " is-active" : ""}`}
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
              className={`dl-blog__filter${category === c.slug ? " is-active" : ""}`}
              onClick={() => {
                setCategory(c.slug);
                setPage(1);
              }}
            >
              {catName(c)}
            </button>
          ))}
        </div>
      )}

      {isLoading && <WaveLoader />}

      {data && data.articles.length === 0 && (
        <p className="dl-blog__empty">{t("blog.empty")}</p>
      )}

      {data && data.articles.length > 0 && (
        <>
          <div className="dl-blog__grid">
            {data.articles.map((article) => (
              <Link
                key={article.slug}
                to={`/blog/${article.slug}`}
                className="dl-blog__card"
              >
                {article.coverImage && (
                  <img src={article.coverImage} alt="" loading="lazy" />
                )}
                <div className="dl-blog__card-body">
                  {article.category && (
                    <span className="dl-blog__tag">
                      {catName(article.category)}
                    </span>
                  )}
                  <h2>{article.title}</h2>
                  {article.excerpt && <p>{article.excerpt}</p>}
                  <span className="dl-blog__meta">
                    {article.author?.name} ·{" "}
                    {new Date(article.publishedAt).toLocaleDateString(
                      lang === "en" ? "en-GB" : "fr-FR"
                    )}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {data.pages > 1 && (
            <div className="dl-admin-page__pager">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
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
        </>
      )}
    </div>
  );
};

export default BlogScreen;
