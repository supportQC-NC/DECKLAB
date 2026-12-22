// screens/NotFound/RouteErrorScreen.jsx — garde-fou d'erreur applicative
// (DEC-029) : remplace l'écran d'erreur brut de React Router.
import { useRouteError, Link } from "react-router-dom";
import Header from "../../components/layout/Header/Header";
import Footer from "../../components/layout/Footer/Footer";
import Button from "../../components/common/Button/Button";
import "../auth/AuthForm.scss";

const RouteErrorScreen = () => {
  const error = useRouteError();

  return (
    <>
      <Header />
      <main>
        <div className="dl-auth">
          <div className="dl-auth__card" style={{ textAlign: "center", maxWidth: 560 }}>
            <h1 className="dl-auth__title">Oups — la platine a sauté 💿</h1>
            <p className="dl-auth__desc">
              Une erreur inattendue s'est produite. Rechargez la page — si le
              problème persiste, revenez à l'accueil.
            </p>
            {error?.message && (
              <p className="dl-auth__error" style={{ fontFamily: "monospace", fontSize: "0.78rem" }}>
                {String(error.message).slice(0, 180)}
              </p>
            )}
            <div className="dl-tool__row" style={{ justifyContent: "center" }}>
              <Button variant="primary" onClick={() => window.location.reload()}>
                Recharger
              </Button>
              <Button variant="secondary" to="/">Accueil</Button>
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
