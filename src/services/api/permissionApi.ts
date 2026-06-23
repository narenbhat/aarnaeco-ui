import { apiSlice } from "./apiSlice";
import { Permission, APIResponse } from "../../types";

export const permissionApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getPermissions: builder.query<APIResponse<Permission[]>, void>({
      query: () => ({
        url: "/permissions",
        method: "GET",
      }),
      providesTags: ["Permissions"],
    }),
    createPermission: builder.mutation<APIResponse<Permission>, { name: string; description?: string }>({
      query: (data) => ({
        url: "/permissions",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Permissions"],
    }),
  }),
});

export const { useGetPermissionsQuery, useCreatePermissionMutation } = permissionApi;
