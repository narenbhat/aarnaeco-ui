import React, { useState } from "react";
import { useParams, Link } from "react-router";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  MessageSquare,
  Send,
  Scale,
  Camera,
  Shield,
  Clock,
  MapPin,
  RefreshCw,
} from "lucide-react";
import { useGetPickupByIdQuery, useUpdatePickupStatusMutation } from "../../../services/api/pickupApi";

const DisputeDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data: response, isLoading, refetch } = useGetPickupByIdQuery(id || "");
  const [updatePickupStatus, { isLoading: isUpdating }] = useUpdatePickupStatusMutation();
  const [newMessage, setNewMessage] = useState("");

  const req = response?.data;

  // Local comments array starting with some initial template messages
  const [messages, setMessages] = useState([
    { sender: "System", text: "Dispute case opened. SLA response window set to 72 hours.", time: "System Log", system: true },
    { sender: "Zone Manager (Priya)", text: "Hello. I am the auditor assigned to this volume dispute. I will review the scale photographs shortly.", time: "Auditor", system: false },
  ]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const msg = {
      sender: "Green Grid Grill (You)",
      text: newMessage,
      time: "Just now",
      system: false,
    };

    setMessages([...messages, msg]);
    setNewMessage("");
  };

  const handleResolveDispute = async () => {
    if (!id) return;
    try {
      await updatePickupStatus({ id, status: "COMPLETED" }).unwrap();
      alert("Dispute marked as resolved. Lot payout cleared.");
      refetch();
    } catch (err) {
      console.error("Failed to resolve dispute:", err);
      alert("Failed to update dispute status.");
    }
  };

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Breadcrumb Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Link
            to="/donor/requests"
            className="rounded-lg border bg-background p-2 text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-all cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
              Dispute Case Details{" "}
              <span className="rounded bg-red-500/10 px-2 py-0.5 text-[10px] font-bold text-red-500">
                {req?.status === "DISPUTED" ? "Under Investigation" : req?.status || "Audit Open"}
              </span>
            </h1>
            <p className="text-xs text-muted-foreground">Audit ID: {id}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          className="flex items-center gap-1.5 rounded-lg border bg-card px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground shadow-sm transition-all"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh Status
        </button>
      </div>

      {isLoading ? (
        <div className="flex h-48 items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      ) : !req ? (
        <div className="flex h-48 items-center justify-center text-xs text-muted-foreground">
          Record not found. Ensure this is a valid collection request UUID.
        </div>
      ) : (
        /* Main Grid: Details vs Timeline */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Dispute Summary Details */}
          <div className="lg:col-span-2 flex flex-col gap-5">
            {/* Dispute Context */}
            <div className="rounded-xl border bg-card p-4 shadow-sm space-y-4">
              <h2 className="text-sm font-bold flex items-center gap-1.5 border-b pb-2 text-foreground">
                <AlertTriangle className="h-4 w-4 text-red-500" /> Case Summary
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div className="space-y-0.5">
                  <span className="text-muted-foreground">Expected Volume:</span>
                  <p className="text-sm font-bold text-foreground">{req.estimated_volume} L</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-muted-foreground">Logged Volume:</span>
                  <p className="text-sm font-bold text-red-400">{req.actual_volume || 0} L</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-muted-foreground">Discrepancy:</span>
                  <p className="text-sm font-bold text-red-500">
                    {req.actual_volume ? `${(req.estimated_volume - req.actual_volume).toFixed(1)} L` : "Pending audit"}
                  </p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-muted-foreground">SLA Status:</span>
                  <p className="text-sm font-semibold text-amber-500">Response active &middot; 48h</p>
                </div>
              </div>

              <div className="rounded-lg bg-muted/20 border p-3 text-xs text-slate-300">
                <p className="font-semibold text-foreground mb-1">Dispute Reason:</p>
                <p className="leading-relaxed">
                  Discrepancy reported between estimated volume ({req.estimated_volume}L) and collector's measured volume ({req.actual_volume || 0}L). Testing parameters recorded at collection: FFA {req.ffa || "N/A"}%, Moisture {req.moisture || "N/A"}%.
                </p>
              </div>
            </div>

            {/* Scale photo comparison */}
            <div className="rounded-xl border bg-card p-4 shadow-sm space-y-3">
              <h2 className="text-sm font-bold flex items-center gap-1.5 text-foreground">
                <Scale className="h-4 w-4 text-primary" /> Visual Inspection Audit
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-lg border bg-muted/40 p-4 text-center h-44 flex flex-col items-center justify-center gap-2 text-muted-foreground text-xs">
                  {req.photo_scale_url ? (
                    <img src={req.photo_scale_url} alt="Weighing scale load" className="rounded-lg object-cover h-full w-full" />
                  ) : (
                    <>
                      <Camera className="h-8 w-8 text-slate-500" />
                      <span className="font-semibold">Collector Weighing Scale Photo</span>
                      <span className="text-[10px]">No photo submitted by field agent</span>
                    </>
                  )}
                </div>
                <div className="rounded-lg border bg-muted/40 p-4 text-center h-44 flex flex-col items-center justify-center gap-2 text-muted-foreground text-xs">
                  {req.photo_oil_url ? (
                    <img src={req.photo_oil_url} alt="Oil test load" className="rounded-lg object-cover h-full w-full" />
                  ) : (
                    <>
                      <Camera className="h-8 w-8 text-slate-500" />
                      <span className="font-semibold">UCO Quality Specimen Photo</span>
                      <span className="text-[10px]">No photo submitted by field agent</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Dispute Comment Chat Box */}
            <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col gap-4">
              <h2 className="text-sm font-bold flex items-center gap-1.5 text-foreground">
                <MessageSquare className="h-4 w-4 text-primary" /> Audit Case Communications
              </h2>
              <div className="flex flex-col gap-3 max-h-64 overflow-y-auto pr-1">
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl p-3 max-w-[85%] text-xs ${
                      msg.system
                        ? "bg-slate-800/40 text-slate-400 self-center text-center w-full max-w-full font-mono text-[10px] border border-slate-800"
                        : msg.sender.includes("You")
                        ? "bg-primary text-primary-foreground self-end font-medium"
                        : "bg-muted/40 text-slate-300 self-start border"
                    }`}
                  >
                    {!msg.system && <p className="font-bold text-[10px] opacity-75 mb-1">{msg.sender}</p>}
                    <p className="leading-relaxed">{msg.text}</p>
                    <span className="block text-[8px] text-right mt-1 opacity-60 font-mono">{msg.time}</span>
                  </div>
                ))}
              </div>

              {/* Input form */}
              <form onSubmit={handleSendMessage} className="flex gap-2 border-t pt-3">
                <input
                  type="text"
                  placeholder="Post reply or appeal details for Zone Manager..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="flex-1 rounded-lg border bg-background px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-white"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-primary hover:opacity-95 text-white font-bold px-3 py-2 transition-all cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>

          {/* Dispute Resolution Timeline Sidebar */}
          <div className="rounded-xl border bg-card p-4 shadow-sm space-y-4 flex flex-col h-max">
            <div>
              <h2 className="text-sm font-bold tracking-tight">Resolution Progress</h2>
              <p className="text-[10px] text-muted-foreground">System timeline details regarding this case.</p>
            </div>

            <div className="flex flex-col gap-6 relative pl-4 border-l border-border/60 text-xs">
              <div className="relative space-y-1">
                <div className="absolute -left-[22px] top-1.5 h-3 w-3 rounded-full border-2 bg-primary border-primary" />
                <div className="flex justify-between items-center font-bold">
                  <span className="text-foreground">Disputed State</span>
                  <span className="text-[9px] text-muted-foreground font-mono">Step 1</span>
                </div>
                <p className="text-[10px] text-muted-foreground leading-normal">
                  Discrepancy logged. Collector notified.
                </p>
              </div>

              <div className="relative space-y-1">
                <div className="absolute -left-[22px] top-1.5 h-3 w-3 rounded-full border-2 bg-card border-border" />
                <div className="flex justify-between items-center font-bold">
                  <span className="text-muted-foreground">Zone Manager Mediation</span>
                  <span className="text-[9px] text-muted-foreground font-mono">Step 2</span>
                </div>
                <p className="text-[10px] text-muted-foreground leading-normal">
                  Regional coordinator checks scale logs calibration context.
                </p>
              </div>
            </div>

            {req.status === "DISPUTED" && (
              <button
                type="button"
                onClick={handleResolveDispute}
                disabled={isUpdating}
                className="w-full rounded-xl bg-emerald-500 hover:opacity-95 text-white font-bold py-2 text-xs transition-all cursor-pointer shadow-md mt-4 text-center"
              >
                Accept Logged Volume & Close Dispute
              </button>
            )}

            <div className="border-t pt-4 space-y-2 mt-auto text-xs text-slate-300">
              <h3 className="font-bold flex items-center gap-1.5 text-foreground">
                <Shield className="h-4 w-4 text-primary" /> Dispute Policy
              </h3>
              <p className="text-[10px] text-muted-foreground leading-relaxed">
                If the dispute decision does not resolve the issue, you can submit a formal secondary appeal within 7 days of the case closing date.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DisputeDetail;
