import { apiSlice } from "./apiSlice";
import { Notification } from "../../types";

export const notificationApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query<Notification[], void>({
      query: () => ({
        url: "/notifications",
        method: "GET",
      }),
      transformResponse: (response: any) => {
        return response?.data || [];
      },
    }),
  }),
});

export const { useGetNotificationsQuery } = notificationApi;
