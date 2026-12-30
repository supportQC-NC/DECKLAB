// src/slices/promoApiSlice.js — Promo Studio (DEC-081), réservé DJ Pro/admin.
import { apiSlice } from "./apiSlice";

const URL = "/api/promo";

export const promoApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getPromoTargets: builder.query({
      query: ({ type = "", style = "", q = "" } = {}) => ({
        url: `${URL}/targets`,
        params: { type, style, q },
      }),
      providesTags: ["PromoTargets"],
    }),
    getPromoStats: builder.query({
      query: () => ({ url: `${URL}/stats` }),
      providesTags: ["PromoCampaigns"],
    }),
    importMyPromoTargets: builder.mutation({
      query: (rows) => ({ url: `${URL}/targets/import`, method: "POST", body: { rows } }),
      invalidatesTags: ["PromoTargets"],
    }),
    getPromoTemplates: builder.query({
      query: () => ({ url: `${URL}/templates` }),
      providesTags: ["PromoTemplates"],
    }),
    createPromoTemplate: builder.mutation({
      query: (data) => ({ url: `${URL}/templates`, method: "POST", body: data }),
      invalidatesTags: ["PromoTemplates"],
    }),
    deletePromoTemplate: builder.mutation({
      query: (id) => ({ url: `${URL}/templates/${id}`, method: "DELETE" }),
      invalidatesTags: ["PromoTemplates"],
    }),
    setPromoSocialGoal: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `${URL}/social/accounts/${id}/goal`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["PromoSocial"],
    }),
    createMyPromoTarget: builder.mutation({
      query: (data) => ({ url: `${URL}/targets`, method: "POST", body: data }),
      invalidatesTags: ["PromoTargets"],
    }),
    updateMyPromoTarget: builder.mutation({
      query: ({ id, ...data }) => ({ url: `${URL}/targets/${id}`, method: "PUT", body: data }),
      invalidatesTags: ["PromoTargets"],
    }),
    deleteMyPromoTarget: builder.mutation({
      query: (id) => ({ url: `${URL}/targets/${id}`, method: "DELETE" }),
      invalidatesTags: ["PromoTargets"],
    }),
    getPromoCampaigns: builder.query({
      query: () => ({ url: `${URL}/campaigns` }),
      providesTags: ["PromoCampaigns"],
    }),
    createPromoCampaign: builder.mutation({
      query: (data) => ({ url: `${URL}/campaigns`, method: "POST", body: data }),
      invalidatesTags: ["PromoCampaigns"],
    }),
    updatePromoCampaign: builder.mutation({
      query: ({ id, ...data }) => ({ url: `${URL}/campaigns/${id}`, method: "PUT", body: data }),
      invalidatesTags: ["PromoCampaigns"],
    }),
    addPromoCampaignItems: builder.mutation({
      query: ({ id, targetIds }) => ({
        url: `${URL}/campaigns/${id}/items`,
        method: "POST",
        body: { targetIds },
      }),
      invalidatesTags: ["PromoCampaigns"],
    }),
    updatePromoCampaignItem: builder.mutation({
      query: ({ id, itemId, ...data }) => ({
        url: `${URL}/campaigns/${id}/items/${itemId}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["PromoCampaigns"],
    }),
    generatePromoPitch: builder.mutation({
      query: ({ id, itemId, language }) => ({
        url: `${URL}/campaigns/${id}/items/${itemId}/generate`,
        method: "POST",
        body: { language },
      }),
      invalidatesTags: ["PromoCampaigns", "Credits"],
    }),
    sendPromoPitch: builder.mutation({
      query: ({ id, itemId }) => ({
        url: `${URL}/campaigns/${id}/items/${itemId}/send`,
        method: "POST",
      }),
      invalidatesTags: ["PromoCampaigns"],
    }),
    sendPromoFollowUp: builder.mutation({
      query: ({ id, itemId }) => ({
        url: `${URL}/campaigns/${id}/items/${itemId}/send-followup`,
        method: "POST",
      }),
      invalidatesTags: ["PromoCampaigns"],
    }),
    createPromoSmartlink: builder.mutation({
      query: (id) => ({ url: `${URL}/campaigns/${id}/smartlink`, method: "POST" }),
      invalidatesTags: ["PromoCampaigns"],
    }),
    // Public — page /r/:slug (aucune session requise).
    getPublicRelease: builder.query({
      query: (slug) => ({ url: `${URL}/public/release/${slug}` }),
    }),
    duplicatePromoCampaign: builder.mutation({
      query: (id) => ({ url: `${URL}/campaigns/${id}/duplicate`, method: "POST" }),
      invalidatesTags: ["PromoCampaigns"],
    }),
    getPromoPlans: builder.query({
      query: () => ({ url: `${URL}/plans` }),
      providesTags: ["PromoPlans"],
    }),
    generatePromoPlan: builder.mutation({
      query: (data) => ({ url: `${URL}/plans/generate`, method: "POST", body: data }),
      invalidatesTags: ["PromoPlans", "Credits"],
    }),
    deletePromoPlan: builder.mutation({
      query: (id) => ({ url: `${URL}/plans/${id}`, method: "DELETE" }),
      invalidatesTags: ["PromoPlans"],
    }),
    getPromoSocial: builder.query({
      query: () => ({ url: `${URL}/social` }),
      providesTags: ["PromoSocial"],
    }),
    addPromoSocialAccount: builder.mutation({
      query: (data) => ({ url: `${URL}/social/accounts`, method: "POST", body: data }),
      invalidatesTags: ["PromoSocial"],
    }),
    deletePromoSocialAccount: builder.mutation({
      query: (id) => ({ url: `${URL}/social/accounts/${id}`, method: "DELETE" }),
      invalidatesTags: ["PromoSocial"],
    }),
    addPromoSnapshots: builder.mutation({
      query: (entries) => ({ url: `${URL}/social/snapshots`, method: "POST", body: { entries } }),
      invalidatesTags: ["PromoSocial"],
    }),
    refreshPromoYoutube: builder.mutation({
      query: () => ({ url: `${URL}/social/refresh-youtube`, method: "POST" }),
      invalidatesTags: ["PromoSocial"],
    }),
    setPromoReportPref: builder.mutation({
      query: (enabled) => ({ url: `${URL}/report-pref`, method: "PUT", body: { enabled } }),
      invalidatesTags: ["PromoSmtp"],
    }),
    getPromoSmtp: builder.query({
      query: () => ({ url: `${URL}/smtp` }),
      providesTags: ["PromoSmtp"],
    }),
    savePromoSmtp: builder.mutation({
      query: (data) => ({ url: `${URL}/smtp`, method: "PUT", body: data }),
      invalidatesTags: ["PromoSmtp"],
    }),
    testPromoSmtp: builder.mutation({
      query: () => ({ url: `${URL}/smtp/test`, method: "POST" }),
      invalidatesTags: ["PromoSmtp"],
    }),
    deletePromoSmtp: builder.mutation({
      query: () => ({ url: `${URL}/smtp`, method: "DELETE" }),
      invalidatesTags: ["PromoSmtp"],
    }),
    // ===== Admin — annuaire =====
    triggerPromoSweep: builder.mutation({
      query: () => ({ url: `${URL}/admin/run-sweep`, method: "POST" }),
      invalidatesTags: ["AdminLogs"],
    }),
    getAdminPromoTargets: builder.query({
      query: () => ({ url: `${URL}/admin/targets` }),
      providesTags: ["PromoTargets"],
    }),
    createPromoTarget: builder.mutation({
      query: (data) => ({ url: `${URL}/admin/targets`, method: "POST", body: data }),
      invalidatesTags: ["PromoTargets", "AdminLogs"],
    }),
    updatePromoTarget: builder.mutation({
      query: ({ id, ...data }) => ({ url: `${URL}/admin/targets/${id}`, method: "PUT", body: data }),
      invalidatesTags: ["PromoTargets", "AdminLogs"],
    }),
    deletePromoTarget: builder.mutation({
      query: (id) => ({ url: `${URL}/admin/targets/${id}`, method: "DELETE" }),
      invalidatesTags: ["PromoTargets", "AdminLogs"],
    }),
  }),
});

export const {
  useGetPromoTargetsQuery,
  useGetPromoStatsQuery,
  useImportMyPromoTargetsMutation,
  useGetPromoTemplatesQuery,
  useCreatePromoTemplateMutation,
  useDeletePromoTemplateMutation,
  useSetPromoSocialGoalMutation,
  useCreateMyPromoTargetMutation,
  useUpdateMyPromoTargetMutation,
  useDeleteMyPromoTargetMutation,
  useGetPromoCampaignsQuery,
  useCreatePromoCampaignMutation,
  useUpdatePromoCampaignMutation,
  useAddPromoCampaignItemsMutation,
  useUpdatePromoCampaignItemMutation,
  useGeneratePromoPitchMutation,
  useSendPromoPitchMutation,
  useSendPromoFollowUpMutation,
  useDuplicatePromoCampaignMutation,
  useCreatePromoSmartlinkMutation,
  useGetPublicReleaseQuery,
  useGetPromoPlansQuery,
  useGeneratePromoPlanMutation,
  useDeletePromoPlanMutation,
  useGetPromoSocialQuery,
  useAddPromoSocialAccountMutation,
  useDeletePromoSocialAccountMutation,
  useAddPromoSnapshotsMutation,
  useRefreshPromoYoutubeMutation,
  useSetPromoReportPrefMutation,
  useGetPromoSmtpQuery,
  useSavePromoSmtpMutation,
  useTestPromoSmtpMutation,
  useDeletePromoSmtpMutation,
  useTriggerPromoSweepMutation,
  useGetAdminPromoTargetsQuery,
  useCreatePromoTargetMutation,
  useUpdatePromoTargetMutation,
  useDeletePromoTargetMutation,
} = promoApiSlice;
