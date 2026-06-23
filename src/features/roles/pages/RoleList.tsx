import React, { useState } from "react";
import {
  useGetRolesQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
} from "../../../services/api/roleApi";
import { useGetPermissionsQuery } from "../../../services/api/permissionApi";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as zod from "zod";
import {
  ShieldAlert,
  Plus,
  Edit,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "../../../lib/utils";

const roleSchema = zod.object({
  name: zod.string().min(1, "Role name is required").max(50, "Name too long"),
  description: zod.string().max(255, "Description too long").optional(),
  permissions: zod.array(zod.string()).min(1, "Assign at least one permission"),
});

type RoleFormInputs = zod.infer<typeof roleSchema>;

const RoleList: React.FC = () => {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedRoleID, setSelectedRoleID] = useState<string | null>(null);

  // Queries & Mutations
  const { data: rolesData, isLoading, refetch } = useGetRolesQuery();
  const { data: permsData } = useGetPermissionsQuery();

  const [createRole, { isLoading: isCreating }] = useCreateRoleMutation();
  const [updateRole, { isLoading: isUpdating }] = useUpdateRoleMutation();
  const [deleteRole] = useDeleteRoleMutation();

  const createForm = useForm<RoleFormInputs>({
    resolver: zodResolver(roleSchema),
    defaultValues: { name: "", description: "", permissions: [] },
  });

  const editForm = useForm<RoleFormInputs>({
    resolver: zodResolver(roleSchema),
  });

  const handleCreateSubmit = async (data: RoleFormInputs) => {
    try {
      const response = await createRole(data).unwrap();
      if (response.success) {
        toast.success("Role created successfully!");
        setIsCreateOpen(false);
        createForm.reset();
        refetch();
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to create role");
    }
  };

  const handleEditClick = (role: any) => {
    setSelectedRoleID(role.id);
    const assignedPerms = role.permissions?.map((p: any) => p.name) || [];
    editForm.reset({
      name: role.name,
      description: role.description || "",
      permissions: assignedPerms,
    });
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (data: RoleFormInputs) => {
    if (!selectedRoleID) return;
    try {
      const response = await updateRole({ id: selectedRoleID, data }).unwrap();
      if (response.success) {
        toast.success("Role updated successfully!");
        setIsEditOpen(false);
        refetch();
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update role");
    }
  };

  const handleDeleteClick = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this role? All associated users will lose these permissions.")) return;
    try {
      const response = await deleteRole(id).unwrap();
      if (response.success) {
        toast.success("Role deleted successfully!");
        refetch();
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to delete role");
    }
  };

  const roles = rolesData?.data || [];
  const permissionsList = permsData?.data || [];

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Header bar */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Security Roles</h1>
          <p className="text-xs text-muted-foreground">Manage RBAC security access groups and associate granular permissions.</p>
        </div>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="flex items-center justify-center gap-2 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground px-4 py-2 text-xs font-semibold shadow-md transition-all"
        >
          <Plus className="h-4 w-4" /> Add Role
        </button>
      </div>

      {/* Grid listing Roles */}
      {isLoading ? (
        <div className="flex justify-center items-center py-8 text-xs text-muted-foreground gap-2">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" /> Loading security roles...
        </div>
      ) : roles.length === 0 ? (
        <div className="rounded-xl border bg-card p-6 text-center text-xs text-muted-foreground">No roles configured. Create one to get started.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {roles.map((role) => (
            <div key={role.id} className="rounded-xl border bg-card p-4 shadow-sm flex flex-col gap-3 justify-between">
              <div className="space-y-1.5">
                <div className="flex justify-between items-start">
                  <span className="inline-flex items-center rounded-lg bg-primary/10 text-primary px-2 py-0.5 text-xs font-bold tracking-wide uppercase">
                    {role.name}
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => handleEditClick(role)}
                      className="rounded p-1 hover:bg-muted text-muted-foreground hover:text-foreground"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    {/* Disallow deleting seed SUPER_ADMIN / ADMIN roles to protect core authentication */}
                    {role.name !== "SUPER_ADMIN" && role.name !== "ADMIN" && role.name !== "USER" && (
                      <button
                        onClick={() => handleDeleteClick(role.id)}
                        className="rounded p-1 hover:bg-muted text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground leading-normal">{role.description || "No description provided."}</p>
              </div>

              {/* Display associated permissions badges */}
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-muted-foreground tracking-wider uppercase">Permissions ({role.permissions?.length || 0})</p>
                <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pr-1">
                  {role.permissions?.map((p) => (
                    <span key={p.id} className="rounded border bg-muted/50 px-1 py-0.5 text-[9px] text-muted-foreground font-mono">
                      {p.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t pt-3 mt-1 flex justify-between items-center text-[10px] text-muted-foreground">
                <span>Created: {formatDate(role.created_at)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE ROLE MODAL */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-card border rounded-2xl shadow-xl p-6 flex flex-col gap-4 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center border-b pb-2">
              <h2 className="text-sm font-bold">Create Custom Security Role</h2>
              <button onClick={() => setIsCreateOpen(false)} className="rounded p-1 hover:bg-muted text-muted-foreground"><XCircle className="h-5 w-5" /></button>
            </div>
            <form onSubmit={createForm.handleSubmit(handleCreateSubmit)} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-muted-foreground">Role Name (Uppercase)</label>
                <input type="text" placeholder="MANAGER" {...createForm.register("name")} className="rounded border py-1.5 px-3 text-xs bg-muted/40 uppercase" />
                {createForm.formState.errors.name && <span className="text-[10px] text-red-500">{createForm.formState.errors.name.message}</span>}
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-muted-foreground">Description</label>
                <textarea placeholder="Description of role access scope" {...createForm.register("description")} className="rounded border py-1.5 px-3 text-xs bg-muted/40 h-16 resize-none" />
                {createForm.formState.errors.description && <span className="text-[10px] text-red-500">{createForm.formState.errors.description.message}</span>}
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Select Allowed Permissions</label>
                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto border rounded-lg p-3 bg-muted/10">
                  {permissionsList.map((perm) => (
                    <label key={perm.id} className="inline-flex items-center gap-1.5 text-xs select-none cursor-pointer">
                      <input
                        type="checkbox"
                        value={perm.name}
                        {...createForm.register("permissions")}
                        className="rounded border text-primary"
                      />
                      {perm.name}
                    </label>
                  ))}
                </div>
                {createForm.formState.errors.permissions && <span className="text-[10px] text-red-500">{createForm.formState.errors.permissions.message}</span>}
              </div>
              <button
                type="submit"
                disabled={isCreating}
                className="w-full bg-primary hover:bg-primary/95 text-primary-foreground py-2 text-xs font-semibold rounded-lg shadow mt-2"
              >
                {isCreating ? "Creating..." : "Save Role"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* EDIT ROLE MODAL */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-card border rounded-2xl shadow-xl p-6 flex flex-col gap-4 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center border-b pb-2">
              <h2 className="text-sm font-bold">Edit Security Role Settings</h2>
              <button onClick={() => setIsEditOpen(false)} className="rounded p-1 hover:bg-muted text-muted-foreground"><XCircle className="h-5 w-5" /></button>
            </div>
            <form onSubmit={editForm.handleSubmit(handleEditSubmit)} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-muted-foreground">Role Name</label>
                <input type="text" {...editForm.register("name")} className="rounded border py-1.5 px-3 text-xs bg-muted/40 uppercase" />
                {editForm.formState.errors.name && <span className="text-[10px] text-red-500">{editForm.formState.errors.name.message}</span>}
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-muted-foreground">Description</label>
                <textarea {...editForm.register("description")} className="rounded border py-1.5 px-3 text-xs bg-muted/40 h-16 resize-none" />
                {editForm.formState.errors.description && <span className="text-[10px] text-red-500">{editForm.formState.errors.description.message}</span>}
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Modify Permissions Mapping</label>
                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto border rounded-lg p-3 bg-muted/10">
                  {permissionsList.map((perm) => (
                    <label key={perm.id} className="inline-flex items-center gap-1.5 text-xs select-none cursor-pointer">
                      <input
                        type="checkbox"
                        value={perm.name}
                        {...editForm.register("permissions")}
                        className="rounded border text-primary"
                      />
                      {perm.name}
                    </label>
                  ))}
                </div>
                {editForm.formState.errors.permissions && <span className="text-[10px] text-red-500">{editForm.formState.errors.permissions.message}</span>}
              </div>
              <button
                type="submit"
                disabled={isUpdating}
                className="w-full bg-primary hover:bg-primary/95 text-primary-foreground py-2 text-xs font-semibold rounded-lg shadow mt-2"
              >
                {isUpdating ? "Saving modifications..." : "Save Role Settings"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoleList;
