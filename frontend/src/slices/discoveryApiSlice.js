// src/slices/discoveryApiSlice.js
import { apiSlice } from "./apiSlice";

export const discoveryApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getResources: builder.query({
      query: ({ page = 1, type = "", search = "" } = {}) => ({
        url: "/api/discovery",
        params: { page, type, search },
      }),
      providesTags: ["Resources"],
    }),
    toggleFollow: builder.mutation({
      query: (artist) => ({ url: "/api/discovery/follow", method: "POST", body: { artist } }),
      invalidatesTags: ["Follows"],
    }),
    getMyFollows: builder.query({
      query: () => ({ url: "/api/discovery/follows/mine" }),
      providesTags: ["Follows"],
    }),
    getAdminResources: builder.query({
      query: () => ({ url: "/api/admin/discovery" }),
      providesTags: ["AdminResources"],
    }),
    createResource: builder.mutation({
      query: (data) => ({ url: "/api/admin/discovery", method: "POST", body: data }),
      invalidatesTags: ["Resources", "AdminResources", "AdminLogs"],
    }),
    updateResource: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/api/admin/discovery/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Resources", "AdminResources", "AdminLogs"],
    }),
    deleteResource: builder.mutation({
      query: (id) => ({ url: `/api/admin/discovery/${id}`, method: "DELETE" }),
      invalidatesTags: ["Resources", "AdminResources", "AdminLogs"],
    }),
  }),
});

export const {
  useGetResourcesQuery,
  useToggleFollowMutation,
  useGetMyFollowsQuery,
  useGetAdminResourcesQuery,
  useCreateResourceMutation,
  useUpdateResourceMutation,
  useDeleteResourceMutation,
} = discoveryApiSlice;
