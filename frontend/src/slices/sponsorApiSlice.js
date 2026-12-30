// src/slices/sponsorApiSlice.js — campagnes sponsorisées (DEC-083, §8).
import { apiSlice } from "./apiSlice";

const URL = "/api/sponsor";

export const sponsorApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSponsorConfig: builder.query({
      query: () => ({ url: `${URL}/config` }),
    }),
    // Encarts publics « Sponsorisé » du blog (§8).
    getNewsSponsors: builder.query({
      query: () => ({ url: `${URL}/public/news` }),
    }),
    checkoutSponsor: builder.mutation({
      query: (body) => ({ url: `${URL}/checkout`, method: "POST", body }),
      invalidatesTags: ["Sponsor"],
    }),
    getMySponsorCampaigns: builder.query({
      query: () => ({ url: `${URL}/mine` }),
      providesTags: ["Sponsor"],
    }),
    getAdminSponsorCampaigns: builder.query({
      query: () => ({ url: `${URL}/admin` }),
      providesTags: ["AdminSponsor"],
    }),
    cancelSponsorCampaign: builder.mutation({
      query: ({ id, reason }) => ({
        url: `${URL}/admin/${id}/cancel`,
        method: "PUT",
        body: { reason },
      }),
      invalidatesTags: ["AdminSponsor", "Sponsor"],
    }),
  }),
});

export const {
  useGetSponsorConfigQuery,
  useGetNewsSponsorsQuery,
  useCheckoutSponsorMutation,
  useGetMySponsorCampaignsQuery,
  useGetAdminSponsorCampaignsQuery,
  useCancelSponsorCampaignMutation,
} = sponsorApiSlice;
