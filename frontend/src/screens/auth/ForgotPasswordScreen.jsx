// screens/auth/ForgotPasswordScreen.jsx — demande du lien de réinitialisation.
import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useForgotPasswordMutation } from "../../slices/usersApiSlice";
import { useGetPublicConfigQuery } from "../../slices/configApiSlice";
import Turnstile from "../../components/common/Turnstile/Turnstile";
import Button from "../../components/common/Button/Button";
import "./AuthForm.scss";

const ForgotPasswordScreen = () => {
  const { t } = useTranslation();
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();
  const { data: config } = useGetPublicConfigQuery();
  const [captchaToken, setCaptchaToken] = useState(null);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await forgotPassword({ email, captchaToken }).unwrap();
      setMessage(res.message);
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  return (
    <div className="dl-auth">
      <div className="dl-auth__card">
        <h1 className="dl-auth__title">{t("auth.forgot.title")}</h1>
        <p className="dl-auth__desc">{t("auth.forgot.desc")}</p>

        {message ? (
          <p className="dl-auth__success">{message}</p>
        ) : (
          <form onSubmit={submit} className="dl-auth__form">
            <div className="dl-auth__field">
              <label htmlFor="forgot-email">{t("auth.email")}</label>
              <input
                id="forgot-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
            <Turnstile siteKey={config?.turnstileSiteKey} onToken={setCaptchaToken} />
            {error && <p className="dl-auth__error">{error}</p>}
            <Button variant="primary" type="submit" disabled={isLoading || !captchaToken}>
              {t("auth.forgot.submit")}
            </Button>
          </form>
        )}

        <div className="dl-auth__links">
          <Link to="/login">{t("auth.forgot.back")}</Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordScreen;
