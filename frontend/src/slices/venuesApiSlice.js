// src/slices/venuesApiSlice.js
import { apiSlice } from "./apiSlice";

const VENUES_URL = "/api/venues";
const ADMIN_URL = "/api/admin";

export const venuesApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // ===== Public (DJ Map — DEC-020) =====
    getMapConfig: builder.query({
      query: () => ({ url: `${VENUES_URL}/public/config` }),
    }),
    // Statistiques d'une fiche (espace pro — DEC-040)
    getVenueStats: builder.query({
      query: (id) => ({ url: `${VENUES_URL}/${id}/stats` }),
    }),
    getMapVenues: builder.query({
      query: (params = {}) => ({ url: `${VENUES_URL}/public/map`, params }),
    }),
    getPublicVenue: builder.query({
      query: (id) => ({ url: `${VENUES_URL}/public/${id}` }),
    }),
    publicGeocode: builder.mutation({
      query: (data) => ({
        url: `${VENUES_URL}/public/geocode`,
        method: "POST",
        body: data,
      }),
    }),

    // ===== Pro =====
    geocodeAddress: builder.mutation({
      query: (data) => ({
        url: `${VENUES_URL}/geocode`,
        method: "POST",
        body: data,
      }),
    }),
    getMyVenues: builder.query({
      query: () => ({ url: `${VENUES_URL}/mine` }),
      providesTags: ["MyVenues"],
    }),
    // Dashboard pro agrégé (§7, DEC-087).
    getProOverview: builder.query({
      query: () => ({ url: `${VENUES_URL}/pro/overview` }),
      providesTags: ["MyVenues", "GigApplications", "Reviews", "Sponsor"],
    }),
    createVenue: builder.mutation({
      query: (data) => ({ url: VENUES_URL, method: "POST", body: data }),
      invalidatesTags: ["MyVenues", "AdminVenues"],
    }),
    updateVenue: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `${VENUES_URL}/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["MyVenues", "AdminVenues"],
    }),
    searchVenues: builder.query({
      query: (q) => ({ url: `${VENUES_URL}/search`, params: { q } }),
    }),
    // Co-gestion d'une fiche (DEC-083, §7).
    addVenueManager: builder.mutation({
      query: ({ id, email }) => ({
        url: `${VENUES_URL}/${id}/managers`,
        method: "POST",
        body: { email },
      }),
      invalidatesTags: ["MyVenues"],
    }),
    removeVenueManager: builder.mutation({
      query: ({ id, userId }) => ({
        url: `${VENUES_URL}/${id}/managers/${userId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["MyVenues"],
    }),
    claimVenue: builder.mutation({
      query: ({ id, message }) => ({
        url: `${VENUES_URL}/${id}/claim`,
        method: "POST",
        body: { message },
      }),
      invalidatesTags: ["MyClaims", "AdminClaims"],
    }),
    getMyClaims: builder.query({
      query: () => ({ url: `${VENUES_URL}/claims/mine` }),
      providesTags: ["MyClaims"],
    }),
    uploadVenuePhoto: builder.mutation({
      query: (formData) => ({
        url: `${VENUES_URL}/upload`,
        method: "POST",
        body: formData,
      }),
    }),

    // ===== Admin =====
    getAdminVenues: builder.query({
      query: ({ page = 1, search = "", type = "", verification = "" } = {}) => ({
        url: `${ADMIN_URL}/venues`,
        params: { page, search, type, verification },
      }),
      providesTags: ["AdminVenues"],
    }),
    deleteVenue: builder.mutation({
      query: (id) => ({ url: `${ADMIN_URL}/venues/${id}`, method: "DELETE" }),
      invalidatesTags: ["AdminVenues", "AdminLogs"],
    }),
    getAdminClaims: builder.query({
      query: ({ status = "" } = {}) => ({
        url: `${ADMIN_URL}/claims`,
        params: { status },
      }),
      providesTags: ["AdminClaims"],
    }),
    handleClaim: builder.mutation({
      query: ({ id, decision }) => ({
        url: `${ADMIN_URL}/claims/${id}`,
        method: "PUT",
        body: { decision },
      }),
      invalidatesTags: ["AdminClaims", "AdminVenues", "MyVenues", "AdminLogs"],
    }),
    // ===== DJ Map v2 (IDEA-027) =====
    suggestVenue: builder.mutation({
      query: (data) => ({ url: "/api/venues/suggest", method: "POST", body: data }),
    }),
    osmPreview: builder.mutation({
      query: (data) => ({
        url: `${ADMIN_URL}/venues/osm/preview`,
        method: "POST",
        body: data,
      }),
    }),
    osmImport: builder.mutation({
      query: (data) => ({
        url: `${ADMIN_URL}/venues/osm/import`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["AdminVenues"],
    }),
  }),
});

export const {
  useGetMapConfigQuery,
  useGetVenueStatsQuery,
  useLazyGetMapVenuesQuery,
  useGetPublicVenueQuery,
  usePublicGeocodeMutation,
  useGeocodeAddressMutation,
  useGetMyVenuesQuery,
  useGetProOverviewQuery,
  useAddVenueManagerMutation,
  useRemoveVenueManagerMutation,
  useCreateVenueMutation,
  useUpdateVenueMutation,
  useLazySearchVenuesQuery,
  useClaimVenueMutation,
  useGetMyClaimsQuery,
  useUploadVenuePhotoMutation,
  useGetAdminVenuesQuery,
  useDeleteVenueMutation,
  useGetAdminClaimsQuery,
  useHandleClaimMutation,
  useSuggestVenueMutation,
  useOsmPreviewMutation,
  useOsmImportMutation,
} = venuesApiSlice;
