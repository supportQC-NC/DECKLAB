// src/slices/plansApiSlice.js
import { apiSlice } from "./apiSlice";

export const plansApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getPlans: builder.query({
      query: () => ({ url: "/api/plans" }),
      providesTags: ["Plans"],
    }),
    getAdminPlans: builder.query({
      query: () => ({ url: "/api/admin/plans" }),
      providesTags: ["AdminPlans"],
    }),
    updatePlan: builder.mutation({
      query: ({ key, ...data }) => ({
        url: `/api/admin/plans/${key}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Plans", "AdminPlans", "AdminLogs"],
    }),
  }),
});

export const {
  useGetPlansQuery,
  useGetAdminPlansQuery,
  useUpdatePlanMutation,
} = plansApiSlice;
