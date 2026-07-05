import { apiSlice } from "./apiSlice";
import { APIResponse } from "../../types";

export interface PricingRule {
  grade: string;
  price_per_liter: number;
}

export const pricingApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getPricing: builder.query<APIResponse<PricingRule[]>, void>({
      query: () => ({
        url: "/pricing",
        method: "GET",
      }),
      providesTags: ["Pricing"],
    }),
    updatePricing: builder.mutation<APIResponse<any>, PricingRule[]>({
      query: (body) => ({
        url: "/pricing",
        method: "PUT",
        data: body,
      }),
      invalidatesTags: ["Pricing"],
    }),
  }),
});

export const { useGetPricingQuery, useUpdatePricingMutation } = pricingApi;
