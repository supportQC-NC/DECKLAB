// screens/auth/VerifyEmailScreen.jsx — consomme le lien reçu par e-mail.
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useVerifyEmailMutation } from "../../slices/usersApiSlice";
import "./AuthForm.scss";

const VerifyEmailScreen = () => {
  const { t } = useTranslation();
  const { token } = useParams();
  const [verifyEmail] = useVerifyEmailMutation();
  const [status, setStatus] = useState("pending"); // pending | success | error
  const launched = useRef(false); // StrictMode monte deux fois : un seul appel

  useEffect(() => {
    if (launched.current) return;
    launched.current = true;
    verifyEmail(token)
      .unwrap()
      .then(() => setStatus("success"))
      .catch(() => setStatus("error"));
  }, [token, verifyEmail]);

  return (
    <div className="dl-auth">
      <div className="dl-auth__card">
        <h1 className="dl-auth__title">{t("auth.verify.title")}</h1>
        {status === "pending" && (
          <p className="dl-auth__desc">{t("auth.verify.pending")}</p>
        )}
        {status === "success" && (
          <p className="dl-auth__success">{t("auth.verify.success")}</p>
        )}
        {status === "error" && (
          <p className="dl-auth__error">{t("auth.verify.error")}</p>
        )}
        <div className="dl-auth__links">
          <Link to="/login">{t("auth.verify.goLogin")}</Link>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmailScreen;
