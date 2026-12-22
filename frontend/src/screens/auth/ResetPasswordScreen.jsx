// screens/auth/ResetPasswordScreen.jsx — choix du nouveau mot de passe.
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useResetPasswordMutation } from "../../slices/usersApiSlice";
import Button from "../../components/common/Button/Button";
import "./AuthForm.scss";

const ResetPasswordScreen = () => {
  const { t } = useTranslation();
  const { token } = useParams();
  const [resetPassword, { isLoading }] = useResetPasswordMutation();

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
      await resetPassword({ token, password }).unwrap();
      setDone(true);
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  return (
    <div className="dl-auth">
      <div className="dl-auth__card">
        <h1 className="dl-auth__title">{t("auth.reset.title")}</h1>

        {done ? (
          <p className="dl-auth__success">{t("auth.reset.success")}</p>
        ) : (
          <form onSubmit={submit} className="dl-auth__form">
            <div className="dl-auth__field">
              <label htmlFor="reset-password">{t("auth.reset.newPassword")}</label>
              <input
                id="reset-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
              />
            </div>
            <div className="dl-auth__field">
              <label htmlFor="reset-confirm">{t("auth.confirmPassword")}</label>
              <input
                id="reset-confirm"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
              />
            </div>
            {error && <p className="dl-auth__error">{error}</p>}
            <Button variant="primary" type="submit" disabled={isLoading}>
              {t("auth.reset.submit")}
            </Button>
          </form>
        )}

        <div className="dl-auth__links">
          <Link to="/login">{t("auth.verify.goLogin")}</Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordScreen;
