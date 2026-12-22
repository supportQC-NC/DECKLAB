// screens/tools/RoutineTool.jsx — générateur de routines d'entraînement (DEC-022).
// Niveau + durée + focus → routine construite depuis la banque d'exercices.
import { useState } from "react";
import { useTranslation } from "react-i18next";
import ToolLayout from "./ToolLayout";
import Button from "../../components/common/Button/Button";
import BANK from "./routineBank";

const FOCUSES = ["general", "transitions", "eq", "harmonic", "scratch"];

const pickRoutine = (level, minutes, focus) => {
  const lang = Math.random; // tirage
  const warmups = BANK.filter((e) => e.warmup && e.level <= level);
  const cooldowns = BANK.filter((e) => e.cooldown);
  const core = BANK.filter(
    (e) =>
      !e.warmup &&
      !e.cooldown &&
      e.level <= level &&
      (focus === "general" ? true : e.focus === focus || e.focus === "general")
  );

  const routine = [];
  let remaining = minutes;

  const warmup = warmups[Math.floor(lang() * warmups.length)];
  if (warmup) {
    routine.push(warmup);
    remaining -= warmup.minutes;
  }

  const shuffled = [...core].sort(() => lang() - 0.5);
  // Priorité aux exercices du focus demandé.
  shuffled.sort((a, b) => (a.focus === focus ? -1 : 0) - (b.focus === focus ? -1 : 0));
  for (const exercise of shuffled) {
    if (remaining - exercise.minutes < 4 && routine.length > 1) continue;
    if (exercise.minutes <= remaining - 4) {
      routine.push(exercise);
      remaining -= exercise.minutes;
    }
    if (remaining <= 6) break;
  }

  const cooldown = cooldowns[0];
  if (cooldown && remaining >= cooldown.minutes - 1) {
    routine.push(cooldown);
    remaining -= cooldown.minutes;
  }

  return routine;
};

const RoutineTool = () => {
  const { t, i18n } = useTranslation();
  const isFr = (i18n.resolvedLanguage || "fr").startsWith("fr");
  const [level, setLevel] = useState(1);
  const [minutes, setMinutes] = useState(30);
  const [focus, setFocus] = useState("general");
  const [routine, setRoutine] = useState(null);

  const generate = () => setRoutine(pickRoutine(level, minutes, focus));
  const total = routine ? routine.reduce((sum, e) => sum + e.minutes, 0) : 0;

  return (
    <ToolLayout titleKey="tools.items.routines.title" hintKey="tools.routine.hint">
      <div className="dl-tool__row">
        <div className="dl-tool__field">
          <label htmlFor="rt-level">{t("tools.routine.level")}</label>
          <select id="rt-level" value={level} onChange={(e) => setLevel(Number(e.target.value))}>
            <option value={1}>{t("tools.routine.levels.1")}</option>
            <option value={2}>{t("tools.routine.levels.2")}</option>
            <option value={3}>{t("tools.routine.levels.3")}</option>
          </select>
        </div>
        <div className="dl-tool__field">
          <label htmlFor="rt-minutes">{t("tools.routine.duration")}</label>
          <select id="rt-minutes" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
            <option value={15}>15 min</option>
            <option value={30}>30 min</option>
            <option value={45}>45 min</option>
            <option value={60}>60 min</option>
          </select>
        </div>
        <div className="dl-tool__field">
          <label htmlFor="rt-focus">{t("tools.routine.focus")}</label>
          <select id="rt-focus" value={focus} onChange={(e) => setFocus(e.target.value)}>
            {FOCUSES.map((f) => (
              <option key={f} value={f}>
                {t(`tools.routine.focuses.${f}`)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <Button variant="primary" onClick={generate}>
        {routine ? t("tools.routine.regenerate") : t("tools.routine.generate")}
      </Button>

      {routine && (
        <>
          <table>
            <thead>
              <tr>
                <th>{t("tools.routine.step")}</th>
                <th>{t("tools.routine.exercise")}</th>
                <th>{t("tools.routine.minutes")}</th>
              </tr>
            </thead>
            <tbody>
              {routine.map((exercise, i) => (
                <tr key={exercise.id}>
                  <td>{i + 1}</td>
                  <td style={{ whiteSpace: "normal" }}>
                    {isFr ? exercise.fr : exercise.en}
                  </td>
                  <td>{exercise.minutes} min</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="dl-tool__hint">
            {t("tools.routine.total", { count: total })}
          </p>
        </>
      )}
    </ToolLayout>
  );
};

export default RoutineTool;
