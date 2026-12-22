// src/slices/messagesApiSlice.js
import { apiSlice } from "./apiSlice";

export const messagesApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    startConversation: builder.mutation({
      query: (data) => ({ url: "/api/messages/start", method: "POST", body: data }),
      invalidatesTags: ["Conversations"],
    }),
    getMyConversations: builder.query({
      query: () => ({ url: "/api/messages" }),
      providesTags: ["Conversations"],
    }),
    getConversationMessages: builder.query({
      query: (id) => ({ url: `/api/messages/${id}` }),
      providesTags: ["Thread"],
    }),
    sendMessage: builder.mutation({
      query: ({ id, text }) => ({ url: `/api/messages/${id}`, method: "POST", body: { text } }),
      invalidatesTags: ["Thread", "Conversations"],
    }),
  }),
});

export const {
  useStartConversationMutation,
  useGetMyConversationsQuery,
  useGetConversationMessagesQuery,
  useSendMessageMutation,
} = messagesApiSlice;
