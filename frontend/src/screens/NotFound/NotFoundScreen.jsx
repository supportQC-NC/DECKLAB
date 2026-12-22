// screens/NotFound/NotFoundScreen.jsx — page 404 (DEC-029).
import { useTranslation } from "react-i18next";
import Button from "../../components/common/Button/Button";
import Waveform from "../../components/common/Waveform/Waveform";
import "../auth/AuthForm.scss";

const NotFoundScreen = () => {
  const { t } = useTranslation();
  return (
    <div className="dl-auth">
      <div className="dl-auth__card" style={{ textAlign: "center", maxWidth: 560 }}>
        <h1 className="dl-auth__title" style={{ fontSize: "2.6rem" }}>404</h1>
        <p className="dl-auth__desc">{t("notfound.text")}</p>
        <Waveform height={70} />
        <div className="dl-tool__row" style={{ justifyContent: "center" }}>
          <Button variant="primary" to="/">{t("notfound.home")}</Button>
          <Button variant="secondary" to="/map">DJ Map</Button>
        </div>
      </div>
    </div>
  );
};

export default NotFoundScreen;
