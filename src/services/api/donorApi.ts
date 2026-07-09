import { apiSlice } from "./apiSlice";
import { APIResponse } from "../../types";

export interface ESGReport {
  total_volume: number;
  co2_offset: number;
  money_earned: number;
  pickups: number;
  period_months: number;
}

export const donorApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getESGReport: builder.query<APIResponse<ESGReport>, void>({
      query: () => ({
        url: "/donor/esg",
        method: "GET",
      }),
      providesTags: ["Profile"],
    }),
  }),
});

export const { useGetESGReportQuery } = donorApi;
