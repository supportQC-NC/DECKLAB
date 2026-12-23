// screens/academy/VerifyCertificateScreen.jsx — vérification PUBLIQUE d'un
// certificat DeckLab (IDEA-025) : atteint par le QR ou le lien du document.
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { RiVerifiedBadgeFill, RiCloseCircleFill } from "react-icons/ri";
import { useVerifyCertificateQuery } from "../../slices/academyApiSlice";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import "./Certificate.scss";

const VerifyCertificateScreen = () => {
  const { t } = useTranslation();
  const { certId } = useParams();
  const { data: cert, isLoading, error } = useVerifyCertificateQuery(certId);

  return (
    <div className="dl-cert-page container">
      {isLoading && <WaveLoader />}

      {!isLoading && (error || !cert) && (
        <div className="dl-cert-verify is-invalid">
          <RiCloseCircleFill aria-hidden="true" />
          <h1>{t("certificate.invalid")}</h1>
          <p>{t("certificate.invalidHint")}</p>
          <Link to="/academy" className="dl-pill">DeckLab Academy</Link>
        </div>
      )}

      {cert && (
        <div className="dl-cert-verify">
          <RiVerifiedBadgeFill aria-hidden="true" />
          <h1>{t("certificate.validTitle")}</h1>
          <p>
            {t("certificate.validText", {
              name: cert.studentName,
              course: cert.courseTitle,
            })}
          </p>
          <p className="dl-cert-verify__meta">
            {new Date(cert.certifiedAt).toLocaleDateString()} · ID{" "}
            <code>{cert.certificateId}</code>
          </p>
          <Link to="/academy" className="dl-pill">
            {t("certificate.discover")}
          </Link>
        </div>
      )}
    </div>
  );
};

export default VerifyCertificateScreen;
