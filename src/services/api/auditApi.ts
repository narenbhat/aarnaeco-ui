import { apiSlice } from "./apiSlice";
import { AuditLog, APIResponse, PaginatedData, AuditLogQueryFilters } from "../../types";

export const auditApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAuditLogs: builder.query<APIResponse<PaginatedData<AuditLog>>, AuditLogQueryFilters>({
      query: (filters) => ({
        url: "/audit-logs",
        method: "GET",
        params: filters,
      }),
      providesTags: ["AuditLogs"],
    }),
  }),
});

export const { useGetAuditLogsQuery } = auditApi;
