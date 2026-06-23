import { apiSlice } from "./apiSlice";
import { Tank, APIResponse } from "../../types";

export const tankApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getTanks: builder.query<APIResponse<Tank[]>, void>({
      query: () => ({
        url: "/tanks",
        method: "GET",
      }),
      providesTags: ["Tanks"],
    }),
    getTankById: builder.query<APIResponse<Tank>, string>({
      query: (id) => ({
        url: `/tanks/${id}`,
        method: "GET",
      }),
      providesTags: (_result, _error, id) => [{ type: "Tanks", id }],
    }),
    createTank: builder.mutation<APIResponse<Tank>, { warehouse_id: string; name: string; grade: string; capacity: number }>({
      query: (data) => ({
        url: "/tanks",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Tanks"],
    }),
    updateTankVolume: builder.mutation<APIResponse<Tank>, { id: string; volume: number; temperature?: number }>({
      query: ({ id, ...data }) => ({
        url: `/tanks/${id}/volume`,
        method: "PUT",
        data,
      }),
      invalidatesTags: (_result, _error, { id }) => ["Tanks", { type: "Tanks", id }],
    }),
    cleanTank: builder.mutation<APIResponse<Tank>, string>({
      query: (id) => ({
        url: `/tanks/${id}/clean`,
        method: "PUT",
      }),
      invalidatesTags: (_result, _error, id) => ["Tanks", { type: "Tanks", id }],
    }),
  }),
});

export const {
  useGetTanksQuery,
  useGetTankByIdQuery,
  useCreateTankMutation,
  useUpdateTankVolumeMutation,
  useCleanTankMutation,
} = tankApi;
