// src/slices/partyApiSlice.js — Live Requests (DEC-044)
import { apiSlice } from "./apiSlice";

export const partyApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // ===== Public (sans compte) =====
    getParty: builder.query({
      query: ({ code, token }) => `/api/party/${code}?token=${token || ""}`,
    }),
    sendRequest: builder.mutation({
      query: ({ code, ...body }) => ({
        url: `/api/party/${code}/requests`,
        method: "POST",
        body,
      }),
    }),
    voteRequest: builder.mutation({
      query: ({ code, id, clientToken }) => ({
        url: `/api/party/${code}/requests/${id}/vote`,
        method: "POST",
        body: { clientToken },
      }),
    }),
    // ===== Hôte =====
    createParty: builder.mutation({
      query: (body) => ({ url: "/api/party", method: "POST", body }),
      invalidatesTags: ["Party"],
    }),
    getMyParties: builder.query({
      query: () => "/api/party/mine/active",
      providesTags: ["Party"],
    }),
    getPartyAsHost: builder.query({
      query: (id) => `/api/party/manage/${id}`,
      providesTags: ["Party"],
    }),
    updateParty: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/api/party/manage/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Party"],
    }),
    updatePartyRequest: builder.mutation({
      query: ({ id, requestId, status }) => ({
        url: `/api/party/manage/${id}/requests/${requestId}`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Party"],
    }),
    banPartyClient: builder.mutation({
      query: ({ id, clientToken, minutes, reason }) => ({
        url: `/api/party/manage/${id}/bans`,
        method: "POST",
        body: { clientToken, minutes, reason },
      }),
      invalidatesTags: ["Party"],
    }),
    unbanPartyClient: builder.mutation({
      query: ({ id, token }) => ({
        url: `/api/party/manage/${id}/bans/${token}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Party"],
    }),
  }),
});

export const {
  useGetPartyQuery,
  useSendRequestMutation,
  useVoteRequestMutation,
  useCreatePartyMutation,
  useGetMyPartiesQuery,
  useGetPartyAsHostQuery,
  useUpdatePartyMutation,
  useUpdatePartyRequestMutation,
  useBanPartyClientMutation,
  useUnbanPartyClientMutation,
} = partyApiSlice;
