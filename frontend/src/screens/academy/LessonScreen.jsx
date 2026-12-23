// screens/academy/LessonScreen.jsx — lecteur de leçon « école en ligne »
// (DEC-025) : contenu Markdown + QCM de validation (70 % pour débloquer la
// suite). Les leçons sans QCM se valident d'un clic. Leçons verrouillées
// inaccessibles.
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import ReactMarkdown from "react-markdown";
import TrackStructure from "../../components/academy/TrackStructure";
import LessonVideo from "../../components/academy/LessonVideo";
import {
  RiCheckboxCircleFill,
  RiCloseCircleFill,
  RiLockLine,
  RiCheckLine,
} from "react-icons/ri";
import {
  useGetCourseQuery,
  useToggleLessonMutation,
  useSubmitQuizMutation,
  useSaveLessonNoteMutation,
} from "../../slices/academyApiSlice";
import Button from "../../components/common/Button/Button";
import "./Academy.scss";
import "../blog/Blog.scss";

const LessonScreen = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { slug, index } = useParams();
  const lessonIndex = Number(index) || 0;
  const { userInfo } = useSelector((state) => state.auth);

  const { data: course, isLoading } = useGetCourseQuery({
    slug,
    lang: i18n.resolvedLanguage === "en" ? "en" : "",
  });
  const [toggleLesson, { isLoading: saving }] = useToggleLessonMutation();
  const [submitQuiz, { isLoading: grading }] = useSubmitQuizMutation();

  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  // Notes personnelles (IDEA-046) : null tant que la leçon n'est pas chargée.
  const [note, setNote] = useState(null);
  const [noteSaved, setNoteSaved] = useState(true);
  const [saveNote] = useSaveLessonNoteMutation();

  if (isLoading) return <div className="dl-lesson container"><WaveLoader /></div>;

  const lesson = course?.lessons?.[lessonIndex];
  if (!course || !lesson) {
    return (
      <div className="dl-lesson container">
        <p className="dl-admin-page__error">{t("academy.notFound")}</p>
        <Link to="/academy">← {t("academy.back")}</Link>
      </div>
    );
  }

  // Leçon verrouillée : séquentielle (valider la précédente) ou réservée
  // aux abonnés (palier gratuit — DEC-037).
  if (!lesson.unlocked) {
    return (
      <div className="dl-lesson container">
        {lesson.premiumLocked ? (
          <>
            <p className="dl-admin-page__error">
              🔒 {t("academy.premiumGate", { count: course.freeLessons || 2 })}
            </p>
            <p>
              <Button variant="primary" to="/pricing">
                {t("academy.unlockAll")}
              </Button>
            </p>
          </>
        ) : (
          <p className="dl-admin-page__error">🔒 {t("academy.locked")}</p>
        )}
        <Link to={`/academy/${course.slug}`}>← {course.title}</Link>
      </div>
    );
  }

  const done = new Set(course.completedLessons || []);
  const isDone = done.has(lessonIndex);
  const hasPrev = lessonIndex > 0;
  const hasNext = lessonIndex < course.lessons.length - 1;
  const nextUnlocked = isDone || result?.passed;

  const markDone = async () => {
    try {
      await toggleLesson({
        courseId: course._id,
        lessonIndex,
        done: !isDone,
      }).unwrap();
      if (!isDone && hasNext) {
        navigate(`/academy/${course.slug}/${lessonIndex + 1}`);
        window.scrollTo(0, 0);
      }
    } catch {
      // non critique
    }
  };

  const sendQuiz = async (e) => {
    e.preventDefault();
    const payload = lesson.quiz.map((_, i) => Number(answers[i]));
    try {
      const res = await submitQuiz({
        slug: course.slug,
        index: lessonIndex,
        answers: payload,
      }).unwrap();
      setResult(res);
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    } catch (err) {
      setResult({ error: err?.data?.message || t("auth.errors.generic") });
    }
  };

  const resetQuiz = () => {
    setAnswers({});
    setResult(null);
  };

  const allAnswered =
    lesson.quiz && lesson.quiz.every((_, i) => answers[i] !== undefined);

  const coursePct = course.lessons.length
    ? Math.round((done.size / course.lessons.length) * 100)
    : 0;

  return (
    <div className="dl-lesson container">
      <Link to={`/academy/${course.slug}`} className="dl-lesson__breadcrumb">
        ← {course.title}
      </Link>

      {/* Progression du cours (DEC-035) */}
      <div className="dl-lesson__progress">
        <div className="dl-progress">
          <div className="dl-progress__bar" style={{ width: `${coursePct}%` }} />
        </div>
        <span className="dl-academy__meta">{coursePct}%</span>
      </div>

      <div className="dl-lesson__layout">
      <div className="dl-lesson__main">
      <header className="dl-lesson__header">
        <span className="dl-blog__tag">
          {t("academy.lesson")} {lessonIndex + 1}/{course.lessons.length} ·{" "}
          {lesson.duration} min
          {isDone && <> · ✓ {t("academy.done")}</>}
        </span>
        <h1>{lesson.title}</h1>
      </header>

      {/* ===== Vidéo de leçon (IDEA-025) — reprise automatique ===== */}
      {lesson.video && (
        <LessonVideo
          video={lesson.video}
          startAt={lesson.videoPosition}
          slug={course.slug}
          index={lessonIndex}
        />
      )}

      <div className="dl-article__content">
        <ReactMarkdown
          components={{
            pre: ({ node, children }) => {
              const cls = node?.children?.[0]?.properties?.className || [];
              if (String(cls).includes("language-structure")) return <>{children}</>;
              return <pre>{children}</pre>;
            },
            code: ({ className, children, ...props }) => {
              if (String(className).includes("language-structure")) {
                return <TrackStructure spec={String(children)} />;
              }
              return <code className={className} {...props}>{children}</code>;
            },
          }}
        >
          {lesson.content}
        </ReactMarkdown>
      </div>

      {/* ===== Notes personnelles (IDEA-046) — privées, sauvegardées ===== */}
      {userInfo && (
        <section className="dl-lesson__notes">
          <h3>📝 {t("academy.notes.title")}</h3>
          <textarea
            maxLength={3000}
            placeholder={t("academy.notes.placeholder")}
            value={note ?? lesson.note ?? ""}
            onChange={(e) => {
              setNote(e.target.value);
              setNoteSaved(false);
            }}
            onBlur={async () => {
              if (note === null) return;
              await saveNote({ slug: course.slug, index: lessonIndex, text: note });
              setNoteSaved(true);
            }}
          />
          <span>{noteSaved ? t("academy.notes.saved") : t("academy.notes.unsaved")}</span>
        </section>
      )}

      {/* ===== QCM de validation ===== */}
      {lesson.hasQuiz && (
        <section className="dl-quiz">
          <h2 className="dl-tool__title" style={{ marginTop: 40 }}>
            {t("academy.quiz.title")}
          </h2>
          <p className="dl-tool__hint">{t("academy.quiz.hint")}</p>

          {!userInfo ? (
            <p className="dl-auth__success">
              {t("academy.quiz.loginGate")}{" "}
              <Link to="/login">{t("auth.header.login")}</Link>
            </p>
          ) : (
            <form onSubmit={sendQuiz} style={{ display: "grid", gap: 22, marginTop: 18 }}>
              {lesson.quiz.map((q, qi) => (
                <fieldset key={qi} style={{ border: "1px solid rgba(185,160,255,.14)", borderRadius: 12, padding: 16 }}>
                  <legend style={{ fontWeight: 700, padding: "0 8px" }}>
                    {qi + 1}. {q.question}
                  </legend>
                  <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
                    {q.options.map((option, oi) => {
                      const chosen = answers[qi] === oi;
                      const corrected = result?.results?.[qi];
                      let color;
                      if (corrected) {
                        if (oi === corrected.correctIndex) color = "#9af0c8";
                        else if (chosen && !corrected.correct) color = "#ff8aa8";
                      }
                      return (
                        <label
                          key={oi}
                          style={{ display: "flex", gap: 10, alignItems: "flex-start", cursor: result ? "default" : "pointer", color }}
                        >
                          <input
                            type="radio"
                            name={`q${qi}`}
                            checked={chosen || false}
                            disabled={Boolean(result?.results)}
                            onChange={() => setAnswers({ ...answers, [qi]: oi })}
                            style={{ marginTop: 4 }}
                          />
                          <span>{option}</span>
                        </label>
                      );
                    })}
                  </div>
                  {result?.results?.[qi] && (
                    <p style={{ marginTop: 10, fontSize: "0.88rem", color: result.results[qi].correct ? "#9af0c8" : "#ff8aa8" }}>
                      {result.results[qi].correct ? (
                        <><RiCheckboxCircleFill /> {t("academy.quiz.correct")}</>
                      ) : (
                        <><RiCloseCircleFill /> {t("academy.quiz.wrong")}</>
                      )}
                      {result.results[qi].explanation && (
                        <> — {result.results[qi].explanation}</>
                      )}
                    </p>
                  )}
                </fieldset>
              ))}

              {result?.error && <p className="dl-admin-page__error">{result.error}</p>}

              {result?.results ? (
                <div className="dl-tool__row">
                  <p className={result.passed ? "dl-auth__success" : "dl-admin-page__error"} style={{ flexGrow: 1 }}>
                    {t("academy.quiz.score", { score: result.score })} —{" "}
                    {result.passed ? t("academy.quiz.passed") : t("academy.quiz.failed")}
                  </p>
                  {!result.passed && (
                    <Button variant="secondary" onClick={resetQuiz}>
                      {t("academy.quiz.retry")}
                    </Button>
                  )}
                </div>
              ) : (
                <Button variant="primary" type="submit" disabled={!allAnswered || grading}>
                  {grading ? t("admin.loading") : t("academy.quiz.submit")}
                </Button>
              )}
            </form>
          )}
        </section>
      )}

      <div className="dl-lesson__nav">
        <div>
          {hasPrev && (
            <Button variant="ghost" to={`/academy/${course.slug}/${lessonIndex - 1}`}>
              ← {t("academy.prev")}
            </Button>
          )}
        </div>
        <div className="dl-tool__row">
          {userInfo && !lesson.hasQuiz && (
            <Button variant={isDone ? "ghost" : "primary"} onClick={markDone} disabled={saving}>
              {isDone ? t("academy.markUndone") : t("academy.markDone")}
            </Button>
          )}
          {hasNext && nextUnlocked && (
            <Button variant="secondary" to={`/academy/${course.slug}/${lessonIndex + 1}`}>
              {t("academy.next")} →
            </Button>
          )}
        </div>
      </div>
      </div>

      {/* ===== Sommaire latéral (desktop) — DEC-035 ===== */}
      <aside className="dl-lesson__aside" aria-label={t("academy.program")}>
        <h2>{t("academy.program")}</h2>
        <ol className="dl-lesson__toc">
          {course.lessons.map((item, index) => {
            const itemDone = done.has(index);
            const isCurrent = index === lessonIndex;
            const inner = (
              <>
                <i aria-hidden="true">
                  {itemDone ? <RiCheckLine /> : item.unlocked ? index + 1 : <RiLockLine />}
                </i>
                <span>{item.title}</span>
              </>
            );
            return (
              <li
                key={index}
                className={`dl-lesson__toc-item${isCurrent ? " is-current" : ""}${
                  itemDone ? " is-done" : ""
                }`}
              >
                {item.unlocked && !isCurrent ? (
                  <Link to={`/academy/${course.slug}/${index}`}>{inner}</Link>
                ) : (
                  <span className="dl-lesson__toc-static">{inner}</span>
                )}
              </li>
            );
          })}
        </ol>
      </aside>
      </div>
    </div>
  );
};

export default LessonScreen;
