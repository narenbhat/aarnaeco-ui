import React, { useState } from "react";
import {
  useGetUsersQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
} from "../../../services/api/userApi";
import { useGetRolesQuery } from "../../../services/api/roleApi";
import { useGetZoneConfigQuery } from "../../../services/api/zoneApi";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as zod from "zod";
import {
  Search,
  UserPlus,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Download,
  Check,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "../../../lib/utils";

// Create User Validation Schema
const createUserSchema = zod.object({
  email: zod.string().min(1, "Email is required").email("Invalid email format"),
  password: zod
    .string()
    .min(10, "Password must be at least 10 characters")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter")
    .regex(/[a-z]/, "Must contain at least one lowercase letter")
    .regex(/[0-9]/, "Must contain at least one digit"),
  first_name: zod.string().min(1, "First name is required"),
  last_name: zod.string().min(1, "Last name is required"),
  roles: zod.array(zod.string()).min(1, "Assign at least one role"),
  zone_ids: zod.array(zod.string()).optional(),
  state: zod.string().max(100).optional(),
  district: zod.string().max(100).optional(),
  city: zod.string().max(100).optional(),
  pincode: zod.string().max(20).optional(),
  address: zod.string().optional(),
});

// Update User Validation Schema
const updateUserSchema = zod.object({
  first_name: zod.string().min(1, "First name is required"),
  last_name: zod.string().min(1, "Last name is required"),
  is_active: zod.boolean(),
  is_verified: zod.boolean(),
  roles: zod.array(zod.string()).min(1, "Assign at least one role"),
  zone_ids: zod.array(zod.string()).optional(),
  state: zod.string().max(100).optional(),
  district: zod.string().max(100).optional(),
  city: zod.string().max(100).optional(),
  pincode: zod.string().max(20).optional(),
  address: zod.string().optional(),
});

type CreateUserInputs = zod.infer<typeof createUserSchema>;
type UpdateUserInputs = zod.infer<typeof updateUserSchema>;

const UserList: React.FC = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [sortBy, setSortBy] = useState("created_at");
  const [order, setOrder] = useState<"asc" | "desc">("desc");

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedUserID, setSelectedUserID] = useState<string | null>(null);

  // API Queries & Mutations
  const { data: usersData, isLoading, refetch } = useGetUsersQuery({
    page,
    limit: 10,
    search: search || undefined,
    filter: filter || undefined,
    sort_by: sortBy,
    order,
  });

  const { data: rolesData } = useGetRolesQuery();
  const { data: zonesResponse } = useGetZoneConfigQuery();
  const zonesData = zonesResponse?.data || [];

  const [createUser, { isLoading: isCreating }] = useCreateUserMutation();
  const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation();
  const [deleteUser] = useDeleteUserMutation();

  // React Hook Form for Create User
  const createForm = useForm<CreateUserInputs>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { email: "", password: "", first_name: "", last_name: "", roles: [], zone_ids: [], state: "", district: "", city: "", pincode: "", address: "" },
  });

  // React Hook Form for Update User
  const editForm = useForm<UpdateUserInputs>({
    resolver: zodResolver(updateUserSchema),
  });

  const handleCreateSubmit = async (data: CreateUserInputs) => {
    try {
      const response = await createUser(data).unwrap();
      if (response.success) {
        toast.success("User created successfully!");
        setIsCreateOpen(false);
        createForm.reset();
        refetch();
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to create user");
    }
  };

  const handleEditClick = (user: any) => {
    setSelectedUserID(user.id);
    editForm.reset({
      first_name: user.first_name,
      last_name: user.last_name,
      is_active: user.is_active,
      is_verified: user.is_verified || false,
      roles: user.roles || [],
      zone_ids: user.zone_ids || [],
      state: user.state || "",
      district: user.district || "",
      city: user.city || "",
      pincode: user.pincode || "",
      address: user.address || "",
    });
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (data: UpdateUserInputs) => {
    if (!selectedUserID) return;
    try {
      const response = await updateUser({ id: selectedUserID, data }).unwrap();
      if (response.success) {
        toast.success("User updated successfully!");
        setIsEditOpen(false);
        refetch();
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update user");
    }
  };

  const handleDeleteClick = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this user? This action is irreversible.")) return;
    try {
      const response = await deleteUser(id).unwrap();
      if (response.success) {
        toast.success("User deleted successfully!");
        refetch();
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to delete user");
    }
  };

  const handleExportCSV = () => {
    if (!usersData?.data?.users) return;
    const users = usersData.data.users;
    const csvContent =
      "data:text/csv;charset=utf-8," +
      ["ID,Email,First Name,Last Name,Roles,Verified,Active,Created At"]
        .concat(
          users.map(
            (u) =>
              `"${u.id}","${u.email}","${u.first_name}","${u.last_name}","${u.roles.join(
                "|"
              )}",${u.is_verified},${u.is_active},"${u.created_at}"`
          )
        )
        .join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `users_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const toggleSort = (field: string) => {
    if (sortBy === field) {
      setOrder(order === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setOrder("desc");
    }
  };

  const createRoles = createForm.watch("roles") || [];
  const showCreateZones = createRoles.includes("ZONE_MANAGER") || createRoles.includes("COLLECTOR") || createRoles.includes("DONOR");

  const editRoles = editForm.watch("roles") || [];
  const showEditZones = editRoles.includes("ZONE_MANAGER") || editRoles.includes("COLLECTOR") || editRoles.includes("DONOR");

  const usersList = usersData?.data?.users || [];
  const totalUsers = usersData?.data?.total || 0;
  const totalPages = Math.ceil(totalUsers / 10) || 1;

  return (
    <div className="flex flex-col gap-4 w-full relative">
      {/* Header toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">User Directory</h1>
          <p className="text-xs text-muted-foreground">Manage corporate users, credentials, and organizational mappings.</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={handleExportCSV}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 rounded-lg border bg-card px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground shadow-sm transition-all"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground px-4 py-2 text-xs font-semibold shadow-md transition-all"
          >
            <UserPlus className="h-4 w-4" /> Add User
          </button>
        </div>
      </div>

      {/* Query Filters Panel */}
      <div className="flex flex-col sm:flex-row gap-3 bg-card border rounded-xl p-4 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search email, names..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg bg-muted/40 border py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg bg-card border py-2 px-3 text-xs font-semibold focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="active:true">Active Only</option>
            <option value="active:false">Deactivated Only</option>
            <option value="verified:true">Verified Only</option>
            <option value="verified:false">Unverified Only</option>
          </select>
        </div>
      </div>

      {/* Users Data Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-muted/40 border-b text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                <th className="py-2 px-3 cursor-pointer hover:bg-muted/60" onClick={() => toggleSort("first_name")}>Name</th>
                <th className="py-2 px-3 cursor-pointer hover:bg-muted/60" onClick={() => toggleSort("email")}>Email Address</th>
                <th className="py-2 px-3">Roles</th>
                <th className="py-2 px-3">Verified</th>
                <th className="py-2 px-3">Status</th>
                <th className="py-2 px-3 cursor-pointer hover:bg-muted/60" onClick={() => toggleSort("created_at")}>Created At</th>
                <th className="py-2 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-muted-foreground">
                    <div className="flex justify-center items-center gap-2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" /> Loading users list...
                    </div>
                  </td>
                </tr>
              ) : usersList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-muted-foreground">No users found matching query filters.</td>
                </tr>
              ) : (
                usersList.map((user) => (
                  <tr key={user.id} className="border-b last:border-0 hover:bg-muted/20">
                    <td className="py-1.5 px-3 font-medium">
                      <div>{user.first_name} {user.last_name}</div>
                      {user.state && (
                        <div className="text-[10px] text-muted-foreground font-normal mt-0.5">
                          {user.city}, {user.district}, {user.state} - {user.pincode}
                        </div>
                      )}
                    </td>
                    <td className="py-1.5 px-3 text-muted-foreground">{user.email}</td>
                    <td className="py-1.5 px-3">
                      <div className="flex flex-col gap-1">
                        <div className="flex flex-wrap gap-1">
                          {user.roles.map((r) => (
                            <span key={r} className="rounded bg-primary/10 text-primary px-1.5 py-0.5 text-[10px] font-bold tracking-wide">
                              {r}
                            </span>
                          ))}
                        </div>
                        {user.zone_ids && user.zone_ids.length > 0 && (
                          <span className="text-[10px] text-muted-foreground font-semibold flex items-center gap-1">
                            📍 {user.zone_ids.map((id: string) => {
                              const zoneObj = zonesData.find((z: any) => z.id === id);
                              return zoneObj ? zoneObj.name : id.slice(0, 5);
                            }).join(", ")}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-1.5 px-3">
                      {user.is_verified ? (
                        <span className="text-emerald-500"><Check className="h-4 w-4" /></span>
                      ) : (
                        <span className="text-muted-foreground"><X className="h-4 w-4" /></span>
                      )}
                    </td>
                    <td className="py-1.5 px-3">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        user.is_active ? "bg-emerald-500/10 text-emerald-600" : "bg-red-500/10 text-red-600"
                      }`}>
                        {user.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-1.5 px-3 text-xs text-muted-foreground">{formatDate(user.created_at)}</td>
                    <td className="py-1.5 px-3 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => handleEditClick(user)}
                          className="rounded p-1 hover:bg-muted text-muted-foreground hover:text-foreground"
                          title="Edit Profile"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(user.id)}
                          className="rounded p-1 hover:bg-muted text-muted-foreground hover:text-destructive"
                          title="Delete User"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination controls */}
        <div className="border-t py-3 px-4 flex justify-between items-center bg-card">
          <span className="text-xs text-muted-foreground">Showing page {page} of {totalPages} &middot; Total {totalUsers} rows</span>
          <div className="flex gap-1">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="rounded border p-1 text-muted-foreground hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="rounded border p-1 text-muted-foreground hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* CREATE MODAL OVERLAY */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-card border rounded-2xl shadow-xl p-6 flex flex-col gap-4 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center border-b pb-2">
              <h2 className="text-sm font-bold">Add New Administrative User</h2>
              <button onClick={() => setIsCreateOpen(false)} className="rounded p-1 hover:bg-muted text-muted-foreground"><XCircle className="h-5 w-5" /></button>
            </div>
            <form onSubmit={createForm.handleSubmit(handleCreateSubmit)} className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1 col-span-1">
                <label className="text-xs font-semibold text-muted-foreground">First Name</label>
                <input type="text" {...createForm.register("first_name")} className="rounded border py-1.5 px-3 text-xs bg-muted/40" />
                {createForm.formState.errors.first_name && <span className="text-[10px] text-red-500">{createForm.formState.errors.first_name.message}</span>}
              </div>
              <div className="flex flex-col gap-1 col-span-1">
                <label className="text-xs font-semibold text-muted-foreground">Last Name</label>
                <input type="text" {...createForm.register("last_name")} className="rounded border py-1.5 px-3 text-xs bg-muted/40" />
                {createForm.formState.errors.last_name && <span className="text-[10px] text-red-500">{createForm.formState.errors.last_name.message}</span>}
              </div>
              <div className="flex flex-col gap-1 col-span-2">
                <label className="text-xs font-semibold text-muted-foreground">Email Address</label>
                <input type="email" {...createForm.register("email")} className="rounded border py-1.5 px-3 text-xs bg-muted/40" />
                {createForm.formState.errors.email && <span className="text-[10px] text-red-500">{createForm.formState.errors.email.message}</span>}
              </div>
              <div className="flex flex-col gap-1 col-span-2">
                <label className="text-xs font-semibold text-muted-foreground">Initial Password</label>
                <input type="password" {...createForm.register("password")} className="rounded border py-1.5 px-3 text-xs bg-muted/40" />
                {createForm.formState.errors.password && <span className="text-[10px] text-red-500 leading-normal">{createForm.formState.errors.password.message}</span>}
              </div>
              <div className="grid grid-cols-2 gap-3 col-span-2">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-muted-foreground">State</label>
                  <input type="text" {...createForm.register("state")} className="rounded border py-1.5 px-3 text-xs bg-muted/40" placeholder="e.g. Tamil Nadu" />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-muted-foreground">District</label>
                  <input type="text" {...createForm.register("district")} className="rounded border py-1.5 px-3 text-xs bg-muted/40" placeholder="e.g. Chennai" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 col-span-2">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-muted-foreground">City / Village</label>
                  <input type="text" {...createForm.register("city")} className="rounded border py-1.5 px-3 text-xs bg-muted/40" placeholder="e.g. Adyar" />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-muted-foreground">Pin Code</label>
                  <input type="text" {...createForm.register("pincode")} className="rounded border py-1.5 px-3 text-xs bg-muted/40" placeholder="e.g. 600020" />
                </div>
              </div>
              <div className="flex flex-col gap-1 col-span-2">
                <label className="text-xs font-semibold text-muted-foreground">Street Address / Landmark</label>
                <input type="text" {...createForm.register("address")} className="rounded border py-1.5 px-3 text-xs bg-muted/40" placeholder="e.g. 12 Main St" />
              </div>
              <div className="flex flex-col gap-1.5 col-span-2">
                <label className="text-xs font-semibold text-muted-foreground">Assign Roles</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-1">
                  {rolesData?.data?.map((role) => (
                    <label key={role.id} className="flex items-center gap-2 rounded-lg border bg-muted/25 hover:bg-muted/40 p-2 text-xs select-none cursor-pointer transition-all">
                      <input
                        type="checkbox"
                        value={role.name}
                        {...createForm.register("roles")}
                        className="h-3.5 w-3.5 rounded border-input text-primary focus:ring-1 focus:ring-primary"
                      />
                      <span className="font-medium text-foreground">{role.name}</span>
                    </label>
                  ))}
                </div>
                {createForm.formState.errors.roles && <span className="text-[10px] text-red-500 mt-1">{createForm.formState.errors.roles.message}</span>}
              </div>
              {showCreateZones && (
                <div className="flex flex-col gap-1.5 col-span-2">
                  <label className="text-xs font-semibold text-muted-foreground">Assign Zones</label>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    {zonesData.map((zone: any) => (
                      <label key={zone.id} className="flex items-center gap-2 rounded-lg border bg-muted/25 hover:bg-muted/40 p-2 text-xs select-none cursor-pointer transition-all">
                        <input
                          type="checkbox"
                          value={zone.id}
                          {...createForm.register("zone_ids")}
                          className="h-3.5 w-3.5 rounded border-input text-primary focus:ring-1 focus:ring-primary"
                        />
                        <span className="font-medium text-foreground">{zone.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
              <button
                type="submit"
                disabled={isCreating}
                className="w-full col-span-2 bg-primary hover:bg-primary/95 text-primary-foreground py-2 text-xs font-semibold rounded-lg shadow mt-2"
              >
                {isCreating ? "Adding user..." : "Create Profile"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MODAL OVERLAY */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-card border rounded-2xl shadow-xl p-6 flex flex-col gap-4 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center border-b pb-2">
              <h2 className="text-sm font-bold">Edit User Profile</h2>
              <button onClick={() => setIsEditOpen(false)} className="rounded p-1 hover:bg-muted text-muted-foreground"><XCircle className="h-5 w-5" /></button>
            </div>
            <form onSubmit={editForm.handleSubmit(handleEditSubmit)} className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1 col-span-1">
                <label className="text-xs font-semibold text-muted-foreground">First Name</label>
                <input type="text" {...editForm.register("first_name")} className="rounded border py-1.5 px-3 text-xs bg-muted/40" />
                {editForm.formState.errors.first_name && <span className="text-[10px] text-red-500">{editForm.formState.errors.first_name.message}</span>}
              </div>
              <div className="flex flex-col gap-1 col-span-1">
                <label className="text-xs font-semibold text-muted-foreground">Last Name</label>
                <input type="text" {...editForm.register("last_name")} className="rounded border py-1.5 px-3 text-xs bg-muted/40" />
                {editForm.formState.errors.last_name && <span className="text-[10px] text-red-500">{editForm.formState.errors.last_name.message}</span>}
              </div>
              <div className="grid grid-cols-2 gap-3 col-span-2">
                <label className="flex items-center gap-2 rounded-lg border bg-muted/25 hover:bg-muted/40 p-2.5 text-xs select-none cursor-pointer transition-all">
                  <input type="checkbox" id="editIsActive" {...editForm.register("is_active")} className="h-4 w-4 rounded border-input text-primary focus:ring-1 focus:ring-primary" />
                  <span className="font-semibold text-muted-foreground">Profile is Active</span>
                </label>
                <label className="flex items-center gap-2 rounded-lg border bg-muted/25 hover:bg-muted/40 p-2.5 text-xs select-none cursor-pointer transition-all">
                  <input type="checkbox" id="editIsVerified" {...editForm.register("is_verified")} className="h-4 w-4 rounded border-input text-primary focus:ring-1 focus:ring-primary" />
                  <span className="font-semibold text-muted-foreground">Email is Verified</span>
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3 col-span-2">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-muted-foreground">State</label>
                  <input type="text" {...editForm.register("state")} className="rounded border py-1.5 px-3 text-xs bg-muted/40" placeholder="e.g. Tamil Nadu" />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-muted-foreground">District</label>
                  <input type="text" {...editForm.register("district")} className="rounded border py-1.5 px-3 text-xs bg-muted/40" placeholder="e.g. Chennai" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 col-span-2">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-muted-foreground">City / Village</label>
                  <input type="text" {...editForm.register("city")} className="rounded border py-1.5 px-3 text-xs bg-muted/40" placeholder="e.g. Adyar" />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-muted-foreground">Pin Code</label>
                  <input type="text" {...editForm.register("pincode")} className="rounded border py-1.5 px-3 text-xs bg-muted/40" placeholder="e.g. 600020" />
                </div>
              </div>
              <div className="flex flex-col gap-1 col-span-2">
                <label className="text-xs font-semibold text-muted-foreground">Street Address / Landmark</label>
                <input type="text" {...editForm.register("address")} className="rounded border py-1.5 px-3 text-xs bg-muted/40" placeholder="e.g. 12 Main St" />
              </div>
              <div className="flex flex-col gap-1.5 col-span-2">
                <label className="text-xs font-semibold text-muted-foreground">Modify Roles</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-1">
                  {rolesData?.data?.map((role) => (
                    <label key={role.id} className="flex items-center gap-2 rounded-lg border bg-muted/25 hover:bg-muted/40 p-2 text-xs select-none cursor-pointer transition-all">
                      <input
                        type="checkbox"
                        value={role.name}
                        {...editForm.register("roles")}
                        className="h-3.5 w-3.5 rounded border-input text-primary focus:ring-1 focus:ring-primary"
                      />
                      <span className="font-medium text-foreground">{role.name}</span>
                    </label>
                  ))}
                </div>
                {editForm.formState.errors.roles && <span className="text-[10px] text-red-500 mt-1">{editForm.formState.errors.roles.message}</span>}
              </div>
              {showEditZones && (
                <div className="flex flex-col gap-1.5 col-span-2">
                  <label className="text-xs font-semibold text-muted-foreground">Assign Zones</label>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    {zonesData.map((zone: any) => (
                      <label key={zone.id} className="flex items-center gap-2 rounded-lg border bg-muted/25 hover:bg-muted/40 p-2 text-xs select-none cursor-pointer transition-all">
                        <input
                          type="checkbox"
                          value={zone.id}
                          {...editForm.register("zone_ids")}
                          className="h-3.5 w-3.5 rounded border-input text-primary focus:ring-1 focus:ring-primary"
                        />
                        <span className="font-medium text-foreground">{zone.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
              <button
                type="submit"
                disabled={isUpdating}
                className="w-full col-span-2 bg-primary hover:bg-primary/95 text-primary-foreground py-2 text-xs font-semibold rounded-lg shadow mt-2"
              >
                {isUpdating ? "Saving modifications..." : "Save Modifications"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserList;
