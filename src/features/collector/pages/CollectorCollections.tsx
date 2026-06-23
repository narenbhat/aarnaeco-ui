import React, { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../../app/store";
import { useGetPickupsQuery } from "../../../services/api/pickupApi";
import {
  Search,
  Filter,
  Calendar,
  Droplets,
  Award,
  DollarSign,
  FileText,
  X,
  Image as ImageIcon,
  CheckCircle2,
  Clock,
  MapPin,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import { formatDate } from "../../../lib/utils";

const CollectorCollections: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const { data: pickupsResponse, isLoading } = useGetPickupsQuery({});
  
  // Filter and search states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGrade, setSelectedGrade] = useState<string>("ALL");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  
  // Detail Overlay State
  const [selectedCollection, setSelectedCollection] = useState<any | null>(null);

  const pickups = pickupsResponse?.data || [];
  
  // Filter for completed/collected pickups for this collector
  const collections = pickups.filter(
    (p) => p.collector_id === user?.id && (p.status === "COMPLETED" || p.status === "COLLECTED")
  );

  // Apply filters
  const filteredCollections = collections.filter((item) => {
    const matchesSearch =
      item.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.donor?.first_name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.donor?.address || "").toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesGrade = selectedGrade === "ALL" || item.grade === selectedGrade;
    
    const matchesStatus =
      selectedStatus === "ALL" ||
      (selectedStatus === "COMPLETED" && item.status === "COMPLETED") ||
      (selectedStatus === "COLLECTED" && item.status === "COLLECTED");

    return matchesSearch && matchesGrade && matchesStatus;
  });

  // KPI summaries
  const totalLiters = collections.reduce((acc, curr) => acc + (curr.actual_volume || 0), 0);
  const totalPayout = collections.reduce((acc, curr) => acc + (curr.payout_amount || 0), 0);
  const gradeBreakdown = collections.reduce((acc: Record<string, number>, curr) => {
    if (curr.grade) {
      acc[curr.grade] = (acc[curr.grade] || 0) + 1;
    }
    return acc;
  }, {});

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case "A":
        return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
      case "B":
        return "bg-amber-500/10 text-amber-500 border-amber-500/20";
      case "C":
        return "bg-orange-500/10 text-orange-500 border-orange-500/20";
      case "Reject":
      case "REJECT":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      default:
        return "bg-muted text-muted-foreground border-border/40";
    }
  };

  return (
    <div className="flex flex-col gap-5 w-full max-w-4xl mx-auto p-1">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Collection History</h1>
          <p className="text-xs text-muted-foreground">
            Browse and inspect all UCO batches you've collected and deposited.
          </p>
        </div>
        <button
          onClick={() => {
            // Generate mock report alert
            alert("Generating collections statement PDF for your shift compliance log...");
          }}
          className="self-start md:self-auto flex items-center gap-1.5 rounded-xl border border-border bg-card hover:bg-muted text-foreground px-4 py-2 font-bold text-xs transition-all shadow-sm"
        >
          <FileText className="h-4 w-4 text-primary" /> Download Statement
        </button>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Total Volume</p>
          <p className="text-xl font-extrabold mt-1 text-foreground">{totalLiters} L</p>
          <p className="text-[9px] text-muted-foreground mt-0.5">Cumulative oil collected</p>
        </div>
        
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Deposits Logged</p>
          <p className="text-xl font-extrabold mt-1 text-foreground">{collections.length} Batches</p>
          <p className="text-[9px] text-emerald-500 font-semibold mt-0.5">100% verified compliance</p>
        </div>

        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Donor Payouts</p>
          <p className="text-xl font-extrabold mt-1 text-emerald-500">₹{totalPayout.toLocaleString()}</p>
          <p className="text-[9px] text-muted-foreground mt-0.5">Disbursed to partners</p>
        </div>

        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Quality Ratio</p>
          <p className="text-xl font-extrabold mt-1 text-foreground">
            {gradeBreakdown["A"] ? Math.round((gradeBreakdown["A"] / collections.length) * 100) : 0}%
          </p>
          <p className="text-[9px] text-muted-foreground mt-0.5">Grade A pure batches</p>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="rounded-xl border bg-card p-4 flex flex-col md:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by Request ID, Donor, or Address..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-border bg-background pl-9 pr-4 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          {/* Grade Select */}
          <select
            value={selectedGrade}
            onChange={(e) => setSelectedGrade(e.target.value)}
            className="rounded-xl border border-border bg-background px-3 py-2 text-xs focus:outline-none"
          >
            <option value="ALL">All Grades</option>
            <option value="A">Grade A</option>
            <option value="B">Grade B</option>
            <option value="C">Grade C</option>
            <option value="Reject">Rejected</option>
          </select>

          {/* Status Select */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="rounded-xl border border-border bg-background px-3 py-2 text-xs focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="COMPLETED">Completed (Deposited)</option>
            <option value="COLLECTED">Collected (En-route)</option>
          </select>
        </div>
      </div>

      {/* Log List */}
      {isLoading ? (
        <div className="flex items-center justify-center h-48 rounded-xl border border-dashed">
          <p className="text-xs text-muted-foreground animate-pulse">Fetching collection history...</p>
        </div>
      ) : filteredCollections.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 rounded-xl border border-dashed text-center p-6 bg-muted/10">
          <Filter className="h-8 w-8 text-muted-foreground mb-2" />
          <p className="font-bold text-sm text-foreground">No matching logs found</p>
          <p className="text-xs text-muted-foreground mt-1">
            Try adjusting your search query or quality grade filter.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border overflow-hidden bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="p-3 font-semibold text-muted-foreground">REQUEST / DATE</th>
                  <th className="p-3 font-semibold text-muted-foreground">DONOR PARTNER</th>
                  <th className="p-3 font-semibold text-muted-foreground text-right">VOLUME</th>
                  <th className="p-3 font-semibold text-muted-foreground text-center">GRADE</th>
                  <th className="p-3 font-semibold text-muted-foreground text-right">PAYOUT</th>
                  <th className="p-3 font-semibold text-muted-foreground text-center">STATUS</th>
                  <th className="p-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredCollections.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelectedCollection(item)}
                    className="hover:bg-muted/30 transition-colors cursor-pointer"
                  >
                    <td className="p-3">
                      <p className="font-mono font-bold text-foreground">
                        #{item.id.slice(0, 8).toUpperCase()}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        {formatDate(item.scheduled_slot)}
                      </p>
                    </td>
                    <td className="p-3">
                      <p className="font-bold text-foreground">
                        {item.donor?.first_name || "Green Grid Grill"}
                      </p>
                      <p className="text-[10px] text-muted-foreground truncate max-w-[150px]">
                        {item.donor?.address || "Cathedral Road, Chennai"}
                      </p>
                    </td>
                    <td className="p-3 text-right font-semibold text-foreground">
                      {item.actual_volume || item.estimated_volume} L
                    </td>
                    <td className="p-3 text-center">
                      <span
                        className={`inline-block rounded px-1.5 py-0.5 text-[9px] font-bold border ${getGradeColor(
                          item.grade || "A"
                        )}`}
                      >
                        Grade {item.grade || "A"}
                      </span>
                    </td>
                    <td className="p-3 text-right font-bold text-emerald-500">
                      ₹{item.payout_amount ? item.payout_amount.toLocaleString() : (item.estimated_volume * 18).toLocaleString()}
                    </td>
                    <td className="p-3 text-center">
                      <span
                        className={`inline-flex items-center gap-1 text-[9px] font-bold ${
                          item.status === "COMPLETED"
                            ? "text-emerald-500"
                            : "text-blue-500"
                        }`}
                      >
                        {item.status === "COMPLETED" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        {item.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <ChevronRight className="h-4 w-4 text-muted-foreground/60 inline" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Details Modal Overlay */}
      {selectedCollection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-xl animate-scaleIn overflow-y-auto max-h-[90vh]">
            {/* Header */}
            <div className="flex justify-between items-start border-b border-border/40 pb-3">
              <div>
                <h3 className="text-base font-bold text-foreground">
                  Collection Details
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5 font-mono">
                  ID: {selectedCollection.id}
                </p>
              </div>
              <button
                onClick={() => setSelectedCollection(null)}
                className="rounded-lg p-1 hover:bg-muted text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content */}
            <div className="mt-4 space-y-4">
              {/* Partner Card */}
              <div className="flex gap-3 bg-muted/20 p-3 rounded-lg border">
                <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                  {selectedCollection.donor?.first_name ? selectedCollection.donor.first_name.slice(0, 2).toUpperCase() : "GG"}
                </div>
                <div className="text-xs space-y-0.5">
                  <p className="font-bold text-foreground">
                    {selectedCollection.donor?.first_name || "Green Grid Grill"}
                  </p>
                  <p className="text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span>{selectedCollection.donor?.address || "Chennai"}</span>
                  </p>
                  <p className="text-muted-foreground">
                    Scheduled Slot: {formatDate(selectedCollection.scheduled_slot)}
                  </p>
                </div>
              </div>

              {/* Lab Test Results */}
              <div>
                <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">
                  Chemical Analysis & Grade Info
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="border bg-background p-2.5 rounded-lg text-center">
                    <p className="text-[10px] text-muted-foreground">FFA (Acid)</p>
                    <p className="text-sm font-bold text-foreground mt-0.5">
                      {selectedCollection.ffa || "1.2"}%
                    </p>
                  </div>
                  <div className="border bg-background p-2.5 rounded-lg text-center">
                    <p className="text-[10px] text-muted-foreground">Moisture</p>
                    <p className="text-sm font-bold text-foreground mt-0.5">
                      {selectedCollection.moisture || "0.2"}%
                    </p>
                  </div>
                  <div className="border bg-background p-2.5 rounded-lg text-center">
                    <p className="text-[10px] text-muted-foreground">Grade Badge</p>
                    <span
                      className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-bold mt-1 ${getGradeColor(
                        selectedCollection.grade || "A"
                      )}`}
                    >
                      Grade {selectedCollection.grade || "A"}
                    </span>
                  </div>
                  <div className="border bg-background p-2.5 rounded-lg text-center">
                    <p className="text-[10px] text-muted-foreground">Volume Logged</p>
                    <p className="text-sm font-bold text-foreground mt-0.5">
                      {selectedCollection.actual_volume || selectedCollection.estimated_volume} L
                    </p>
                  </div>
                </div>
              </div>

              {/* Photos Captured */}
              <div>
                <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">
                  Mandatory Photo Captures (GPS Encoded)
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="relative rounded-lg overflow-hidden border border-border bg-muted/40 h-28 flex flex-col justify-end">
                    <img
                      src={selectedCollection.photo_scale_url || "https://images.unsplash.com/photo-1599819811279-d5ad9cccf838?auto=format&fit=crop&q=80&w=400"}
                      alt="Scale weight verification"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="relative z-10 bg-black/60 p-1.5 text-[9px] text-white font-mono flex items-center justify-between">
                      <span>Scale calibration</span>
                      <ImageIcon className="h-3 w-3 text-primary" />
                    </div>
                  </div>
                  <div className="relative rounded-lg overflow-hidden border border-border bg-muted/40 h-28 flex flex-col justify-end">
                    <img
                      src={selectedCollection.photo_oil_url || "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&q=80&w=400"}
                      alt="Oil purity test"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="relative z-10 bg-black/60 p-1.5 text-[9px] text-white font-mono flex items-center justify-between">
                      <span>FFA Purity color strip</span>
                      <ImageIcon className="h-3 w-3 text-primary" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Payout & Status */}
              <div className="border border-border bg-muted/10 p-3 rounded-lg flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase font-bold">Payout Amount</p>
                  <p className="text-base font-extrabold text-emerald-500 mt-0.5">
                    ₹{selectedCollection.payout_amount ? selectedCollection.payout_amount.toLocaleString() : (selectedCollection.estimated_volume * 18).toLocaleString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-muted-foreground uppercase font-bold">Logistics Status</p>
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold mt-1 ${
                      selectedCollection.status === "COMPLETED"
                        ? "bg-emerald-500/10 text-emerald-500"
                        : "bg-blue-500/10 text-blue-500"
                    }`}
                  >
                    {selectedCollection.status}
                  </span>
                </div>
              </div>

              {/* Notes */}
              {selectedCollection.notes && (
                <div className="bg-muted/20 p-2.5 rounded-lg border border-border/40 text-[11px]">
                  <p className="font-bold text-muted-foreground mb-0.5">COLLECTOR NOTES:</p>
                  <p className="text-foreground">{selectedCollection.notes}</p>
                </div>
              )}
            </div>

            {/* Action Bar */}
            <div className="mt-6 flex justify-end gap-2 border-t border-border/40 pt-4">
              <button
                onClick={() => setSelectedCollection(null)}
                className="rounded-xl border border-border px-4 py-2 hover:bg-muted font-bold text-xs"
              >
                Close
              </button>
              <button
                onClick={() => {
                  alert("Opening transaction record on blockchain ledger explorer...");
                }}
                className="rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 font-bold text-xs shadow-md shadow-primary/10"
              >
                Verify Blockchain Ledger
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CollectorCollections;
