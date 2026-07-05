import { apiSlice } from "./apiSlice";
import { APIResponse } from "../../types";

export interface ESGReport {
  total_volume_liters: number;
  co2_offset_kg: number;
  total_earnings: number;
  pickup_count: number;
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
