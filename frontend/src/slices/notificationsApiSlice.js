// src/slices/notificationsApiSlice.js
import { apiSlice } from "./apiSlice";

export const notificationsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query({
      query: () => ({ url: "/api/notifications" }),
      providesTags: ["Notifications"],
    }),
    markNotificationRead: builder.mutation({
      query: (id) => ({ url: `/api/notifications/${id}/read`, method: "PUT" }),
      invalidatesTags: ["Notifications"],
    }),
    markAllNotificationsRead: builder.mutation({
      query: () => ({ url: "/api/notifications/read-all", method: "PUT" }),
      invalidatesTags: ["Notifications"],
    }),
    getPushKey: builder.query({
      query: () => ({ url: "/api/notifications/push/key" }),
    }),
    subscribePush: builder.mutation({
      query: (subscription) => ({
        url: "/api/notifications/push/subscribe",
        method: "POST",
        body: { subscription },
      }),
    }),
    unsubscribePush: builder.mutation({
      query: (endpoint) => ({
        url: "/api/notifications/push/subscribe",
        method: "DELETE",
        body: { endpoint },
      }),
    }),
    // Préférences push par catégorie (DEC-083).
    getPushPrefs: builder.query({
      query: () => ({ url: "/api/notifications/push/prefs" }),
      providesTags: ["PushPrefs"],
    }),
    updatePushPrefs: builder.mutation({
      query: (prefs) => ({
        url: "/api/notifications/push/prefs",
        method: "PUT",
        body: prefs,
      }),
      invalidatesTags: ["PushPrefs"],
    }),
  }),
});

export const {
  useGetPushKeyQuery,
  useSubscribePushMutation,
  useUnsubscribePushMutation,
  useGetPushPrefsQuery,
  useUpdatePushPrefsMutation,
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
} = notificationsApiSlice;
