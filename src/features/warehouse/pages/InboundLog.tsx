import React, { useState } from "react";
import { useGetPickupsQuery } from "../../../services/api/pickupApi";
import { Download, Search, CheckCircle2, AlertCircle, FileSpreadsheet, Eye } from "lucide-react";
import { formatDate } from "../../../lib/utils";

const InboundLog: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  
  // Fetch pickup requests
  const { data: pickupsResponse, isLoading } = useGetPickupsQuery({});
  const pickups = pickupsResponse?.data || [];

  // Filter for completed/discharged requests
  const logItems = pickups.filter((p) => p.status === "COMPLETED" || p.discharged);

  const filteredLogs = logItems.filter(
    (p) =>
      p.donor?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.collector?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Inbound Log</h1>
          <p className="text-xs text-muted-foreground">
            Complete historical audit trail of all discharged oil payloads, QA scores, and silo targets.
          </p>
        </div>
      </div>

      {/* Main Table Panel */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
        <div className="relative max-w-md mb-4">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by ID, collector, or donor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-muted/30 border border-border rounded-xl pl-9 pr-4 py-2 text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary transition-all"
          />
        </div>

        {isLoading ? (
          <div className="flex h-40 items-center justify-center">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 border border-dashed border-border rounded-xl text-center bg-muted/5">
            <FileSpreadsheet className="h-10 w-10 text-slate-700 mb-2" />
            <p className="text-sm font-semibold">No weigh-in logs found</p>
            <p className="text-xs text-muted-foreground mt-1">
              Verify if weigh-ins have been submitted for collector shifts.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground font-semibold uppercase text-[10px]">
                  <th className="py-3 px-4">Receipt ID</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Collector</th>
                  <th className="py-3 px-4">Declared</th>
                  <th className="py-3 px-4">Scale Readout</th>
                  <th className="py-3 px-4">QA Spotcheck</th>
                  <th className="py-3 px-4">Silo Target</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredLogs.map((item) => {
                  const variancePct = item.actual_volume && item.estimated_volume
                    ? (Math.abs(item.actual_volume - item.estimated_volume) / item.estimated_volume) * 100
                    : 0;
                  const isFlagged = variancePct > 5.0;

                  return (
                    <tr key={item.id} className="hover:bg-muted/20 transition-all">
                      <td className="py-3.5 px-4 font-mono text-[10px] text-muted-foreground">
                        {item.id.substring(0, 8)}...
                      </td>
                      <td className="py-3.5 px-4 text-foreground/80">
                        {formatDate(item.updated_at || item.created_at)}
                      </td>
                      <td className="py-3.5 px-4 font-medium">
                        {item.collector 
                          ? `${item.collector.first_name} ${item.collector.last_name}`
                          : "Donor Direct Deposit"
                        }
                      </td>
                      <td className="py-3.5 px-4 text-muted-foreground">{item.estimated_volume} L</td>
                      <td className="py-3.5 px-4 font-bold text-foreground">
                        {item.actual_volume || item.estimated_volume} L
                      </td>
                      <td className="py-3.5 px-4">
                        {item.ffa ? (
                          <span className="rounded bg-purple-500/10 px-1.5 py-0.5 text-[10px] text-purple-400 border border-purple-500/20 font-mono">
                            {item.ffa}% FFA &middot; {item.moisture}% M
                          </span>
                        ) : (
                          <span className="text-slate-600">-</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-foreground/80">
                        {item.grade ? `${item.grade.replace("GRADE_", "Silo ")}` : "Silo T-01"}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold ${
                          isFlagged
                            ? "bg-red-500/10 text-red-500 border border-red-500/20"
                            : "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                        }`}>
                          {isFlagged ? "FLAGGED" : "ACCEPTED"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default InboundLog;
