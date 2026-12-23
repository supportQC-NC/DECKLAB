import { apiSlice } from "./apiSlice";

export const configApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getPublicConfig: builder.query({
      query: () => ({ url: "/api/config" }),
      providesTags: ["Config"],
    }),
    getLegalDoc: builder.query({
      query: (doc) => ({ url: `/api/config/legal/${doc}` }),
      providesTags: ["Config"],
    }),
  }),
});

export const { useGetPublicConfigQuery, useGetLegalDocQuery } = configApiSlice;
