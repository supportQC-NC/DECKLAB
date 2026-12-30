// screens/academy/AcademyScreen.jsx — catalogue des formations, refonte
// DEC-035 (inspiration digitalpainting.school adaptée à la charte Néon Club) :
// stats réelles, parcours en 4 étapes, filtres de niveau en cartes-radio,
// cartes de cours immersives avec aperçu du programme et badges honnêtes.
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  RiBookOpenLine,
  RiCompass3Line,
  RiQuestionnaireLine,
  RiLineChartLine,
  RiCheckboxCircleFill,
  RiSeedlingLine,
  RiFireLine,
  RiVipCrownLine,
  RiApps2Line,
} from "react-icons/ri";
import {
  useGetCoursesQuery,
  useGetMyProgressQuery,
  useGetAcademyStatsQuery,
  useGetPathsQuery,
  useGetWeeklyChallengeQuery,
  useCompleteWeeklyChallengeMutation,
} from "../../slices/academyApiSlice";
import SectionTitle from "../../components/common/SectionTitle/SectionTitle";
import usePageTitle from "../../hooks/usePageTitle";
import "./Academy.scss";

const LEVELS = [
  { key: "", Icon: RiApps2Line },
  { key: "beginner", Icon: RiSeedlingLine },
  { key: "intermediate", Icon: RiFireLine },
  { key: "advanced", Icon: RiVipCrownLine },
];

const PATH_STEPS = ["choose", "learn", "validate", "unlock"];
const PREVIEW_COUNT = 3;

