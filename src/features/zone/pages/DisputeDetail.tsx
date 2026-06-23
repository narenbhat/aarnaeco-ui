import React, { useState } from "react";
import { useParams, Link } from "react-router";
import {
  useGetZoneDisputeByIDQuery,
  useResolveDisputeMutation,
} from "../../../services/api/zoneApi";
import {
  ArrowLeft,
  AlertCircle,
  Camera,
  MapPin,
  Clock,
  History,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

const DisputeDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data: disputeData, isLoading, refetch } = useGetZoneDisputeByIDQuery(id || "");
  const [resolveDispute] = useResolveDisputeMutation();

  const [selectedAction, setSelectedAction] = useState<string>("adjusted_payout");
  const [resolutionNote, setResolutionNote] = useState("");
  const [correctedVol, setCorrectedVol] = useState(55.00);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    if (!resolutionNote.trim()) {
      toast.error("Resolution note is required!");
      return;
    }
    try {
      await resolveDispute({
        id,
        action: selectedAction,
        resolution_note: resolutionNote,
        corrected_volume: selectedAction === "adjusted_payout" ? correctedVol : undefined,
      }).unwrap();
      toast.success("Dispute resolved successfully!");
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to resolve dispute");
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  const dispute = disputeData?.data;
  if (!dispute) {
    return (
      <div className="rounded-xl border bg-card p-8 text-center">
        <p className="text-sm text-muted-foreground">Dispute not found.</p>
        <Link to="/zone/disputes" className="text-primary hover:underline text-xs mt-2 block">
          Back to Disputes List
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Back button and title */}
      <div>
        <Link to="/dashboard" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mb-2">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight">Dispute Resolution</h1>
          <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-xs font-bold ${
            dispute.severity === "HIGH" ? "bg-red-500/10 text-red-600" : "bg-amber-500/10 text-amber-600"
          }`}>
            {dispute.severity}
          </span>
          <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-xs font-bold ${
            dispute.status === "OPEN" ? "bg-blue-500/10 text-blue-600" : "bg-emerald-500/10 text-emerald-600"
          }`}>
            {dispute.status}
          </span>
        </div>
        <p className="text-xs text-muted-foreground mt-1">Dispute ID: {dispute.id} &middot; Type: {dispute.type} &middot; Age: 4h</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Side - Evidence Panel */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
            <div className="border-b py-3 px-4 bg-muted/20">
              <h3 className="text-xs font-bold">┌─ Evidence Panel</h3>
            </div>
            <div className="p-4 flex flex-col gap-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-lg border bg-muted/10 p-3 space-y-2">
                  <span className="text-xs font-bold text-foreground">Collector Records</span>
                  <div className="text-xs space-y-1">
                    <div>Collector: <span className="font-semibold">{dispute.collector?.first_name} {dispute.collector?.last_name}</span></div>
                    <div>Recorded: <span className="font-semibold">{dispute.actual_volume}L (Grade B)</span></div>
                    <div className="flex items-center gap-1 mt-1 text-primary cursor-pointer hover:underline">
                      <Camera className="h-3.5 w-3.5" /> Scale Photo
                    </div>
                    <div className="flex items-center gap-1 text-primary cursor-pointer hover:underline">
                      <MapPin className="h-3.5 w-3.5" /> GPS Coordinates: (13.06, 80.25)
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border bg-muted/10 p-3 space-y-2">
                  <span className="text-xs font-bold text-foreground">Donor Claim</span>
                  <div className="text-xs space-y-1">
                    <div>Donor: <span className="font-semibold">{dispute.donor?.first_name} {dispute.donor?.last_name}</span></div>
                    <div>Claimed: <span className="font-semibold">~{dispute.expected_volume}L</span></div>
                    <div className="text-muted-foreground italic mt-2">"I had ~55L ready in the scale tank, collector noted less volume."</div>
                  </div>
                </div>
              </div>

              {/* Warehouse scale details */}
              <div className="rounded-lg border bg-muted/15 p-3 space-y-1.5">
                <span className="text-xs font-bold text-foreground">Warehouse Scale Inbound</span>
                <div className="text-xs">
                  Inbound scale read-out: <span className="font-bold text-emerald-600">44.20 L</span> (perfectly matches collector's logged volume of {dispute.actual_volume}L).
                </div>
              </div>

              {/* Collector discrepancy history */}
              <div className="rounded-lg border bg-muted/15 p-3 space-y-1.5">
                <span className="text-xs font-bold text-foreground">Collector Audit History</span>
                <div className="text-xs">
                  Collector average weight discrepancy over past 30 days: <span className="font-semibold text-primary">+2.1%</span> (within normal deviation limits).
                </div>
              </div>
            </div>
          </div>

          {/* Dispute Audit Trail Timeline */}
          <div className="rounded-xl border bg-card shadow-sm p-4 flex flex-col gap-3">
            <h3 className="text-xs font-bold flex items-center gap-1.5">
              <History className="h-4 w-4 text-muted-foreground" /> Audit Trail Timeline
            </h3>
            <div className="border-l-2 border-border pl-4 ml-2 space-y-4 text-xs">
              <div className="relative">
                <span className="absolute -left-[22px] top-1.5 h-2 w-2 rounded-full bg-primary" />
                <div className="font-semibold">Dispute Auto-Opened</div>
                <div className="text-[10px] text-muted-foreground">4 hours ago &middot; System flag: Discrepancy &gt; 10%</div>
              </div>
              <div className="relative">
                <span className="absolute -left-[22px] top-1.5 h-2 w-2 rounded-full bg-slate-400" />
                <div className="font-semibold">Priya (Zone Manager) Assigned</div>
                <div className="text-[10px] text-muted-foreground">3.5 hours ago &middot; Auto-routing rule</div>
              </div>
              {dispute.status === "RESOLVED" && (
                <div className="relative">
                  <span className="absolute -left-[22px] top-1.5 h-2 w-2 rounded-full bg-emerald-500" />
                  <div className="font-semibold text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Resolved
                  </div>
                  <div className="text-[10px] text-muted-foreground">Just now</div>
                  <p className="mt-1 p-2 bg-emerald-50/40 dark:bg-emerald-950/10 border rounded text-[11px] font-medium italic">
                    Action: {dispute.resolution_action.replace("_", " ")} &middot; Note: "{dispute.resolution_note}"
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side - Actions Panel */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="rounded-xl border bg-card shadow-md">
            <div className="border-b py-3 px-4 bg-muted/20">
              <h3 className="text-xs font-bold">┌── Actions Panel</h3>
            </div>
            {dispute.status === "OPEN" ? (
              <form onSubmit={handleSubmit} className="p-4 flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-semibold text-muted-foreground">Select Resolution Action:</span>
                  {[
                    { val: "adjusted_payout", label: "Adjust Payout (enter corrected vol)" },
                    { val: "reversed_payout", label: "Reverse Payout + Credit Donor" },
                    { val: "warned_collector", label: "Warn Collector" },
                    { val: "suspended_collector", label: "Suspend Collector" },
                    { val: "dismissed", label: "Dismiss — No Action" },
                    { val: "escalated", label: "Escalate to Super Admin" },
                  ].map((act) => (
                    <label key={act.val} className="flex items-center gap-2 rounded-lg border p-2.5 bg-muted/10 hover:bg-muted/30 text-xs select-none cursor-pointer transition-all">
                      <input
                        type="radio"
                        name="resolutionAction"
                        value={act.val}
                        checked={selectedAction === act.val}
                        onChange={(e) => setSelectedAction(e.target.value)}
                        className="text-primary focus:ring-primary h-3.5 w-3.5"
                      />
                      <span className="font-medium">{act.label}</span>
                    </label>
                  ))}
                </div>

                {selectedAction === "adjusted_payout" && (
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-muted-foreground">Corrected Volume (Liters)</label>
                    <input
                      type="number"
                      value={correctedVol}
                      onChange={(e) => setCorrectedVol(parseFloat(e.target.value))}
                      className="rounded border py-2 px-3 text-xs bg-muted/40"
                    />
                  </div>
                )}

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-muted-foreground">Resolution Note (required)</label>
                  <textarea
                    rows={3}
                    placeholder="Provide details for resolution audit trail..."
                    value={resolutionNote}
                    onChange={(e) => setResolutionNote(e.target.value)}
                    className="rounded border py-2 px-3 text-xs bg-muted/40 resize-none"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/95 text-primary-foreground py-2.5 text-xs font-bold rounded-lg shadow-md transition-all mt-2"
                >
                  Submit Resolution
                </button>
              </form>
            ) : (
              <div className="p-6 text-center space-y-2">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h4 className="font-bold text-sm">Dispute Resolved</h4>
                <p className="text-xs text-muted-foreground">
                  This dispute has already been resolved and closed. An audit notification was automatically sent to both parties.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DisputeDetail;
