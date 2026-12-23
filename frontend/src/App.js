// src/App.js — layout global : header fixe, contenu routé, footer,
// toasts et remontée en haut de page à chaque navigation (DEC-029).
import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "./components/layout/Header/Header";
import Footer from "./components/layout/Footer/Footer";
import Toaster from "./components/common/Toaster/Toaster";
import CookieNotice from "./components/common/CookieNotice/CookieNotice";

const App = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Header />
      <main key={pathname} className="dl-page">
        <Outlet />
      </main>
      <Footer />
      <Toaster />
      <CookieNotice />
    </>
  );
};

export default App;
