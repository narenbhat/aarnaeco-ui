import React, { useState } from "react";
import { useGetRolesQuery } from "../../../services/api/roleApi";
import { useGetPermissionsQuery, useCreatePermissionMutation } from "../../../services/api/permissionApi";
import { Check, X, ShieldAlert, KeyRound, Plus, XCircle } from "lucide-react";
import { toast } from "sonner";

const PermissionMatrix: React.FC = () => {
  const { data: rolesData, isLoading: isRolesLoading, refetch: refetchRoles } = useGetRolesQuery();
  const { data: permsData, isLoading: isPermsLoading, refetch: refetchPerms } = useGetPermissionsQuery();
  const [createPermission, { isLoading: isCreating }] = useCreatePermissionMutation();

  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const roles = rolesData?.data || [];
  const permissions = permsData?.data || [];

  // Helper to check if a role possesses a specific permission
  const checkHasPermission = (role: any, permissionName: string) => {
    return role.permissions?.some((p: any) => p.name === permissionName) || false;
  };

  const handleCreatePermission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Permission name is required");
      return;
    }
    try {
      const response = await createPermission({ name: name.toUpperCase(), description }).unwrap();
      if (response.success) {
        toast.success("Permission created successfully!");
        setIsOpen(false);
        setName("");
        setDescription("");
        refetchPerms();
        refetchRoles();
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to create permission");
    }
  };

  const isLoading = isRolesLoading || isPermsLoading;

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Authorization Matrix</h1>
          <p className="text-xs text-muted-foreground">Review system permission mapping intersecting against active security groups.</p>
        </div>
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center justify-center gap-2 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground px-4 py-2 text-xs font-semibold shadow-md transition-all"
        >
          <Plus className="h-4 w-4" /> Create Permission
        </button>
      </div>

      {/* Grid Matrix view card */}
      {isLoading ? (
        <div className="flex justify-center items-center py-8 text-xs text-muted-foreground gap-2">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" /> Loading authorization matrix...
        </div>
      ) : roles.length === 0 || permissions.length === 0 ? (
        <div className="rounded-xl border bg-card p-6 text-center text-xs text-muted-foreground">No roles or permissions configured in the system database.</div>
      ) : (
        <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-muted/40 border-b text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  <th className="py-2.5 px-3 w-1/3">Permission Name & Scope</th>
                  {roles.map((role) => (
                    <th key={role.id} className="py-2.5 px-3 text-center uppercase tracking-wide">
                      <div className="flex flex-col gap-0.5 items-center">
                        <span className="text-foreground font-bold">{role.name}</span>
                        <span className="text-[9px] text-muted-foreground font-normal lowercase max-w-[120px] truncate">{role.description}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {permissions.map((perm) => (
                  <tr key={perm.id} className="border-b last:border-0 hover:bg-muted/10">
                    <td className="py-2 px-3">
                      <div className="flex items-start gap-2">
                        <KeyRound className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <div className="space-y-0.5">
                          <p className="font-semibold text-xs font-mono">{perm.name}</p>
                          <p className="text-[10px] text-muted-foreground leading-normal">{perm.description || "No description provided."}</p>
                        </div>
                      </div>
                    </td>
                    {roles.map((role) => {
                      const hasPerm = checkHasPermission(role, perm.name);
                      return (
                        <td key={role.id} className="py-2 px-3 text-center">
                          <div className="flex justify-center">
                            {hasPerm ? (
                              <span className="rounded-full bg-emerald-500/10 p-0.5 text-emerald-500 shadow-sm border border-emerald-500/20">
                                <Check className="h-3.5 w-3.5" />
                              </span>
                            ) : (
                              <span className="rounded-full bg-muted p-0.5 text-muted-foreground/40 border">
                                <X className="h-3.5 w-3.5" />
                              </span>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="py-2 px-3 bg-muted/20 border-t flex gap-2 text-xs text-muted-foreground items-center">
            <ShieldAlert className="h-4 w-4 text-primary" />
            <span>Note: This matrix represents seeded security configurations. Custom role mapping is modifiable under the Roles tab.</span>
          </div>
        </div>
      )}

      {/* CREATE PERMISSION MODAL */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-card border rounded-2xl shadow-xl p-6 flex flex-col gap-4 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center border-b pb-2">
              <h2 className="text-sm font-bold">Create Dynamic Permission</h2>
              <button onClick={() => setIsOpen(false)} className="rounded p-1 hover:bg-muted text-muted-foreground"><XCircle className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleCreatePermission} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-muted-foreground">Permission Name (Uppercase)</label>
                <input
                  type="text"
                  placeholder="EXECUTE_TRANSACTION"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded border py-1.5 px-3 text-xs bg-muted/40 uppercase"
                  required
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-muted-foreground">Description</label>
                <textarea
                  placeholder="Provide a description for what action this permission controls."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="rounded border py-1.5 px-3 text-xs bg-muted/40 h-20 resize-none"
                />
              </div>
              <button
                type="submit"
                disabled={isCreating}
                className="w-full bg-primary hover:bg-primary/95 text-primary-foreground py-2 text-xs font-semibold rounded-lg shadow mt-2"
              >
                {isCreating ? "Creating..." : "Save Permission"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PermissionMatrix;
