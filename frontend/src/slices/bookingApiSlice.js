// src/slices/bookingApiSlice.js
import { apiSlice } from "./apiSlice";

const GIGS_URL = "/api/gigs";

export const bookingApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // ===== Public / DJ =====
    getGigs: builder.query({
      query: ({ page = 1, search = "", style = "", level = "" } = {}) => ({
        url: GIGS_URL,
        params: { page, search, style, level },
      }),
      providesTags: ["Gigs"],
    }),
    getGigDetail: builder.query({
      query: (id) => ({ url: `${GIGS_URL}/${id}` }),
      providesTags: ["Gigs"],
    }),
    applyToGig: builder.mutation({
      query: ({ id, message, proposedRate, crewId }) => ({
        url: `${GIGS_URL}/${id}/apply`,
        method: "POST",
        body: { message, proposedRate, crewId },
      }),
      invalidatesTags: ["MyApplications", "GigApplications"],
    }),
    // Fiche de soirée co-signée (IDEA-033)
    signGigReport: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `${GIGS_URL}/applications/${id}/report`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["MyApplications", "GigApplications"],
    }),
    getMyApplications: builder.query({
      query: () => ({ url: `${GIGS_URL}/applications/mine` }),
      providesTags: ["MyApplications"],
    }),
    withdrawApplication: builder.mutation({
      query: (id) => ({
        url: `${GIGS_URL}/applications/${id}/withdraw`,
        method: "PUT",
      }),
      invalidatesTags: ["MyApplications", "GigApplications"],
    }),

    // ===== Pro =====
    createGig: builder.mutation({
      query: (data) => ({ url: GIGS_URL, method: "POST", body: data }),
      invalidatesTags: ["ProGigs", "Gigs"],
    }),
    getMyGigs: builder.query({
      query: () => ({ url: `${GIGS_URL}/venue/mine` }),
      providesTags: ["ProGigs"],
    }),
    updateGig: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `${GIGS_URL}/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["ProGigs", "Gigs"],
    }),
    getGigApplications: builder.query({
      query: (id) => ({ url: `${GIGS_URL}/${id}/applications` }),
      providesTags: ["GigApplications"],
    }),
    // Matching (DEC-046) : DJs suggérés pour une offre.
    getGigMatches: builder.query({
      query: (id) => ({ url: `${GIGS_URL}/${id}/matches` }),
    }),
    handleApplication: builder.mutation({
      query: ({ id, decision }) => ({
        url: `${GIGS_URL}/applications/${id}`,
        method: "PUT",
        body: { decision },
      }),
      invalidatesTags: ["GigApplications", "MyApplications"],
    }),
  }),
});

export const {
  useGetGigsQuery,
  useGetGigDetailQuery,
  useGetGigMatchesQuery,
  useApplyToGigMutation,
  useSignGigReportMutation,
  useGetMyApplicationsQuery,
  useWithdrawApplicationMutation,
  useCreateGigMutation,
  useGetMyGigsQuery,
  useUpdateGigMutation,
  useGetGigApplicationsQuery,
  useHandleApplicationMutation,
} = bookingApiSlice;
