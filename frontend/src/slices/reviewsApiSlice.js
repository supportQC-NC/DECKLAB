// src/slices/reviewsApiSlice.js — avis professionnels (DEC-034)
import { apiSlice } from "./apiSlice";

export const reviewsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getVenueReviews: builder.query({
      query: ({ venueId, page = 1 }) => `/api/reviews/venue/${venueId}?page=${page}`,
      providesTags: ["Reviews"],
    }),
    createReview: builder.mutation({
      // FormData (justificatif optionnel) : multipart géré par le navigateur.
      query: ({ venueId, formData }) => ({
        url: `/api/reviews/venue/${venueId}`,
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["Reviews"],
    }),
    updateReview: builder.mutation({
      query: ({ id, data }) => ({
        url: `/api/reviews/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Reviews"],
    }),
    deleteReview: builder.mutation({
      query: (id) => ({ url: `/api/reviews/${id}`, method: "DELETE" }),
      invalidatesTags: ["Reviews"],
    }),
    replyToReview: builder.mutation({
      query: ({ id, text }) => ({
        url: `/api/reviews/${id}/reply`,
        method: "PUT",
        body: { text },
      }),
      invalidatesTags: ["Reviews"],
    }),
    // Administration
    getAdminReviews: builder.query({
      query: ({ page = 1, status = "", search = "" }) =>
        `/api/admin/reviews?page=${page}&status=${status}&search=${encodeURIComponent(search)}`,
      providesTags: ["AdminReviews"],
    }),
    moderateReview: builder.mutation({
      query: ({ id, action, reason }) => ({
        url: `/api/admin/reviews/${id}`,
        method: "PUT",
        body: { action, reason },
      }),
      invalidatesTags: ["AdminReviews", "Reviews"],
    }),
  }),
});

export const {
  useGetVenueReviewsQuery,
  useCreateReviewMutation,
  useUpdateReviewMutation,
  useDeleteReviewMutation,
  useReplyToReviewMutation,
  useGetAdminReviewsQuery,
  useModerateReviewMutation,
} = reviewsApiSlice;
