import { apiSlice } from "./apiSlice";
import { APIResponse } from "../../types";

export interface Payout {
  id: string;
  amount: number;
  created_at: string;
  transaction_reference: string;
  payment_gateway: string;
  status: "PENDING" | "COMPLETED" | "FAILED";
}

export const payoutApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    listPayouts: builder.query<APIResponse<Payout[]>, void>({
      query: () => ({
        url: "/payouts",
        method: "GET",
      }),
      providesTags: ["Payouts"],
    }),
    createPayout: builder.mutation<APIResponse<Payout>, Partial<Payout>>({
      query: (body) => ({
        url: "/payouts",
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["Payouts"],
    }),
  }),
});

export const { useListPayoutsQuery, useCreatePayoutMutation } = payoutApi;
