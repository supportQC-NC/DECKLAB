// screens/auth/LoginScreen.jsx — connexion ; refusée tant que l'e-mail n'est
// pas vérifié (code EMAIL_NOT_VERIFIED → proposition de renvoi du lien).
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  useLoginMutation,
  useResendVerificationMutation,
} from "../../slices/usersApiSlice";
import { setCredentials } from "../../slices/authSlice";
import { toast } from "../../components/common/Toaster/toast";
import Button from "../../components/common/Button/Button";
import "./AuthForm.scss";

const LoginScreen = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [resend] = useResendVerificationMutation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [notVerified, setNotVerified] = useState(false);
  const [resent, setResent] = useState(false);
  // Double authentification (IDEA-028) : le serveur demande un code TOTP.
  const [totpRequired, setTotpRequired] = useState(false);
  const [totp, setTotp] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setNotVerified(false);
    try {
      const user = await login({ email, password, totp: totp || undefined }).unwrap();
      if (user?.code === "TOTP_REQUIRED") {
        setTotpRequired(true);
        return;
      }
      dispatch(setCredentials(user));
      toast(`Bon retour, ${user.profile?.artistName || user.name} !`);
      navigate("/dashboard");
    } catch (err) {
      if (err?.data?.code === "EMAIL_NOT_VERIFIED") {
        setNotVerified(true);
      } else {
        setError(err?.data?.message || t("auth.errors.generic"));
      }
    }
  };

  const resendLink = async () => {
    try {
      await resend({ email }).unwrap();
      setResent(true);
    } catch {
      setError(t("auth.errors.generic"));
    }
  };

  return (
    <div className="dl-auth">
      <div className="dl-auth__card">
        <h1 className="dl-auth__title">{t("auth.login.title")}</h1>

        <form onSubmit={submit} className="dl-auth__form">
          <div className="dl-auth__field">
            <label htmlFor="login-email">{t("auth.email")}</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="dl-auth__field">
            <label htmlFor="login-password">{t("auth.password")}</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          {totpRequired && (
            <div className="dl-auth__field">
              <label htmlFor="login-totp">{t("auth.login.totp")}</label>
              <input
                id="login-totp"
                type="text"
                maxLength={9}
                value={totp}
                onChange={(e) => setTotp(e.target.value)}
                placeholder="123456"
                autoFocus
                style={{ letterSpacing: "0.3em", fontFamily: "monospace" }}
              />
              <p className="dl-auth__desc" style={{ marginTop: 6 }}>
                {t("auth.login.totpBackupHint")}
              </p>
            </div>
          )}

          {error && <p className="dl-auth__error">{error}</p>}

          {notVerified && (
            <div className="dl-auth__error">
              {t("auth.login.notVerified")}{" "}
              {resent ? (
                <strong>{t("auth.login.resendDone")}</strong>
              ) : (
                <button
                  type="button"
                  className="dl-auth__role"
                  onClick={resendLink}
                >
                  {t("auth.login.resend")}
                </button>
              )}
            </div>
          )}

          <Button variant="primary" type="submit" disabled={isLoading}>
            {t("auth.login.submit")}
          </Button>

          <div className="dl-auth__links">
            <Link to="/forgot-password">{t("auth.login.forgot")}</Link>
            <span>
              {t("auth.login.noAccount")}{" "}
              <Link to="/register">{t("auth.login.registerLink")}</Link>
            </span>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginScreen;
