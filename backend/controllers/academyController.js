import asyncHandler from "../middleware/asyncHandler.js";
import Course, { COURSE_LEVELS } from "../models/CourseModel.js";
import Progress from "../models/ProgressModel.js";
import logAdminAction from "../services/adminLogService.js";

// ============================== PUBLIC ==============================

// @desc    Catalogue des cours publiés (filtre niveau)
// @route   GET /api/academy?level=
// @access  Public
const getCourses = asyncHandler(async (req, res) => {
  const filter = { status: "published" };
  if (COURSE_LEVELS.includes(req.query.level)) filter.level = req.query.level;

  const courses = await Course.find(filter)
    .select("-lessons.content")
    .sort({ publishedAt: -1 })
    .lean();

  // Catalogue allégé (DEC-035) : titres/durées + MÉTA de quiz (compte) — le
  // contenu des quiz (et donc les bonnes réponses) ne transite JAMAIS ici.
  res.json(
    courses.map((course) => ({
      ...course,
      quizCount: course.lessons.reduce(
        (sum, lesson) => sum + (lesson.quiz || []).length,
        0
      ),
      lessons: course.lessons.map((lesson) => ({
        title: lesson.title,
        duration: lesson.duration,
        hasQuiz: (lesson.quiz || []).length > 0,
      })),
    }))
  );
});

// @desc    Statistiques publiques réelles de l'Academy (DEC-035) —
//          aucune statistique inventée (CLAUDE.md §11).
// @route   GET /api/academy/stats/public
// @access  Public
const getAcademyStats = asyncHandler(async (req, res) => {
  const [agg] = await Course.aggregate([
    { $match: { status: "published" } },
    {
      $project: {
        lessonCount: { $size: "$lessons" },
        minutes: { $sum: "$lessons.duration" },
        quizCount: {
          $sum: {
            $map: {
              input: "$lessons",
              as: "l",
              in: { $size: { $ifNull: ["$$l.quiz", []] } },
            },
          },
        },
      },
    },
    {
      $group: {
        _id: null,
        courses: { $sum: 1 },
        lessons: { $sum: "$lessonCount" },
        minutes: { $sum: "$minutes" },
        questions: { $sum: "$quizCount" },
      },
    },
  ]);
  res.json(
    agg
      ? {
          courses: agg.courses,
          lessons: agg.lessons,
          minutes: agg.minutes,
          questions: agg.questions,
        }
      : { courses: 0, lessons: 0, minutes: 0, questions: 0 }
  );
});

// @desc    Un cours publié — école en ligne (DEC-025) :
//          la leçon N+1 est verrouillée tant que la leçon N n'est pas validée ;
//          visiteurs non connectés : seule la leçon 1 est servie ;
//          les bonnes réponses des QCM ne sont JAMAIS envoyées ici.
// @route   GET /api/academy/:slug
// @access  Public (auth optionnelle)
const getCourseBySlug = asyncHandler(async (req, res) => {
  const course = await Course.findOne({
    slug: req.params.slug,
    status: "published",
  }).lean();
  if (!course) {
    res.status(404);
    throw new Error("Cours introuvable");
  }

  let completed = [];
  if (req.user) {
    const progress = await Progress.findOne({
      user: req.user._id,
      course: course._id,
    });
    completed = progress?.completedLessons || [];
  }
  const done = new Set(completed);

  const lessons = course.lessons.map((lesson, index) => {
    // Débloquée si : première leçon, déjà validée, ou précédente validée (connecté).
    const unlocked =
      index === 0 || (req.user && (done.has(index) || done.has(index - 1)));
    return {
      title: lesson.title,
      duration: lesson.duration,
      hasQuiz: (lesson.quiz || []).length > 0,
      questionCount: (lesson.quiz || []).length,
      unlocked: Boolean(unlocked),
      completed: done.has(index),
      content: unlocked ? lesson.content : undefined,
      quiz: unlocked
        ? (lesson.quiz || []).map((q) => ({
            question: q.question,
            options: q.options,
          }))
        : undefined,
    };
  });

  res.json({
    _id: course._id,
    title: course.title,
    slug: course.slug,
    description: course.description,
    outcomes: course.outcomes || [],
    level: course.level,
    language: course.language,
    coverImage: course.coverImage,
    publishedAt: course.publishedAt,
    updatedAt: course.updatedAt,
    lessons,
    completedLessons: completed,
  });
});

// @desc    Soumettre le QCM d'une leçon (correction serveur, seuil 70 % — DEC-025)
// @route   POST /api/academy/:slug/quiz/:index
// @access  Privé
const submitQuiz = asyncHandler(async (req, res) => {
  const course = await Course.findOne({
    slug: req.params.slug,
    status: "published",
  });
  if (!course) {
    res.status(404);
    throw new Error("Cours introuvable");
  }
  const index = Number(req.params.index);
  const lesson = course.lessons[index];
  if (!lesson || !lesson.quiz?.length) {
    res.status(400);
    throw new Error("Pas de QCM pour cette leçon");
  }

  const progress =
    (await Progress.findOne({ user: req.user._id, course: course._id })) ||
    new Progress({ user: req.user._id, course: course._id, completedLessons: [] });
  const done = new Set(progress.completedLessons);

  if (index !== 0 && !done.has(index - 1) && !done.has(index)) {
    res.status(403);
    throw new Error("Validez d'abord la leçon précédente");
  }

  const answers = req.body.answers;
  if (!Array.isArray(answers) || answers.length !== lesson.quiz.length) {
    res.status(400);
    throw new Error("Répondez à toutes les questions");
  }

  const results = lesson.quiz.map((q, i) => ({
    correct: Number(answers[i]) === q.correctIndex,
    correctIndex: q.correctIndex,
    explanation: q.explanation || "",
  }));
  const score = Math.round(
    (results.filter((r) => r.correct).length / results.length) * 100
  );
  const passed = score >= 70;

  if (passed && !done.has(index)) {
    done.add(index);
    progress.completedLessons = [...done].sort((a, b) => a - b);
    await progress.save();
  }

  res.json({ score, passed, results });
});

