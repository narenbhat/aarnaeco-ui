import React, { useState } from "react";
import { useNavigate } from "react-router";
import { useGetPickupsQuery } from "../../../services/api/pickupApi";
import { Download, ArrowUpRight, Scale, CheckCircle2, AlertTriangle, Search } from "lucide-react";
import { formatDate } from "../../../lib/utils";

const InboundQueue: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  
  // Fetch pickup requests
  const { data: pickupsResponse, isLoading, refetch } = useGetPickupsQuery({});
  const pickups = pickupsResponse?.data || [];

  // Filter for requests that have been collected but not yet discharged (COMPLETED/Weighed in)
  const queueItems = pickups.filter(
    (p) => 
      (p.status === "COLLECTED" || p.status === "ASSIGNED" || p.status === "EN_ROUTE") && 
      !p.discharged
  );

  const filteredQueue = queueItems.filter(
    (p) =>
      p.donor?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.collector?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.oil_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Inbound Queue</h1>
          <p className="text-xs text-muted-foreground">
            Monitor incoming collector vehicles, verify expected capacities, and initiate spot checks.
          </p>
        </div>
        <button
          onClick={() => refetch()}
          className="rounded-xl border border-border bg-muted/30 px-3.5 py-2 text-xs font-bold text-foreground hover:bg-slate-800 transition-all"
        >
          Refresh Queue
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
          <p className="text-xs font-medium text-muted-foreground uppercase">Awaiting Weigh-In</p>
          <p className="text-3xl font-extrabold mt-1 text-primary">{queueItems.length}</p>
          <span className="text-[10px] text-muted-foreground">Active collector vehicles in transit/arrived</span>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
          <p className="text-xs font-medium text-muted-foreground uppercase">Expected Volume</p>
          <p className="text-3xl font-extrabold mt-1 text-emerald-500">
            {queueItems.reduce((acc, p) => acc + p.estimated_volume, 0).toLocaleString()} L
          </p>
          <span className="text-[10px] text-muted-foreground">Sum of collector-declared payloads</span>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
          <p className="text-xs font-medium text-muted-foreground uppercase">Average Discrepancy (30d)</p>
          <p className="text-3xl font-extrabold mt-1 text-amber-500">2.4%</p>
          <span className="text-[10px] text-emerald-500">Within ±5% target tolerance limit</span>
        </div>
      </div>

      {/* Queue List Table */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by collector, oil type, or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-muted/30 border border-border rounded-xl pl-9 pr-4 py-2 text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary transition-all"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex h-40 items-center justify-center">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : filteredQueue.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 border border-dashed border-border rounded-xl text-center bg-muted/5">
            <Scale className="h-10 w-10 text-slate-700 mb-2" />
            <p className="text-sm font-semibold">Inbound queue is empty</p>
            <p className="text-xs text-muted-foreground mt-1">
              No collector shipments are currently marked as collected/in-route.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground font-semibold uppercase text-[10px]">
                  <th className="py-3 px-4">Pickup ID</th>
                  <th className="py-3 px-4">Collector</th>
                  <th className="py-3 px-4">Expected (Declared)</th>
                  <th className="py-3 px-4">Oil Type</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredQueue.map((item) => (
                  <tr key={item.id} className="hover:bg-muted/20 transition-all">
                    <td className="py-3.5 px-4 font-mono text-[10px] text-muted-foreground">
                      {item.id.substring(0, 8)}...
                    </td>
                    <td className="py-3.5 px-4 font-medium">
                      {item.collector 
                        ? `${item.collector.first_name} ${item.collector.last_name}`
                        : "Unassigned / Donor Deposit"
                      }
                    </td>
                    <td className="py-3.5 px-4 font-bold text-foreground">
                      {item.estimated_volume} L
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="rounded-lg bg-muted/30 px-2 py-1 border border-border font-semibold text-foreground/80">
                        {item.oil_type}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        item.status === "COLLECTED"
                          ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                          : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                      }`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => navigate(`/inbound/weigh-in?pickupId=${item.id}`)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-[11px] font-bold text-primary-foreground shadow-sm hover:opacity-90 transition-all"
                      >
                        <Scale className="h-3.5 w-3.5" /> Process Weigh-In
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default InboundQueue;
