// screens/academy/CourseScreen.jsx — fiche cours, refonte DEC-035 :
// hero immersif (cover + dégradé), badges, « ce que tu sauras faire »,
// programme en timeline verticale (validé / débloqué / verrouillé),
// encart « comment ça marche ».
import { Link, useParams } from "react-router-dom";
import usePageTitle from "../../hooks/usePageTitle";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  RiCheckboxCircleFill,
  RiTimeLine,
  RiLockLine,
  RiQuestionnaireLine,
  RiCheckLine,
  RiBookOpenLine,
  RiShieldCheckLine,
} from "react-icons/ri";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useGetCourseQuery } from "../../slices/academyApiSlice";
import Button from "../../components/common/Button/Button";
import "./Academy.scss";
import "../blog/Blog.scss";

const CourseScreen = () => {
  const { t, i18n } = useTranslation();
  const { slug } = useParams();
  const { userInfo } = useSelector((state) => state.auth);
  const { data: course, isLoading, error } = useGetCourseQuery({
    slug,
    lang: i18n.resolvedLanguage === "en" ? "en" : "",
  });
  usePageTitle(course?.title);

  if (isLoading) {
    return (
      <div className="dl-course container">
        <WaveLoader />
      </div>
    );
  }
  if (error || !course) {
    return (
      <div className="dl-course container">
        <p className="dl-admin-page__error">{t("academy.notFound")}</p>
        <Link to="/academy">← {t("academy.back")}</Link>
      </div>
    );
  }

  const done = new Set(course.completedLessons || []);
  const pct = course.lessons.length
    ? Math.round((done.size / course.lessons.length) * 100)
    : 0;
  const nextIndex = course.lessons.findIndex((l, i) => !done.has(i) && l.unlocked);
  const totalMinutes = course.lessons.reduce((s, l) => s + (l.duration || 0), 0);
  const quizTotal = course.lessons.reduce((s, l) => s + (l.questionCount || 0), 0);
  const updatedLabel = new Date(course.updatedAt).toLocaleDateString(
    i18n.resolvedLanguage === "en" ? "en-GB" : "fr-FR",
    { month: "long", year: "numeric" }
  );

  return (
    <div className="dl-course">
      {/* ===== Hero immersif ===== */}
      <header
        className={`dl-course__hero${course.coverImage ? " has-cover" : ""}`}
        style={
          course.coverImage
            ? { backgroundImage: `url(${course.coverImage})` }
            : undefined
        }
      >
        <div className="dl-course__hero-inner container">
          <Link to="/academy" className="dl-lesson__breadcrumb">
            ← {t("academy.back")}
          </Link>
          <span className="dl-blog__tag">{t(`academy.levels.${course.level}`)}</span>
          <h1>{course.title}</h1>
          <p className="dl-course__hero-desc">{course.description}</p>

          <div className="dl-course__pills">
            <span className="dl-pill">
              <RiBookOpenLine aria-hidden="true" />{" "}
              {t("academy.lessonsCount", { count: course.lessons.length })}
            </span>
            <span className="dl-pill">
              <RiTimeLine aria-hidden="true" /> {totalMinutes} min
            </span>
            {quizTotal > 0 && (
              <span className="dl-pill">
                <RiQuestionnaireLine aria-hidden="true" />{" "}
                {t("academy.badges.quiz", { count: quizTotal })}
              </span>
            )}
            <span className="dl-pill">
              {t("academy.badges.updated", { date: updatedLabel })}
            </span>
          </div>

          {userInfo && done.size > 0 && (
            <div className="dl-course__hero-progress">
              <div className="dl-progress">
                <div className="dl-progress__bar" style={{ width: `${pct}%` }} />
              </div>
              <span className="dl-academy__meta">
                {done.size}/{course.lessons.length} — {pct}% {t("academy.completed")}
              </span>
              {/* Certificat de fin de cours (IDEA-025) */}
              {pct === 100 && (
                <Link to={`/certificate/${course.slug}`} className="dl-pill dl-pill--ok">
                  🎓 {t("certificate.get")}
                </Link>
              )}
            </div>
          )}

          <div className="dl-course__hero-ctas">
            <Button
              variant="primary"
              to={`/academy/${course.slug}/${nextIndex === -1 ? 0 : nextIndex}`}
            >
              {done.size === 0
                ? t("academy.start")
                : nextIndex === -1
                ? t("academy.review")
                : t("academy.continue")}
            </Button>
            {course.fullAccess === false && (
              <Button variant="secondary" to="/pricing">
                {t("academy.unlockAll")}
              </Button>
            )}
          </div>
        </div>
      </header>

      <div className="container dl-course__content">
        <div className="dl-course__columns">
          <div className="dl-course__main">
            {/* ===== Programme en timeline ===== */}
            <h2 className="dl-course__section-title">{t("academy.program")}</h2>
            <ol className="dl-course__timeline">
              {course.lessons.map((lesson, index) => {
                const isDone = done.has(index);
                const inner = (
                  <>
                    <span
                      className={`dl-course__tl-dot${
                        isDone ? " is-done" : lesson.unlocked ? " is-open" : ""
                      }`}
                      aria-hidden="true"
                    >
                      {isDone ? (
                        <RiCheckLine />
                      ) : lesson.unlocked ? (
                        index + 1
                      ) : (
                        <RiLockLine />
                      )}
                    </span>
                    <span className="dl-course__tl-body">
                      <strong>{lesson.title}</strong>
                      <span className="dl-course__tl-meta">
                        <RiTimeLine aria-hidden="true" /> {lesson.duration} min
                        {lesson.hasQuiz && (
                          <>
                            {" · "}
                            <RiQuestionnaireLine aria-hidden="true" />{" "}
                            {t("academy.quizShort", { count: lesson.questionCount })}
                          </>
                        )}
                        {lesson.premiumLocked && (
                          <>
                            {" · "}
                            <em className="dl-pill">{t("academy.premium")}</em>
                          </>
                        )}
                        {isDone && (
                          <>
                            {" · "}
                            <RiCheckboxCircleFill
                              className="dl-course__check"
                              aria-hidden="true"
                            />{" "}
                            {t("academy.done")}
                          </>
                        )}
                      </span>
                    </span>
                  </>
                );
                return (
                  <li key={index} className="dl-course__tl-item">
                    {lesson.unlocked ? (
                      <Link
                        to={`/academy/${course.slug}/${index}`}
                        className="dl-course__tl-link"
                      >
                        {inner}
                      </Link>
                    ) : (
                      <div className="dl-course__tl-link is-locked">{inner}</div>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>

          <aside className="dl-course__aside">
            {/* ===== Ce que tu sauras faire ===== */}
            {course.outcomes?.length > 0 && (
              <section className="dl-course__box">
                <h2>{t("academy.outcomes")}</h2>
                <ul className="dl-course__outcomes">
                  {course.outcomes.map((outcome, index) => (
                    <li key={index}>
                      <RiCheckboxCircleFill aria-hidden="true" /> {outcome}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* ===== Comment ça marche ===== */}
            <section className="dl-course__box">
              <h2>
                <RiShieldCheckLine aria-hidden="true" /> {t("academy.how.title")}
              </h2>
              <ul className="dl-course__how">
                <li>{t("academy.how.free")}</li>
                <li>{t("academy.how.quiz")}</li>
                <li>{t("academy.how.unlock")}</li>
                <li>{t("academy.how.progress")}</li>
              </ul>
              {!userInfo && (
                <p className="dl-course__guest">
                  {t("academy.guestGate")}{" "}
                  <Link to="/register">{t("auth.header.register")}</Link>
                </p>
              )}
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default CourseScreen;
