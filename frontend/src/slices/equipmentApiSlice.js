// src/slices/equipmentApiSlice.js — DJ Equipment (§4.7, DEC-084).
import { apiSlice } from "./apiSlice";

const URL = "/api/equipment";

export const equipmentApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getEquipment: builder.query({
      query: (params) => ({ url: URL, params }),
      providesTags: ["Equipment"],
    }),
    getEquipmentItem: builder.query({
      query: (slug) => ({ url: `${URL}/${slug}` }),
      providesTags: ["Equipment"],
    }),
    // Avis communautaires (DEC-086).
    getEquipmentReviews: builder.query({
      query: (slug) => ({ url: `${URL}/${slug}/reviews` }),
      providesTags: ["EquipmentReviews"],
    }),
    upsertEquipmentReview: builder.mutation({
      query: ({ slug, ...body }) => ({
        url: `${URL}/${slug}/reviews`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["EquipmentReviews", "Equipment"],
    }),
    deleteEquipmentReview: builder.mutation({
      query: ({ id, reason }) => ({
        url: `${URL}/reviews/${id}`,
        method: "DELETE",
        body: { reason },
      }),
      invalidatesTags: ["EquipmentReviews", "Equipment"],
    }),
    getAdminEquipment: builder.query({
      query: () => ({ url: `${URL}/admin/list` }),
      providesTags: ["AdminEquipment"],
    }),
    createEquipment: builder.mutation({
      query: (body) => ({ url: `${URL}/admin`, method: "POST", body }),
      invalidatesTags: ["AdminEquipment", "Equipment"],
    }),
    updateEquipment: builder.mutation({
      query: ({ id, ...body }) => ({ url: `${URL}/admin/${id}`, method: "PUT", body }),
      invalidatesTags: ["AdminEquipment", "Equipment"],
    }),
    deleteEquipment: builder.mutation({
      query: (id) => ({ url: `${URL}/admin/${id}`, method: "DELETE" }),
      invalidatesTags: ["AdminEquipment", "Equipment"],
    }),
  }),
});

export const {
  useGetEquipmentQuery,
  useGetEquipmentItemQuery,
  useGetEquipmentReviewsQuery,
  useUpsertEquipmentReviewMutation,
  useDeleteEquipmentReviewMutation,
  useGetAdminEquipmentQuery,
  useCreateEquipmentMutation,
  useUpdateEquipmentMutation,
  useDeleteEquipmentMutation,
} = equipmentApiSlice;
