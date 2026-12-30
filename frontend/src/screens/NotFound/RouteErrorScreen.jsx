// screens/NotFound/RouteErrorScreen.jsx — garde-fou d'erreur applicative
// (DEC-029) : remplace l'écran d'erreur brut de React Router.
// Audit 2026-12-30 (L9) : traduit FR/EN, et le message technique brut n'est
// plus affiché en production (fuite d'internes).
import { useRouteError, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Header from "../../components/layout/Header/Header";
import Footer from "../../components/layout/Footer/Footer";
import Button from "../../components/common/Button/Button";
import "../auth/AuthForm.scss";

const RouteErrorScreen = () => {
  const { t } = useTranslation();
  const error = useRouteError();

  return (
    <>
      <Header />
      <main>
        <div className="dl-auth">
          <div className="dl-auth__card" style={{ textAlign: "center", maxWidth: 560 }}>
            <h1 className="dl-auth__title">{t("routeError.title")}</h1>
            <p className="dl-auth__desc">{t("routeError.desc")}</p>
            {process.env.NODE_ENV !== "production" && error?.message && (
              <p className="dl-auth__error" style={{ fontFamily: "monospace", fontSize: "0.78rem" }}>
                {String(error.message).slice(0, 180)}
              </p>
            )}
            <div className="dl-tool__row" style={{ justifyContent: "center" }}>
              <Button variant="primary" onClick={() => window.location.reload()}>
                {t("routeError.reload")}
              </Button>
              <Button variant="secondary" to="/">{t("routeError.home")}</Button>
            </div>
            <p style={{ marginTop: 14 }}>
              <Link to="/">decklab</Link>
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default RouteErrorScreen;
