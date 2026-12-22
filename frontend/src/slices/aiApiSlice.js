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
    }),
  }),
});

export const { useBuildSetMutation } = aiApiSlice;
