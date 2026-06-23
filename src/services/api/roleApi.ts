import { apiSlice } from "./apiSlice";
import { Role, APIResponse } from "../../types";

export const roleApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getRoles: builder.query<APIResponse<Role[]>, void>({
      query: () => ({
        url: "/roles",
        method: "GET",
      }),
      providesTags: ["Roles"],
    }),
    createRole: builder.mutation<APIResponse<Role>, any>({
      query: (roleData) => ({
        url: "/roles",
        method: "POST",
        data: roleData,
      }),
      invalidatesTags: ["Roles"],
    }),
    updateRole: builder.mutation<APIResponse<Role>, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `/roles/${id}`,
        method: "PUT",
        data,
      }),
      invalidatesTags: ["Roles"],
    }),
    deleteRole: builder.mutation<APIResponse<null>, string>({
      query: (id) => ({
        url: `/roles/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Roles"],
    }),
  }),
});

export const {
  useGetRolesQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
} = roleApi;