// ============================== PROGRESSION ==============================

// @desc    Ma progression (tous cours)
// @route   GET /api/academy/progress/mine
// @access  Privé
const getMyProgress = asyncHandler(async (req, res) => {
  const progress = await Progress.find({ user: req.user._id });
  res.json(progress);
});

// @desc    Valider une leçon SANS QCM (les leçons à QCM passent par submitQuiz)
// @route   PUT /api/academy/progress/:courseId
// @access  Privé
const toggleLesson = asyncHandler(async (req, res) => {
  const { lessonIndex, done } = req.body;
  const course = await Course.findOne({
    _id: req.params.courseId,
    status: "published",
  });
  if (!course) {
    res.status(404);
    throw new Error("Cours introuvable");
  }
  const index = Number(lessonIndex);
  if (!Number.isInteger(index) || index < 0 || index >= course.lessons.length) {
    res.status(400);
    throw new Error("Leçon invalide");
  }
  if (done !== false && course.lessons[index].quiz?.length) {
    res.status(400);
    throw new Error("Cette leçon se valide en réussissant son QCM");
  }

  const progress =
    (await Progress.findOne({ user: req.user._id, course: course._id })) ||
    new Progress({ user: req.user._id, course: course._id, completedLessons: [] });

  const set = new Set(progress.completedLessons);
  if (done === false) set.delete(index);
  else set.add(index);
  progress.completedLessons = [...set].sort((a, b) => a - b);
  await progress.save();

  res.json(progress);
});

// ============================== ADMIN ==============================

const applyCourseBody = (course, body) => {
  ["title", "slug", "description", "coverImage", "language"].forEach((f) => {
    if (body[f] !== undefined) course[f] = body[f];
  });
  if (Array.isArray(body.outcomes)) {
    course.outcomes = body.outcomes
      .map((o) => String(o).trim())
      .filter(Boolean)
      .slice(0, 10);
  }
  if (COURSE_LEVELS.includes(body.level)) course.level = body.level;
  if (Array.isArray(body.lessons)) {
    course.lessons = body.lessons.map((lesson) => ({
      title: String(lesson.title || "").trim(),
      duration: Number(lesson.duration) || 10,
      content: String(lesson.content || ""),
      quiz: Array.isArray(lesson.quiz)
        ? lesson.quiz.map((q) => ({
            question: String(q.question || "").trim(),
            options: (q.options || []).map((o) => String(o).trim()).filter(Boolean),
            correctIndex: Number(q.correctIndex) || 0,
            explanation: String(q.explanation || "").trim(),
          }))
        : [],
    }));
  }
  if (["draft", "published"].includes(body.status)) {
    if (body.status === "published" && course.status !== "published") {
      course.publishedAt = new Date();
    }
    course.status = body.status;
  }
};

// @desc    Tous les cours (admin)
// @route   GET /api/admin/academy
// @access  Admin
const getAdminCourses = asyncHandler(async (req, res) => {
  const courses = await Course.find()
    .select("-lessons.content")
    .populate("createdBy", "name")
    .sort({ updatedAt: -1 });
  res.json(courses);
});

// @desc    Un cours complet (admin, pour édition)
// @route   GET /api/admin/academy/:id
// @access  Admin
const getAdminCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    res.status(404);
    throw new Error("Cours introuvable");
  }
  res.json(course);
});

// @desc    Créer un cours
// @route   POST /api/admin/academy
// @access  Admin
const createCourse = asyncHandler(async (req, res) => {
  const course = new Course({ createdBy: req.user._id });
  applyCourseBody(course, req.body);
  await course.save();
  await logAdminAction(req.user, "course.create", {
    targetType: "Course",
    targetId: course._id,
    details: { title: course.title, status: course.status },
  });
  res.status(201).json(course);
});

// @desc    Mettre à jour un cours
// @route   PUT /api/admin/academy/:id
// @access  Admin
const updateCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    res.status(404);
    throw new Error("Cours introuvable");
  }
  applyCourseBody(course, req.body);
  await course.save();
  await logAdminAction(req.user, "course.update", {
    targetType: "Course",
    targetId: course._id,
    details: { title: course.title, status: course.status },
  });
  res.json(course);
});

// @desc    Supprimer un cours (et les progressions associées)
// @route   DELETE /api/admin/academy/:id
// @access  Admin
const deleteCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    res.status(404);
    throw new Error("Cours introuvable");
  }
  await Progress.deleteMany({ course: course._id });
  await course.deleteOne();
  await logAdminAction(req.user, "course.delete", {
    targetType: "Course",
    targetId: course._id,
    details: { title: course.title },
  });
  res.json({ message: "Cours supprimé" });
});

export {
  getCourses,
  getAcademyStats,
  getCourseBySlug,
  submitQuiz,
  getMyProgress,
  toggleLesson,
  getAdminCourses,
  getAdminCourse,
  createCourse,
  updateCourse,
  deleteCourse,
};
