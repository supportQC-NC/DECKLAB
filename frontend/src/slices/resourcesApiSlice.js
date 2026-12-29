// src/slices/resourcesApiSlice.js — module Ressources (DEC-078).
// Distinct de discoveryApiSlice (annuaire Music Discovery).
import { apiSlice } from "./apiSlice";

export const resourcesApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getResourceMeta: builder.query({
      query: () => ({ url: "/api/resources/meta" }),
      providesTags: ["ResourceTags"],
    }),
    getResourceLinks: builder.query({
      query: ({ page = 1, theme = "", badge = "", q = "", sort = "", favorite = "" } = {}) => ({
        url: "/api/resources/links",
        params: { page, theme, badge, q, sort, favorite },
      }),
      providesTags: ["ResourceLinks"],
    }),
    clickResourceLink: builder.mutation({
      query: (id) => ({ url: `/api/resources/links/${id}/click`, method: "POST" }),
    }),
    toggleResourceFavorite: builder.mutation({
      query: (id) => ({ url: `/api/resources/links/${id}/favorite`, method: "POST" }),
      invalidatesTags: ["ResourceLinks"],
    }),
    reportResourceBroken: builder.mutation({
      query: (id) => ({ url: `/api/resources/links/${id}/broken`, method: "POST" }),
    }),
    getResourceCollections: builder.query({
      query: () => ({ url: "/api/resources/collections" }),
      providesTags: ["ResourceCollections"],
    }),
    // Public — passerelle blog → ressources (visiteurs : titres sans liens).
    getResourceTeaser: builder.query({
      query: () => ({ url: "/api/resources/teaser" }),
      providesTags: ["ResourceLinks"],
    }),
    proposeResource: builder.mutation({
      query: (data) => ({ url: "/api/resources/propose", method: "POST", body: data }),
      invalidatesTags: ["MyResourceProposals"],
    }),
    getMyResourceProposals: builder.query({
      query: () => ({ url: "/api/resources/mine" }),
      providesTags: ["MyResourceProposals"],
    }),
    // ===== Admin =====
    getAdminResourceLinks: builder.query({
      query: ({ status = "" } = {}) => ({ url: "/api/resources/admin", params: { status } }),
      providesTags: ["AdminResourceLinks"],
    }),
    createResourceLink: builder.mutation({
      query: (data) => ({ url: "/api/resources/admin", method: "POST", body: data }),
      invalidatesTags: ["ResourceLinks", "AdminResourceLinks", "AdminLogs"],
    }),
    updateResourceLink: builder.mutation({
      query: ({ id, ...data }) => ({ url: `/api/resources/admin/${id}`, method: "PUT", body: data }),
      invalidatesTags: ["ResourceLinks", "AdminResourceLinks", "AdminLogs"],
    }),
    deleteResourceLink: builder.mutation({
      query: (id) => ({ url: `/api/resources/admin/${id}`, method: "DELETE" }),
      invalidatesTags: ["ResourceLinks", "AdminResourceLinks", "AdminLogs"],
    }),
    togglePickResourceLink: builder.mutation({
      query: (id) => ({ url: `/api/resources/admin/${id}/pick`, method: "PUT" }),
      invalidatesTags: ["ResourceLinks", "AdminResourceLinks", "ResourceTags", "AdminLogs"],
    }),
    triggerResourceLinkCheck: builder.mutation({
      query: () => ({ url: "/api/resources/admin/check-links", method: "POST" }),
      invalidatesTags: ["AdminLogs"],
    }),
    getAdminResourceCollections: builder.query({
      query: () => ({ url: "/api/resources/admin/collections" }),
      providesTags: ["ResourceCollections"],
    }),
    createResourceCollection: builder.mutation({
      query: (data) => ({ url: "/api/resources/admin/collections", method: "POST", body: data }),
      invalidatesTags: ["ResourceCollections", "AdminLogs"],
    }),
    updateResourceCollection: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/api/resources/admin/collections/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["ResourceCollections", "AdminLogs"],
    }),
    deleteResourceCollection: builder.mutation({
      query: (id) => ({ url: `/api/resources/admin/collections/${id}`, method: "DELETE" }),
      invalidatesTags: ["ResourceCollections", "AdminLogs"],
    }),
    moderateResourceLink: builder.mutation({
      query: ({ id, action, reason }) => ({
        url: `/api/resources/admin/${id}/moderate`,
        method: "PUT",
        body: { action, reason },
      }),
      invalidatesTags: ["ResourceLinks", "AdminResourceLinks", "MyResourceProposals", "AdminLogs"],
    }),
    getAdminResourceTags: builder.query({
      query: () => ({ url: "/api/resources/admin/tags" }),
      providesTags: ["ResourceTags"],
    }),
    createResourceTag: builder.mutation({
      query: (data) => ({ url: "/api/resources/admin/tags", method: "POST", body: data }),
      invalidatesTags: ["ResourceTags", "AdminLogs"],
    }),
    updateResourceTag: builder.mutation({
      query: ({ id, ...data }) => ({ url: `/api/resources/admin/tags/${id}`, method: "PUT", body: data }),
      invalidatesTags: ["ResourceTags", "ResourceLinks", "AdminResourceLinks", "AdminLogs"],
    }),
    deleteResourceTag: builder.mutation({
      query: (id) => ({ url: `/api/resources/admin/tags/${id}`, method: "DELETE" }),
      invalidatesTags: ["ResourceTags", "ResourceLinks", "AdminResourceLinks", "AdminLogs"],
    }),
  }),
});

export const {
  useGetResourceMetaQuery,
  useGetResourceLinksQuery,
  useClickResourceLinkMutation,
  useToggleResourceFavoriteMutation,
  useReportResourceBrokenMutation,
  useGetResourceCollectionsQuery,
  useGetResourceTeaserQuery,
  useTogglePickResourceLinkMutation,
  useTriggerResourceLinkCheckMutation,
  useGetAdminResourceCollectionsQuery,
  useCreateResourceCollectionMutation,
  useUpdateResourceCollectionMutation,
  useDeleteResourceCollectionMutation,
  useProposeResourceMutation,
  useGetMyResourceProposalsQuery,
  useGetAdminResourceLinksQuery,
  useCreateResourceLinkMutation,
  useUpdateResourceLinkMutation,
  useDeleteResourceLinkMutation,
  useModerateResourceLinkMutation,
  useGetAdminResourceTagsQuery,
  useCreateResourceTagMutation,
  useUpdateResourceTagMutation,
  useDeleteResourceTagMutation,
} = resourcesApiSlice;
