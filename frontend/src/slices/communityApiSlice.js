// src/slices/communityApiSlice.js — réseau social DJ (IDEA-030)
import { apiSlice } from "./apiSlice";

const URL = "/api/community";

export const communityApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getFeed: builder.query({
      query: ({ page = 1, filter = "all" } = {}) => ({
        url: `${URL}/feed`,
        params: { page, filter },
      }),
      providesTags: ["Feed"],
    }),
    uploadPostImage: builder.mutation({
      query: (formData) => ({ url: `${URL}/upload`, method: "POST", body: formData }),
    }),
    addComment: builder.mutation({
      query: ({ id, text }) => ({
        url: `${URL}/posts/${id}/comments`,
        method: "POST",
        body: { text },
      }),
      invalidatesTags: ["Feed"],
    }),
    deleteComment: builder.mutation({
      query: ({ id, commentId }) => ({
        url: `${URL}/posts/${id}/comments/${commentId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Feed"],
    }),
    getSuggestions: builder.query({
      query: () => ({ url: `${URL}/suggestions` }),
      providesTags: ["Friends"],
    }),
    createPost: builder.mutation({
      query: (body) => ({ url: `${URL}/posts`, method: "POST", body }),
      invalidatesTags: ["Feed"],
    }),
    deletePost: builder.mutation({
      query: (id) => ({ url: `${URL}/posts/${id}`, method: "DELETE" }),
      invalidatesTags: ["Feed"],
    }),
    likePost: builder.mutation({
      query: (id) => ({ url: `${URL}/posts/${id}/like`, method: "POST" }),
      invalidatesTags: ["Feed"],
    }),
    votePoll: builder.mutation({
      query: ({ id, option }) => ({
        url: `${URL}/posts/${id}/poll`,
        method: "POST",
        body: { option },
      }),
      invalidatesTags: ["Feed"],
    }),
    getCommunityFriends: builder.query({
      query: () => ({ url: `${URL}/friends` }),
      providesTags: ["Friends"],
    }),
    getFriendStatus: builder.query({
      query: (userId) => ({ url: `${URL}/friends/status/${userId}` }),
      providesTags: ["Friends"],
    }),
    requestFriend: builder.mutation({
      query: (userId) => ({ url: `${URL}/friends/${userId}`, method: "POST" }),
      invalidatesTags: ["Friends"],
    }),
    respondFriend: builder.mutation({
      query: ({ id, accept }) => ({
        url: `${URL}/friends/${id}`,
        method: "PUT",
        body: { accept },
      }),
      invalidatesTags: ["Friends", "Feed"],
    }),
    removeFriend: builder.mutation({
      query: (id) => ({ url: `${URL}/friends/${id}`, method: "DELETE" }),
      invalidatesTags: ["Friends", "Feed"],
    }),
    // ===== Crews (IDEA-043) =====
    getCrews: builder.query({
      query: (mine) => ({ url: "/api/crews", params: mine ? { mine: 1 } : {} }),
      providesTags: ["Crews"],
    }),
    createCrew: builder.mutation({
      query: (body) => ({ url: "/api/crews", method: "POST", body }),
      invalidatesTags: ["Crews"],
    }),
    joinCrew: builder.mutation({
      query: (id) => ({ url: `/api/crews/${id}/join`, method: "POST" }),
      invalidatesTags: ["Crews"],
    }),
    leaveCrew: builder.mutation({
      query: (id) => ({ url: `/api/crews/${id}/leave`, method: "POST" }),
      invalidatesTags: ["Crews"],
    }),
    getCrewRequests: builder.query({
      query: () => "/api/crews/mine/requests",
      providesTags: ["Crews"],
    }),
    handleCrewRequest: builder.mutation({
      query: ({ id, userId, accept }) => ({
        url: `/api/crews/${id}/requests/${userId}`,
        method: "PUT",
        body: { accept },
      }),
      invalidatesTags: ["Crews"],
    }),
  }),
});

export const {
  useGetFeedQuery,
  useUploadPostImageMutation,
  useAddCommentMutation,
  useDeleteCommentMutation,
  useGetSuggestionsQuery,
  useCreatePostMutation,
  useDeletePostMutation,
  useLikePostMutation,
  useVotePollMutation,
  useGetCommunityFriendsQuery,
  useGetFriendStatusQuery,
  useRequestFriendMutation,
  useRespondFriendMutation,
  useRemoveFriendMutation,
  useGetCrewsQuery,
  useCreateCrewMutation,
  useJoinCrewMutation,
  useLeaveCrewMutation,
  useGetCrewRequestsQuery,
  useHandleCrewRequestMutation,
} = communityApiSlice;
