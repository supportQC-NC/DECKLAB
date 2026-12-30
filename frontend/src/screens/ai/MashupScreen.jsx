// screens/ai/MashupScreen.jsx — Mashup Finder (CLAUDE.md §4.5, DEC-084).
// Réservé DJ Pro/admin : l'IA repère les paires acapella/instrumental
// compatibles (Camelot + BPM) dans la bibliothèque fournie et propose la
// construction (montée vocale, drop). Teaser verrouillé pour les autres plans.
import { useState } from "react";
import { useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { RiSoundModuleLine } from "react-icons/ri";
import { useFindMashupsMutation } from "../../slices/aiApiSlice";
import Button from "../../components/common/Button/Button";
import { CreditsBar } from "../../components/credits/CreditsPanel";
import usePageTitle from "../../hooks/usePageTitle";
import "../tools/Tools.scss";

const EXAMPLE = `Acapella Queen ; 124 ; 8A ; acapella
Deep Groove ; 122 ; 8A ; instrumental
Big Room Anthem ; 128 ; 9A ; full
Vocal Heaven ; 126 ; 7B ; acapella`;

// titre ; BPM ; clé Camelot ; type (acapella/instrumental/full, optionnel)
const parseTracks = (text) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split(/[;,\t]/).map((p) => p.trim());
      const kind = (parts[3] || "").toLowerCase();
      return {
        title: parts[0],
        bpm: parseFloat((parts[1] || "").replace(",", ".")),
        key: parts[2],
        kind: ["acapella", "instrumental", "full"].includes(kind) ? kind : undefined,
      };
    });

const MashupScreen = () => {
  const { t } = useTranslation();
  usePageTitle(t("mashup.title"));
  const location = useLocation();
  const { userInfo } = useSelector((state) => state.auth);
  const [findMashups, { isLoading }] = useFindMashupsMutation();

  const hasAccess =
    ["admin", "superadmin"].includes(userInfo?.role) ||
    (userInfo?.subscription?.status === "active" && userInfo?.subscription?.plan === "dj_pro");

  const [text, setText] = useState(() => location.state?.tracksText || "");
  const [goal, setGoal] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    try {
      const res = await findMashups({ tracks: parseTracks(text), goal }).unwrap();
      setResult(res);
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  // 🔒 Teaser pour les plans sans accès (comme Promo Studio).
  if (userInfo && !hasAccess) {
    return (
      <div className="dl-tool container">
        <div className="dl-tool__card">
          <h1 className="dl-tool__title">
            <RiSoundModuleLine aria-hidden="true" /> {t("mashup.title")} 🔒
          </h1>
          <p className="dl-tool__hint">{t("mashup.teaser")}</p>
          <ul className="dl-tool__hint" style={{ paddingLeft: 18, display: "grid", gap: 6 }}>
            <li>{t("mashup.teaser1")}</li>
            <li>{t("mashup.teaser2")}</li>
            <li>{t("mashup.teaser3")}</li>
          </ul>
          <Button variant="primary" to="/pricing">{t("community.seePlans")}</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="dl-tool container">
      <div className="dl-tool__card">
        <h1 className="dl-tool__title">
          <RiSoundModuleLine aria-hidden="true" /> {t("mashup.title")}
        </h1>
        <p className="dl-tool__hint">{t("mashup.hint")}</p>
        <CreditsBar action="mashup" />

        <form onSubmit={submit} style={{ display: "grid", gap: 16 }}>
          <textarea
            rows={8}
            className="dl-playlist-input"
            placeholder={EXAMPLE}
            value={text}
            onChange={(e) => setText(e.target.value)}
            required
          />
          <p className="dl-tool__hint">{t("mashup.format")}</p>
          <div className="dl-tool__field">
            <label htmlFor="mf-goal">{t("mashup.goal")}</label>
            <input
              id="mf-goal"
              type="text"
              placeholder={t("mashup.goalPh")}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              maxLength={300}
            />
          </div>

          {error && <p className="dl-admin-page__error">{error}</p>}
          <Button variant="primary" type="submit" disabled={isLoading}>
            {isLoading ? t("mashup.searching") : t("mashup.search")}
          </Button>
        </form>

        {result && (
          <>
            <p className="dl-auth__success">{result.commentary}</p>
            {result.pairs.length === 0 && (
              <p className="dl-tool__hint">{t("mashup.none")}</p>
            )}

            {result.pairs.map((pair, index) => (
              <div key={index} className="dl-tool__card" style={{ marginTop: 14 }}>
                <div className="dl-tool__row" style={{ justifyContent: "space-between" }}>
                  <strong>
                    🎤 {pair.vocal} <span style={{ opacity: 0.6 }}>×</span> 🎛 {pair.instrumental}
                  </strong>
                  <em className="dl-pill dl-pill--violet">{pair.score}/10</em>
                </div>
                <p><strong>{t("mashup.keyWork")}</strong> {pair.keyWork}</p>
                <p><strong>{t("mashup.bpmWork")}</strong> {pair.bpmWork}</p>
                <p><strong>{t("mashup.structure")}</strong> {pair.structure}</p>
                {pair.warning && <p className="dl-admin-page__error">⚠ {pair.warning}</p>}
              </div>
            ))}

            {result.tips?.length > 0 && (
              <ul className="dl-tool__hint" style={{ paddingLeft: 18, display: "grid", gap: 6, marginTop: 14 }}>
                {result.tips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MashupScreen;
