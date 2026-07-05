import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../../app/store";
import {
  useGetPickupsQuery,
  useCreatePickupMutation,
  useAssignPickupMutation,
  useUpdatePickupStatusMutation,
} from "../../../services/api/pickupApi";
import {
  Plus,
  Clock,
  Truck,
  CheckCircle,
  AlertTriangle,
  Calendar,
  MapPin,
  ClipboardList,
  Filter,
  DollarSign,
  User,
  Activity,
  Image as ImageIcon,
} from "lucide-react";
import { toast } from "sonner";
import { LogoSpinner } from "../../../components/common/LogoSpinner";
import { SkeletonTable } from "../../../components/ui/SkeletonTable";

const PickupList: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const userRoles = user?.roles || [];
  const isDonor = userRoles.includes("DONOR");
  const isCollector = userRoles.includes("COLLECTOR");
  const isAdminOrManager = userRoles.includes("SUPER_ADMIN") || userRoles.includes("ADMIN") || userRoles.includes("ZONE_MANAGER") || userRoles.includes("WAREHOUSE_ADMIN");

  const [statusFilter, setStatusFilter] = useState<string>("");
  const { data: pickupsResponse, isLoading, refetch } = useGetPickupsQuery({ status: statusFilter });
  const pickups = pickupsResponse?.data || [];

  // Mutations
  const [createPickup] = useCreatePickupMutation();
  const [assignPickup] = useAssignPickupMutation();
  const [updatePickupStatus] = useUpdatePickupStatusMutation();

  // Modal states
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isCollectModalOpen, setIsCollectModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  
  const [selectedPickupId, setSelectedPickupId] = useState<string | null>(null);

  // New Request Form state
  const [newRequest, setNewRequest] = useState({
    estimated_volume: 50,
    oil_type: "Used Cooking Oil",
    scheduled_slot: "",
    latitude: user?.current_latitude || 12.9716, // Bangalore coordinates default
    longitude: user?.current_longitude || 77.5946,
  });

  useEffect(() => {
    if (user?.current_latitude && user?.current_longitude) {
      setNewRequest((prev) => ({
        ...prev,
        latitude: user.current_latitude!,
        longitude: user.current_longitude!,
      }));
    }
  }, [user]);

  // Assign Form state
  const [collectorId, setCollectorId] = useState("");

  // Record Collection Form state
  const [collectionDetails, setCollectionDetails] = useState({
    actual_volume: 50,
    ffa: 1.5,
    moisture: 0.5,
    photo_scale_url: "https://images.unsplash.com/photo-1599819811279-d5ad9cccf838?auto=format&fit=crop&q=80&w=400",
    photo_oil_url: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&q=80&w=400",
  });

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRequest.scheduled_slot) return;
    try {
      await createPickup({
        estimated_volume: Number(newRequest.estimated_volume),
        oil_type: newRequest.oil_type,
        scheduled_slot: new Date(newRequest.scheduled_slot).toISOString(),
        latitude: newRequest.latitude,
        longitude: newRequest.longitude,
      }).unwrap();
      setIsScheduleModalOpen(false);
      refetch();
    } catch (err) {
      console.error("Failed to create pickup request:", err);
    }
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPickupId || !collectorId) return;
    try {
      await assignPickup({ id: selectedPickupId, collector_id: collectorId }).unwrap();
      setIsAssignModalOpen(false);
      refetch();
    } catch (err) {
      console.error("Failed to assign collector:", err);
    }
  };

  const handleCollectionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPickupId) return;
    try {
      await updatePickupStatus({
        id: selectedPickupId,
        status: "COMPLETED",
        actual_volume: Number(collectionDetails.actual_volume),
        ffa: Number(collectionDetails.ffa),
        moisture: Number(collectionDetails.moisture),
        photo_scale_url: collectionDetails.photo_scale_url,
        photo_oil_url: collectionDetails.photo_oil_url,
      }).unwrap();
      setIsCollectModalOpen(false);
      refetch();
    } catch (err) {
      console.error("Failed to update collection details:", err);
    }
  };

  const handleAcceptPickup = async (pickupId: string) => {
    if (!user) return;
    try {
      await assignPickup({ id: pickupId, collector_id: user.id }).unwrap();
      toast.success("Pickup request accepted successfully!");
      refetch();
    } catch (err: any) {
      console.error("Failed to accept pickup:", err);
      toast.error(err?.data?.message || "Failed to accept pickup request");
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-amber-500/10 text-amber-500 border-amber-500/20";
      case "ASSIGNED":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      case "COMPLETED":
        return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
      case "DISPUTED":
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
          <h1 className="text-2xl font-bold tracking-tight">Pickup Requests</h1>
          <p className="text-xs text-muted-foreground">Manage and track Used Cooking Oil (UCO) collections.</p>
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Status Filter */}
          <div className="flex items-center gap-2 border bg-card rounded-xl px-3 py-1.5 shadow-sm">
            <Filter className="h-3.5 w-3.5 text-muted-foreground" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs bg-transparent focus:outline-none font-semibold text-foreground/80 cursor-pointer"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="COMPLETED">Completed</option>
              <option value="DISPUTED">Disputed</option>
            </select>
          </div>

          {/* Schedule Button for Donors */}
          {isDonor && (
            <button
              onClick={() => setIsScheduleModalOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground shadow-md shadow-primary/20 hover:opacity-90 transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Schedule Pickup
            </button>
          )}
        </div>
      </div>

      {/* Main Pickups Display Grid */}
      {isLoading ? (
        <div className="mt-4">
          <SkeletonTable columns={3} rows={4} />
        </div>
      ) : pickups.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 border rounded-2xl bg-card p-6 text-center">
          <ClipboardList className="h-12 w-12 text-muted-foreground/40 mb-3" />
          <h3 className="font-bold text-foreground">No pickup requests found</h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm">
            There are no UCO collection requests listed under your criteria at this time.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {pickups.map((pickup) => (
            <div key={pickup.id} className="rounded-2xl border bg-card p-4 shadow-sm flex flex-col justify-between hover:shadow-md transition-all relative overflow-hidden group">
              {/* Top Row: Oil Type & Status */}
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-sm font-bold text-foreground truncate max-w-[150px]">{pickup.oil_type}</h3>
                  <div className="flex items-center gap-1 text-[10px] text-muted-foreground mt-0.5">
                    <Calendar className="h-3 w-3" />
                    <span>{new Date(pickup.scheduled_slot).toLocaleString()}</span>
                  </div>
                </div>
                <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase ${getStatusBadgeClass(pickup.status)}`}>
                  {pickup.status}
                </span>
              </div>

              {/* Middle Row: Volume and Quality Grade Details */}
              <div className="grid grid-cols-2 gap-3 border-y border-border/40 py-3 my-2 text-xs">
                <div>
                  <p className="text-[10px] text-muted-foreground">Est. Volume</p>
                  <p className="font-bold text-foreground mt-0.5">{pickup.estimated_volume} L</p>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground">Actual Volume</p>
                  <p className="font-bold text-foreground mt-0.5">
                    {pickup.actual_volume !== undefined ? `${pickup.actual_volume} L` : "--"}
                  </p>
                </div>
                {pickup.status === "COMPLETED" && (
                  <>
                    <div>
                      <p className="text-[10px] text-muted-foreground">Grade / Payout</p>
                      <p className="font-bold text-foreground mt-0.5 flex items-center gap-0.5 text-emerald-500">
                        {pickup.grade?.replace("GRADE_", "")} / ₹{pickup.payout_amount}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground">FFA% / Moisture%</p>
                      <p className="font-semibold text-foreground mt-0.5 text-blue-400">
                        {pickup.ffa}% / {pickup.moisture}%
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* Collector Info */}
              <div className="mt-2 mb-3 bg-muted/30 rounded-xl p-2.5 border border-border/40 flex items-center gap-2.5">
                <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${pickup.collector ? 'bg-primary/10 text-primary' : 'bg-amber-500/10 text-amber-500'}`}>
                  <User className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[9px] text-muted-foreground font-semibold uppercase tracking-wider">Collector</p>
                  {pickup.collector ? (
                    <p className="text-xs font-bold text-foreground truncate">
                      {pickup.collector.first_name} {pickup.collector.last_name}
                    </p>
                  ) : (
                    <div className="flex items-center gap-1 mt-0.5">
                      <Clock className="h-3 w-3 text-amber-500 animate-spin shrink-0" />
                      <p className="text-xs font-medium text-amber-500 leading-tight">
                        Assigning soon, please wait...
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Row: Location Coordinates / Collector / Actions */}
              <div className="flex items-center justify-between mt-2 pt-1 text-xs">
                <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 text-primary/75" />
                  <span className="font-mono">{pickup.latitude.toFixed(4)}, {pickup.longitude.toFixed(4)}</span>
                </div>
                
                {/* Action Buttons */}
                <div className="flex gap-2">
                  {isAdminOrManager && pickup.status === "PENDING" && (
                    <button
                      onClick={() => {
                        setSelectedPickupId(pickup.id);
                        setIsAssignModalOpen(true);
                      }}
                      className="rounded-lg bg-primary/10 text-primary px-2.5 py-1 text-[10px] font-bold hover:bg-primary/20 transition-all cursor-pointer"
                    >
                      Assign Task
                    </button>
                  )}
                  
                  {isCollector && pickup.status === "PENDING" && (
                    <button
                      onClick={() => handleAcceptPickup(pickup.id)}
                      className="rounded-lg bg-emerald-500/10 text-emerald-500 px-2.5 py-1 text-[10px] font-bold hover:bg-emerald-500/20 transition-all cursor-pointer"
                    >
                      Accept Task
                    </button>
                  )}
                  
                  {isCollector && pickup.status === "ASSIGNED" && (
                    <button
                      onClick={() => {
                        setSelectedPickupId(pickup.id);
                        setIsCollectModalOpen(true);
                      }}
                      className="rounded-lg bg-emerald-500/10 text-emerald-500 px-2.5 py-1 text-[10px] font-bold hover:bg-emerald-500/20 transition-all cursor-pointer"
                    >
                      Record Collection
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 1. Schedule Pickup Modal (Donor) */}
      {isScheduleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl border bg-card p-5 shadow-lg relative flex flex-col gap-4">
            <div>
              <h2 className="text-base font-bold tracking-tight">Schedule New UCO Pickup</h2>
              <p className="text-xs text-muted-foreground">Submit UCO request to dispatch a collector agent.</p>
            </div>
            
            <form onSubmit={handleScheduleSubmit} className="flex flex-col gap-3.5 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-foreground/80">Estimated Volume (Liters)</label>
                <input
                  type="number"
                  required
                  value={newRequest.estimated_volume}
                  onChange={(e) => setNewRequest({ ...newRequest, estimated_volume: Number(e.target.value) })}
                  className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-foreground/80">Oil Type / Quality Category</label>
                <select
                  value={newRequest.oil_type}
                  onChange={(e) => setNewRequest({ ...newRequest, oil_type: e.target.value })}
                  className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card cursor-pointer"
                >
                  <option value="Used Cooking Oil">Used Cooking Oil (Standard UCO)</option>
                  <option value="Yellow Grease">Yellow Grease</option>
                  <option value="Brown Grease">Brown Grease (Trap/Interceptors)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-foreground/80">Scheduled Date & Time Slot</label>
                <input
                  type="datetime-local"
                  required
                  value={newRequest.scheduled_slot}
                  onChange={(e) => setNewRequest({ ...newRequest, scheduled_slot: e.target.value })}
                  className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-foreground/80">Latitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={newRequest.latitude}
                    onChange={(e) => setNewRequest({ ...newRequest, latitude: Number(e.target.value) })}
                    className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-foreground/80">Longitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={newRequest.longitude}
                    onChange={(e) => setNewRequest({ ...newRequest, longitude: Number(e.target.value) })}
                    className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-2 border-t pt-3">
                <button
                  type="button"
                  onClick={() => setIsScheduleModalOpen(false)}
                  className="rounded-xl border px-4 py-2 hover:bg-muted text-foreground transition-all cursor-pointer font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-primary text-primary-foreground px-4 py-2 hover:opacity-95 font-bold shadow-md shadow-primary/10 transition-all cursor-pointer"
                >
                  Schedule Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Assign Collector Modal (Admin/Manager) */}
      {isAssignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl border bg-card p-5 shadow-lg relative flex flex-col gap-4">
            <div>
              <h2 className="text-base font-bold tracking-tight">Assign Collector Agent</h2>
              <p className="text-xs text-muted-foreground">Select a registered logistics collector to dispatch.</p>
            </div>
            
            <form onSubmit={handleAssignSubmit} className="flex flex-col gap-3.5 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-foreground/80">Collector ID (UUID)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. e0eebc99-9c0b-4ef8-bb6d-6bb9bd380a15"
                  value={collectorId}
                  onChange={(e) => setCollectorId(e.target.value)}
                  className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card"
                />
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Enter the UUID of the Collector agent to accept this pickup.
                </p>
              </div>

              <div className="flex justify-end gap-3 mt-2 border-t pt-3">
                <button
                  type="button"
                  onClick={() => setIsAssignModalOpen(false)}
                  className="rounded-xl border px-4 py-2 hover:bg-muted text-foreground transition-all cursor-pointer font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-primary text-primary-foreground px-4 py-2 hover:opacity-95 font-bold shadow-md shadow-primary/10 transition-all cursor-pointer"
                >
                  Assign Collector
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Record Collection Modal (Collector) */}
      {isCollectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl border bg-card p-5 shadow-lg relative flex flex-col gap-4">
            <div>
              <h2 className="text-base font-bold tracking-tight">Record Collection Details</h2>
              <p className="text-xs text-muted-foreground">Input verified oil quantity and perform quality testing checks.</p>
            </div>
            
            <form onSubmit={handleCollectionSubmit} className="flex flex-col gap-3.5 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-foreground/80">Actual Volume Collected (Liters)</label>
                <input
                  type="number"
                  required
                  value={collectionDetails.actual_volume}
                  onChange={(e) => setCollectionDetails({ ...collectionDetails, actual_volume: Number(e.target.value) })}
                  className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-foreground/80">Free Fatty Acid (FFA %)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={collectionDetails.ffa}
                    onChange={(e) => setCollectionDetails({ ...collectionDetails, ffa: Number(e.target.value) })}
                    className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-foreground/80">Moisture (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={collectionDetails.moisture}
                    onChange={(e) => setCollectionDetails({ ...collectionDetails, moisture: Number(e.target.value) })}
                    className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-foreground/80">Scale Weight Photo URL</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-muted-foreground"><ImageIcon className="h-4 w-4" /></span>
                  <input
                    type="text"
                    required
                    value={collectionDetails.photo_scale_url}
                    onChange={(e) => setCollectionDetails({ ...collectionDetails, photo_scale_url: e.target.value })}
                    className="w-full rounded-xl border bg-muted/30 pl-10 pr-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-foreground/80">Oil Transparency Photo URL</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-muted-foreground"><ImageIcon className="h-4 w-4" /></span>
                  <input
                    type="text"
                    required
                    value={collectionDetails.photo_oil_url}
                    onChange={(e) => setCollectionDetails({ ...collectionDetails, photo_oil_url: e.target.value })}
                    className="w-full rounded-xl border bg-muted/30 pl-10 pr-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-2 border-t pt-3">
                <button
                  type="button"
                  onClick={() => setIsCollectModalOpen(false)}
                  className="rounded-xl border px-4 py-2 hover:bg-muted text-foreground transition-all cursor-pointer font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-500 text-white px-4 py-2 hover:bg-emerald-600 font-bold shadow-md shadow-emerald-500/10 transition-all cursor-pointer"
                >
                  Complete Collection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PickupList;
