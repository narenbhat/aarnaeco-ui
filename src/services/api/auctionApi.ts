import { apiSlice } from "./apiSlice";
import { AuctionLot, Bid, APIResponse } from "../../types";

export const auctionApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAuctions: builder.query<APIResponse<AuctionLot[]>, { status?: string }>({
      query: (params) => ({
        url: "/auctions",
        method: "GET",
        params,
      }),
      providesTags: ["Auctions"],
    }),
    getAuctionById: builder.query<APIResponse<AuctionLot>, string>({
      query: (id) => ({
        url: `/auctions/${id}`,
        method: "GET",
      }),
      providesTags: (_result, _error, id) => [{ type: "Auctions", id }],
    }),
    createAuctionLot: builder.mutation<APIResponse<AuctionLot>, { warehouse_id: string; batch_number: string; grade: string; total_volume: number; floor_price: number; closes_at: string }>({
      query: (data) => ({
        url: "/auctions",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Auctions"],
    }),
    updateAuctionStatus: builder.mutation<APIResponse<AuctionLot>, { id: string; status: string }>({
      query: ({ id, status }) => ({
        url: `/auctions/${id}/status`,
        method: "PUT",
        data: { status },
      }),
      invalidatesTags: (_result, _error, { id }) => ["Auctions", { type: "Auctions", id }],
    }),
    placeBid: builder.mutation<APIResponse<Bid>, { id: string; price_per_l: number }>({
      query: ({ id, price_per_l }) => ({
        url: `/auctions/${id}/bids`,
        method: "POST",
        data: { price_per_l },
      }),
      invalidatesTags: (_result, _error, { id }) => ["Auctions", { type: "Auctions", id }],
    }),
  }),
});

export const {
  useGetAuctionsQuery,
  useGetAuctionByIdQuery,
  useCreateAuctionLotMutation,
  useUpdateAuctionStatusMutation,
  usePlaceBidMutation,
} = auctionApi;
