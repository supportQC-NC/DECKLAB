// src/slices/adminApiSlice.js
import { apiSlice } from "./apiSlice";

const ADMIN_URL = "/api/admin";

export const adminApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAdminStats: builder.query({
      query: () => ({ url: `${ADMIN_URL}/stats` }),
      providesTags: ["AdminStats"],
    }),
    getAdminHealth: builder.query({
      query: () => ({ url: `${ADMIN_URL}/health` }),
      providesTags: ["AdminStats"],
    }),
    adminGlobalSearch: builder.query({
      query: (q) => ({ url: `${ADMIN_URL}/search`, params: { q } }),
    }),
    // File « À traiter » (DEC-080) — léger, pollé par la sidebar admin.
    getAdminPending: builder.query({
      query: () => ({ url: `${ADMIN_URL}/pending` }),
      providesTags: ["AdminStats"],
    }),
    getAdminUsers: builder.query({
      query: ({ page = 1, search = "", role = "", verified = "" } = {}) => ({
        url: `${ADMIN_URL}/users`,
        params: { page, search, role, verified },
      }),
      providesTags: ["AdminUsers"],
    }),
    updateUserRole: builder.mutation({
      query: ({ id, role }) => ({
        url: `${ADMIN_URL}/users/${id}/role`,
        method: "PUT",
        body: { role },
      }),
      invalidatesTags: ["AdminUsers", "AdminStats", "AdminLogs"],
    }),
    toggleUserActive: builder.mutation({
      query: (id) => ({
        url: `${ADMIN_URL}/users/${id}/active`,
        method: "PUT",
      }),
      invalidatesTags: ["AdminUsers", "AdminStats", "AdminLogs"],
    }),
    deleteAdminUser: builder.mutation({
      query: (id) => ({ url: `${ADMIN_URL}/users/${id}`, method: "DELETE" }),
      invalidatesTags: ["AdminUsers", "AdminStats", "AdminLogs"],
    }),
    getSettings: builder.query({
      query: () => ({ url: `${ADMIN_URL}/settings` }),
      providesTags: ["Settings"],
    }),
    upsertSetting: builder.mutation({
      query: ({ key, value, description }) => ({
        url: `${ADMIN_URL}/settings/${key}`,
        method: "PUT",
        body: { value, description },
      }),
      invalidatesTags: ["Settings", "AdminLogs"],
    }),
    getAdminLogs: builder.query({
      query: ({ page = 1 } = {}) => ({
        url: `${ADMIN_URL}/logs`,
        params: { page },
      }),
      providesTags: ["AdminLogs"],
    }),
    // Revenus (DEC-087).
    getAdminRevenue: builder.query({
      query: () => ({ url: `${ADMIN_URL}/revenue` }),
      providesTags: ["AdminStats"],
    }),
    // Modération des offres de prestations (PHASE 3, DEC-085).
    getAdminGigs: builder.query({
      query: () => ({ url: `${ADMIN_URL}/gigs` }),
      providesTags: ["AdminGigs"],
    }),
    closeAdminGig: builder.mutation({
      query: (id) => ({ url: `${ADMIN_URL}/gigs/${id}/close`, method: "PUT" }),
      invalidatesTags: ["AdminGigs", "Gigs", "AdminLogs"],
    }),
    deleteAdminGig: builder.mutation({
      query: (id) => ({ url: `${ADMIN_URL}/gigs/${id}`, method: "DELETE" }),
      invalidatesTags: ["AdminGigs", "Gigs", "AdminLogs"],
    }),
  }),
});

export const {
  useGetAdminStatsQuery,
  useGetAdminPendingQuery,
  useGetAdminHealthQuery,
  useAdminGlobalSearchQuery,
  useGetAdminUsersQuery,
  useUpdateUserRoleMutation,
  useToggleUserActiveMutation,
  useDeleteAdminUserMutation,
  useGetSettingsQuery,
  useUpsertSettingMutation,
  useGetAdminLogsQuery,
  useGetAdminRevenueQuery,
  useGetAdminGigsQuery,
  useCloseAdminGigMutation,
  useDeleteAdminGigMutation,
} = adminApiSlice;
