import { apiSlice } from "./apiSlice";
import { PickupRequest, APIResponse, CommunitySummary, LeaderboardItem, CommunityStreamItem } from "../../types";

export const pickupApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getPickups: builder.query<APIResponse<PickupRequest[]>, { status?: string; page?: number; limit?: number }>({
      query: (params) => ({
        url: "/pickups",
        method: "GET",
        params,
      }),
      providesTags: ["Pickups"],
    }),
    getPickupById: builder.query<APIResponse<PickupRequest>, string>({
      query: (id) => ({
        url: `/pickups/${id}`,
        method: "GET",
      }),
      providesTags: (_result, _error, id) => [{ type: "Pickups", id }],
    }),
    createPickup: builder.mutation<APIResponse<PickupRequest>, { estimated_volume: number; oil_type: string; scheduled_slot: string; latitude: number; longitude: number }>({
      query: (data) => ({
        url: "/pickups",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Pickups"],
    }),
    assignPickup: builder.mutation<APIResponse<PickupRequest>, { id: string; collector_id: string }>({
      query: ({ id, collector_id }) => ({
        url: `/pickups/${id}/assign`,
        method: "PUT",
        data: { collector_id },
      }),
      invalidatesTags: (_result, _error, { id }) => ["Pickups", { type: "Pickups", id }],
    }),
    updatePickupStatus: builder.mutation<APIResponse<PickupRequest>, { id: string; status: string; actual_volume?: number; ffa?: number; moisture?: number; photo_scale_url?: string; photo_oil_url?: string }>({
      query: ({ id, ...data }) => ({
        url: `/pickups/${id}/status`,
        method: "PUT",
        data,
      }),
      invalidatesTags: (_result, _error, { id }) => ["Pickups", { type: "Pickups", id }],
    }),
    getCommunitySummary: builder.query<APIResponse<CommunitySummary>, void>({
      query: () => ({
        url: "/community/summary",
        method: "GET",
      }),
      providesTags: ["Pickups"],
    }),
    getCommunityLeaderboard: builder.query<APIResponse<LeaderboardItem[]>, void>({
      query: () => ({
        url: "/community/leaderboard",
        method: "GET",
      }),
      providesTags: ["Pickups"],
    }),
    getCommunityStream: builder.query<APIResponse<CommunityStreamItem[]>, void>({
      query: () => ({
        url: "/community/stream",
        method: "GET",
      }),
      providesTags: ["Pickups"],
    }),
  }),
});

export const {
  useGetPickupsQuery,
  useGetPickupByIdQuery,
  useCreatePickupMutation,
  useAssignPickupMutation,
  useUpdatePickupStatusMutation,
  useGetCommunitySummaryQuery,
  useGetCommunityLeaderboardQuery,
  useGetCommunityStreamQuery,
} = pickupApi;
