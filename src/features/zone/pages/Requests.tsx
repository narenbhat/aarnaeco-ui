import React, { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../../app/store";
import {
  useGetZoneRequestsQuery,
  useGetZoneCollectorsQuery,
  useHandleRequestActionMutation,
  useBulkApproveRequestsMutation,
  useGetZoneConfigQuery,
} from "../../../services/api/zoneApi";
import {
  Search,
  Check,
  X,
  RefreshCw,
  Clock,
  CheckCircle,
  Truck,
  Filter,
} from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "../../../lib/utils";

const Requests: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const userRoles = user?.roles || [];
  const isSuperAdmin = userRoles.includes("SUPER_ADMIN");

  const [selectedZoneId, setSelectedZoneId] = useState<string>("");
  const { data: configsData } = useGetZoneConfigQuery();
  const zones = configsData?.data || [];

  const { data: requestsData, isLoading, refetch } = useGetZoneRequestsQuery(
    isSuperAdmin && selectedZoneId ? { zone_id: selectedZoneId } : undefined
  );
  const { data: collectorsData } = useGetZoneCollectorsQuery(
    isSuperAdmin && selectedZoneId ? { zone_id: selectedZoneId } : undefined
  );
  const [handleAction] = useHandleRequestActionMutation();
  const [bulkApprove] = useBulkApproveRequestsMutation();

  const [selectedIDs, setSelectedIDs] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedCollectorMap, setSelectedCollectorMap] = useState<Record<string, string>>({});

  const handleCheckboxToggle = (id: string) => {
    setSelectedIDs((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked && requestsData?.data) {
      setSelectedIDs(requestsData.data.map((r) => r.id));
    } else {
      setSelectedIDs([]);
    }
  };

  const handleRequestActionTrigger = async (id: string, action: "approve" | "reject" | "reassign", collectorID?: string) => {
    try {
      await handleAction({ id, action, collector_id: collectorID }).unwrap();
      toast.success(`Request successfully ${action === "reassign" ? "reassigned" : action + "d"}!`);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Operation failed");
    }
  };

  const handleBulkApproveTrigger = async () => {
    if (selectedIDs.length === 0) return;
    try {
      await bulkApprove({ ids: selectedIDs }).unwrap();
      toast.success("Selected requests successfully approved in bulk!");
      setSelectedIDs([]);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Bulk approval failed");
    }
  };

  const requests = requestsData?.data || [];
  const collectors = collectorsData?.data || [];

  const filteredRequests = requests.filter((r) => {
    if (statusFilter && r.status !== statusFilter) return false;

    const donorName = `${r.donor?.first_name || ""} ${r.donor?.last_name || ""}`.toLowerCase();
    return (
      donorName.includes(searchQuery.toLowerCase()) ||
      r.oil_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.status.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const activeZoneName = isSuperAdmin
    ? (zones.find((z: any) => z.id === selectedZoneId)?.name || "All Zones")
    : (zones[0]?.name || "assigned territory");

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Zone Requests Dispatch</h1>
          <p className="text-xs text-muted-foreground">Approve, reject, or dispatch oil collection pickup requests for {activeZoneName}.</p>
        </div>
        <div className="flex items-center gap-2 select-none">
          {isSuperAdmin && zones.length > 0 && (
            <select
              value={selectedZoneId}
              onChange={(e) => setSelectedZoneId(e.target.value)}
              className="rounded border py-1.5 px-3 text-xs bg-slate-900 border-slate-800 text-white cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">All Zones</option>
              {zones.map((zone: any) => (
                <option key={zone.id} value={zone.id}>{zone.name}</option>
              ))}
            </select>
          )}
          {selectedIDs.length > 0 && (
            <button
              onClick={handleBulkApproveTrigger}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground px-4 py-2 text-xs font-bold shadow-md transition-all shrink-0"
            >
              <CheckCircle className="h-4 w-4" /> Bulk Approve ({selectedIDs.length})
            </button>
          )}
        </div>
      </div>

      {/* Query Filters */}
      <div className="flex flex-col sm:flex-row gap-3 bg-card border rounded-xl p-4 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by donor, oil type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg bg-muted/40 border py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg bg-card border py-2 px-3 text-xs font-semibold focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="COMPLETED">Completed</option>
            <option value="DISPUTED">Disputed</option>
          </select>
        </div>
      </div>

      {/* Table view */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-muted/40 border-b text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                <th className="py-3 px-4 w-10">
                  <input
                    type="checkbox"
                    checked={requests.length > 0 && selectedIDs.length === requests.length}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="rounded border"
                  />
                </th>
                <th className="py-3 px-4">Donor Name</th>
                <th className="py-3 px-4">Estimated L</th>
                <th className="py-3 px-4">Oil Type</th>
                <th className="py-3 px-4">Scheduled Slot</th>
                <th className="py-3 px-4">SLA Countdown</th>
                <th className="py-3 px-4">Collector</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-xs text-muted-foreground">
                    <div className="flex justify-center items-center gap-2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" /> Loading requests...
                    </div>
                  </td>
                </tr>
              ) : filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-xs text-muted-foreground">No requests found.</td>
                </tr>
              ) : (
                filteredRequests.map((r) => {
                  const isChecked = selectedIDs.includes(r.id);
                  const isPending = r.status === "PENDING";

                  // SLA Countdown computation mockup
                  let slaCountdownText = "—";
                  let slaCountdownColor = "text-muted-foreground";

                  if (isPending) {
                    slaCountdownText = "1h 45m remaining";
                    slaCountdownColor = "text-emerald-600 bg-emerald-500/10 border-emerald-500/25";
                  } else if (r.status === "DISPUTED") {
                    slaCountdownText = "SLA Breached";
                    slaCountdownColor = "text-red-600 bg-red-500/10 border-red-500/25";
                  }

                  return (
                    <tr key={r.id} className="border-b last:border-0 hover:bg-muted/15">
                      <td className="py-2 px-4">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleCheckboxToggle(r.id)}
                          className="rounded border"
                        />
                      </td>
                      <td className="py-2 px-4 font-semibold">
                        {r.donor ? `${r.donor.first_name} ${r.donor.last_name}` : "Unknown"}
                      </td>
                      <td className="py-2 px-4 font-bold text-xs">{r.estimated_volume} L</td>
                      <td className="py-2 px-4 text-xs">{r.oil_type}</td>
                      <td className="py-2 px-4 text-xs text-muted-foreground">{formatDate(r.scheduled_slot)}</td>
                      <td className="py-2 px-4">
                        {slaCountdownText !== "—" ? (
                          <span className={`inline-flex items-center gap-1 border rounded px-1.5 py-0.5 text-[9px] font-bold ${slaCountdownColor}`}>
                            <Clock className="h-3 w-3" /> {slaCountdownText}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="py-2 px-4 text-xs">
                        {isPending ? (
                          <div className="flex items-center gap-1.5">
                            <select
                              value={selectedCollectorMap[r.id] || ""}
                              onChange={(e) =>
                                setSelectedCollectorMap((prev) => ({ ...prev, [r.id]: e.target.value }))
                              }
                              className="rounded border p-1 text-[10px] bg-muted/40 font-semibold"
                            >
                              <option value="">Assign...</option>
                              {collectors.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.first_name}
                                </option>
                              ))}
                            </select>
                            {selectedCollectorMap[r.id] && (
                              <button
                                onClick={() =>
                                  handleRequestActionTrigger(r.id, "reassign", selectedCollectorMap[r.id])
                                }
                                className="rounded bg-primary text-white p-1 hover:opacity-90"
                                title="Confirm Assignment"
                              >
                                <Check className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        ) : r.collector ? (
                          <span className="font-semibold">{r.collector.first_name}</span>
                        ) : (
                          <span className="text-muted-foreground italic text-[11px]">Unassigned</span>
                        )}
                      </td>
                      <td className="py-2 px-4">
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          r.status === "COMPLETED"
                            ? "bg-emerald-500/10 text-emerald-600"
                            : r.status === "PENDING"
                            ? "bg-blue-500/10 text-blue-600"
                            : r.status === "ASSIGNED"
                            ? "bg-amber-500/10 text-amber-600"
                            : "bg-red-500/10 text-red-600"
                        }`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="py-2 px-4 text-right">
                        {isPending && (
                          <div className="flex justify-end gap-1">
                            <button
                              onClick={() => handleRequestActionTrigger(r.id, "approve")}
                              className="rounded p-1 hover:bg-emerald-50 text-emerald-600 hover:text-emerald-700"
                              title="Approve Pickup"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleRequestActionTrigger(r.id, "reject")}
                              className="rounded p-1 hover:bg-red-50 text-red-600 hover:text-red-700"
                              title="Reject Request"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Requests;
