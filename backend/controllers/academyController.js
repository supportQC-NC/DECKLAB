import asyncHandler from "../middleware/asyncHandler.js";
import Course, { COURSE_LEVELS } from "../models/CourseModel.js";
import Progress from "../models/ProgressModel.js";
import logAdminAction from "../services/adminLogService.js";
import { addXp } from "../services/gamifyService.js";

// ============================== ACCÈS (DEC-037) ==============================

// Palier gratuit : les N premières leçons de chaque cours sont libres.
export const FREE_LESSONS = 2;
const ACADEMY_PLANS = ["academy", "dj_plus", "dj_pro"];

// Accès complet : abonnement incluant l'Academy, ou rôle d'équipe.
const hasAcademyPlan = (user) =>
  Boolean(
    user &&
      (["moderateur", "admin", "superadmin"].includes(user.role) ||
        (user.subscription?.status === "active" &&
          ACADEMY_PLANS.includes(user.subscription?.plan)))
  );

// Droits acquis : un élève qui avait déjà validé des leçons payantes AVANT
// l'introduction du palier (DEC-037) conserve l'accès à CE cours.
const isGrandfathered = (completed) =>
  completed.some((index) => index >= FREE_LESSONS);

const hasFullCourseAccess = (user, completed) =>
  hasAcademyPlan(user) || isGrandfathered(completed);

// Applique la traduction EN si demandée et disponible (IDEA-026) —
// repli champ par champ sur le FR ; l'ordre des options de QCM doit être
// identique à la base (correctIndex partagé), sinon repli complet du quiz.
const localizeCourse = (course, lang) => {
  const en = lang === "en" ? course.translations?.en : null;
  if (!en?.title) return course;
  const lessons = (course.lessons || []).map((lesson, i) => {
    const translated = en.lessons?.[i];
    if (!translated) return lesson;
    const quiz = (lesson.quiz || []).map((q, j) => {
      const tq = translated.quiz?.[j];
      return tq &&
        Array.isArray(tq.options) &&
        tq.options.length === (q.options || []).length
        ? {
            ...q,
            question: tq.question || q.question,
            options: tq.options,
            explanation: tq.explanation ?? q.explanation,
          }
        : q;
    });
    return {
      ...lesson,
      title: translated.title || lesson.title,
      content: translated.content || lesson.content,
      quiz,
    };
  });
  return {
    ...course,
    title: en.title,
    description: en.description || course.description,
    outcomes: en.outcomes?.length ? en.outcomes : course.outcomes,
    lessons,
  };
};

// ============================== PUBLIC ==============================

