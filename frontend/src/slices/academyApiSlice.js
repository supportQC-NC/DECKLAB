// src/slices/academyApiSlice.js
import { apiSlice } from "./apiSlice";

const ACADEMY_URL = "/api/academy";
const ADMIN_URL = "/api/admin/academy";

export const academyApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // ===== Public =====
    getCourses: builder.query({
      query: ({ level = "" } = {}) => ({ url: ACADEMY_URL, params: { level } }),
      providesTags: ["Courses"],
    }),
    getCourse: builder.query({
      query: (slug) => ({ url: `${ACADEMY_URL}/${slug}` }),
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
  useGetAcademyStatsQuery,
  useGetMyProgressQuery,
  useToggleLessonMutation,
  useSubmitQuizMutation,
  useGetAdminCoursesQuery,
  useLazyGetAdminCourseQuery,
  useCreateCourseMutation,
  useUpdateCourseMutation,
  useDeleteCourseMutation,
} = academyApiSlice;
