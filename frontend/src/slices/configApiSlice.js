import { apiSlice } from "./apiSlice";

export const configApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getPublicConfig: builder.query({
      query: () => ({ url: "/api/config" }),
      providesTags: ["Config"],
    }),
  }),
});

export const { useGetPublicConfigQuery } = configApiSlice;
