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
    // ===== Facturation, promo, essai (IDEA-023) =====
    getInvoice: builder.query({
      query: (reference) => ({ url: `/api/payments/invoice/${reference}` }),
    }),
    checkPromo: builder.mutation({
      query: (data) => ({
        url: "/api/payments/promo/check",
        method: "POST",
        body: data,
      }),
    }),
    getTrialInfo: builder.query({
      query: () => ({ url: "/api/payments/trial/info" }),
    }),
    startTrial: builder.mutation({
      query: () => ({ url: "/api/payments/trial", method: "POST" }),
      invalidatesTags: ["User", "Payments", "Credits"],
    }),
    // ===== Admin : codes promo =====
    getAdminPromos: builder.query({
      query: () => ({ url: "/api/admin/promos" }),
      providesTags: ["Promos"],
    }),
    createPromo: builder.mutation({
      query: (data) => ({ url: "/api/admin/promos", method: "POST", body: data }),
      invalidatesTags: ["Promos"],
    }),
    updatePromo: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/api/admin/promos/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Promos"],
    }),
    deletePromo: builder.mutation({
      query: (id) => ({ url: `/api/admin/promos/${id}`, method: "DELETE" }),
      invalidatesTags: ["Promos"],
    }),
  }),
});

export const {
  useCheckoutMutation,
  useGetPaymentStatusQuery,
  useGetMyPaymentsQuery,
  useGetInvoiceQuery,
  useCheckPromoMutation,
  useGetTrialInfoQuery,
  useStartTrialMutation,
  useGetAdminPromosQuery,
  useCreatePromoMutation,
  useUpdatePromoMutation,
  useDeletePromoMutation,
} = paymentsApiSlice;
