// src/slices/newsletterApiSlice.js — newsletter publique + gestion admin (DEC-042)
import { apiSlice } from "./apiSlice";

export const newsletterApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    subscribeNewsletter: builder.mutation({
      query: (data) => ({ url: "/api/newsletter", method: "POST", body: data }),
    }),
    getNewsletterSubscribers: builder.query({
      query: ({ page = 1, search = "" } = {}) =>
        `/api/admin/newsletter?page=${page}&search=${encodeURIComponent(search)}`,
      providesTags: ["Newsletter"],
    }),
    deleteNewsletterSubscriber: builder.mutation({
      query: (id) => ({ url: `/api/admin/newsletter/${id}`, method: "DELETE" }),
      invalidatesTags: ["Newsletter"],
    }),
    sendNewsletterCampaign: builder.mutation({
      query: (data) => ({
        url: "/api/admin/newsletter/campaign",
        method: "POST",
        body: data,
      }),
    }),
  }),
});

export const {
  useSubscribeNewsletterMutation,
  useGetNewsletterSubscribersQuery,
  useDeleteNewsletterSubscriberMutation,
  useSendNewsletterCampaignMutation,
} = newsletterApiSlice;
