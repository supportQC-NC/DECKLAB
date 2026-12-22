// src/slices/moderationApiSlice.js
import { apiSlice } from "./apiSlice";

export const moderationApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createReport: builder.mutation({
      query: (data) => ({ url: "/api/reports", method: "POST", body: data }),
      invalidatesTags: ["Reports"],
    }),
    getReports: builder.query({
      query: ({ status = "" } = {}) => ({
        url: "/api/moderation/reports",
        params: { status },
      }),
      providesTags: ["Reports"],
    }),
    handleReport: builder.mutation({
      query: ({ id, decision }) => ({
        url: `/api/moderation/reports/${id}`,
        method: "PUT",
        body: { decision },
      }),
      invalidatesTags: ["Reports", "AdminLogs"],
    }),
    // Revendications côté modération (mêmes données, route accessible au rôle moderateur)
    getModerationClaims: builder.query({
      query: ({ status = "" } = {}) => ({
        url: "/api/moderation/claims",
        params: { status },
      }),
      providesTags: ["AdminClaims"],
    }),
    handleModerationClaim: builder.mutation({
      query: ({ id, decision }) => ({
        url: `/api/moderation/claims/${id}`,
        method: "PUT",
        body: { decision },
      }),
      invalidatesTags: ["AdminClaims", "AdminVenues", "MyVenues", "AdminLogs"],
    }),
  }),
});

export const {
  useCreateReportMutation,
  useGetReportsQuery,
  useHandleReportMutation,
  useGetModerationClaimsQuery,
  useHandleModerationClaimMutation,
} = moderationApiSlice;
