import { apiSlice } from "./apiSlice";
import { User, APIResponse, PaginatedData, UserQueryFilters } from "../../types";

export const userApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query<APIResponse<PaginatedData<User>>, UserQueryFilters>({
      query: (filters) => ({
        url: "/users",
        method: "GET",
        params: filters,
      }),
      providesTags: ["Users"],
    }),
    getUserById: builder.query<APIResponse<User>, string>({
      query: (id) => ({
        url: `/users/${id}`,
        method: "GET",
      }),
      providesTags: (_result, _error, id) => [{ type: "Users", id }],
    }),
    createUser: builder.mutation<APIResponse<User>, any>({
      query: (userData) => ({
        url: "/users",
        method: "POST",
        data: userData,
      }),
      invalidatesTags: ["Users"],
    }),
    updateUser: builder.mutation<APIResponse<User>, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `/users/${id}`,
        method: "PUT",
        data,
      }),
      invalidatesTags: (_result, _error, { id }) => ["Users", { type: "Users", id }],
    }),
    deleteUser: builder.mutation<APIResponse<null>, string>({
      query: (id) => ({
        url: `/users/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Users"],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUserByIdQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
} = userApi;
