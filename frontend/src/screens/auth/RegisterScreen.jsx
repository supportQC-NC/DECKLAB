// screens/auth/RegisterScreen.jsx — inscription DJ ou Établissement (DEC-015).
// Pas de connexion automatique : la vérification e-mail est bloquante.
import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useRegisterMutation } from "../../slices/usersApiSlice";
import { useGetPublicConfigQuery } from "../../slices/configApiSlice";
import Turnstile from "../../components/common/Turnstile/Turnstile";
import Button from "../../components/common/Button/Button";
import "./AuthForm.scss";

const RegisterScreen = () => {
  const { t, i18n } = useTranslation();
  const [register, { isLoading }] = useRegisterMutation();
  const { data: config } = useGetPublicConfigQuery();
  const [captchaToken, setCaptchaToken] = useState(null);

  const [role, setRole] = useState("dj");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError(t("auth.errors.passwordMismatch"));
      return;
    }
    try {
      await register({
        name,
        email,
        password,
        role,
        captchaToken,
        language: (i18n.resolvedLanguage || "fr").slice(0, 2),
      }).unwrap();
      setDone(true);
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  return (
    <div className="dl-auth">
      <div className="dl-auth__card">
        <h1 className="dl-auth__title">{t("auth.register.title")}</h1>

        {done ? (
          <>
            <p className="dl-auth__success">{t("auth.register.success")}</p>
            <div className="dl-auth__links">
              <Link to="/login">{t("auth.register.loginLink")}</Link>
            </div>
          </>
        ) : (
          <form onSubmit={submit} className="dl-auth__form">
            <div className="dl-auth__field">
              <label>{t("auth.register.accountType")}</label>
              <div className="dl-auth__roles">
                <button
                  type="button"
                  className={`dl-auth__role${role === "dj" ? " is-active" : ""}`}
                  onClick={() => setRole("dj")}
                >
                  {t("auth.register.typeDj")}
                </button>
                <button
                  type="button"
                  className={`dl-auth__role${role === "pro" ? " is-active" : ""}`}
                  onClick={() => setRole("pro")}
                >
                  {t("auth.register.typePro")}
                </button>
              </div>
            </div>

            <div className="dl-auth__field">
              <label htmlFor="reg-name">
                {role === "dj" ? t("auth.register.nameDj") : t("auth.register.namePro")}
              </label>
              <input
                id="reg-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                maxLength={80}
              />
            </div>

            <div className="dl-auth__field">
              <label htmlFor="reg-email">{t("auth.email")}</label>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="dl-auth__field">
              <label htmlFor="reg-password">{t("auth.password")}</label>
              <input
                id="reg-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
              />
            </div>

            <div className="dl-auth__field">
              <label htmlFor="reg-confirm">{t("auth.confirmPassword")}</label>
              <input
                id="reg-confirm"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
              />
            </div>

            <Turnstile siteKey={config?.turnstileSiteKey} onToken={setCaptchaToken} />

            {error && <p className="dl-auth__error">{error}</p>}

            <Button variant="primary" type="submit" disabled={isLoading || !captchaToken}>
              {t("auth.register.submit")}
            </Button>

            <div className="dl-auth__links">
              <span>
                {t("auth.register.haveAccount")}{" "}
                <Link to="/login">{t("auth.register.loginLink")}</Link>
              </span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default RegisterScreen;
