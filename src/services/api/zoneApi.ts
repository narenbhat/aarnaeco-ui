import { apiSlice } from "./apiSlice";
import { APIResponse } from "../../types";

export const zoneApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getZoneCollectors: builder.query<APIResponse<any[]>, { zone_id?: string } | void>({
      query: (params) => ({
        url: "/zone/collectors",
        method: "GET",
        params: params || undefined,
      }),
      providesTags: ["Users"],
    }),
    getZoneDonors: builder.query<APIResponse<any[]>, { zone_id?: string } | void>({
      query: (params) => ({
        url: "/zone/donors",
        method: "GET",
        params: params || undefined,
      }),
      providesTags: ["Users"],
    }),
    reviewCollectorKYC: builder.mutation<APIResponse<any>, { id: string; action: string; reason?: string }>({
      query: ({ id, ...data }) => ({
        url: `/zone/collectors/${id}/kyc`,
        method: "PUT",
        data,
      }),
      invalidatesTags: ["Users"],
    }),
    assignCollectorZone: builder.mutation<APIResponse<any>, { id: string; zone_id: string }>({
      query: ({ id, ...data }) => ({
        url: `/zone/collectors/${id}/zone`,
        method: "PUT",
        data,
      }),
      invalidatesTags: ["Users"],
    }),
    issueCollectorWarning: builder.mutation<APIResponse<any>, { id: string; reason: string }>({
      query: ({ id, ...data }) => ({
        url: `/zone/collectors/${id}/warn`,
        method: "POST",
        data,
      }),
      invalidatesTags: ["Users"],
    }),
    suspendCollector: builder.mutation<APIResponse<any>, { id: string; status: boolean }>({
      query: ({ id, ...data }) => ({
        url: `/zone/collectors/${id}/suspend`,
        method: "PUT",
        data,
      }),
      invalidatesTags: ["Users"],
    }),
    getZoneDisputes: builder.query<APIResponse<any[]>, { zone_id?: string } | void>({
      query: (params) => ({
        url: "/zone/disputes",
        method: "GET",
        params: params || undefined,
      }),
      providesTags: ["Pickups"],
    }),
    getZoneDisputeByID: builder.query<APIResponse<any>, string>({
      query: (id) => ({
        url: `/zone/disputes/${id}`,
        method: "GET",
      }),
      providesTags: (_result, _error, id) => [{ type: "Pickups", id }],
    }),
    resolveDispute: builder.mutation<APIResponse<any>, { id: string; action: string; resolution_note: string; corrected_volume?: number }>({
      query: ({ id, ...data }) => ({
        url: `/zone/disputes/${id}/resolve`,
        method: "PUT",
        data,
      }),
      invalidatesTags: (_result, _error, { id }) => ["Pickups", { type: "Pickups", id }],
    }),
    getZoneAnalytics: builder.query<APIResponse<any>, { zone_id?: string } | void>({
      query: (params) => ({
        url: "/zone/analytics",
        method: "GET",
        params: params || undefined,
      }),
      providesTags: ["ZoneAnalytics"],
    }),
    getZoneConfig: builder.query<APIResponse<any[]>, void>({
      query: () => ({
        url: "/zone/config",
        method: "GET",
      }),
      providesTags: ["ZoneConfig"],
    }),
    updateZoneConfig: builder.mutation<APIResponse<any>, any>({
      query: (data) => ({
        url: "/zone/config",
        method: "PUT",
        data,
      }),
      invalidatesTags: ["ZoneConfig"],
    }),
    createZoneConfig: builder.mutation<APIResponse<any>, any>({
      query: (data) => ({
        url: "/zone/config",
        method: "POST",
        data,
      }),
      invalidatesTags: ["ZoneConfig"],
    }),
    deleteZoneConfig: builder.mutation<APIResponse<any>, string>({
      query: (id) => ({
        url: `/zone/config/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["ZoneConfig"],
    }),
    getZoneCompliance: builder.query<APIResponse<any>, { zone_id?: string } | void>({
      query: (params) => ({
        url: "/zone/compliance",
        method: "GET",
        params: params || undefined,
      }),
      providesTags: ["ZoneCompliance"],
    }),
    getZoneRequests: builder.query<APIResponse<any[]>, { zone_id?: string } | void>({
      query: (params) => ({
        url: "/zone/requests",
        method: "GET",
        params: params || undefined,
      }),
      providesTags: ["Pickups"],
    }),
    handleRequestAction: builder.mutation<APIResponse<any>, { id: string; action: string; collector_id?: string }>({
      query: ({ id, ...data }) => ({
        url: `/zone/requests/${id}/action`,
        method: "PUT",
        data,
      }),
      invalidatesTags: ["Pickups"],
    }),
    bulkApproveRequests: builder.mutation<APIResponse<any>, { ids: string[] }>({
      query: (data) => ({
        url: "/zone/requests/bulk-approve",
        method: "PUT",
        data,
      }),
      invalidatesTags: ["Pickups"],
    }),
  }),
});

export const {
  useGetZoneCollectorsQuery,
  useGetZoneDonorsQuery,
  useReviewCollectorKYCMutation,
  useAssignCollectorZoneMutation,
  useIssueCollectorWarningMutation,
  useSuspendCollectorMutation,
  useGetZoneDisputesQuery,
  useGetZoneDisputeByIDQuery,
  useResolveDisputeMutation,
  useGetZoneAnalyticsQuery,
  useGetZoneConfigQuery,
  useUpdateZoneConfigMutation,
  useCreateZoneConfigMutation,
  useDeleteZoneConfigMutation,
  useGetZoneComplianceQuery,
  useGetZoneRequestsQuery,
  useHandleRequestActionMutation,
  useBulkApproveRequestsMutation,
} = zoneApi;
