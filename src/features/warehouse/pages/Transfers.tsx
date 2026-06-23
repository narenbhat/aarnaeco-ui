import React, { useState } from "react";
import { useGetTanksQuery, useUpdateTankVolumeMutation } from "../../../services/api/tankApi";
import { useSubmitTransferMutation, useListTransfersQuery } from "../../../services/api/warehouseApi";
import { ArrowLeftRight, Truck, Database, CheckCircle2, Search } from "lucide-react";
import { formatDate } from "../../../lib/utils";

const Transfers: React.FC = () => {
  const { data: tanksResponse, refetch: refetchTanks } = useGetTanksQuery();
  const tanks = tanksResponse?.data || [];

  const [submitTransfer, { isLoading: isSubmitting }] = useSubmitTransferMutation();
  const { data: transfersResponse, refetch: refetchHistory } = useListTransfersQuery();
  const transfers = transfersResponse?.data || [];

  // Form states
  const [sourceTankId, setSourceTankId] = useState("");
  const [destTankId, setDestTankId] = useState("");
  const [volumeLiters, setVolumeLiters] = useState<number | "">("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [driverName, setDriverName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const sourceTank = tanks.find((t) => t.id === sourceTankId);
  const destTank = tanks.find((t) => t.id === destTankId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceTankId || !destTankId || volumeLiters === "" || !vehicleNumber || !driverName) return;

    if (sourceTankId === destTankId) {
      alert("Source and Destination tanks cannot be the same!");
      return;
    }

    if (sourceTank && sourceTank.current_volume < Number(volumeLiters)) {
      alert("Source silo does not have enough oil to transfer!");
      return;
    }

    if (destTank && destTank.capacity - destTank.current_volume < Number(volumeLiters)) {
      alert("Destination silo does not have enough capacity to hold this volume!");
      return;
    }

    try {
      await submitTransfer({
        source_tank_id: sourceTankId,
        dest_tank_id: destTankId,
        volume_liters: Number(volumeLiters),
        vehicle_number: vehicleNumber,
        driver_name: driverName,
        status: "COMPLETED",
      }).unwrap();

      // Update source and destination tank volumes in client query cache
      if (sourceTank && destTank) {
        await updateTankVolume({
          id: sourceTankId,
          volume: sourceTank.current_volume - Number(volumeLiters),
          temperature: sourceTank.temperature,
        }).unwrap();

        await updateTankVolume({
          id: destTankId,
          volume: destTank.current_volume + Number(volumeLiters),
          temperature: destTank.temperature,
        }).unwrap();
      }

      alert("Inter-warehouse transfer logged successfully!");
      setSourceTankId("");
      setDestTankId("");
      setVolumeLiters("");
      setVehicleNumber("");
      setDriverName("");
      refetchTanks();
      refetchHistory();
    } catch (err) {
      console.error(err);
      alert("Error submitting stock transfer.");
    }
  };

  const getTankName = (id: string) => {
    const t = tanks.find((tk) => tk.id === id);
    return t ? t.name : id.substring(0, 8);
  };

  const filteredTransfers = transfers.filter(
    (tr) =>
      tr.driver_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tr.vehicle_number.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const [updateTankVolume] = useUpdateTankVolumeMutation();

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Silo Stock Transfers</h1>
        <p className="text-xs text-muted-foreground">
          Log inter-warehouse transfer transport vehicles, track pipeline stock movements, and adjust storage capacities.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Form */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card p-5 shadow-sm space-y-4">
          <h2 className="text-sm font-bold tracking-tight flex items-center gap-2">
            <ArrowLeftRight className="h-5 w-5 text-primary" /> Log Inter-Silo Transfer
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Source Tank */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground/80">Source Tank Silo</label>
                <select
                  value={sourceTankId}
                  onChange={(e) => setSourceTankId(e.target.value)}
                  required
                  className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                >
                  <option value="">-- Select source silo --</option>
                  {tanks.map((tank) => (
                    <option key={tank.id} value={tank.id}>
                      {tank.name} (Available: {tank.current_volume}L)
                    </option>
                  ))}
                </select>
              </div>

              {/* Destination Tank */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground/80">Destination Tank Silo</label>
                <select
                  value={destTankId}
                  onChange={(e) => setDestTankId(e.target.value)}
                  required
                  className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                >
                  <option value="">-- Select destination silo --</option>
                  {tanks.map((tank) => (
                    <option key={tank.id} value={tank.id}>
                      {tank.name} (Free Space: {tank.capacity - tank.current_volume}L)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Volume */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground/80">Volume (Liters)</label>
                <input
                  type="number"
                  value={volumeLiters}
                  onChange={(e) => setVolumeLiters(e.target.value === "" ? "" : Number(e.target.value))}
                  required
                  placeholder="e.g. 2000"
                  className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-primary"
                />
              </div>

              {/* Vehicle Number */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground/80">Transfer Vehicle Plate</label>
                <input
                  type="text"
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value)}
                  required
                  placeholder="e.g. TN-09-BZ-9482"
                  className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-primary"
                />
              </div>

              {/* Driver Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground/80">Driver / Operator Name</label>
                <input
                  type="text"
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  required
                  placeholder="e.g. Anand R."
                  className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:opacity-90 disabled:opacity-50 transition-all shadow-md"
            >
              {isSubmitting ? "Submitting stock transfer..." : "Confirm & Transfer Stock"}
            </button>
          </form>
        </div>

        {/* Right Info Checklist */}
        <div className="rounded-xl border border-border bg-card p-4 shadow-sm space-y-3 text-xs h-fit">
          <h3 className="font-bold text-slate-200">Transfer Guidelines</h3>
          <ul className="list-disc pl-4 space-y-1.5 text-muted-foreground text-[11px]">
            <li>Pipeline or vehicular transfers must be validated at both ends.</li>
            <li>Silo parameters (temperature and cleanliness logs) are tracked continuously.</li>
          </ul>
        </div>
      </div>

      {/* History table */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
        <h2 className="text-sm font-bold tracking-tight mb-4">Transfer Audit Logs</h2>
        
        <div className="relative max-w-md mb-4">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search transfer history..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-muted/30 border border-border rounded-xl pl-9 pr-4 py-2 text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary transition-all"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border text-muted-foreground font-semibold uppercase text-[10px]">
                <th className="py-3 px-4">Transfer Date</th>
                <th className="py-3 px-4">Source Tank</th>
                <th className="py-3 px-4">Destination Tank</th>
                <th className="py-3 px-4 text-right">Volume</th>
                <th className="py-3 px-4">Driver</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredTransfers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-muted-foreground">
                    No historical transfer logs recorded.
                  </td>
                </tr>
              ) : (
                filteredTransfers.map((tr) => (
                  <tr key={tr.id} className="hover:bg-muted/5">
                    <td className="py-3 px-4 text-muted-foreground">{formatDate(tr.created_at)}</td>
                    <td className="py-3 px-4 font-semibold text-foreground/80">{getTankName(tr.source_tank_id)}</td>
                    <td className="py-3 px-4 font-semibold text-foreground/80">{getTankName(tr.dest_tank_id)}</td>
                    <td className="py-3 px-4 text-right font-bold text-primary">{tr.volume_liters.toLocaleString()} L</td>
                    <td className="py-3 px-4 text-foreground/80">
                      <span className="block">{tr.driver_name}</span>
                      <span className="text-[10px] text-muted-foreground">{tr.vehicle_number}</span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                        {tr.status}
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

export default Transfers;
