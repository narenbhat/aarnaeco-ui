import { apiSlice } from "./apiSlice";
import { APIResponse } from "../../types";

export interface InboundDelivery {
  id: string;
  pickup_request_id: string;
  collector_id: string;
  warehouse_id: string;
  expected_volume: number;
  scale_reading: number;
  discrepancy_pct: number;
  is_flagged: boolean;
  scale_photo_url: string;
  is_qa_spot_checked: boolean;
  ffa?: number;
  moisture?: number;
  grade: string;
  status: string;
  tank_id?: string;
  created_at: string;
}

export interface RejectionLog {
  id: string;
  inbound_id: string;
  collector_id: string;
  ffa: number;
  moisture: number;
  contaminants: string;
  photo_evidence_url: string;
  disposition: string;
  created_at: string;
}

export interface OutboundManifest {
  id: string;
  manifest_number: string;
  source_warehouse_id: string;
  destination_company: string;
  destination_address: string;
  grade: string;
  volume_liters: number;
  weight_kg: number;
  vehicle_number: string;
  driver_name: string;
  driver_license: string;
  seal_number: string;
  digital_signature: string;
  created_at: string;
}

export interface StockReconciliation {
  id: string;
  warehouse_id: string;
  tank_id: string;
  system_volume: number;
  physical_volume: number;
  variance_liters: number;
  variance_pct: number;
  status: string;
  operator_id: string;
  created_at: string;
}

export interface EmergencyIncident {
  id: string;
  warehouse_id: string;
  type: string;
  description: string;
  reporter_id: string;
  action_taken: string;
  created_at: string;
}

export interface InterWarehouseTransfer {
  id: string;
  source_tank_id: string;
  dest_tank_id: string;
  volume_liters: number;
  vehicle_number: string;
  driver_name: string;
  status: string;
  created_at: string;
}

export interface WeighInRequest {
  pickup_request_id: string;
  scale_reading: number;
  scale_photo_url?: string;
  is_qa_spot_checked?: boolean;
  ffa?: number;
  moisture?: number;
  grade?: string;
  tank_id?: string;
}

export interface RejectRequest {
  inbound_id: string;
  collector_id: string;
  ffa?: number;
  moisture?: number;
  contaminants?: string;
  photo_evidence_url?: string;
  disposition?: string;
}

export interface CreateManifestRequest {
  destination_company: string;
  destination_address: string;
  grade: string;
  volume_liters: number;
  vehicle_number: string;
  driver_name: string;
  driver_license: string;
  seal_number: string;
  tank_id: string;
}

export interface ReconciliationRequest {
  tank_id: string;
  physical_volume: number;
}

export interface EmergencyRequest {
  type: string;
  description?: string;
  action_taken?: string;
}

export interface TransferRequest {
  source_tank_id: string;
  dest_tank_id: string;
  volume_liters: number;
  vehicle_number: string;
  driver_name: string;
  status?: string;
}

export const warehouseApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    weighIn: builder.mutation<APIResponse<{ is_flagged: boolean; discrepancy_pct: number; status: string }>, WeighInRequest>({
      query: (data) => ({
        url: "/warehouse/weigh-in",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Tanks", "Pickups"],
    }),
    rejectDelivery: builder.mutation<APIResponse<RejectionLog>, RejectRequest>({
      query: (data) => ({
        url: "/warehouse/reject",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Pickups"],
    }),
    createManifest: builder.mutation<APIResponse<string>, CreateManifestRequest>({
      query: (data) => ({
        url: "/warehouse/manifests",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Tanks", "Manifests"],
    }),
    listManifests: builder.query<APIResponse<OutboundManifest[]>, void>({
      query: () => ({
        url: "/warehouse/manifests",
        method: "GET",
      }),
      providesTags: ["Manifests"],
    }),
    submitReconciliation: builder.mutation<APIResponse<StockReconciliation>, ReconciliationRequest>({
      query: (data) => ({
        url: "/warehouse/reconciliation",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Tanks", "Reconciliations"],
    }),
    listReconciliations: builder.query<APIResponse<StockReconciliation[]>, void>({
      query: () => ({
        url: "/warehouse/reconciliation",
        method: "GET",
      }),
      providesTags: ["Reconciliations"],
    }),
    logEmergency: builder.mutation<APIResponse<EmergencyIncident>, EmergencyRequest>({
      query: (data) => ({
        url: "/warehouse/emergency",
        method: "POST",
        data,
      }),
    }),
    submitTransfer: builder.mutation<APIResponse<void>, TransferRequest>({
      query: (data) => ({
        url: "/warehouse/transfers",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Tanks", "Transfers"],
    }),
    listTransfers: builder.query<APIResponse<InterWarehouseTransfer[]>, void>({
      query: () => ({
        url: "/warehouse/transfers",
        method: "GET",
      }),
      providesTags: ["Transfers"],
    }),
  }),
});

export const {
  useWeighInMutation,
  useRejectDeliveryMutation,
  useCreateManifestMutation,
  useListManifestsQuery,
  useSubmitReconciliationMutation,
  useListReconciliationsQuery,
  useLogEmergencyMutation,
  useSubmitTransferMutation,
  useListTransfersQuery,
} = warehouseApi;
