import { apiSlice } from "./apiSlice";
import { APIResponse } from "../../types";

export interface CollectorShift {
  id: string;
  collector_id: string;
  started_at: string;
  ended_at: string | null;
  scale_calibrated: boolean;
  test_strips_qty: number;
  containers_loaded: boolean;
  safety_gear_ok: boolean;
  fuel_ok: boolean;
  battery_ok: boolean;
}

export interface ReportIssueRequest {
  pickup_request_id: string;
  category: string;
  description: string;
  photo_url: string;
  latitude: number;
  longitude: number;
}

export const collectorApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getActiveShift: builder.query<APIResponse<CollectorShift | null>, void>({
      query: () => ({
        url: "/collector/shift/active",
        method: "GET",
      }),
      providesTags: ["Shift"],
    }),
    startShift: builder.mutation<APIResponse<CollectorShift>, Partial<CollectorShift>>({
      query: (data) => ({
        url: "/collector/shift",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Shift"],
    }),
    endShift: builder.mutation<APIResponse<CollectorShift>, void>({
      query: () => ({
        url: "/collector/shift/end",
        method: "PUT",
      }),
      invalidatesTags: ["Shift"],
    }),
    reportIssue: builder.mutation<APIResponse<any>, ReportIssueRequest>({
      query: (data) => ({
        url: "/collector/issues",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Pickups"],
    }),
  }),
});

export const {
  useGetActiveShiftQuery,
  useStartShiftMutation,
  useEndShiftMutation,
  useReportIssueMutation,
} = collectorApi;
