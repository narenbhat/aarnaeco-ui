import React, { useState } from "react";
import { useGetTanksQuery, useUpdateTankVolumeMutation } from "../../../services/api/tankApi";
import { useCreateAuctionLotMutation, useGetAuctionsQuery } from "../../../services/api/auctionApi";
import { Package, Plus, DollarSign, Calendar, Database, CheckCircle2, ArrowRight } from "lucide-react";
import { formatDate } from "../../../lib/utils";

const Lots: React.FC = () => {
  const { data: tanksResponse, refetch: refetchTanks } = useGetTanksQuery();
  const tanks = tanksResponse?.data || [];

  const { data: auctionsResponse, refetch: refetchLots } = useGetAuctionsQuery({});
  const lots = auctionsResponse?.data || [];

  const [createAuctionLot, { isLoading: isCreatingLot }] = useCreateAuctionLotMutation();
  const [updateTankVolume] = useUpdateTankVolumeMutation();

  // Form states
  const [batchNumber, setBatchNumber] = useState(`BATCH-${Math.floor(100 + Math.random() * 900)}`);
  const [selectedTankId, setSelectedTankId] = useState("");
  const [drainVolume, setDrainVolume] = useState<number | "">("");
  const [floorPrice, setFloorPrice] = useState<number | "">("");
  const [closesAt, setClosesAt] = useState("");

  const selectedTank = tanks.find((t) => t.id === selectedTankId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTankId || drainVolume === "" || floorPrice === "" || !closesAt) return;

    if (selectedTank && selectedTank.current_volume < Number(drainVolume)) {
      alert("Selected tank does not have enough volume to drain!");
      return;
    }

    try {
      // 1. Create Auction Lot
      await createAuctionLot({
        warehouse_id: selectedTank?.warehouse_id || "e0eebc99-9c0b-4ef8-bb6d-6bb9bd380a18",
        batch_number: batchNumber,
        grade: selectedTank?.grade || "GRADE_A",
        total_volume: Number(drainVolume),
        floor_price: Number(floorPrice),
        closes_at: new Date(closesAt).toISOString(),
      }).unwrap();

      // 2. Subtract from Tank Silo Capacity
      if (selectedTank) {
        const remainingVol = selectedTank.current_volume - Number(drainVolume);
        await updateTankVolume({
          id: selectedTankId,
          volume: remainingVol,
          temperature: selectedTank.temperature,
        }).unwrap();
      }

      alert(`Lot ${batchNumber} successfully built and registered! drained ${drainVolume}L from ${selectedTank?.name}.`);
      
      // Reset form
      setBatchNumber(`BATCH-${Math.floor(100 + Math.random() * 900)}`);
      setSelectedTankId("");
      setDrainVolume("");
      setFloorPrice("");
      setClosesAt("");
      
      refetchTanks();
      refetchLots();
    } catch (err) {
      console.error(err);
      alert("Error building auction lot.");
    }
  };

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Lot Builder</h1>
        <p className="text-xs text-muted-foreground">
          Aggregate certified bulk stocks into tradeable auction lots for buyers.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Form */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card p-5 shadow-sm space-y-4">
          <h2 className="text-sm font-bold tracking-tight flex items-center gap-2">
            <Package className="h-5 w-5 text-primary" /> Build New Batch Lot
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Batch Number */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground/80">Lot Batch Number</label>
                <input
                  type="text"
                  value={batchNumber}
                  onChange={(e) => setBatchNumber(e.target.value)}
                  required
                  placeholder="e.g. BATCH-047"
                  className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                />
              </div>

              {/* Source Tank */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground/80">Select Source Silo</label>
                <select
                  value={selectedTankId}
                  onChange={(e) => setSelectedTankId(e.target.value)}
                  required
                  className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                >
                  <option value="">-- Choose tank silo --</option>
                  {tanks.map((tank) => (
                    <option key={tank.id} value={tank.id}>
                      {tank.name} ({tank.grade.replace("GRADE_", "Grade ")}) - Available: {tank.current_volume}L
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {selectedTank && (
              <div className="rounded-xl border border-border bg-muted/10 p-3.5 flex justify-between items-center text-xs">
                <div>
                  <span className="text-muted-foreground font-semibold">Silo Grade:</span>
                  <p className="text-sm font-bold text-primary mt-0.5">{selectedTank.grade.replace("GRADE_", "Grade ")}</p>
                </div>
                <div className="text-right">
                  <span className="text-muted-foreground font-semibold">Available Stock:</span>
                  <p className="text-sm font-bold text-foreground mt-0.5">{selectedTank.current_volume.toLocaleString()} L</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Drain volume */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground/80">Drain Volume (Liters)</label>
                <input
                  type="number"
                  value={drainVolume}
                  onChange={(e) => setDrainVolume(e.target.value === "" ? "" : Number(e.target.value))}
                  required
                  placeholder="e.g. 5000"
                  className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                />
              </div>

              {/* Floor Price */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground/80">Floor Price (₹/L)</label>
                <input
                  type="number"
                  value={floorPrice}
                  onChange={(e) => setFloorPrice(e.target.value === "" ? "" : Number(e.target.value))}
                  required
                  placeholder="e.g. 52"
                  className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                />
              </div>

              {/* Closes At */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground/80">Bidding Close Date</label>
                <input
                  type="datetime-local"
                  value={closesAt}
                  onChange={(e) => setClosesAt(e.target.value)}
                  required
                  className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isCreatingLot || !selectedTankId || drainVolume === ""}
              className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:opacity-90 disabled:opacity-50 transition-all shadow-md"
            >
              {isCreatingLot ? "Compiling batch lot..." : "Confirm & Package Lot"}
            </button>
          </form>
        </div>

        {/* Right checklist */}
        <div className="rounded-xl border border-border bg-card p-4 shadow-sm space-y-3 text-xs h-fit">
          <h3 className="font-bold text-slate-200">Packaging Rules</h3>
          <ul className="list-disc pl-4 space-y-1.5 text-muted-foreground text-[11px]">
            <li>Aggregated lots must contain homogeneous grades of oil.</li>
            <li>Draining volume from a silo decrements its capacity immediately to prevent double dispatches.</li>
          </ul>
        </div>
      </div>

      {/* Lot Inventory list */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
        <h2 className="text-sm font-bold tracking-tight mb-4">Packaged Trade Lots</h2>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border text-muted-foreground font-semibold uppercase text-[10px]">
                <th className="py-3 px-4">Batch Number</th>
                <th className="py-3 px-4">Grade</th>
                <th className="py-3 px-4 text-right">Total Volume</th>
                <th className="py-3 px-4 text-right">Floor Price</th>
                <th className="py-3 px-4">Bidding Closes</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {lots.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-muted-foreground">
                    No packaged trade lots registered.
                  </td>
                </tr>
              ) : (
                lots.map((lot) => (
                  <tr key={lot.id} className="hover:bg-muted/5">
                    <td className="py-3 px-4 font-mono font-bold text-foreground/80">{lot.batch_number}</td>
                    <td className="py-3 px-4">
                      <span className="rounded bg-muted/30 px-2 py-0.5 border border-border text-[10px] font-semibold text-muted-foreground">
                        {lot.grade.replace("GRADE_", "Grade ")}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-semibold">{lot.total_volume.toLocaleString()} L</td>
                    <td className="py-3 px-4 text-right font-bold text-primary">₹{lot.floor_price}/L</td>
                    <td className="py-3 px-4 text-muted-foreground">{formatDate(lot.closes_at)}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold ${
                        lot.status === "ACTIVE" || lot.status === "DRAFT"
                          ? "bg-blue-500/10 text-blue-500 border border-blue-500/20"
                          : "bg-muted/30 text-muted-foreground border border-border"
                      }`}>
                        {lot.status}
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

export default Lots;
