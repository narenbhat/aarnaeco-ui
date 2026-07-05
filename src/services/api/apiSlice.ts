import { createApi, BaseQueryFn } from "@reduxjs/toolkit/query/react";
import { apiClient } from "./axios";
import { AxiosRequestConfig, AxiosError } from "axios";

const axiosBaseQuery = (): BaseQueryFn<
  {
    url: string;
    method: AxiosRequestConfig["method"];
    data?: AxiosRequestConfig["data"];
    params?: AxiosRequestConfig["params"];
    headers?: AxiosRequestConfig["headers"];
  },
  unknown,
  unknown
> =>
  async ({ url, method, data, params, headers }) => {
    try {
      const result = await apiClient({ url, method, data, params, headers });
      return { data: result.data };
    } catch (axiosError) {
      const err = axiosError as AxiosError;
      return {
        error: {
          status: err.response?.status,
          data: err.response?.data || err.message,
        },
      };
    }
  };

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Users", "Roles", "Permissions", "AuditLogs", "Profile", "Pickups", "Tanks", "Auctions", "Shift", "Manifests", "Reconciliations", "Transfers", "ZoneConfig", "ZoneAnalytics", "ZoneCompliance", "Payouts", "Pricing"],
  endpoints: () => ({}),
});
