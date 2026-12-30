// src/slices/academyApiSlice.js
import { apiSlice } from "./apiSlice";

const ACADEMY_URL = "/api/academy";
const ADMIN_URL = "/api/admin/academy";

export const academyApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // ===== Public =====
    getCourses: builder.query({
      query: ({ level = "", lang = "" } = {}) => ({
        url: ACADEMY_URL,
        params: { level, lang },
      }),
      providesTags: ["Courses"],
    }),
    // Accepte un slug seul (FR) ou { slug, lang } — contenu traduit (IDEA-026).
    getCourse: builder.query({
      query: (arg) => {
        const { slug, lang = "" } = typeof arg === "string" ? { slug: arg } : arg;
        return { url: `${ACADEMY_URL}/${slug}`, params: { lang } };
      },
      providesTags: ["Courses"],
    }),
    getAcademyStats: builder.query({
      query: () => ({ url: `${ACADEMY_URL}/stats/public` }),
      providesTags: ["Courses"],
    }),

    // ===== Progression =====
    getMyProgress: builder.query({
      query: () => ({ url: `${ACADEMY_URL}/progress/mine` }),
      providesTags: ["Progress"],
    }),
    submitQuiz: builder.mutation({
      query: ({ slug, index, answers }) => ({
        url: `${ACADEMY_URL}/${slug}/quiz/${index}`,
        method: "POST",
        body: { answers },
      }),
      invalidatesTags: ["Progress", "Courses", "Gamify"],
    }),
    toggleLesson: builder.mutation({
      query: ({ courseId, lessonIndex, done }) => ({
        url: `${ACADEMY_URL}/progress/${courseId}`,
        method: "PUT",
        body: { lessonIndex, done },
      }),
      invalidatesTags: ["Progress", "Gamify"],
    }),

    // ===== Vidéo, certificats, parcours (IDEA-025) =====
    saveLessonNote: builder.mutation({
      query: ({ slug, index, text }) => ({
        url: `${ACADEMY_URL}/${slug}/notes/${index}`,
        method: "PUT",
        body: { text },
      }),
    }),
    saveVideoPosition: builder.mutation({
      query: ({ slug, index, seconds }) => ({
        url: `${ACADEMY_URL}/${slug}/position/${index}`,
        method: "PUT",
        body: { seconds },
      }),
    }),
    getCertificate: builder.query({
      query: (slug) => ({ url: `${ACADEMY_URL}/certificate/${slug}` }),
    }),
    verifyCertificate: builder.query({
      query: (certId) => ({ url: `${ACADEMY_URL}/certificate/verify/${certId}` }),
    }),
    // Défi d'entraînement hebdo (§4.1, DEC-087).
    getWeeklyChallenge: builder.query({
      query: () => ({ url: "/api/academy/challenge/current" }),
      providesTags: ["Gamify"],
    }),
    completeWeeklyChallenge: builder.mutation({
      query: () => ({ url: "/api/academy/challenge/complete", method: "POST" }),
      invalidatesTags: ["Gamify"],
    }),
    getPaths: builder.query({
      query: () => ({ url: `${ACADEMY_URL}/paths/list` }),
      providesTags: ["Courses", "Progress"],
    }),
    getAdminPaths: builder.query({
      query: () => ({ url: `${ADMIN_URL}/paths` }),
      providesTags: ["AdminCourses"],
    }),
    createPath: builder.mutation({
      query: (data) => ({ url: `${ADMIN_URL}/paths`, method: "POST", body: data }),
      invalidatesTags: ["AdminCourses", "Courses"],
    }),
    updatePath: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `${ADMIN_URL}/paths/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["AdminCourses", "Courses"],
    }),
    deletePath: builder.mutation({
      query: (id) => ({ url: `${ADMIN_URL}/paths/${id}`, method: "DELETE" }),
      invalidatesTags: ["AdminCourses", "Courses"],
    }),
    uploadLessonVideo: builder.mutation({
      query: (formData) => ({
        url: `${ADMIN_URL}/videos`,
        method: "POST",
        body: formData,
      }),
    }),
    translateCourse: builder.mutation({
      query: (id) => ({ url: `${ADMIN_URL}/${id}/translate`, method: "POST" }),
      invalidatesTags: ["AdminCourses", "Courses"],
    }),

    // ===== Admin =====
    getAdminCourses: builder.query({
      query: () => ({ url: ADMIN_URL }),
      providesTags: ["AdminCourses"],
    }),
    getAdminCourse: builder.query({
      query: (id) => ({ url: `${ADMIN_URL}/${id}` }),
      providesTags: ["AdminCourses"],
    }),
    createCourse: builder.mutation({
      query: (data) => ({ url: ADMIN_URL, method: "POST", body: data }),
      invalidatesTags: ["AdminCourses", "Courses", "AdminLogs"],
    }),
    updateCourse: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `${ADMIN_URL}/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["AdminCourses", "Courses", "AdminLogs"],
    }),
    deleteCourse: builder.mutation({
      query: (id) => ({ url: `${ADMIN_URL}/${id}`, method: "DELETE" }),
      invalidatesTags: ["AdminCourses", "Courses", "AdminLogs"],
    }),
  }),
});

export const {
  useGetCoursesQuery,
  useGetCourseQuery,
  useGetWeeklyChallengeQuery,
  useCompleteWeeklyChallengeMutation,
  useGetAcademyStatsQuery,
  useGetMyProgressQuery,
  useToggleLessonMutation,
  useSubmitQuizMutation,
  useGetAdminCoursesQuery,
  useLazyGetAdminCourseQuery,
  useCreateCourseMutation,
  useUpdateCourseMutation,
  useDeleteCourseMutation,
  useSaveVideoPositionMutation,
  useSaveLessonNoteMutation,
  useGetCertificateQuery,
  useVerifyCertificateQuery,
  useGetPathsQuery,
  useGetAdminPathsQuery,
  useCreatePathMutation,
  useUpdatePathMutation,
  useDeletePathMutation,
  useUploadLessonVideoMutation,
  useTranslateCourseMutation,
} = academyApiSlice;
