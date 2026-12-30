// src/slices/aiApiSlice.js
import { apiSlice } from "./apiSlice";

export const aiApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    buildSet: builder.mutation({
      query: (data) => ({
        url: "/api/ai/set-builder",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Credits"],
    }),
    improveBio: builder.mutation({
      query: () => ({ url: "/api/ai/bio", method: "POST" }),
      invalidatesTags: ["Credits"],
    }),
    mixReport: builder.mutation({
      query: (data) => ({
        url: "/api/ai/mix-report",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Credits"],
    }),
    // Mashup Finder (§4.5, DEC-084) — DJ Pro/admin.
    findMashups: builder.mutation({
      query: (data) => ({
        url: "/api/ai/mashup",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Credits"],
    }),
  }),
});

export const {
  useBuildSetMutation,
  useMixReportMutation,
  useImproveBioMutation,
  useFindMashupsMutation,
} = aiApiSlice;
