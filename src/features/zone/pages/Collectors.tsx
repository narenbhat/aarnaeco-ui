import React, { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../../app/store";
import {
  useGetZoneCollectorsQuery,
  useReviewCollectorKYCMutation,
  useAssignCollectorZoneMutation,
  useIssueCollectorWarningMutation,
  useSuspendCollectorMutation,
  useGetZoneConfigQuery,
} from "../../../services/api/zoneApi";
import {
  Check,
  X,
  AlertTriangle,
  UserCheck,
  ShieldAlert,
  Search,
  UserPlus,
  Ban,
  Clock,
  MoreVertical,
  MapPin,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";

const Collectors: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const userRoles = user?.roles || [];
  const isSuperAdmin = userRoles.includes("SUPER_ADMIN");

  const [selectedZoneId, setSelectedZoneId] = useState<string>("");
  const { data: configsData } = useGetZoneConfigQuery();
  const zones = configsData?.data || [];

  const { data: collectorsData, isLoading, refetch } = useGetZoneCollectorsQuery(
    isSuperAdmin && selectedZoneId ? { zone_id: selectedZoneId } : undefined
  );
  const [reviewKYC] = useReviewCollectorKYCMutation();
  const [assignZone] = useAssignCollectorZoneMutation();
  const [issueWarning] = useIssueCollectorWarningMutation();
  const [suspendCollector] = useSuspendCollectorMutation();

  const [activeTab, setActiveTab] = useState<"ACTIVE" | "PENDING_KYC" | "SUSPENDED" | "OFFLINE">("ACTIVE");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCollector, setSelectedCollector] = useState<any | null>(null);
  const [warningReason, setWarningReason] = useState("");
  const [assignedZoneName, setAssignedZoneName] = useState("");
  const [kycRejectReason, setKycRejectReason] = useState("");
  const [isKYCModalOpen, setIsKYCModalOpen] = useState(false);

  const handleKYCReview = async (id: string, action: "approve" | "reject") => {
    try {
      await reviewKYC({ id, action, reason: action === "reject" ? kycRejectReason : undefined }).unwrap();
      toast.success(`Collector KYC successfully ${action === "approve" ? "approved" : "rejected"}!`);
      setIsKYCModalOpen(false);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "KYC review failed");
    }
  };

  const handleAssignZoneSubmit = async (id: string) => {
    try {
      await assignZone({ id, zone_id: assignedZoneName }).unwrap();
      toast.success("Collector assigned to zone successfully!");
      setSelectedCollector(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to assign zone");
    }
  };

  const handleIssueWarningSubmit = async (id: string) => {
    try {
      await issueWarning({ id, reason: warningReason }).unwrap();
      toast.success("Warning issued successfully!");
      setSelectedCollector(null);
      setWarningReason("");
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to issue warning");
    }
  };

  const handleToggleSuspend = async (id: string, currentlyActive: boolean) => {
    const actionText = currentlyActive ? "suspend" : "activate";
    if (!window.confirm(`Are you sure you want to ${actionText} this collector?`)) return;
    try {
      await suspendCollector({ id, status: currentlyActive }).unwrap();
      toast.success(`Collector successfully ${currentlyActive ? "suspended" : "unsuspended"}!`);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Operation failed");
    }
  };

  const collectors = collectorsData?.data || [];

  const filteredCollectors = collectors.filter((c) => {
    // Tab filtering
    if (activeTab === "ACTIVE" && c.status !== "ACTIVE" && c.status !== "IDLE") return false;
    if (activeTab === "PENDING_KYC" && c.kyc_status !== "PENDING") return false;
    if (activeTab === "SUSPENDED" && c.is_active !== false) return false;
    if (activeTab === "OFFLINE" && c.status !== "OFFLINE") return false;

    // Search query filtering
    const fullName = `${c.first_name} ${c.last_name}`.toLowerCase();
    return (
      fullName.includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery)
    );
  });

  return (
    <div className="flex flex-col gap-5 w-full relative">
      {/* Header toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Manage Collectors</h1>
          <p className="text-xs text-muted-foreground">Monitor collector document status, assign operational territories, and issue warnings.</p>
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
          <button
            onClick={() => toast.success("Collector onboarding form opened!")}
            className="flex items-center justify-center gap-2 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground px-4 py-2 text-xs font-semibold shadow-md transition-all shrink-0"
          >
            <UserPlus className="h-4 w-4" /> Onboard New Collector
          </button>
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-border/80 gap-2 overflow-x-auto">
        {(["ACTIVE", "PENDING_KYC", "SUSPENDED", "OFFLINE"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`py-2 px-4 text-xs font-semibold transition-all border-b-2 -mb-[2px] ${
              activeTab === tab
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab === "ACTIVE" && `Active (42)`}
            {tab === "PENDING_KYC" && `Pending KYC (3)`}
            {tab === "SUSPENDED" && `Suspended (1)`}
            {tab === "OFFLINE" && `Offline (8)`}
          </button>
        ))}
      </div>

      {/* Search Filter Panel */}
      <div className="flex flex-col sm:flex-row gap-3 bg-card border rounded-xl p-4 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search collector name, email, phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg bg-muted/40 border py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      {/* Collectors Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-muted/40 border-b text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                <th className="py-3 px-4">Photo</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">Vehicle</th>
                <th className="py-3 px-4">Zones</th>
                <th className="py-3 px-4">Rating</th>
                <th className="py-3 px-4">Strikes</th>
                <th className="py-3 px-4">Today's L</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Last Active</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-xs text-muted-foreground">
                    <div className="flex justify-center items-center gap-2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" /> Loading collectors list...
                    </div>
                  </td>
                </tr>
              ) : filteredCollectors.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-xs text-muted-foreground">No collectors found.</td>
                </tr>
              ) : (
                filteredCollectors.map((c) => (
                  <tr key={c.id} className="border-b last:border-0 hover:bg-muted/15">
                    <td className="py-2 px-4">
                      <div className="h-8 w-8 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-xs">
                        {c.first_name[0]}
                      </div>
                    </td>
                    <td className="py-2 px-4 font-semibold">{c.first_name} {c.last_name}</td>
                    <td className="py-2 px-4 text-muted-foreground text-xs">{c.phone}</td>
                    <td className="py-2 px-4 text-xs">{c.vehicle}</td>
                    <td className="py-2 px-4 text-xs">
                      {c.zones.map((z: string) => (
                        <span key={z} className="rounded bg-primary/10 text-primary px-1.5 py-0.5 text-[10px] font-bold">
                          {z}
                        </span>
                      ))}
                    </td>
                    <td className="py-2 px-4 font-bold text-xs">⭐ {c.rating}</td>
                    <td className="py-2 px-4">
                      <span className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        c.strikes > 2 ? "bg-red-500/10 text-red-600" : "bg-muted text-muted-foreground"
                      }`}>
                        {c.strikes} Strikes
                      </span>
                    </td>
                    <td className="py-2 px-4 font-bold text-xs">{c.liters_collected_today} L</td>
                    <td className="py-2 px-4">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        c.status === "ACTIVE"
                          ? "bg-emerald-500/10 text-emerald-600"
                          : c.status === "IDLE"
                          ? "bg-amber-500/10 text-amber-600"
                          : "bg-red-500/10 text-red-600"
                      }`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="py-2 px-4 text-xs text-muted-foreground">{c.last_active}</td>
                    <td className="py-2 px-4 text-right">
                      <div className="flex justify-end gap-1.5">
                        {activeTab === "PENDING_KYC" ? (
                          <button
                            onClick={() => {
                              setSelectedCollector(c);
                              setIsKYCModalOpen(true);
                            }}
                            className="rounded bg-primary hover:opacity-90 text-primary-foreground px-2 py-1 text-[10px] font-semibold flex items-center gap-1 shadow-sm"
                          >
                            <UserCheck className="h-3 w-3" /> Review KYC
                          </button>
                        ) : (
                          <>
                            <button
                              onClick={() => setSelectedCollector(c)}
                              className="rounded border hover:bg-muted text-muted-foreground hover:text-foreground px-2 py-1 text-[10px] font-semibold"
                            >
                              Config
                            </button>
                            <button
                              onClick={() => handleToggleSuspend(c.id, c.is_active)}
                              className="rounded border hover:bg-red-500 hover:text-white text-red-600 border-red-500/20 px-2 py-1 text-[10px] font-semibold"
                            >
                              {c.is_active ? "Suspend" : "Activate"}
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* KYC Review Modal */}
      {isKYCModalOpen && selectedCollector && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-card border rounded-2xl shadow-xl p-6 flex flex-col gap-4">
            <div className="border-b pb-2 flex justify-between items-center">
              <h2 className="text-sm font-bold">Review Documents: {selectedCollector.first_name} {selectedCollector.last_name}</h2>
              <button onClick={() => setIsKYCModalOpen(false)} className="rounded p-1 hover:bg-muted">×</button>
            </div>
            <div className="space-y-3">
              <div className="rounded-lg border bg-muted/20 p-3 flex flex-col gap-2">
                <span className="text-xs font-semibold text-muted-foreground">Uploaded Credentials:</span>
                <div className="flex justify-between items-center text-xs">
                  <span>Driver's License (DL-TN-07-2024...)</span>
                  <a href="#" className="text-primary font-semibold inline-flex items-center gap-0.5 hover:underline">
                    View Doc <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span>Vehicle Registration Certificate (RC)</span>
                  <a href="#" className="text-primary font-semibold inline-flex items-center gap-0.5 hover:underline">
                    View Doc <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-muted-foreground">Rejection Reason (if rejecting)</label>
                <input
                  type="text"
                  placeholder="Document unclear, expired, etc..."
                  value={kycRejectReason}
                  onChange={(e) => setKycRejectReason(e.target.value)}
                  className="rounded border py-1.5 px-3 text-xs bg-muted/40"
                />
              </div>
            </div>
            <div className="flex gap-2 border-t pt-3 justify-end">
              <button
                onClick={() => handleKYCReview(selectedCollector.id, "reject")}
                disabled={!kycRejectReason}
                className="rounded-lg border border-red-500/20 text-red-600 bg-red-500/5 hover:bg-red-500 hover:text-white px-4 py-2 text-xs font-semibold disabled:opacity-50"
              >
                Reject Documents
              </button>
              <button
                onClick={() => handleKYCReview(selectedCollector.id, "approve")}
                className="rounded-lg bg-primary text-primary-foreground hover:opacity-90 px-4 py-2 text-xs font-semibold"
              >
                Approve &amp; Onboard
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Collector Settings Modal */}
      {selectedCollector && !isKYCModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-card border rounded-2xl shadow-xl p-6 flex flex-col gap-4">
            <div className="border-b pb-2 flex justify-between items-center">
              <h2 className="text-sm font-bold">Configure Collector: {selectedCollector.first_name}</h2>
              <button onClick={() => setSelectedCollector(null)} className="rounded p-1 hover:bg-muted">×</button>
            </div>
            <div className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Assign Territory Zone</label>
                <select
                  value={assignedZoneName}
                  onChange={(e) => setAssignedZoneName(e.target.value)}
                  className="rounded border py-2 px-3 text-xs bg-muted/40"
                >
                  <option value="">Choose Zone...</option>
                  <option value="Chennai South">Chennai South</option>
                  <option value="Chennai Central">Chennai Central</option>
                </select>
                <button
                  onClick={() => handleAssignZoneSubmit(selectedCollector.id)}
                  className="rounded-lg bg-primary text-primary-foreground py-2 text-xs font-semibold mt-1"
                >
                  Assign Zone
                </button>
              </div>

              <div className="flex flex-col gap-1.5 border-t pt-3">
                <label className="text-xs font-semibold text-muted-foreground">Issue Warnings / Penalty Strike</label>
                <input
                  type="text"
                  placeholder="Reason for warning..."
                  value={warningReason}
                  onChange={(e) => setWarningReason(e.target.value)}
                  className="rounded border py-2 px-3 text-xs bg-muted/40"
                />
                <button
                  onClick={() => handleIssueWarningSubmit(selectedCollector.id)}
                  className="rounded-lg bg-amber-500 hover:bg-amber-600 text-white py-2 text-xs font-semibold mt-1 flex items-center justify-center gap-1"
                >
                  <ShieldAlert className="h-4 w-4" /> Issue Official Warning
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Collectors;
