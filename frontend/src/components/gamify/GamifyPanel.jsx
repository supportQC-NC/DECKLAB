// components/gamify/GamifyPanel.jsx — progression gamifiée (DEC-048) :
// niveau, barre d'XP, série de jours actifs, badges, défi de la semaine.
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { RiFireFill, RiMedalLine, RiSwordLine } from "react-icons/ri";
import { apiSlice } from "../../slices/apiSlice";
import "./Gamify.scss";

const gamifyApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMyGamify: builder.query({
      query: () => "/api/gamify/me",
      providesTags: ["Gamify"],
    }),
  }),
  overrideExisting: false,
});
export const { useGetMyGamifyQuery } = gamifyApi;

const GamifyPanel = () => {
  const { t } = useTranslation();
  const { data } = useGetMyGamifyQuery();
  if (!data) return null;

  const pct = data.nextLevelXp
    ? Math.min(100, Math.round((data.xp / data.nextLevelXp) * 100))
    : 100;

  return (
    <section className="dl-gamify">
      <div className="dl-gamify__head">
        <div>
          <span className="dl-gamify__level">{t(`gamify.levels.${data.level}`)}</span>
          <strong className="dl-gamify__xp">{data.xp} XP</strong>
        </div>
        {data.streakDays > 1 && (
          <span className="dl-gamify__streak">
            <RiFireFill aria-hidden="true" /> {t("gamify.streak", { count: data.streakDays })}
          </span>
        )}
      </div>

      <div className="dl-gamify__bar">
        <i style={{ width: `${pct}%` }} />
      </div>
      {data.nextLevel && (
        <p className="dl-gamify__next">
          {t("gamify.next", {
            xp: data.nextLevelXp - data.xp,
            level: t(`gamify.levels.${data.nextLevel}`),
          })}
        </p>
      )}

      {data.challenge && (
        <div className="dl-gamify__challenge">
          <strong>
            <RiSwordLine aria-hidden="true" /> {t("gamify.challenge")}
          </strong>
          <p>{data.challenge}</p>
        </div>
      )}

      {data.badges?.length > 0 && (
        <div className="dl-gamify__badges">
          {data.badges.map((badge) => (
            <span key={badge} className="dl-gamify__badge">
              <RiMedalLine aria-hidden="true" /> {t(`gamify.badges.${badge}`, badge)}
            </span>
          ))}
        </div>
      )}

      <p className="dl-gamify__next">
        <Link to="/wrapped">🎁 {t("gamify.wrappedLink")}</Link>
      </p>
    </section>
  );
};

export default GamifyPanel;
