// src/slices/creditsApiSlice.js — crédits IA (DEC-037)
import { apiSlice } from "./apiSlice";

export const creditsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMyCredits: builder.query({
      query: () => "/api/credits/me",
      providesTags: ["Credits"],
    }),
    getCreditHistory: builder.query({
      query: () => "/api/credits/history",
      providesTags: ["Credits"],
    }),
  }),
});

export const { useGetMyCreditsQuery, useGetCreditHistoryQuery } = creditsApiSlice;
