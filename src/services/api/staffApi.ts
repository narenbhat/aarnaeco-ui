import { apiSlice } from "./apiSlice";
import { APIResponse, User } from "../../types";

export const staffApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getWarehouseStaff: builder.query<APIResponse<User[]>, void>({
      query: () => ({
        url: "/warehouse/staff",
        method: "GET",
      }),
      providesTags: ["Users"],
    }),
    getWarehouseReports: builder.query<APIResponse<any>, void>({
      query: () => ({
        url: "/warehouse/reports",
        method: "GET",
      }),
    }),
  }),
});

export const { useGetWarehouseStaffQuery, useGetWarehouseReportsQuery } = staffApi;