const AcademyScreen = () => {
  const { t, i18n } = useTranslation();
  const { userInfo } = useSelector((state) => state.auth);
  const [level, setLevel] = useState("");
  const lang = i18n.resolvedLanguage === "en" ? "en" : "";
  const { data: courses, isLoading } = useGetCoursesQuery({ level, lang });
  const { data: stats } = useGetAcademyStatsQuery();
  const { data: progressList } = useGetMyProgressQuery(undefined, {
    skip: !userInfo,
  });
  const { data: paths } = useGetPathsQuery(); // parcours guidés (IDEA-025)
  // Défi hebdo + programme d'entraînement (§4.1, DEC-087).
  const { data: challenge } = useGetWeeklyChallengeQuery();
  const [completeChallenge, { isLoading: completing }] = useCompleteWeeklyChallengeMutation();
  usePageTitle("DJ Academy");
  const challengeLang = i18n.resolvedLanguage === "en" ? "en" : "fr";

  const progressFor = (course) => {
    const progress = progressList?.find((p) => p.course === course._id);
    if (!progress || !course.lessons?.length) return 0;
    return Math.round(
      (progress.completedLessons.length / course.lessons.length) * 100
    );
  };

  const totalMinutes = (course) =>
    (course.lessons || []).reduce((sum, lesson) => sum + (lesson.duration || 0), 0);

  const updatedLabel = (course) =>
    new Date(course.updatedAt).toLocaleDateString(
      i18n.resolvedLanguage === "en" ? "en-GB" : "fr-FR",
      { month: "short", year: "numeric" }
    );

  return (
    <div className="dl-academy container">
      <SectionTitle
        eyebrow={t("academy.eyebrow")}
        title={t("academy.title")}
        desc={t("academy.desc")}
      />

      {/* ===== Statistiques réelles du catalogue ===== */}
      {stats && stats.courses > 0 && (
        <div className="dl-academy__stats">
          <div className="dl-academy__stat">
            <strong>{stats.courses}</strong>
            <span>{t("academy.stats.courses")}</span>
          </div>
          <div className="dl-academy__stat">
            <strong>{stats.lessons}</strong>
            <span>{t("academy.stats.lessons")}</span>
          </div>
          <div className="dl-academy__stat">
            <strong>{Math.round(stats.minutes / 60)} h</strong>
            <span>{t("academy.stats.hours")}</span>
          </div>
          <div className="dl-academy__stat">
            <strong>{stats.questions}</strong>
            <span>{t("academy.stats.questions")}</span>
          </div>
        </div>
      )}

      {/* ===== Défi d'entraînement de la semaine (§4.1, DEC-087) ===== */}
      {challenge?.challenge && (
        <div className="dl-academy__challenge">
          <div>
            <span className="dl-academy__challenge-eyebrow">
              🏋️ {t("academy.challenge.eyebrow", { week: challenge.week })}
            </span>
            <h3>{challenge.challenge[challengeLang].title}</h3>
            <p>{challenge.challenge[challengeLang].desc}</p>
            <span className="dl-tool__hint">
              {t("academy.challenge.count", { count: challenge.completions })}
            </span>
          </div>
          <div className="dl-academy__challenge-actions">
            {userInfo ? (
              challenge.done ? (
                <span className="dl-pill dl-pill--ok">✓ {t("academy.challenge.done")}</span>
              ) : (
                <button
                  type="button"
                  className="dl-pill dl-pill--violet"
                  disabled={completing}
                  onClick={() => completeChallenge()}
                >
                  {t("academy.challenge.complete")}
                </button>
              )
            ) : (
              <Link to="/login" className="dl-pill">{t("academy.challenge.login")}</Link>
            )}
            <Link to="/academy/training" className="dl-pill">
              📋 {t("academy.challenge.training")}
            </Link>
          </div>
        </div>
      )}

      {/* ===== Ton parcours en 4 étapes ===== */}
      <div className="dl-academy__path">
        {PATH_STEPS.map((step, index) => (
          <div key={step} className="dl-academy__path-step">
            <span className="dl-academy__path-num">{index + 1}</span>
            <div>
              <strong>{t(`academy.path.${step}.title`)}</strong>
              <p>{t(`academy.path.${step}.desc`)}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ===== Reprendre où j'en étais (IDEA-046) ===== */}
      {(() => {
        if (!userInfo || !progressList?.length || !courses?.length) return null;
        const byId = new Map(courses.map((c) => [String(c._id), c]));
        const current = [...progressList]
          .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
          .find((p) => {
            const course = byId.get(String(p.course));
            return course && p.completedLessons.length < course.lessons.length;
          });
        if (!current) return null;
        const course = byId.get(String(current.course));
        const nextIndex = course.lessons.findIndex(
          (_, i) => !current.completedLessons.includes(i)
        );
        return (
          <Link
            to={`/academy/${course.slug}/${Math.max(0, nextIndex)}`}
            className="dl-academy__resume"
          >
            <span className="dl-academy__resume-label">
              ▶ {t("academy.resume")}
            </span>
            <strong>{course.title}</strong>
            <span className="dl-academy__meta">
              {t("academy.lesson")} {Math.max(0, nextIndex) + 1}/{course.lessons.length} ·{" "}
              {Math.round((current.completedLessons.length / course.lessons.length) * 100)}%
            </span>
          </Link>
        );
      })()}

      {/* ===== Parcours guidés (IDEA-025) ===== */}
      {paths && paths.length > 0 && (
        <div className="dl-academy__tracks">
          <h2 className="dl-academy__tracks-title">
            <RiCompass3Line aria-hidden="true" /> {t("academy.paths.title")}
          </h2>
          <div className="dl-academy__tracks-grid">
            {paths.map((path) => (
              <article key={path._id} className="dl-academy__track">
                <header>
                  <strong>{path.title}</strong>
                  <span className="dl-pill">{t(`academy.levels.${path.level}`)}</span>
                </header>
                {path.description && <p>{path.description}</p>}
                <ol>
                  {path.courses.map((course) => (
                    <li key={course._id} className={course.completed ? "is-done" : ""}>
                      <Link to={`/academy/${course.slug}`}>
                        {course.completed ? "✓ " : ""}
                        {course.title}
                      </Link>
                      <em>{course.lessonCount} {t("certificate.lessons")}</em>
                    </li>
                  ))}
                </ol>
                {userInfo && (
                  <span className="dl-academy__meta">
                    {t("academy.paths.progress", {
                      done: path.completedCourses,
                      total: path.courses.length,
                    })}
                  </span>
                )}
              </article>
            ))}
          </div>
        </div>
      )}

      {/* ===== Filtres de niveau en cartes-radio ===== */}
      <div className="dl-academy__goals" role="radiogroup" aria-label={t("academy.filterLabel")}>
        {LEVELS.map(({ key, Icon }) => (
          <button
            key={key || "all"}
            type="button"
            role="radio"
            aria-checked={level === key}
            className={`dl-academy__goal${level === key ? " is-active" : ""}`}
            onClick={() => setLevel(key)}
          >
            <Icon aria-hidden="true" />
            <span>{key ? t(`academy.levels.${key}`) : t("blog.all")}</span>
            {level === key && <RiCheckboxCircleFill className="dl-academy__goal-check" aria-hidden="true" />}
          </button>
        ))}
      </div>

      {isLoading && <WaveLoader />}
      {courses && courses.length === 0 && (
        <p className="dl-blog__empty">{t("academy.empty")}</p>
      )}

      {/* ===== Cartes de cours immersives ===== */}
      {courses && courses.length > 0 && (
        <div className="dl-academy__cards">
          {courses.map((course) => {
            const pct = progressFor(course);
            const minutes = totalMinutes(course);
            const preview = (course.lessons || []).slice(0, PREVIEW_COUNT);
            const rest = (course.lessons?.length || 0) - preview.length;
            return (
              <Link
                key={course.slug}
                to={`/academy/${course.slug}`}
                className="dl-academy__card"
              >
                {course.coverImage && (
                  <div
                    className="dl-academy__card-bg"
                    style={{ backgroundImage: `url(${course.coverImage})` }}
                    aria-hidden="true"
                  />
                )}
                <div className="dl-academy__card-body">
                  <div className="dl-academy__card-head">
                    <span className="dl-blog__tag">
                      {t(`academy.levels.${course.level}`)}
                    </span>
                    <span className="dl-academy__meta">
                      <RiBookOpenLine aria-hidden="true" />{" "}
                      {t("academy.lessonsCount", { count: course.lessons?.length || 0 })}
                      {" · "}
                      {minutes} min
                    </span>
                  </div>

                  <h2>{course.title}</h2>
                  <p className="dl-academy__card-desc">{course.description}</p>

                  {/* Aperçu du programme */}
                  <ol className="dl-academy__preview">
                    {preview.map((lesson, index) => (
                      <li key={index}>
                        <i>{String(index + 1).padStart(2, "0")}</i>
                        {lesson.title}
                      </li>
                    ))}
                    {rest > 0 && (
                      <li className="dl-academy__preview-more">
                        {t("academy.moreLessons", { count: rest })}
                      </li>
                    )}
                  </ol>

                  {/* Badges honnêtes */}
                  <div className="dl-academy__badges">
                    <span className="dl-academy__badge">{t("academy.badges.free")}</span>
                    <span className="dl-academy__badge">{t("academy.badges.firstLesson")}</span>
                    {course.quizCount > 0 && (
                      <span className="dl-academy__badge">
                        <RiQuestionnaireLine aria-hidden="true" />{" "}
                        {t("academy.badges.quiz", { count: course.quizCount })}
                      </span>
                    )}
                    <span className="dl-academy__badge">
                      {t("academy.badges.updated", { date: updatedLabel(course) })}
                    </span>
                  </div>

                  <footer className="dl-academy__card-foot">
                    {userInfo && pct > 0 ? (
                      <div className="dl-academy__card-progress">
                        <div className="dl-progress">
                          <div className="dl-progress__bar" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="dl-academy__meta">
                          <RiLineChartLine aria-hidden="true" /> {pct}%{" "}
                          {t("academy.completed")}
                        </span>
                      </div>
                    ) : (
                      <span className="dl-academy__meta">
                        <RiCompass3Line aria-hidden="true" /> {t("academy.guestHint")}
                      </span>
                    )}
                    <span className="dl-academy__cta">
                      {pct > 0 && pct < 100
                        ? t("academy.continue")
                        : pct === 100
                        ? t("academy.review")
                        : t("academy.start")}{" "}
                      →
                    </span>
                  </footer>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AcademyScreen;
