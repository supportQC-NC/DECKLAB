// screens/admin/AdminCoursesScreen.jsx — gestion des formations (DEC-024) :
// liste + éditeur complet avec répéteur de leçons (Markdown).
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  useGetAdminCoursesQuery,
  useLazyGetAdminCourseQuery,
  useCreateCourseMutation,
  useUpdateCourseMutation,
  useDeleteCourseMutation,
  useUploadLessonVideoMutation,
  useTranslateCourseMutation,
  useGetAdminPathsQuery,
  useCreatePathMutation,
  useUpdatePathMutation,
  useDeletePathMutation,
} from "../../slices/academyApiSlice";
import Button from "../../components/common/Button/Button";

const EMPTY_LESSON = { title: "", duration: 10, content: "", quizText: "[]" };

const EMPTY = {
  title: "",
  slug: "",
  description: "",
  outcomesText: "",
  level: "beginner",
  language: "fr",
  coverImage: "",
  status: "draft",
  lessons: [EMPTY_LESSON],
};

const slugify = (text) =>
  text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "").slice(0, 80);

const AdminCoursesScreen = () => {
  const { t } = useTranslation();
  const { data: courses, isLoading } = useGetAdminCoursesQuery();
  const [fetchCourse] = useLazyGetAdminCourseQuery();
  const [createCourse, { isLoading: creating }] = useCreateCourseMutation();
  const [updateCourse, { isLoading: updating }] = useUpdateCourseMutation();
  const [deleteCourse] = useDeleteCourseMutation();

  const [form, setForm] = useState(null);
  const [error, setError] = useState(null);
  // Upload vidéo de leçon (IDEA-025) : index de la leçon en cours d'envoi.
  const [uploadVideo] = useUploadLessonVideoMutation();
  const [uploadingVideo, setUploadingVideo] = useState(null);
  // Traduction IA (IDEA-026) : id du cours en cours de traduction.
  const [translateCourse] = useTranslateCourseMutation();
  const [translatingId, setTranslatingId] = useState(null);

  const doTranslate = async (course) => {
    if (
      course.translations?.en?.title &&
      !window.confirm(t("i18nContent.confirmRetranslate"))
    ) {
      return;
    }
    setTranslatingId(course._id);
    setError(null);
    try {
      await translateCourse(course._id).unwrap();
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    } finally {
      setTranslatingId(null);
    }
  };

  const onVideoUpload = async (i, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingVideo(i);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("video", file);
      const res = await uploadVideo(fd).unwrap();
      setForm((prev) => ({
        ...prev,
        lessons: prev.lessons.map((lesson, j) =>
          j === i ? { ...lesson, videoUrl: res.videoUrl } : lesson
        ),
      }));
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    } finally {
      setUploadingVideo(null);
    }
  };

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });
  const setLesson = (i, field) => (e) => {
    const lessons = form.lessons.map((lesson, j) =>
      j === i ? { ...lesson, [field]: e.target.value } : lesson
    );
    setForm({ ...form, lessons });
  };

  const openEditor = async (course) => {
    setError(null);
    if (!course) return setForm({ ...EMPTY });
    const full = await fetchCourse(course._id).unwrap();
    setForm({
      id: full._id,
      title: full.title,
      slug: full.slug,
      description: full.description || "",
      outcomesText: (full.outcomes || []).join("\n"),
      level: full.level,
      language: full.language,
      coverImage: full.coverImage || "",
      status: full.status,
      lessons: full.lessons.map((l) => ({
        ...l,
        quizText: JSON.stringify(l.quiz || [], null, 1),
      })),
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const { outcomesText, ...rest } = form;
      const payload = {
        ...rest,
        outcomes: String(outcomesText || "")
          .split("\n")
          .map((o) => o.trim())
          .filter(Boolean)
          .slice(0, 10),
        lessons: form.lessons.map(({ quizText, ...lesson }) => {
          let quiz = [];
          try {
            quiz = JSON.parse(quizText || "[]");
          } catch {
            quiz = lesson.quiz || [];
          }
          return { ...lesson, quiz };
        }),
      };
      if (payload.id) {
        const { id, ...body } = payload;
        await updateCourse({ id, ...body }).unwrap();
      } else {
        await createCourse(payload).unwrap();
      }
      setForm(null);
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const confirmDelete = async (course) => {
    if (window.confirm(t("academy.admin.confirmDelete", { title: course.title }))) {
      try {
        await deleteCourse(course._id).unwrap();
      } catch (err) {
        setError(err?.data?.message || t("auth.errors.generic"));
      }
    }
  };

  if (form) {
    return (
      <div className="dl-admin-page">
        <h1 className="dl-admin-page__title">
          {form.id ? t("academy.admin.edit") : t("academy.admin.create")}
        </h1>
        {error && <p className="dl-admin-page__error">{error}</p>}

        <form className="dl-admin-form" onSubmit={submit}>
          <input
            type="text"
            placeholder={t("admin.articles.title")}
            value={form.title}
            onChange={(e) =>
              setForm({
                ...form,
                title: e.target.value,
                slug: form.id ? form.slug : slugify(e.target.value),
              })
            }
            required
            maxLength={160}
          />
          <input type="text" placeholder="slug-du-cours" value={form.slug} onChange={set("slug")} pattern="[a-z0-9\-]+" required />
          <textarea rows={2} placeholder={t("academy.admin.description")} value={form.description} onChange={set("description")} maxLength={600} />
          <textarea rows={3} placeholder={t("academy.admin.outcomes")} value={form.outcomesText} onChange={set("outcomesText")} />

          <div className="dl-admin-form__row">
            <select value={form.level} onChange={set("level")}>
              {["beginner", "intermediate", "advanced"].map((lv) => (
                <option key={lv} value={lv}>{t(`academy.levels.${lv}`)}</option>
              ))}
            </select>
            <select value={form.language} onChange={set("language")}>
              <option value="fr">Français</option>
              <option value="en">English</option>
            </select>
            <select value={form.status} onChange={set("status")}>
              <option value="draft">{t("admin.articles.draft")}</option>
              <option value="published">{t("admin.articles.published")}</option>
            </select>
          </div>

          <h2 className="dl-admin-page__title" style={{ fontSize: "1rem" }}>
            {t("academy.admin.lessons")} ({form.lessons.length})
          </h2>
          {form.lessons.map((lesson, i) => (
            <div key={i} className="dl-admin-form" style={{ border: "1px solid rgba(185,160,255,.14)", borderRadius: 12, padding: 16 }}>
              <div className="dl-admin-form__row">
                <input
                  type="text"
                  placeholder={`${t("academy.lesson")} ${i + 1} — ${t("admin.articles.title")}`}
                  value={lesson.title}
                  onChange={setLesson(i, "title")}
                  required
                  style={{ flexGrow: 3 }}
                />
                <input
                  type="number"
                  min="1"
                  placeholder="min"
                  value={lesson.duration}
                  onChange={setLesson(i, "duration")}
                  style={{ maxWidth: 100 }}
                />
                <button
                  type="button"
                  className="dl-pill dl-pill--off"
                  onClick={() =>
                    setForm({ ...form, lessons: form.lessons.filter((_, j) => j !== i) })
                  }
                  disabled={form.lessons.length <= 1}
                >
                  ✕
                </button>
              </div>
              {/* Vidéo de leçon (IDEA-025) : lien externe OU upload MP4/WebM */}
              <div className="dl-admin-form__row">
                <input
                  type="text"
                  placeholder={t("academy.admin.videoPh")}
                  value={lesson.videoUrl || ""}
                  onChange={setLesson(i, "videoUrl")}
                  style={{ flexGrow: 3 }}
                />
                <label className="dl-pill" style={{ cursor: "pointer" }}>
                  {uploadingVideo === i ? "…" : `📹 ${t("academy.admin.uploadVideo")}`}
                  <input
                    type="file"
                    accept="video/mp4,video/webm"
                    hidden
                    disabled={uploadingVideo !== null}
                    onChange={(e) => onVideoUpload(i, e)}
                  />
                </label>
              </div>
              <textarea
                rows={8}
                placeholder={t("admin.articles.content")}
                value={lesson.content}
                onChange={setLesson(i, "content")}
                required
              />
              <details>
                <summary className="dl-pill" style={{ cursor: "pointer", display: "inline-block" }}>
                  QCM — {(() => { try { return JSON.parse(lesson.quizText || "[]").length; } catch { return "?"; } })()} question(s)
                </summary>
                <textarea
                  rows={6}
                  placeholder={String.raw`[{"question":"…","options":["A","B","C","D"],"correctIndex":1,"explanation":"…"}]`}
                  value={lesson.quizText}
                  onChange={setLesson(i, "quizText")}
                  style={{ marginTop: 8 }}
                />
              </details>
            </div>
          ))}
          <div className="dl-admin-form__row">
            <button
              type="button"
              className="dl-pill"
              onClick={() =>
                setForm({
                  ...form,
                  lessons: [...form.lessons, { ...EMPTY_LESSON }],
                })
              }
            >
              + {t("academy.admin.addLesson")}
            </button>
          </div>

          <div className="dl-admin-form__row">
            <Button variant="primary" type="submit" disabled={creating || updating}>
              {t("admin.articles.save")}
            </Button>
            <Button variant="ghost" onClick={() => setForm(null)}>
              {t("admin.articles.cancel")}
            </Button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="dl-admin-page">
      <h1 className="dl-admin-page__title">{t("admin.nav.courses")}</h1>
      <div className="dl-admin-page__toolbar">
        <Button variant="primary" onClick={() => openEditor(null)}>
          {t("academy.admin.create")}
        </Button>
      </div>
      {error && <p className="dl-admin-page__error">{error}</p>}
      {isLoading && <WaveLoader />}

      {courses && (
        <div className="dl-admin-page__table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t("admin.articles.title")}</th>
                <th>{t("academy.admin.level")}</th>
                <th>{t("academy.admin.lessons")}</th>
                <th>{t("admin.articles.status")}</th>
                <th>{t("admin.users.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {courses.length === 0 && (
                <tr><td colSpan={5}>{t("academy.admin.empty")}</td></tr>
              )}
              {courses.map((course) => (
                <tr key={course._id}>
                  <td>{course.title}</td>
                  <td>{t(`academy.levels.${course.level}`)}</td>
                  <td>{course.lessons?.length || 0}</td>
                  <td>
                    <span className={`dl-pill ${course.status === "published" ? "dl-pill--ok" : ""}`}>
                      {t(`admin.articles.${course.status}`)}
                    </span>
                  </td>
                  <td>
                    <button type="button" className="dl-pill" onClick={() => openEditor(course)}>
                      {t("admin.articles.edit")}
                    </button>{" "}
                    <button
                      type="button"
                      className={`dl-pill${course.translations?.en?.title ? " dl-pill--ok" : ""}`}
                      title={t("i18nContent.translateHint")}
                      disabled={translatingId === course._id}
                      onClick={() => doTranslate(course)}
                    >
                      {translatingId === course._id
                        ? "…"
                        : course.translations?.en?.title
                        ? "EN ✓"
                        : "🌍 EN"}
                    </button>{" "}
                    <button type="button" className="dl-pill dl-pill--off" onClick={() => confirmDelete(course)}>
                      {t("admin.users.delete")}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ===== Parcours guidés (IDEA-025) ===== */}
      <PathsSection courses={courses || []} />
    </div>
  );
};

// Gestion des parcours : titre, niveau, sélection ordonnée de cours, statut.
const PathsSection = ({ courses }) => {
  const { t } = useTranslation();
  const { data: paths } = useGetAdminPathsQuery();
  const [createPath, { isLoading: creatingPath }] = useCreatePathMutation();
  const [updatePath] = useUpdatePathMutation();
  const [deletePath] = useDeletePathMutation();
  const [draft, setDraft] = useState({ title: "", level: "beginner", courseIds: [] });
  const [pathError, setPathError] = useState(null);

  const toggleCourse = (id) =>
    setDraft((prev) => ({
      ...prev,
      courseIds: prev.courseIds.includes(id)
        ? prev.courseIds.filter((c) => c !== id)
        : [...prev.courseIds, id],
    }));

  const add = async (e) => {
    e.preventDefault();
    setPathError(null);
    try {
      await createPath({
        title: draft.title,
        slug: slugify(draft.title),
        level: draft.level,
        courses: draft.courseIds,
        status: "published",
      }).unwrap();
      setDraft({ title: "", level: "beginner", courseIds: [] });
    } catch (err) {
      setPathError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  return (
    <div style={{ marginTop: 30, display: "grid", gap: 14 }}>
      <h2 className="dl-admin-page__title" style={{ fontSize: "1.05rem" }}>
        {t("academy.paths.adminTitle")}
      </h2>
      <p className="dl-tool__hint">{t("academy.paths.adminHint")}</p>
      {pathError && <p className="dl-admin-page__error">{pathError}</p>}

      <form onSubmit={add} className="dl-admin-form" style={{ maxWidth: "none" }}>
        <div className="dl-admin-form__row">
          <input
            type="text"
            placeholder={t("academy.paths.titlePh")}
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            required
            maxLength={160}
          />
          <select
            value={draft.level}
            onChange={(e) => setDraft({ ...draft, level: e.target.value })}
          >
            <option value="beginner">{t("academy.levels.beginner")}</option>
            <option value="intermediate">{t("academy.levels.intermediate")}</option>
            <option value="advanced">{t("academy.levels.advanced")}</option>
          </select>
          <Button
            variant="secondary"
            type="submit"
            disabled={creatingPath || !draft.title || draft.courseIds.length === 0}
          >
            {t("academy.paths.create")}
          </Button>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {courses
            .filter((course) => course.status === "published")
            .map((course) => {
              const position = draft.courseIds.indexOf(course._id);
              return (
                <button
                  key={course._id}
                  type="button"
                  className={`dl-pill${position >= 0 ? " dl-pill--violet" : ""}`}
                  onClick={() => toggleCourse(course._id)}
                >
                  {position >= 0 ? `${position + 1}. ` : ""}
                  {course.title}
                </button>
              );
            })}
        </div>
      </form>

      {paths?.length > 0 && (
        <div className="dl-admin-page__table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t("admin.articles.title")}</th>
                <th>{t("academy.admin.level")}</th>
                <th>{t("academy.paths.coursesCol")}</th>
                <th>{t("admin.users.status")}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {paths.map((path) => (
                <tr key={path._id}>
                  <td>{path.title}</td>
                  <td>{t(`academy.levels.${path.level}`)}</td>
                  <td>{(path.courses || []).map((c) => c.title).join(" → ")}</td>
                  <td>
                    <span className={`dl-pill ${path.status === "published" ? "dl-pill--ok" : ""}`}>
                      {path.status}
                    </span>
                  </td>
                  <td>
                    <div className="dl-status-cell">
                      <button
                        type="button"
                        className="dl-pill"
                        onClick={() =>
                          updatePath({
                            id: path._id,
                            status: path.status === "published" ? "draft" : "published",
                          })
                        }
                      >
                        {path.status === "published"
                          ? t("plans.admin.disabledShort")
                          : t("admin.articles.publish")}
                      </button>
                      <button
                        type="button"
                        className="dl-pill dl-pill--off"
                        onClick={() => {
                          if (window.confirm(t("academy.paths.confirmDelete", { title: path.title }))) {
                            deletePath(path._id);
                          }
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminCoursesScreen;
