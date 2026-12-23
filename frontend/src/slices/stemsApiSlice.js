// src/slices/stemsApiSlice.js — séparation de stems (DEC-031)
import { apiSlice } from "./apiSlice";

export const stemsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    listStemJobs: builder.query({
      query: () => "/api/stems",
      providesTags: ["StemJobs"],
    }),
    createStemJob: builder.mutation({
      // FormData : le navigateur pose lui-même le Content-Type multipart.
      query: (formData) => ({
        url: "/api/stems",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["StemJobs", "Credits"],
    }),
    deleteStemJob: builder.mutation({
      query: (id) => ({
        url: `/api/stems/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["StemJobs"],
    }),
  }),
});

export const {
  useListStemJobsQuery,
  useCreateStemJobMutation,
  useDeleteStemJobMutation,
} = stemsApiSlice;
