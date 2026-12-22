// src/slices/paymentsApiSlice.js
import { apiSlice } from "./apiSlice";

export const paymentsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    checkout: builder.mutation({
      query: (data) => ({
        url: "/api/payments/checkout",
        method: "POST",
        body: data,
      }),
    }),
    getPaymentStatus: builder.query({
      query: (reference) => ({ url: `/api/payments/status/${reference}` }),
    }),
    getMyPayments: builder.query({
      query: () => ({ url: "/api/payments/mine" }),
      providesTags: ["Payments"],
    }),
  }),
});

export const {
  useCheckoutMutation,
  useGetPaymentStatusQuery,
  useGetMyPaymentsQuery,
} = paymentsApiSlice;
