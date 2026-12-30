// src/slices/usersApiSlice.js
import { apiSlice } from "./apiSlice";
import { USERS_URL } from "../constants";

export const usersApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    register: builder.mutation({
      query: (data) => ({ url: USERS_URL, method: "POST", body: data }),
    }),
    login: builder.mutation({
      query: (data) => ({
        url: `${USERS_URL}/login`,
        method: "POST",
        body: data,
      }),
    }),
    logout: builder.mutation({
      query: () => ({ url: `${USERS_URL}/logout`, method: "POST" }),
    }),
    verifyEmail: builder.mutation({
      query: (token) => ({
        url: `${USERS_URL}/verify-email/${token}`,
        method: "PUT",
      }),
    }),
    resendVerification: builder.mutation({
      query: (data) => ({
        url: `${USERS_URL}/resend-verification`,
        method: "POST",
        body: data,
      }),
    }),
    forgotPassword: builder.mutation({
      query: (data) => ({
        url: `${USERS_URL}/forgot-password`,
        method: "POST",
        body: data,
      }),
    }),
    resetPassword: builder.mutation({
      query: ({ token, password }) => ({
        url: `${USERS_URL}/reset-password/${token}`,
        method: "PUT",
        body: { password },
      }),
    }),
    getMyOverview: builder.query({
      query: () => ({ url: `${USERS_URL}/me/overview` }),
      providesTags: ["User"],
    }),
    getProfile: builder.query({
      query: () => ({ url: `${USERS_URL}/profile` }),
      providesTags: ["User"],
    }),
    uploadAvatar: builder.mutation({
      query: (formData) => ({
        url: `${USERS_URL}/profile/avatar`,
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["User"],
    }),
    uploadPressPhoto: builder.mutation({
      query: (formData) => ({
        url: `${USERS_URL}/profile/press-photos`,
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["User"],
    }),
    deletePressPhoto: builder.mutation({
      query: (url) => ({
        url: `${USERS_URL}/profile/press-photos`,
        method: "DELETE",
        body: { url },
      }),
      invalidatesTags: ["User"],
    }),
    getDjProfile: builder.query({
      query: (id) => ({ url: `${USERS_URL}/dj/${id}` }),
    }),
    // Annuaire public des DJs (IDEA-029)
    getDjDirectory: builder.query({
      query: ({ search = "", country = "", style = "", page = 1 } = {}) => ({
        url: `${USERS_URL}/djs?search=${encodeURIComponent(search)}&country=${encodeURIComponent(country)}&style=${encodeURIComponent(style)}&page=${page}`,
      }),
    }),
    uploadCover: builder.mutation({
      query: (formData) => ({
        url: `${USERS_URL}/profile/cover`,
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["User"],
    }),
    // ===== RGPD & sécurité (IDEA-028) =====
    getSessions: builder.query({
      query: () => ({ url: `${USERS_URL}/profile/sessions` }),
      providesTags: ["Sessions"],
    }),
    revokeSession: builder.mutation({
      query: (jti) => ({
        url: `${USERS_URL}/profile/sessions/${jti}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Sessions"],
    }),
    setupTwoFactor: builder.mutation({
      query: () => ({ url: `${USERS_URL}/profile/2fa/setup`, method: "POST" }),
    }),
    enableTwoFactor: builder.mutation({
      query: (code) => ({
        url: `${USERS_URL}/profile/2fa/verify`,
        method: "POST",
        body: { code },
      }),
      invalidatesTags: ["User"],
    }),
    disableTwoFactor: builder.mutation({
      query: (code) => ({
        url: `${USERS_URL}/profile/2fa/disable`,
        method: "POST",
        body: { code },
      }),
      invalidatesTags: ["User"],
    }),
    regenerateBackupCodes: builder.mutation({
      query: (code) => ({
        url: `${USERS_URL}/profile/2fa/backup-codes`,
        method: "POST",
        body: { code },
      }),
    }),
    deleteAccount: builder.mutation({
      query: (password) => ({
        url: `${USERS_URL}/profile`,
        method: "DELETE",
        body: { password },
      }),
    }),
    updateProfile: builder.mutation({
      query: (data) => ({
        url: `${USERS_URL}/profile`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["User"],
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useLogoutMutation,
  useVerifyEmailMutation,
  useResendVerificationMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useGetProfileQuery,
  useGetMyOverviewQuery,
  useUpdateProfileMutation,
  useUploadAvatarMutation,
  useUploadPressPhotoMutation,
  useDeletePressPhotoMutation,
  useGetDjProfileQuery,
  useGetDjDirectoryQuery,
  useUploadCoverMutation,
  useGetSessionsQuery,
  useRevokeSessionMutation,
  useSetupTwoFactorMutation,
  useEnableTwoFactorMutation,
  useDisableTwoFactorMutation,
  useRegenerateBackupCodesMutation,
  useDeleteAccountMutation,
} = usersApiSlice;
