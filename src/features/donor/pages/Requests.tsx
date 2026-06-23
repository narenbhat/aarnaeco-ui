import React, { useState, useEffect } from "react";
import { Link } from "react-router";
import {
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  FileCheck,
  MapPin,
  Clock,
  Droplets,
  Download,
  RefreshCw,
} from "lucide-react";
import { useGetPickupsQuery as useGetPickups, useUpdatePickupStatusMutation as useUpdatePickupStatus } from "../../../services/api/pickupApi";
import LiveTrackingMap from "../../../components/common/LiveTrackingMap";

const Requests: React.FC = () => {
  const { data: response, isLoading, refetch } = useGetPickups({});
  const [updatePickupStatus] = useUpdatePickupStatus();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Tracking Modal State
  const [trackingPickup, setTrackingPickup] = useState<any | null>(null);
  const [liveCoords, setLiveCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  useEffect(() => {
    if (!trackingPickup) {
      setLiveCoords(null);
      return;
    }

    // Set initial coordinates if collector has them
    if (trackingPickup.collector?.current_latitude && trackingPickup.collector?.current_longitude) {
      setLiveCoords({
        latitude: trackingPickup.collector.current_latitude,
        longitude: trackingPickup.collector.current_longitude,
      });
    }

    const token = localStorage.getItem("token") || "";
    const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api/v1";
    
    // Connect to SSE stream
    const eventSource = new EventSource(`${API_BASE}/pickups/${trackingPickup.id}/tracking/stream?token=${encodeURIComponent(token)}`);

    eventSource.addEventListener('location', (event: any) => {
      try {
        const data = JSON.parse(event.data);
        if (data.latitude && data.longitude) {
          setLiveCoords({
            latitude: data.latitude,
            longitude: data.longitude,
          });
        }
      } catch (err) {
        console.error("Failed to parse SSE location data:", err);
      }
    });

    let pollInterval: any;

    eventSource.onerror = (err) => {
      console.warn("SSE connection error or closed, falling back to REST polling", err);
      eventSource.close();
      
      // Start polling REST fallback if not already started
      if (!pollInterval) {
        const fetchLatestLocation = async () => {
          try {
            const res = await fetch(`${API_BASE}/pickups/${trackingPickup.id}/tracking/latest?token=${encodeURIComponent(token)}`);
            const json = await res.json();
            if (json.status === "success" && json.data) {
              setLiveCoords({
                latitude: json.data.latitude,
                longitude: json.data.longitude,
              });
            }
          } catch (pollErr) {
            console.warn("Polling fallback location update failed:", pollErr);
          }
        };
        pollInterval = setInterval(fetchLatestLocation, 8000);
        fetchLatestLocation();
      }
    };

    return () => {
      eventSource.close();
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [trackingPickup]);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const handleConfirmVolume = async (id: string) => {
    try {
      await updatePickupStatus({ id, status: "COMPLETED" }).unwrap();
      alert("Volume confirmed! Payout will be processed immediately.");
      refetch();
    } catch (err) {
      console.error("Failed to confirm volume:", err);
      alert("Failed to confirm volume. Please try again.");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
      case "Paid":
        return <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-500">Paid / Completed</span>;
      case "COLLECTED":
        return <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-[10px] font-bold text-blue-500">Collected (Confirm Volume)</span>;
      case "DISPUTED":
        return <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-[10px] font-bold text-red-500">Disputed</span>;
      case "PENDING":
        return <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-400">Pending</span>;
      case "ASSIGNED":
        return <span className="rounded-full bg-indigo-500/10 px-2 py-0.5 text-[10px] font-bold text-indigo-500">Collector Assigned</span>;
      case "EN_ROUTE":
        return <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-[10px] font-bold text-blue-500">En Route (Live)</span>;
      case "ARRIVED":
        return <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-500">Arrived</span>;
      default:
        return <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-400">{status}</span>;
    }
  };

  const requests = response?.data || [];

  const filteredRequests = requests.filter((r) => {
    const matchesSearch = r.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (r.collector ? `${r.collector.first_name} ${r.collector.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) : false);
    const matchesStatus = statusFilter === "All" || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Collection Requests</h1>
          <p className="text-xs text-muted-foreground">Verify collection volumes, audit reports, and tracking history.</p>
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          className="flex items-center gap-1.5 rounded-lg border bg-card px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground shadow-sm transition-all"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      {/* Filters & Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-card border rounded-xl p-4 shadow-sm">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by Request ID or Collector name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-lg border bg-background pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-white"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border bg-background px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer text-muted-foreground"
            >
              <option value="All">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="COLLECTED">Collected</option>
              <option value="COMPLETED">Completed</option>
              <option value="DISPUTED">Disputed</option>
            </select>
          </div>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="flex items-center justify-center gap-1.5 rounded-lg border bg-background px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground shadow-sm transition-all"
        >
          <Download className="h-3.5 w-3.5" /> Export PDF
        </button>
      </div>

      {/* Requests Ledger Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="flex h-32 items-center justify-center">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="flex h-32 flex-col items-center justify-center text-xs text-muted-foreground gap-1.5">
            <Clock className="h-8 w-8 text-slate-600" />
            <span>No requests match your filter.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b bg-muted/40 font-semibold text-muted-foreground">
                  <th className="p-4">Request ID</th>
                  <th className="p-4">Date & Time</th>
                  <th className="p-4">Est. Vol</th>
                  <th className="p-4">Actual Vol</th>
                  <th className="p-4">Collector</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Payout</th>
                  <th className="p-4 text-center">Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((req) => {
                  const isExpanded = expandedId === req.id;
                  const collectorName = req.collector 
                    ? `${req.collector.first_name} ${req.collector.last_name}` 
                    : "Not Assigned";
                  return (
                    <React.Fragment key={req.id}>
                      <tr className="border-b hover:bg-muted/10 transition-colors">
                        <td className="p-4 font-mono font-semibold text-foreground truncate max-w-[120px]">{req.id}</td>
                        <td className="p-4 text-muted-foreground">
                          {new Date(req.created_at).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                        <td className="p-4 font-medium">{req.estimated_volume} L</td>
                        <td className="p-4 font-medium">{req.actual_volume ? `${req.actual_volume} L` : "—"}</td>
                        <td className="p-4">
                          <div className="flex flex-col">
                            <span className="font-semibold text-foreground">{collectorName}</span>
                            {req.collector && (
                              <span className="text-[10px] text-amber-500 font-semibold">⭐ 4.8</span>
                            )}
                          </div>
                        </td>
                        <td className="p-4">{getStatusBadge(req.status)}</td>
                        <td className="p-4 text-right font-bold text-foreground">
                          {req.payout_amount ? `₹${req.payout_amount.toLocaleString("en-IN")}` : "—"}
                        </td>
                        <td className="p-4 text-center">
                          <button
                            type="button"
                            onClick={() => toggleExpand(req.id)}
                            className="rounded p-1 hover:bg-muted text-muted-foreground hover:text-foreground transition-all cursor-pointer"
                          >
                            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          </button>
                        </td>
                      </tr>

                      {/* Expanded Content Drawer */}
                      {isExpanded && (
                        <tr>
                          <td colSpan={8} className="p-4 bg-muted/20 border-b">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs text-slate-300">
                              {/* Segment 1: QA Info */}
                              <div className="rounded-xl border bg-card p-4 shadow-sm space-y-3">
                                <h3 className="font-bold flex items-center gap-1.5 text-foreground">
                                  <FileCheck className="h-4 w-4 text-primary" /> QA Lab Grade
                                </h3>
                                <div className="space-y-1.5">
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Assigned Grade:</span>
                                    <span className={`font-bold text-emerald-500`}>
                                      {req.grade || "Awaiting Test"}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">FFA (Free Fatty Acids):</span>
                                    <span className="font-medium text-foreground">{req.ffa ? `${req.ffa}%` : "—"}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Moisture Content:</span>
                                    <span className="font-medium text-foreground">{req.moisture ? `${req.moisture}%` : "—"}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Oil Classification:</span>
                                    <span className="font-medium text-foreground">{req.oil_type} Oil</span>
                                  </div>
                                </div>
                              </div>

                              {/* Segment 2: Photos / Evidence */}
                              <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col gap-2">
                                <h3 className="font-bold flex items-center gap-1.5 text-foreground">
                                  <Droplets className="h-4 w-4 text-primary" /> Visual Verification
                                </h3>
                                <div className="grid grid-cols-2 gap-2 flex-1">
                                  {req.photo_scale_url ? (
                                    <img src={req.photo_scale_url} alt="Scale calibration check" className="rounded-lg object-cover h-20 w-full border" />
                                  ) : (
                                    <div className="rounded-lg border bg-muted/40 flex items-center justify-center text-[10px] text-muted-foreground p-2 text-center h-20">
                                      No Scale Photo
                                    </div>
                                  )}
                                  {req.photo_oil_url ? (
                                    <img src={req.photo_oil_url} alt="Oil test check" className="rounded-lg object-cover h-20 w-full border" />
                                  ) : (
                                    <div className="rounded-lg border bg-muted/40 flex items-center justify-center text-[10px] text-muted-foreground p-2 text-center h-20">
                                      No Oil Photo
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Segment 3: Actions */}
                              <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col justify-between gap-3">
                                <div className="space-y-2">
                                  <h3 className="font-bold flex items-center gap-1.5 text-foreground">
                                    <MapPin className="h-4 w-4 text-primary" /> Dispatch Context
                                  </h3>
                                  <div className="space-y-1 text-muted-foreground">
                                    <p className="flex items-center gap-1"><Clock className="h-3 w-3" /> Scheduled: Slot Window</p>
                                    <p className="flex items-center gap-1 truncate"><MapPin className="h-3 w-3" /> Coordinates: {req.latitude.toFixed(4)}, {req.longitude.toFixed(4)}</p>
                                  </div>
                                </div>

                                <div className="flex gap-2">
                                  {req.status === "COLLECTED" && (
                                    <button
                                      type="button"
                                      onClick={() => handleConfirmVolume(req.id)}
                                      className="flex-1 rounded-lg bg-primary hover:opacity-90 text-white font-bold py-2 transition-all cursor-pointer text-center"
                                    >
                                      Confirm Volume
                                    </button>
                                  )}
                                  {(req.status === "ASSIGNED" || req.status === "EN_ROUTE" || req.status === "ARRIVED") && (
                                    <button
                                      type="button"
                                      onClick={() => setTrackingPickup(req)}
                                      className="flex-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 text-center transition-all flex items-center justify-center gap-1.5 cursor-pointer text-[11px]"
                                    >
                                      <MapPin className="h-3.5 w-3.5" /> Track Live
                                    </button>
                                  )}
                                  <Link
                                    to={`/donor/disputes/${req.id}`}
                                    className="flex-1 rounded-lg border border-red-500/30 bg-red-500/5 hover:bg-red-500/10 text-red-500 font-bold py-2 text-center transition-all flex items-center justify-center gap-1"
                                  >
                                    <AlertTriangle className="h-3 w-3" /> Raise Dispute
                                  </Link>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Real-time Tracking Modal */}
      {trackingPickup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-700 bg-slate-900 text-white shadow-2xl overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 p-4">
              <div>
                <h2 className="text-base font-bold flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  Live Collector Tracking
                </h2>
                <p className="text-[10px] text-slate-400">Request ID: {trackingPickup.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setTrackingPickup(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4">
              {/* Map */}
              <LiveTrackingMap
                collectorLat={liveCoords?.latitude}
                collectorLng={liveCoords?.longitude}
                destinationLat={trackingPickup.latitude}
                destinationLng={trackingPickup.longitude}
                collectorName={
                  trackingPickup.collector
                    ? `${trackingPickup.collector.first_name} ${trackingPickup.collector.last_name}`
                    : "Collector"
                }
              />

              {/* Status & Info Card */}
              <div className="grid grid-cols-2 gap-4 bg-slate-950/50 border border-slate-800 rounded-xl p-4 text-xs">
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-400">Collector Details</h4>
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center font-bold text-indigo-400">
                      {trackingPickup.collector ? trackingPickup.collector.first_name[0] : "?"}
                    </div>
                    <div>
                      <p className="font-bold text-white">
                        {trackingPickup.collector
                          ? `${trackingPickup.collector.first_name} ${trackingPickup.collector.last_name}`
                          : "Assigned Collector"}
                      </p>
                      <p className="text-[10px] text-amber-500 font-semibold">⭐ 4.8 (Scooter Rider)</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 border-l border-slate-800 pl-4">
                  <h4 className="font-bold text-slate-400">Delivery Context</h4>
                  <div className="space-y-1">
                    <p className="text-slate-300">
                      <span className="text-slate-500 font-semibold">Status:</span>{" "}
                      <span className="text-indigo-400 font-bold">{trackingPickup.status}</span>
                    </p>
                    <p className="text-slate-300">
                      <span className="text-slate-500 font-semibold">Live Position:</span>{" "}
                      {liveCoords
                        ? `${liveCoords.latitude.toFixed(5)}, ${liveCoords.longitude.toFixed(5)}`
                        : "Waiting for GPS..."}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t border-slate-800 bg-slate-950/30 px-5 py-3 flex justify-end">
              <button
                type="button"
                onClick={() => setTrackingPickup(null)}
                className="rounded-lg bg-slate-800 hover:bg-slate-700 px-4 py-2 text-xs font-semibold text-white transition-all cursor-pointer"
              >
                Close Map
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Requests;
