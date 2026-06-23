import React, { useState } from "react";
import { useGetTanksQuery } from "../../../services/api/tankApi";
import { useSubmitReconciliationMutation, useListReconciliationsQuery } from "../../../services/api/warehouseApi";
import { FileSpreadsheet, AlertTriangle, CheckCircle, Database, Search } from "lucide-react";
import { formatDate } from "../../../lib/utils";

const Reconciliation: React.FC = () => {
  const { data: tanksResponse, refetch: refetchTanks } = useGetTanksQuery();
  const tanks = tanksResponse?.data || [];

  const [submitReconciliation, { isLoading: isSubmitting }] = useSubmitReconciliationMutation();
  const { data: reconciliationsResponse, refetch: refetchHistory } = useListReconciliationsQuery();
  const history = reconciliationsResponse?.data || [];

  const [physicalReadings, setPhysicalReadings] = useState<Record<string, number | "">>({});
  const [searchTerm, setSearchTerm] = useState("");

  const handleReadingChange = (tankId: string, val: string) => {
    setPhysicalReadings((prev) => ({
      ...prev,
      [tankId]: val === "" ? "" : Number(val),
    }));
  };

  const handleSubmitRecon = async (tankId: string, systemVolume: number) => {
    const reading = physicalReadings[tankId];
    if (reading === undefined || reading === "") {
      alert("Please enter a valid physical tape measurement first.");
      return;
    }

    try {
      await submitReconciliation({
        tank_id: tankId,
        physical_volume: Number(reading),
      }).unwrap();

      alert("Reconciliation submitted successfully!");
      setPhysicalReadings((prev) => ({ ...prev, [tankId]: "" }));
      refetchTanks();
      refetchHistory();
    } catch (err: any) {
      console.error("Failed to submit reconciliation:", err);
      alert("Error submitting reconciliation: " + (err?.data?.message || err.message));
    }
  };

  const filteredHistory = history.filter(
    (h) => h.tank_id.toLowerCase().includes(searchTerm.toLowerCase()) || h.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Stock Reconciliation Sheet</h1>
        <p className="text-xs text-muted-foreground">
          Log manual tape readouts, calculate real-time inventory variances, and record auditing logs.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Tape Readout Table */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card p-4 shadow-sm space-y-4">
          <h2 className="text-sm font-bold tracking-tight">Active Tanks & Tape Readouts</h2>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground font-semibold uppercase text-[10px]">
                  <th className="py-3 px-4">Tank ID</th>
                  <th className="py-3 px-4">Grade</th>
                  <th className="py-3 px-4 text-right">System Vol</th>
                  <th className="py-3 px-4">Physical Tape Reading (L)</th>
                  <th className="py-3 px-4 text-right">Variance</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {tanks.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-muted-foreground">
                      No active silos or tanks found.
                    </td>
                  </tr>
                ) : (
                  tanks.map((tank) => {
                    const physicalVal = physicalReadings[tank.id];
                    const physicalNum = typeof physicalVal === "number" ? physicalVal : tank.current_volume;
                    const varianceLiters = physicalNum - tank.current_volume;
                    const variancePct = tank.current_volume > 0 ? (varianceLiters / tank.current_volume) * 100 : 0;
                    const hasDiscrepancy = Math.abs(variancePct) > 1.0;

                    return (
                      <tr key={tank.id} className="hover:bg-muted/5">
                        <td className="py-3.5 px-4 font-bold text-foreground/80">{tank.name}</td>
                        <td className="py-3.5 px-4">
                          <span className="rounded bg-muted/30 px-2 py-0.5 border border-border text-[10px] font-semibold text-muted-foreground">
                            {tank.grade.replace("GRADE_", "Grade ")}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right font-semibold text-muted-foreground">
                          {tank.current_volume.toLocaleString()} L
                        </td>
                        <td className="py-3.5 px-4">
                          <input
                            type="number"
                            value={physicalVal ?? ""}
                            onChange={(e) => handleReadingChange(tank.id, e.target.value)}
                            placeholder="Tape readout Liters..."
                            className="bg-muted/30 border border-border rounded-lg px-2.5 py-1 w-32 focus:outline-none focus:border-primary text-xs"
                          />
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {physicalVal !== undefined && physicalVal !== "" ? (
                            <span className={`font-bold ${hasDiscrepancy ? "text-amber-500 animate-pulse" : "text-emerald-500"}`}>
                              {varianceLiters > 0 ? "+" : ""}{varianceLiters.toFixed(1)} L ({variancePct.toFixed(2)}%)
                            </span>
                          ) : (
                            <span className="text-slate-600">-</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => handleSubmitRecon(tank.id, tank.current_volume)}
                            disabled={isSubmitting || physicalVal === undefined || physicalVal === ""}
                            className="rounded-lg bg-primary px-3 py-1.5 font-bold text-[11px] text-primary-foreground hover:opacity-90 disabled:opacity-40 transition-all"
                          >
                            Submit
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Info Checklist */}
        <div className="rounded-xl border border-border bg-card p-4 shadow-sm space-y-3 text-xs">
          <h3 className="font-bold text-slate-200 flex items-center gap-1.5">
            <AlertTriangle className="h-4.5 w-4.5 text-amber-500" /> Reconciliation Rules
          </h3>
          <ul className="list-disc pl-4 space-y-2 text-muted-foreground text-[11px]">
            <li>Weekly physical stock tape auditing is required for security and environmental certification compliance.</li>
            <li>If physical capacity differs from system volume by **&gt; 1%**, the transaction logs as `DISCREPANCY_FLAGGED` and fires a compliance alarm.</li>
          </ul>
        </div>
      </div>

      {/* Audit History Log */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
        <h2 className="text-sm font-bold tracking-tight mb-4">Historical Reconciliation Sheets</h2>
        <div className="relative max-w-md mb-4">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search audit history..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-muted/30 border border-border rounded-xl pl-9 pr-4 py-2 text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary transition-all"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border text-muted-foreground font-semibold uppercase text-[10px]">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Tank ID</th>
                <th className="py-3 px-4 text-right">System Vol</th>
                <th className="py-3 px-4 text-right">Physical Vol</th>
                <th className="py-3 px-4 text-right">Variance</th>
                <th className="py-3 px-4 text-right">Variance Pct</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-muted-foreground">
                    No historical reconciliation audits recorded.
                  </td>
                </tr>
              ) : (
                filteredHistory.map((h) => (
                  <tr key={h.id} className="hover:bg-muted/5">
                    <td className="py-3 px-4 text-muted-foreground">{formatDate(h.created_at)}</td>
                    <td className="py-3 px-4 font-mono text-[10px] text-foreground/80">{h.tank_id.substring(0, 8)}...</td>
                    <td className="py-3 px-4 text-right">{h.system_volume.toLocaleString()} L</td>
                    <td className="py-3 px-4 text-right font-bold">{h.physical_volume.toLocaleString()} L</td>
                    <td className="py-3 px-4 text-right font-semibold text-foreground/80">
                      {h.variance_liters > 0 ? "+" : ""}{h.variance_liters.toFixed(1)} L
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-foreground/80">{h.variance_pct.toFixed(2)}%</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold ${
                        h.status === "WITHIN_TOLERANCE"
                          ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                          : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                      }`}>
                        {h.status.replace("_", " ")}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reconciliation;
