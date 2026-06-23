import React, { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../../app/store";
import { useGetZoneDisputesQuery, useGetZoneConfigQuery } from "../../../services/api/zoneApi";
import { Link } from "react-router";
import { Search, AlertTriangle, Scale, Clock, CheckCircle } from "lucide-react";
import { formatDate } from "../../../lib/utils";

const Disputes: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const userRoles = user?.roles || [];
  const isSuperAdmin = userRoles.includes("SUPER_ADMIN");

  const [selectedZoneId, setSelectedZoneId] = useState<string>("");
  const { data: configsData } = useGetZoneConfigQuery();
  const zones = configsData?.data || [];

  const { data: disputesData, isLoading } = useGetZoneDisputesQuery(
    isSuperAdmin && selectedZoneId ? { zone_id: selectedZoneId } : undefined
  );
  const [searchQuery, setSearchQuery] = useState("");

  const disputes = disputesData?.data || [];

  const filteredDisputes = disputes.filter((d) => {
    const donorName = `${d.donor?.first_name || ""} ${d.donor?.last_name || ""}`.toLowerCase();
    const collectorName = `${d.collector?.first_name || ""} ${d.collector?.last_name || ""}`.toLowerCase();
    return (
      donorName.includes(searchQuery.toLowerCase()) ||
      collectorName.includes(searchQuery.toLowerCase()) ||
      d.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.status.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Disputes Mediation Center</h1>
          <p className="text-xs text-muted-foreground">Resolve volume discrepancies, quality reports, and transactional audit disputes.</p>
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
        </div>
      </div>

      {/* Filters */}
      <div className="flex bg-card border rounded-xl p-4 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search disputes by donor, collector, type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg bg-muted/40 border py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      {/* List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {isLoading ? (
          <div className="col-span-2 py-8 text-center text-xs text-muted-foreground">
            <div className="flex justify-center items-center gap-2">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" /> Loading disputes...
            </div>
          </div>
        ) : filteredDisputes.length === 0 ? (
          <div className="col-span-2 py-8 text-center text-xs text-muted-foreground">No disputes found.</div>
        ) : (
          filteredDisputes.map((d) => (
            <div key={d.id} className="rounded-xl border bg-card p-4 shadow-sm flex flex-col gap-3 hover:shadow-md transition-all">
              <div className="flex justify-between items-center border-b pb-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-foreground">Dispute #{d.id.slice(0, 8)}</span>
                  <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-[9px] font-bold ${
                    d.severity === "HIGH" ? "bg-red-500/10 text-red-600" : "bg-amber-500/10 text-amber-600"
                  }`}>
                    {d.severity}
                  </span>
                </div>
                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  d.status === "OPEN" ? "bg-blue-500/10 text-blue-600" : "bg-emerald-500/10 text-emerald-600"
                }`}>
                  {d.status}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>Donor: <span className="font-semibold">{d.donor?.first_name} {d.donor?.last_name}</span></div>
                <div>Collector: <span className="font-semibold">{d.collector?.first_name} {d.collector?.last_name}</span></div>
                <div>Claimed: <span className="font-semibold">{d.expected_volume}L</span></div>
                <div>Actual Logged: <span className="font-semibold">{d.actual_volume}L</span></div>
                <div className="col-span-2 text-[10px] text-red-500 font-semibold">
                  Discrepancy: {d.discrepancy}L
                </div>
              </div>
              <div className="border-t pt-2 flex justify-between items-center text-[10px] text-muted-foreground">
                <span>Opened: {formatDate(d.created_at)}</span>
                <Link
                  to={`/zone/disputes/${d.id}`}
                  className="rounded bg-primary text-primary-foreground hover:opacity-90 px-3 py-1.5 text-[10px] font-bold transition-all shadow-sm"
                >
                  Mediate dispute
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Disputes;
