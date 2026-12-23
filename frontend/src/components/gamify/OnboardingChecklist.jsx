// components/gamify/OnboardingChecklist.jsx — checklist de démarrage
// gamifiée (IDEA-041) : étapes calculées sur les données réelles, liens
// directs, barre de progression, +50 XP et badge à la complétion.
// Se masque automatiquement une fois tout terminé.
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { RiCheckboxCircleFill, RiCheckboxBlankCircleLine, RiRocketLine } from "react-icons/ri";
import { apiSlice } from "../../slices/apiSlice";
import "./OnboardingChecklist.scss";

const onboardingApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getOnboarding: builder.query({
      query: () => "/api/gamify/onboarding",
      providesTags: ["Gamify", "Progress", "Friends", "Feed", "User"],
    }),
  }),
  overrideExisting: false,
});
const { useGetOnboardingQuery } = onboardingApi;

const OnboardingChecklist = () => {
  const { t } = useTranslation();
  const { data } = useGetOnboardingQuery();

  if (!data || data.completed === data.total) return null;
  const pct = Math.round((data.completed / data.total) * 100);

  return (
    <section className="dl-onboard">
      <header>
        <h3>
          <RiRocketLine aria-hidden="true" /> {t("onboard.title")}
        </h3>
        <span className="dl-onboard__count">
          {data.completed}/{data.total} · +50 XP
        </span>
      </header>
      <div className="dl-progress">
        <div className="dl-progress__bar" style={{ width: `${pct}%` }} />
      </div>
      <ul>
        {data.steps.map((step) => (
          <li key={step.key} className={step.done ? "is-done" : ""}>
            {step.done ? (
              <RiCheckboxCircleFill aria-hidden="true" />
            ) : (
              <RiCheckboxBlankCircleLine aria-hidden="true" />
            )}
            {step.done ? (
              <span>{t(`onboard.steps.${step.key}`)}</span>
            ) : (
              <Link to={step.to}>{t(`onboard.steps.${step.key}`)}</Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default OnboardingChecklist;
