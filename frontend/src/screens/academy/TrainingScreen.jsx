// screens/academy/TrainingScreen.jsx — programme d'entraînement personnalisé
// (CLAUDE.md §4.1, DEC-087) : l'IA construit 4 semaines de pratique selon le
// niveau, les objectifs et le temps disponible. 2 crédits IA.
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { RiCalendarCheckLine } from "react-icons/ri";
import Button from "../../components/common/Button/Button";
import { CreditsBar } from "../../components/credits/CreditsPanel";
import usePageTitle from "../../hooks/usePageTitle";
import { useBuildTrainingMutation } from "../../slices/aiApiSlice";
import "../tools/Tools.scss";

const TrainingScreen = () => {
  const { t } = useTranslation();
  usePageTitle(t("training.title"));
  const [buildTraining, { isLoading }] = useBuildTrainingMutation();

  const [level, setLevel] = useState("debutant");
  const [goals, setGoals] = useState("");
  const [hoursPerWeek, setHoursPerWeek] = useState("4");
  const [gear, setGear] = useState("");
  const [program, setProgram] = useState(null);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setProgram(null);
    try {
      const res = await buildTraining({
        level,
        goals,
        hoursPerWeek: Number(hoursPerWeek),
        gear,
      }).unwrap();
      setProgram(res);
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  return (
    <div className="dl-tool container">
      <div className="dl-tool__card">
        <h1 className="dl-tool__title">
          <RiCalendarCheckLine aria-hidden="true" /> {t("training.title")}
        </h1>
        <p className="dl-tool__hint">{t("training.hint")}</p>
        <CreditsBar action="training" />

        <form onSubmit={submit} style={{ display: "grid", gap: 16 }}>
          <div className="dl-tool__row">
            <div className="dl-tool__field">
              <label htmlFor="tr-level">{t("training.level")}</label>
              <select id="tr-level" value={level} onChange={(e) => setLevel(e.target.value)}>
                <option value="debutant">{t("equipment.levels.beginner")}</option>
                <option value="confirme">{t("equipment.levels.intermediate")}</option>
                <option value="pro">{t("equipment.levels.pro")}</option>
              </select>
            </div>
            <div className="dl-tool__field">
              <label htmlFor="tr-hours">{t("training.hours")}</label>
              <input
                id="tr-hours"
                type="number"
                min="1"
                max="30"
                value={hoursPerWeek}
                onChange={(e) => setHoursPerWeek(e.target.value)}
              />
            </div>
          </div>
          <div className="dl-tool__field">
            <label htmlFor="tr-goals">{t("training.goals")}</label>
            <input
              id="tr-goals"
              type="text"
              placeholder={t("training.goalsPh")}
              value={goals}
              onChange={(e) => setGoals(e.target.value)}
              maxLength={300}
            />
          </div>
          <div className="dl-tool__field">
            <label htmlFor="tr-gear">{t("training.gear")}</label>
            <input
              id="tr-gear"
              type="text"
              placeholder={t("training.gearPh")}
              value={gear}
              onChange={(e) => setGear(e.target.value)}
              maxLength={150}
            />
          </div>

          {error && <p className="dl-admin-page__error">{error}</p>}
          <Button variant="primary" type="submit" disabled={isLoading}>
            {isLoading ? t("training.building") : t("training.build")}
          </Button>
        </form>

        {program && (
          <>
            <p className="dl-auth__success">{program.summary}</p>
            {program.weeks.map((week, index) => (
              <div key={index} className="dl-tool__card" style={{ marginTop: 14 }}>
                <h2 className="dl-mixa__subtitle">
                  {t("training.week", { n: index + 1 })} — {week.theme}
                </h2>
                {(week.sessions || []).map((session) => (
                  <div key={session.title} style={{ marginBottom: 12 }}>
                    <strong>
                      {session.title} <em className="dl-pill">{session.minutes} min</em>
                    </strong>
                    <ul className="dl-tool__hint" style={{ paddingLeft: 18, display: "grid", gap: 4 }}>
                      {(session.steps || []).map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ))}
            {program.deliverable && (
              <p className="dl-auth__success">🎯 {t("training.deliverable")} : {program.deliverable}</p>
            )}
            {program.tip && <p className="dl-tool__hint">💡 {program.tip}</p>}
          </>
        )}
      </div>
    </div>
  );
};

export default TrainingScreen;
