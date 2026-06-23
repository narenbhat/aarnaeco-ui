import React, { useState } from "react";
import {
  useGetTanksQuery,
  useCreateTankMutation,
  useUpdateTankVolumeMutation,
  useCleanTankMutation,
} from "../../../services/api/tankApi";
import {
  Plus,
  Database,
  Thermometer,
  Sparkles,
  Droplets,
  Calendar,
  AlertCircle,
  Activity,
  ArrowUpRight,
  TrendingDown,
} from "lucide-react";
import { LogoSpinner } from "../../../components/common/LogoSpinner";

const TankDashboard: React.FC = () => {
  const { data: tanksResponse, isLoading, refetch } = useGetTanksQuery();
  const tanks = tanksResponse?.data || [];

  // Mutations
  const [createTank] = useCreateTankMutation();
  const [updateTankVolume] = useUpdateTankVolumeMutation();
  const [cleanTank] = useCleanTankMutation();

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  
  const [selectedTankId, setSelectedTankId] = useState<string | null>(null);

  // New Tank Form state
  const [newTank, setNewTank] = useState({
    warehouse_id: "e0eebc99-9c0b-4ef8-bb6d-6bb9bd380a18", // mock warehouse ID
    name: "Main Storage Tank A",
    grade: "GRADE_A",
    capacity: 5000,
  });

  // Update Tank Form state
  const [updateData, setUpdateData] = useState({
    volume: 1000,
    temperature: 25.5,
  });

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createTank({
        warehouse_id: newTank.warehouse_id,
        name: newTank.name,
        grade: newTank.grade,
        capacity: Number(newTank.capacity),
      }).unwrap();
      setIsCreateModalOpen(false);
      refetch();
    } catch (err) {
      console.error("Failed to create tank:", err);
    }
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTankId) return;
    try {
      await updateTankVolume({
        id: selectedTankId,
        volume: Number(updateData.volume),
        temperature: Number(updateData.temperature),
      }).unwrap();
      setIsUpdateModalOpen(false);
      refetch();
    } catch (err) {
      console.error("Failed to update tank volume:", err);
    }
  };

  const handleCleanClick = async (id: string) => {
    if (!window.confirm("Are you sure you want to clean this storage tank? This resets volume to 0.")) return;
    try {
      await cleanTank(id).unwrap();
      refetch();
    } catch (err) {
      console.error("Failed to clean tank:", err);
    }
  };

  const getCapacityColor = (percentage: number) => {
    if (percentage > 90) return "bg-red-500 shadow-md shadow-red-500/20";
    if (percentage > 75) return "bg-amber-500 shadow-md shadow-amber-500/20";
    return "bg-primary shadow-md shadow-primary/20";
  };

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tank Inventory</h1>
          <p className="text-xs text-muted-foreground">Monitor bulk oil storage silos, temperatures, and capacities.</p>
        </div>
        
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground shadow-md shadow-primary/20 hover:opacity-90 transition-all cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Silo/Tank
        </button>
      </div>

      {/* Main Tanks Dashboard Cards */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <LogoSpinner size={40} />
        </div>
      ) : tanks.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 border rounded-2xl bg-card p-6 text-center">
          <Database className="h-12 w-12 text-muted-foreground/40 mb-3" />
          <h3 className="font-bold text-foreground">No storage tanks found</h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm">
            There are no bulk oil aggregation tanks registered in this warehouse yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {tanks.map((tank) => {
            const usagePercent = Math.min(100, (tank.current_volume / tank.capacity) * 100);
            return (
              <div key={tank.id} className="rounded-2xl border bg-card p-4 shadow-sm flex flex-col justify-between hover:shadow-md transition-all relative overflow-hidden group">
                
                {/* Header info */}
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-sm font-bold text-foreground truncate max-w-[170px]">{tank.name}</h3>
                    <span className="inline-block mt-1 text-[9px] font-bold bg-primary/10 text-primary border border-primary/20 rounded-md px-1.5 py-0.5 tracking-wide uppercase">
                      {tank.grade.replace("_", " ")}
                    </span>
                  </div>
                  
                  {/* Temperature Info */}
                  <div className="flex items-center gap-1.5 border border-border/30 bg-muted/20 rounded-xl px-2 py-1 text-xs">
                    <Thermometer className="h-4 w-4 text-amber-500" />
                    <span className="font-semibold">{tank.temperature.toFixed(1)}°C</span>
                  </div>
                </div>

                {/* Progress bar gauge */}
                <div className="space-y-1.5 my-3">
                  <div className="flex justify-between items-center text-xs font-semibold text-muted-foreground">
                    <span>Capacity Load</span>
                    <span className="text-foreground">{usagePercent.toFixed(1)}%</span>
                  </div>
                  <div className="h-3 w-full bg-muted/50 rounded-full overflow-hidden border border-border/20 p-0.5">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${getCapacityColor(usagePercent)}`}
                      style={{ width: `${usagePercent}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-muted-foreground pt-0.5">
                    <span>{tank.current_volume.toLocaleString()} L</span>
                    <span>Max {tank.capacity.toLocaleString()} L</span>
                  </div>
                </div>

                {/* Last cleaned info */}
                <div className="flex items-center gap-1 text-[10px] text-muted-foreground border-t border-border/40 pt-3 mt-2">
                  <Calendar className="h-3.5 w-3.5 text-primary/70" />
                  <span>
                    Last Cleaned:{" "}
                    <span className="font-semibold text-foreground/80">
                      {tank.last_cleaned_at ? new Date(tank.last_cleaned_at).toLocaleDateString() : "Never"}
                    </span>
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2.5 mt-4 pt-1 border-t border-border/40">
                  <button
                    onClick={() => {
                      setSelectedTankId(tank.id);
                      setUpdateData({ volume: tank.current_volume, temperature: tank.temperature });
                      setIsUpdateModalOpen(true);
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-primary/10 text-primary py-2 text-xs font-bold hover:bg-primary/20 transition-all cursor-pointer"
                  >
                    <Droplets className="h-3.5 w-3.5" /> Log Fill
                  </button>
                  <button
                    onClick={() => handleCleanClick(tank.id)}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-muted py-2 text-xs font-bold text-muted-foreground hover:bg-card hover:text-foreground border transition-all cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" /> Clean Tank
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* 1. Create Storage Tank Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl border bg-card p-5 shadow-lg relative flex flex-col gap-4">
            <div>
              <h2 className="text-base font-bold tracking-tight">Register Storage Tank</h2>
              <p className="text-xs text-muted-foreground">Add new bulk oil Aggregation silo or tank to inventory.</p>
            </div>
            
            <form onSubmit={handleCreateSubmit} className="flex flex-col gap-3.5 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-foreground/80">Warehouse ID (UUID)</label>
                <input
                  type="text"
                  required
                  value={newTank.warehouse_id}
                  onChange={(e) => setNewTank({ ...newTank, warehouse_id: e.target.value })}
                  className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-foreground/80">Tank Name / Identifier</label>
                <input
                  type="text"
                  required
                  value={newTank.name}
                  onChange={(e) => setNewTank({ ...newTank, name: e.target.value })}
                  className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-foreground/80">Assigned Grade</label>
                  <select
                    value={newTank.grade}
                    onChange={(e) => setNewTank({ ...newTank, grade: e.target.value })}
                    className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card cursor-pointer"
                  >
                    <option value="GRADE_A">Grade A (Premium)</option>
                    <option value="GRADE_B">Grade B (Standard)</option>
                    <option value="GRADE_C">Grade C (Low Qual)</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-foreground/80">Capacity (Liters)</label>
                  <input
                    type="number"
                    required
                    value={newTank.capacity}
                    onChange={(e) => setNewTank({ ...newTank, capacity: Number(e.target.value) })}
                    className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-2 border-t pt-3">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="rounded-xl border px-4 py-2 hover:bg-muted text-foreground transition-all cursor-pointer font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-primary text-primary-foreground px-4 py-2 hover:opacity-95 font-bold shadow-md shadow-primary/10 transition-all cursor-pointer"
                >
                  Create Silo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Log Fill / Update Volume Modal */}
      {isUpdateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl border bg-card p-5 shadow-lg relative flex flex-col gap-4">
            <div>
              <h2 className="text-base font-bold tracking-tight">Log Tank Fill / QA Status</h2>
              <p className="text-xs text-muted-foreground">Record ultrasonic sensor verification or QA manual volume reading.</p>
            </div>
            
            <form onSubmit={handleUpdateSubmit} className="flex flex-col gap-3.5 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-foreground/80">Current Volume (Liters)</label>
                <input
                  type="number"
                  required
                  value={updateData.volume}
                  onChange={(e) => setUpdateData({ ...updateData, volume: Number(e.target.value) })}
                  className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-foreground/80">Temperature Readout (°C)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={updateData.temperature}
                  onChange={(e) => setUpdateData({ ...updateData, temperature: Number(e.target.value) })}
                  className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card"
                />
              </div>

              <div className="flex justify-end gap-3 mt-2 border-t pt-3">
                <button
                  type="button"
                  onClick={() => setIsUpdateModalOpen(false)}
                  className="rounded-xl border px-4 py-2 hover:bg-muted text-foreground transition-all cursor-pointer font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-primary text-primary-foreground px-4 py-2 hover:opacity-95 font-bold shadow-md shadow-primary/10 transition-all cursor-pointer"
                >
                  Save Telemetry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TankDashboard;
