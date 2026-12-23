// screens/academy/CertificateScreen.jsx — certificat de fin de cours
// (IDEA-025) : document imprimable avec QR de vérification publique.
// Accessible uniquement quand TOUTES les leçons du cours sont validées.
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useGetCertificateQuery } from "../../slices/academyApiSlice";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import Button from "../../components/common/Button/Button";
import QrCode from "../../components/common/QrCode/QrCode";
import "./Certificate.scss";

const CertificateScreen = () => {
  const { t } = useTranslation();
  const { slug } = useParams();
  const { data: cert, isLoading, error } = useGetCertificateQuery(slug);

  if (isLoading) return <div className="dl-cert-page container"><WaveLoader /></div>;
  if (error || !cert) {
    return (
      <div className="dl-cert-page container">
        <p className="dl-admin-page__error">
          {error?.data?.message || t("certificate.notReady")}
        </p>
        <Link to={`/academy/${slug}`}>← {t("academy.back")}</Link>
      </div>
    );
  }

  const verifyUrl = `${window.location.origin}/verify-certificate/${cert.certificateId}`;

  return (
    <div className="dl-cert-page container">
      <div className="dl-cert-page__actions dl-no-print">
        <Button variant="primary" onClick={() => window.print()}>
          🖨 {t("invoice.print")}
        </Button>
        <Link to={`/academy/${slug}`} className="dl-pill">← {t("academy.back")}</Link>
      </div>

      <article className="dl-cert">
        <div className="dl-cert__frame">
          <span className="dl-cert__brand">
            DECK<em>LAB</em> · ACADEMY
          </span>
          <h1>{t("certificate.title")}</h1>
          <p className="dl-cert__intro">{t("certificate.awardedTo")}</p>
          <strong className="dl-cert__name">{cert.studentName}</strong>
          <p className="dl-cert__intro">{t("certificate.forCompleting")}</p>
          <h2 className="dl-cert__course">{cert.courseTitle}</h2>
          <p className="dl-cert__meta">
            {t(`academy.levels.${cert.courseLevel}`)} · {cert.lessonCount}{" "}
            {t("certificate.lessons")} · ≈ {cert.minutes} min
          </p>
          <p className="dl-cert__date">
            {new Date(cert.certifiedAt).toLocaleDateString(undefined, {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
          <div className="dl-cert__verify">
            <QrCode value={verifyUrl} size={110} />
            <div>
              <span>{t("certificate.verifyHint")}</span>
              <code>{verifyUrl.replace(/^https?:\/\//, "")}</code>
              <code>ID : {cert.certificateId}</code>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
};

export default CertificateScreen;
