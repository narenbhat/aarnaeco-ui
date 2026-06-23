import React, { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../../app/store";
import {
  useGetAuctionsQuery,
  useCreateAuctionLotMutation,
  useUpdateAuctionStatusMutation,
  usePlaceBidMutation,
} from "../../../services/api/auctionApi";
import {
  Plus,
  Gavel,
  DollarSign,
  Clock,
  TrendingUp,
  Tag,
  Calendar,
  AlertTriangle,
  Award,
  CheckCircle,
} from "lucide-react";
import { LogoSpinner } from "../../../components/common/LogoSpinner";

const AuctionMarketplace: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const userRoles = user?.roles || [];
  const isRecycler = userRoles.includes("RECYCLER");
  const isAdminOrWarehouse = userRoles.includes("SUPER_ADMIN") || userRoles.includes("ADMIN") || userRoles.includes("WAREHOUSE_ADMIN");

  const [statusFilter, setStatusFilter] = useState<string>("ACTIVE");
  const { data: auctionsResponse, isLoading, refetch } = useGetAuctionsQuery({ status: statusFilter });
  const auctions = auctionsResponse?.data || [];

  // Mutations
  const [createAuctionLot] = useCreateAuctionLotMutation();
  const [updateAuctionStatus] = useUpdateAuctionStatusMutation();
  const [placeBid] = usePlaceBidMutation();

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isBidModalOpen, setIsBidModalOpen] = useState(false);
  
  const [selectedLotId, setSelectedLotId] = useState<string | null>(null);

  // New Lot Form state
  const [newLot, setNewLot] = useState({
    warehouse_id: "e0eebc99-9c0b-4ef8-bb6d-6bb9bd380a18",
    batch_number: "BATCH-UCO-2026-001",
    grade: "GRADE_A",
    total_volume: 15000,
    floor_price: 68.0,
    closes_at: "",
  });

  // Bid Form state
  const [bidPrice, setBidPrice] = useState<number>(70);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLot.closes_at) return;
    try {
      await createAuctionLot({
        warehouse_id: newLot.warehouse_id,
        batch_number: newLot.batch_number,
        grade: newLot.grade,
        total_volume: Number(newLot.total_volume),
        floor_price: Number(newLot.floor_price),
        closes_at: new Date(newLot.closes_at).toISOString(),
      }).unwrap();
      setIsCreateModalOpen(false);
      refetch();
    } catch (err) {
      console.error("Failed to create lot:", err);
    }
  };

  const handleBidSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLotId) return;
    try {
      await placeBid({ id: selectedLotId, price_per_l: Number(bidPrice) }).unwrap();
      setIsBidModalOpen(false);
      refetch();
    } catch (err) {
      alert(err || "Failed to place bid. Ensure your bid is higher than the floor price and current highest bid.");
    }
  };

  const handleStatusChange = async (id: string, nextStatus: string) => {
    try {
      await updateAuctionStatus({ id, status: nextStatus }).unwrap();
      refetch();
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "DRAFT":
        return "bg-slate-500/10 text-slate-500 border-slate-500/20";
      case "ACTIVE":
        return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
      case "SOLD":
        return "bg-violet-500/10 text-violet-500 border-violet-500/20";
      case "CLOSED":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      default:
        return "bg-slate-500/10 text-slate-500 border-slate-500/20";
    }
  };

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Recycler Auctions</h1>
          <p className="text-xs text-muted-foreground">Browse, bidding, and aggregate bulk feedstock purchase lots.</p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Status filter */}
          <div className="flex items-center gap-2 border bg-card rounded-xl px-3 py-1.5 shadow-sm">
            <Tag className="h-3.5 w-3.5 text-muted-foreground" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs bg-transparent focus:outline-none font-semibold text-foreground/80 cursor-pointer"
            >
              <option value="ACTIVE">Active Auctions</option>
              <option value="DRAFT">Draft Lots</option>
              <option value="SOLD">Sold Lots</option>
              <option value="CLOSED">Closed/Finished</option>
              <option value="">All Lots</option>
            </select>
          </div>

          {/* Add lot button */}
          {isAdminOrWarehouse && (
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground shadow-md shadow-primary/20 hover:opacity-90 transition-all cursor-pointer shrink-0"
            >
              <Plus className="h-4 w-4" /> Create UCO Lot
            </button>
          )}
        </div>
      </div>

      {/* Main Lot visual list */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <LogoSpinner size={40} />
        </div>
      ) : auctions.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 border rounded-2xl bg-card p-6 text-center">
          <Gavel className="h-12 w-12 text-muted-foreground/40 mb-3" />
          <h3 className="font-bold text-foreground">No auction lots found</h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm">
            There are no UCO aggregation batches active in the marketplace matching this status filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {auctions.map((lot) => {
            // Find current highest bid
            const bidsList = lot.bids || [];
            const highestBidVal = bidsList.length > 0 ? Math.max(...bidsList.map(b => b.price_per_l)) : 0;
            
            return (
              <div key={lot.id} className="rounded-2xl border bg-card p-4 shadow-sm flex flex-col justify-between hover:shadow-md transition-all relative overflow-hidden group">
                
                {/* Header info */}
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-sm font-bold text-foreground tracking-tight truncate max-w-[150px]">
                      {lot.batch_number}
                    </h3>
                    <span className="inline-block mt-1 text-[9px] font-bold bg-primary/10 text-primary border border-primary/20 rounded-md px-1.5 py-0.5 tracking-wide uppercase">
                      {lot.grade.replace("_", " ")}
                    </span>
                  </div>
                  
                  <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase ${getStatusColor(lot.status)}`}>
                    {lot.status}
                  </span>
                </div>

                {/* Key stats: volume and prices */}
                <div className="grid grid-cols-2 gap-3 border-y border-border/40 py-3 my-2 text-xs">
                  <div>
                    <p className="text-[10px] text-muted-foreground">Total Batch Volume</p>
                    <p className="font-bold text-foreground mt-0.5">{lot.total_volume.toLocaleString()} L</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground">Floor Price</p>
                    <p className="font-bold text-foreground mt-0.5">₹{lot.floor_price.toFixed(2)}/L</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground">Highest Bid</p>
                    <p className="font-bold text-emerald-500 mt-0.5">
                      {highestBidVal > 0 ? `₹${highestBidVal.toFixed(2)}/L` : "No bids placed"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground">Active Bids Count</p>
                    <p className="font-bold text-foreground mt-0.5 flex items-center gap-1">
                      <TrendingUp className="h-3.5 w-3.5 text-primary" /> {bidsList.length}
                    </p>
                  </div>
                </div>

                {/* Timer info */}
                <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground border-t border-border/45 pt-3 mt-1.5">
                  <Clock className="h-3.5 w-3.5 text-primary/70" />
                  <span>
                    Closes At:{" "}
                    <span className="font-semibold text-foreground/80">
                      {new Date(lot.closes_at).toLocaleString()}
                    </span>
                  </span>
                </div>

                {/* Footer Action Buttons */}
                <div className="flex gap-2.5 mt-4 pt-1.5 border-t border-border/40">
                  {isRecycler && lot.status === "ACTIVE" && (
                    <button
                      onClick={() => {
                        setSelectedLotId(lot.id);
                        setBidPrice(Math.max(lot.floor_price, highestBidVal) + 1.0);
                        setIsBidModalOpen(true);
                      }}
                      className="flex-1 flex items-center justify-center gap-1 rounded-xl bg-primary text-primary-foreground py-2 text-xs font-bold hover:opacity-95 shadow-md shadow-primary/10 transition-all cursor-pointer"
                    >
                      <Gavel className="h-3.5 w-3.5" /> Place Bid
                    </button>
                  )}

                  {isAdminOrWarehouse && lot.status === "DRAFT" && (
                    <button
                      onClick={() => handleStatusChange(lot.id, "ACTIVE")}
                      className="flex-1 flex items-center justify-center gap-1 rounded-xl bg-emerald-500 text-white py-2 text-xs font-bold hover:bg-emerald-600 transition-all cursor-pointer"
                    >
                      <Award className="h-3.5 w-3.5" /> Publish to Active
                    </button>
                  )}

                  {isAdminOrWarehouse && lot.status === "ACTIVE" && (
                    <button
                      onClick={() => handleStatusChange(lot.id, "SOLD")}
                      className="flex-1 flex items-center justify-center gap-1 rounded-xl bg-violet-500 text-white py-2 text-xs font-bold hover:bg-violet-600 transition-all cursor-pointer"
                    >
                      <CheckCircle className="h-3.5 w-3.5" /> Award & Close
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* 1. Create Auction Lot Modal (Admin) */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl border bg-card p-5 shadow-lg relative flex flex-col gap-4">
            <div>
              <h2 className="text-base font-bold tracking-tight">Create Auction Lot</h2>
              <p className="text-xs text-muted-foreground">Construct aggregate bulk feedstock batch for recyclers.</p>
            </div>
            
            <form onSubmit={handleCreateSubmit} className="flex flex-col gap-3.5 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-foreground/80">Warehouse ID (UUID)</label>
                <input
                  type="text"
                  required
                  value={newLot.warehouse_id}
                  onChange={(e) => setNewLot({ ...newLot, warehouse_id: e.target.value })}
                  className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-foreground/80">Batch Number / Identifier</label>
                <input
                  type="text"
                  required
                  value={newLot.batch_number}
                  onChange={(e) => setNewLot({ ...newLot, batch_number: e.target.value })}
                  className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-foreground/80">Batch Grade</label>
                  <select
                    value={newLot.grade}
                    onChange={(e) => setNewLot({ ...newLot, grade: e.target.value })}
                    className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card cursor-pointer"
                  >
                    <option value="GRADE_A">Grade A (Premium)</option>
                    <option value="GRADE_B">Grade B (Standard)</option>
                    <option value="GRADE_C">Grade C (Low Qual)</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-foreground/80">Total Volume (Liters)</label>
                  <input
                    type="number"
                    required
                    value={newLot.total_volume}
                    onChange={(e) => setNewLot({ ...newLot, total_volume: Number(e.target.value) })}
                    className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-foreground/80">Floor Price (₹/L)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newLot.floor_price}
                    onChange={(e) => setNewLot({ ...newLot, floor_price: Number(e.target.value) })}
                    className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-foreground/80">Closes At</label>
                  <input
                    type="datetime-local"
                    required
                    value={newLot.closes_at}
                    onChange={(e) => setNewLot({ ...newLot, closes_at: e.target.value })}
                    className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card cursor-pointer"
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
                  Create Lot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Place Bid Modal (Recycler) */}
      {isBidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-sm rounded-2xl border bg-card p-5 shadow-lg relative flex flex-col gap-4">
            <div>
              <h2 className="text-base font-bold tracking-tight">Submit Sealed-Bid Offer</h2>
              <p className="text-xs text-muted-foreground">Bids are final and bound by platform aggregate terms.</p>
            </div>
            
            <form onSubmit={handleBidSubmit} className="flex flex-col gap-3.5 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-foreground/80">Price Per Liter (INR/L)</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-muted-foreground font-bold">₹</span>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={bidPrice}
                    onChange={(e) => setBidPrice(Number(e.target.value))}
                    className="w-full rounded-xl border bg-muted/30 pl-8 pr-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-2 border-t pt-3">
                <button
                  type="button"
                  onClick={() => setIsBidModalOpen(false)}
                  className="rounded-xl border px-4 py-2 hover:bg-muted text-foreground transition-all cursor-pointer font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-primary text-primary-foreground px-4 py-2 hover:opacity-95 font-bold shadow-md shadow-primary/10 transition-all cursor-pointer"
                >
                  Submit Sealed Bid
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuctionMarketplace;
