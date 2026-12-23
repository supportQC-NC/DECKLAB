// screens/legal/LegalScreen.jsx — documents légaux publics (DEC-043) :
// mentions légales, CGU, CGV. Contenu markdown édité dans l'admin
// (Paramètres → legal.mentions / legal.cgu / legal.cgv).
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ReactMarkdown from "react-markdown";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useGetLegalDocQuery } from "../../slices/configApiSlice";
import "../blog/Blog.scss";

const DOCS = ["mentions", "cgu", "cgv"];

const LegalScreen = () => {
  const { t, i18n } = useTranslation();
  const { doc } = useParams();
  const valid = DOCS.includes(doc);
  const { data, isLoading, error } = useGetLegalDocQuery(doc, { skip: !valid });

  if (!valid || error) {
    return (
      <div className="dl-article container" style={{ paddingTop: 120 }}>
        <p className="dl-admin-page__error">{t("legal.notFound")}</p>
        <Link to="/">← DeckLab</Link>
      </div>
    );
  }
  if (isLoading) {
    return (
      <div className="dl-article container" style={{ paddingTop: 120 }}>
        <WaveLoader />
      </div>
    );
  }

  return (
    <div className="dl-article container" style={{ paddingTop: 120, paddingBottom: 70, maxWidth: 920 }}>
      <nav className="dl-legal__nav" style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 24 }}>
        {DOCS.map((key) => (
          <Link
            key={key}
            to={`/legal/${key}`}
            className={`dl-pill${key === doc ? " dl-pill--ok" : ""}`}
          >
            {t(`legal.docs.${key}`)}
          </Link>
        ))}
      </nav>

      <div className="dl-article__content">
        <ReactMarkdown>{data.content}</ReactMarkdown>
      </div>

      {data.updatedAt && (
        <p style={{ marginTop: 24, color: "#cac2e0", fontSize: "0.8rem" }}>
          {t("legal.updatedAt", {
            date: new Date(data.updatedAt).toLocaleDateString(
              i18n.resolvedLanguage === "en" ? "en-GB" : "fr-FR"
            ),
          })}
        </p>
      )}
    </div>
  );
};

export default LegalScreen;
