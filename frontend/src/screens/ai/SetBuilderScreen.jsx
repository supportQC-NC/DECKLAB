// screens/ai/SetBuilderScreen.jsx — AI Set Builder v1 (DEC-023).
// L'utilisateur fournit ses morceaux, l'IA construit l'ordre du set avec
// progression d'énergie et conseils de transition. Réservé aux connectés.
// Peut être pré-rempli par l'analyseur de bibliothèque via location.state
// (pont DEC-077 : « Construire un set avec ces titres »).
import { useState } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { RiSparkling2Line } from "react-icons/ri";
import { useBuildSetMutation } from "../../slices/aiApiSlice";
import Button from "../../components/common/Button/Button";
import { CreditsBar } from "../../components/credits/CreditsPanel";
import { downloadBlob } from "../../utils/audio";
import "../tools/Tools.scss";

const EXAMPLE = `One More Time ; 123 ; 2B ; 6
Levels ; 126 ; 11B ; 7
Strobe ; 128 ; 12A ; 5
Animals ; 128 ; 9A ; 9
Titanium ; 126 ; 12B ; 7`;

const parseTracks = (text) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split(/[;,\t]/).map((p) => p.trim());
      return {
        title: parts[0],
        bpm: parseFloat((parts[1] || "").replace(",", ".")),
        key: parts[2],
        energy: parts[3] ? Number(parts[3]) : undefined,
      };
    });

const SetBuilderScreen = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const [buildSet, { isLoading }] = useBuildSetMutation();

  const [text, setText] = useState(() => location.state?.tracksText || "");
  const [duration, setDuration] = useState("60");
  const [vibe, setVibe] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    try {
      const res = await buildSet({
        tracks: parseTracks(text),
        durationMinutes: Number(duration) || undefined,
        vibe,
      }).unwrap();
      setResult(res.plan);
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const exportCsv = () => {
    const lines = ["ordre;titre;bpm;cle;energie;transition"];
    result.set.forEach((item) =>
      lines.push(
        `${item.position};${item.title};${item.bpm};${item.key};${item.energy};"${(item.transitionToNext || "").replace(/"/g, "'")}"`
      )
    );
    downloadBlob(
      new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" }),
      "set-decklab.csv"
    );
  };

  return (
    <div className="dl-tool container">
      <div className="dl-tool__card">
        <h1 className="dl-tool__title">
          <RiSparkling2Line aria-hidden="true" /> {t("setbuilder.title")}
        </h1>
        <p className="dl-tool__hint">{t("setbuilder.hint")}</p>
        <CreditsBar action="setbuilder" />

        <form onSubmit={submit} style={{ display: "grid", gap: 16 }}>
          <textarea
            rows={8}
            className="dl-playlist-input"
            placeholder={EXAMPLE}
            value={text}
            onChange={(e) => setText(e.target.value)}
            required
          />
          <div className="dl-tool__row">
            <div className="dl-tool__field">
              <label htmlFor="sb-duration">{t("setbuilder.duration")}</label>
              <select id="sb-duration" value={duration} onChange={(e) => setDuration(e.target.value)}>
                {[30, 60, 90, 120].map((m) => (
                  <option key={m} value={m}>{m} min</option>
                ))}
              </select>
            </div>
            <div className="dl-tool__field" style={{ flexGrow: 3 }}>
              <label htmlFor="sb-vibe">{t("setbuilder.vibe")}</label>
              <input
                id="sb-vibe"
                type="text"
                placeholder={t("setbuilder.vibePlaceholder")}
                value={vibe}
                onChange={(e) => setVibe(e.target.value)}
                maxLength={300}
              />
            </div>
          </div>

          {error && <p className="dl-admin-page__error">{error}</p>}

          <Button variant="primary" type="submit" disabled={isLoading}>
            {isLoading ? t("setbuilder.building") : t("setbuilder.build")}
          </Button>
          {isLoading && <p className="dl-tool__hint">{t("setbuilder.patience")}</p>}
          <p className="dl-tool__hint">{t("setbuilder.quota")}</p>
        </form>

        {result && (
          <>
            <p className="dl-auth__success">{result.commentary}</p>

            {result.warnings?.length > 0 && (
              <p className="dl-admin-page__error">{result.warnings.join(" — ")}</p>
            )}

            <div className="dl-admin-page__table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>{t("tools.playlist.track")}</th>
                    <th>BPM</th>
                    <th>{t("tools.playlist.key")}</th>
                    <th>{t("setbuilder.energy")}</th>
                    <th>{t("setbuilder.whyHere")}</th>
                    <th>{t("setbuilder.transition")}</th>
                  </tr>
                </thead>
                <tbody>
                  {result.set.map((item) => (
                    <tr key={item.position}>
                      <td>{item.position}</td>
                      <td>{item.title}</td>
                      <td>{item.bpm}</td>
                      <td>{item.key}</td>
                      <td>
                        <span
                          aria-label={`${item.energy}/10`}
                          style={{
                            display: "inline-block",
                            width: `${(item.energy || 0) * 10}px`,
                            height: 8,
                            borderRadius: 4,
                            background: "linear-gradient(90deg,#8B2FF5,#E879F9)",
                          }}
                        />
                      </td>
                      <td style={{ whiteSpace: "normal", maxWidth: 240 }}>{item.whyHere}</td>
                      <td style={{ whiteSpace: "normal", maxWidth: 280 }}>
                        {item.transitionToNext || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="dl-tool__row">
              <Button variant="secondary" onClick={exportCsv}>
                {t("tools.playlist.export")}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SetBuilderScreen;