// @desc    Catalogue des cours publiés (filtre niveau)
// @route   GET /api/academy?level=
// @access  Public
const getCourses = asyncHandler(async (req, res) => {
  const filter = { status: "published" };
  if (COURSE_LEVELS.includes(req.query.level)) filter.level = req.query.level;

  const rawCourses = await Course.find(filter)
    .select("-lessons.content")
    .sort({ publishedAt: -1 })
    .lean();
  const courses = rawCourses.map((course) =>
    localizeCourse(course, req.query.lang)
  );

  // Catalogue allégé (DEC-035) : titres/durées + MÉTA de quiz (compte) — le
  // contenu des quiz (et donc les bonnes réponses) ne transite JAMAIS ici.
  res.json(
    courses.map(({ translations, ...course }) => ({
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
  const rawCourse = await Course.findOne({
    slug: req.params.slug,
    status: "published",
  }).lean();
  if (!rawCourse) {
    res.status(404);
    throw new Error("Cours introuvable");
  }
  // Langue demandée par le client (IDEA-026) — repli FR.
  const course = localizeCourse(rawCourse, req.query.lang);

  let completed = [];
  let videoPositions = {};
  let notes = {};
  if (req.user) {
    const progress = await Progress.findOne({
      user: req.user._id,
      course: course._id,
    });
    completed = progress?.completedLessons || [];
    videoPositions = progress?.videoPositions
      ? Object.fromEntries(progress.videoPositions)
      : {};
    notes = progress?.notes ? Object.fromEntries(progress.notes) : {};
  }
  const done = new Set(completed);
  const fullAccess = hasFullCourseAccess(req.user, completed);

  const lessons = course.lessons.map((lesson, index) => {
    // Palier gratuit (DEC-037) : au-delà de FREE_LESSONS, abonnement requis.
    const premiumLocked = index >= FREE_LESSONS && !fullAccess;
    // Débloquée si : première leçon, déjà validée, ou précédente validée (connecté)
    // — ET non verrouillée par le palier.
    const sequentialOk =
      index === 0 || (req.user && (done.has(index) || done.has(index - 1)));
    const unlocked = Boolean(sequentialOk) && !premiumLocked;
    // Vidéo (IDEA-025) : fichier privé → flux API ; lien externe → intégration.
    let video;
    if (unlocked && lesson.videoUrl) {
      video = lesson.videoUrl.startsWith("/uploads/videos/")
        ? { kind: "file", src: `/api/academy/video/${course.slug}/${index}` }
        : { kind: "embed", src: lesson.videoUrl };
    }
    return {
      title: lesson.title,
      duration: lesson.duration,
      hasQuiz: (lesson.quiz || []).length > 0,
      questionCount: (lesson.quiz || []).length,
      hasVideo: Boolean(lesson.videoUrl),
      video,
      videoPosition: Number(videoPositions[String(index)]) || 0,
      note: notes[String(index)] || "",
      unlocked,
      premiumLocked,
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
    fullAccess,
    freeLessons: FREE_LESSONS,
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
  // Palier gratuit (DEC-037) : la validation des leçons payantes exige l'accès.
  if (
    index >= FREE_LESSONS &&
    !hasFullCourseAccess(req.user, progress.completedLessons)
  ) {
    res.status(403);
    throw new Error("Cette leçon est réservée aux abonnés Academy, DJ Plus et DJ Pro");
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
    // Gamification (DEC-048) : XP de leçon + bonus de fin de cours.
    const courseDone = done.size === course.lessons.length;
    await addXp(req.user._id, courseDone ? 120 : 20, {
      badges: courseDone ? ["first_lesson", "course_complete"] : ["first_lesson"],
    });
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

  // Palier gratuit (DEC-037) : même règle que pour les QCM.
  if (
    done !== false &&
    index >= FREE_LESSONS &&
    !hasFullCourseAccess(req.user, progress.completedLessons)
  ) {
    res.status(403);
    throw new Error("Cette leçon est réservée aux abonnés Academy, DJ Plus et DJ Pro");
  }

  const set = new Set(progress.completedLessons);
  const isNew = done !== false && !set.has(index);
  if (done === false) set.delete(index);
  else set.add(index);
  progress.completedLessons = [...set].sort((a, b) => a - b);
  await progress.save();

  if (isNew) {
    const courseDone = set.size === course.lessons.length;
    await addXp(req.user._id, courseDone ? 120 : 20, {
      badges: courseDone ? ["first_lesson", "course_complete"] : ["first_lesson"],
    });
  }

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
      videoUrl: String(lesson.videoUrl || "").trim(), // IDEA-025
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

// ============================== VIDÉO (IDEA-025) ==============================

// @desc    Flux vidéo d'une leçon (contrôle d'accès identique au contenu).
//          res.sendFile gère les requêtes Range (lecture/avance dans le player).
// @route   GET /api/academy/video/:slug/:index
// @access  Privé
const streamLessonVideo = asyncHandler(async (req, res) => {
  const course = await Course.findOne({ slug: req.params.slug, status: "published" });
  const index = Number(req.params.index);
  const lesson = course?.lessons?.[index];
  if (!lesson || !lesson.videoUrl?.startsWith("/uploads/videos/")) {
    res.status(404);
    throw new Error("Vidéo introuvable");
  }
  const progress = await Progress.findOne({ user: req.user._id, course: course._id });
  const completed = progress?.completedLessons || [];
  if (index >= FREE_LESSONS && !hasFullCourseAccess(req.user, completed)) {
    res.status(403);
    throw new Error("Cette vidéo est réservée aux abonnés Academy");
  }
  const path = await import("path");
  const filePath = path.join(path.resolve(), lesson.videoUrl);
  res.sendFile(filePath);
});

// @desc    Mémoriser la position de lecture (reprise — IDEA-025)
// @route   PUT /api/academy/:slug/position/:index
// @access  Privé
const saveVideoPosition = asyncHandler(async (req, res) => {
  const course = await Course.findOne({ slug: req.params.slug, status: "published" });
  if (!course) {
    res.status(404);
    throw new Error("Cours introuvable");
  }
  const seconds = Math.max(0, Math.min(36000, Number(req.body.seconds) || 0));
  await Progress.updateOne(
    { user: req.user._id, course: course._id },
    { $set: { [`videoPositions.${Number(req.params.index) || 0}`]: seconds } },
    { upsert: true }
  );
  res.json({ saved: true });
});

// @desc    Mes notes personnelles sur une leçon (IDEA-046) — privées
// @route   PUT /api/academy/:slug/notes/:index
// @access  Privé
const saveLessonNote = asyncHandler(async (req, res) => {
  const course = await Course.findOne({ slug: req.params.slug, status: "published" });
  if (!course) {
    res.status(404);
    throw new Error("Cours introuvable");
  }
  const text = String(req.body.text || "").slice(0, 3000);
  await Progress.updateOne(
    { user: req.user._id, course: course._id },
    { $set: { [`notes.${Number(req.params.index) || 0}`]: text } },
    { upsert: true }
  );
  res.json({ saved: true });
});

// @desc    Uploader une vidéo de leçon (admin) — renvoie le chemin à coller
// @route   POST /api/admin/academy/videos
// @access  Admin
const uploadVideo = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("Aucun fichier reçu");
  }
  res.status(201).json({ videoUrl: `/uploads/videos/${req.file.filename}` });
});

// ============================== CERTIFICATS (IDEA-025) ==============================

// @desc    Mon certificat pour un cours TERMINÉ (créé à la première demande)
// @route   GET /api/academy/certificate/:slug
// @access  Privé
const getCertificate = asyncHandler(async (req, res) => {
  const course = await Course.findOne({ slug: req.params.slug, status: "published" });
  if (!course) {
    res.status(404);
    throw new Error("Cours introuvable");
  }
  const progress = await Progress.findOne({ user: req.user._id, course: course._id });
  const completedCount = new Set(progress?.completedLessons || []).size;
  if (completedCount < course.lessons.length) {
    res.status(403);
    throw new Error("Terminez toutes les leçons pour obtenir le certificat");
  }
  if (!progress.certificateId) {
    const crypto = await import("crypto");
    progress.certificateId = crypto.randomBytes(8).toString("hex");
    progress.certifiedAt = new Date();
    await progress.save();
  }
  res.json({
    certificateId: progress.certificateId,
    certifiedAt: progress.certifiedAt,
    studentName: req.user.profile?.artistName || req.user.name,
    courseTitle: course.title,
    courseLevel: course.level,
    lessonCount: course.lessons.length,
    minutes: course.lessons.reduce((sum, lesson) => sum + (lesson.duration || 0), 0),
  });
});

// @desc    Vérification publique d'un certificat (QR / lien)
// @route   GET /api/academy/certificate/verify/:certId
// @access  Public
const verifyCertificate = asyncHandler(async (req, res) => {
  const progress = await Progress.findOne({
    certificateId: String(req.params.certId),
  }).populate("user", "name profile.artistName");
  const course = progress && (await Course.findById(progress.course).select("title level"));
  if (!progress || !course) {
    res.status(404);
    throw new Error("Certificat introuvable — il peut avoir été révoqué");
  }
  res.json({
    valid: true,
    certificateId: progress.certificateId,
    certifiedAt: progress.certifiedAt,
    studentName: progress.user?.profile?.artistName || progress.user?.name || "Élève",
    courseTitle: course.title,
    courseLevel: course.level,
  });
});

// ============================== PARCOURS (IDEA-025) ==============================

// @desc    Parcours guidés publiés (+ progression si connecté)
// @route   GET /api/academy/paths/list
// @access  Public (auth optionnelle)
const getPaths = asyncHandler(async (req, res) => {
  const { default: LearningPath } = await import("../models/LearningPathModel.js");
  const paths = await LearningPath.find({ status: "published" })
    .populate("courses", "title slug level coverImage lessons status")
    .sort({ createdAt: 1 })
    .lean();

  let progressByCourse = new Map();
  if (req.user) {
    const progressList = await Progress.find({ user: req.user._id });
    progressByCourse = new Map(
      progressList.map((p) => [String(p.course), new Set(p.completedLessons).size])
    );
  }

  res.json(
    paths.map((path) => {
      const courses = (path.courses || []).filter((c) => c && c.status === "published");
      const done = courses.filter(
        (c) => (progressByCourse.get(String(c._id)) || 0) >= c.lessons.length
      ).length;
      return {
        _id: path._id,
        title: path.title,
        slug: path.slug,
        description: path.description,
        level: path.level,
        courses: courses.map((c) => ({
          _id: c._id,
          title: c.title,
          slug: c.slug,
          level: c.level,
          coverImage: c.coverImage,
          lessonCount: c.lessons.length,
          completed:
            (progressByCourse.get(String(c._id)) || 0) >= c.lessons.length,
        })),
        completedCourses: done,
      };
    })
  );
});

// @desc    CRUD des parcours (admin)
// @route   GET|POST /api/admin/academy/paths, PUT|DELETE /api/admin/academy/paths/:id
// @access  Admin
const getAdminPaths = asyncHandler(async (req, res) => {
  const { default: LearningPath } = await import("../models/LearningPathModel.js");
  res.json(
    await LearningPath.find().populate("courses", "title slug").sort({ createdAt: 1 })
  );
});

const applyPathBody = (path, body) => {
  ["title", "slug", "description"].forEach((f) => {
    if (body[f] !== undefined) path[f] = body[f];
  });
  if (COURSE_LEVELS.includes(body.level)) path.level = body.level;
  if (Array.isArray(body.courses)) path.courses = body.courses;
  if (["draft", "published"].includes(body.status)) path.status = body.status;
};

const createPath = asyncHandler(async (req, res) => {
  const { default: LearningPath } = await import("../models/LearningPathModel.js");
  const path = new LearningPath({ createdBy: req.user._id });
  applyPathBody(path, req.body);
  await path.save();
  res.status(201).json(path);
});

const updatePath = asyncHandler(async (req, res) => {
  const { default: LearningPath } = await import("../models/LearningPathModel.js");
  const path = await LearningPath.findById(req.params.id);
  if (!path) {
    res.status(404);
    throw new Error("Parcours introuvable");
  }
  applyPathBody(path, req.body);
  await path.save();
  res.json(path);
});

const deletePath = asyncHandler(async (req, res) => {
  const { default: LearningPath } = await import("../models/LearningPathModel.js");
  await LearningPath.deleteOne({ _id: req.params.id });
  res.json({ message: "Parcours supprimé" });
});

// @desc    Générer la traduction anglaise d'un cours (brouillon IA — IDEA-026)
// @route   POST /api/admin/academy/:id/translate
// @access  Admin
const translateCourseAdmin = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    res.status(404);
    throw new Error("Cours introuvable");
  }
  const { translateCourse } = await import("../services/translateService.js");
  const result = await translateCourse(course);
  course.translations = {
    en: {
      title: String(result.title).slice(0, 160),
      description: String(result.description || "").slice(0, 600),
      outcomes: (result.outcomes || []).map((o) => String(o).slice(0, 160)).slice(0, 10),
      lessons: result.lessons.map((lesson) => ({
        title: String(lesson.title || "").slice(0, 160),
        content: String(lesson.content || ""),
        quiz: (lesson.quiz || []).map((q) => ({
          question: String(q.question || ""),
          options: (q.options || []).map(String),
          explanation: String(q.explanation || ""),
        })),
      })),
      translatedAt: new Date(),
    },
  };
  await course.save();
  await logAdminAction(req.user, "course.translate", {
    targetType: "Course",
    targetId: course._id,
    details: { title: course.title },
  });
  res.json(course);
});

// ===== Défi d'entraînement hebdo (§4.1, DEC-087) =====

// Semaine ISO courante "AAAA-Wnn".
const isoWeek = () => {
  const d = new Date();
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((date - yearStart) / 86400000 + 1) / 7);
  return { key: `${date.getUTCFullYear()}-W${String(week).padStart(2, "0")}`, week };
};

// @desc    Défi de la semaine (+ participation et compteur)
// @route   GET /api/academy/challenge/current
// @access  Public (optionalAuth — « relevé » personnel si connecté)
const getWeeklyChallenge = asyncHandler(async (req, res) => {
  const { default: CHALLENGES } = await import("../data/practiceChallenges.js");
  const { default: ChallengeCompletion } = await import("../models/ChallengeCompletionModel.js");
  const { key, week } = isoWeek();
  const challenge = CHALLENGES[week % CHALLENGES.length];
  const [count, mine] = await Promise.all([
    ChallengeCompletion.countDocuments({ week: key }),
    req.user ? ChallengeCompletion.exists({ week: key, user: req.user._id }) : null,
  ]);
  res.json({ week: key, challenge, completions: count, done: Boolean(mine) });
});

// @desc    Marquer le défi de la semaine comme relevé (+10 XP, une fois)
// @route   POST /api/academy/challenge/complete
// @access  Privé
const completeWeeklyChallenge = asyncHandler(async (req, res) => {
  const { default: ChallengeCompletion } = await import("../models/ChallengeCompletionModel.js");
  const { key } = isoWeek();
  try {
    await ChallengeCompletion.create({ user: req.user._id, week: key });
  } catch (error) {
    if (error.code === 11000) {
      res.status(400);
      throw new Error("Défi déjà relevé cette semaine — rendez-vous lundi !");
    }
    throw error;
  }
  await addXp(req.user._id, 10);
  const count = await ChallengeCompletion.countDocuments({ week: key });
  res.status(201).json({ message: "Défi relevé ! +10 XP", completions: count });
});

export {
  getWeeklyChallenge,
  completeWeeklyChallenge,
  getCourses,
  getAcademyStats,
  getCourseBySlug,
  translateCourseAdmin,
  submitQuiz,
  getMyProgress,
  toggleLesson,
  getAdminCourses,
  getAdminCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  streamLessonVideo,
  saveVideoPosition,
  saveLessonNote,
  uploadVideo,
  getCertificate,
  verifyCertificate,
  getPaths,
  getAdminPaths,
  createPath,
  updatePath,
  deletePath,
};
