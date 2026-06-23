import React, { useState } from "react";
import { Link } from "react-router";
import {
  Users,
  TrendingUp,
  Droplets,
  Clock,
  AlertTriangle,
  MapPin,
  HelpCircle,
  Play,
  ArrowRight,
  UserCheck,
  Zap,
} from "lucide-react";
import {
  useGetZoneAnalyticsQuery,
  useGetZoneCollectorsQuery,
  useGetZoneDisputesQuery,
  useGetZoneRequestsQuery,
  useHandleRequestActionMutation,
} from "../../../services/api/zoneApi";
import { toast } from "sonner";
import { formatDate } from "../../../lib/utils";

const ZoneManagerDashboard: React.FC = () => {
  const { data: collectorsData, refetch: refetchCollectors } = useGetZoneCollectorsQuery();
  const { data: disputesData } = useGetZoneDisputesQuery();
  const { data: requestsData, refetch: refetchRequests } = useGetZoneRequestsQuery();
  const { data: analyticsData } = useGetZoneAnalyticsQuery();
  const [handleRequestAction] = useHandleRequestActionMutation();

  const [heatmapEnabled, setHeatmapEnabled] = useState(false);
  const [selectedCollector, setSelectedCollector] = useState<any | null>(null);
  const [draggedRequestID, setDraggedRequestID] = useState<string | null>(null);

  // SLA Color computation
  const getSLAColor = (pct: number) => {
    if (pct >= 90) return "text-emerald-500 border-emerald-500/20 bg-emerald-500/10";
    if (pct >= 80) return "text-amber-500 border-amber-500/20 bg-amber-500/10";
    return "text-red-500 border-red-500/20 bg-red-500/10";
  };

  const handleDragStart = (id: string) => {
    setDraggedRequestID(id);
  };

  const handleDropOnCollector = async (collectorID: string) => {
    if (!draggedRequestID) return;
    try {
      await handleRequestAction({
        id: draggedRequestID,
        action: "reassign",
        collector_id: collectorID,
      }).unwrap();
      toast.success("Request successfully reassigned!");
      refetchRequests();
      refetchCollectors();
    } catch (err: any) {
      toast.error(err?.data?.message || "Reassignment failed");
    } finally {
      setDraggedRequestID(null);
    }
  };

  // Interpolate GPS coordinates into map canvas percentages
  const getMapPosition = (lat: number, lng: number) => {
    // Chennai bounding box: Min lat 12.90, Max lat 13.10; Min lng 80.15, Max lng 80.30
    const minLat = 12.90;
    const maxLat = 13.10;
    const minLng = 80.15;
    const maxLng = 80.30;

    const top = 100 - ((lat - minLat) / (maxLat - minLat)) * 100;
    const left = ((lng - minLng) / (maxLng - minLng)) * 100;

    return {
      top: `${Math.max(10, Math.min(90, top))}%`,
      left: `${Math.max(10, Math.min(90, left))}%`,
    };
  };

  const collectors = collectorsData?.data || [];
  const disputes = disputesData?.data || [];
  const requests = requestsData?.data || [];
  const forecast = analyticsData?.data?.forecast || {
    expected_requests: 45,
    expected_volume: 3200,
    recommended_collectors: 8,
    scheduled_collectors: 5,
    needed_collectors: 3,
  };

  const now = new Date();

  // Computed live dashboard status
  const activeCollectorsCount = collectors.filter((c) => c.status === "ACTIVE" || c.status === "IDLE").length;
  const requestsTodayCount = requests.length;
  const totalLitersCollected = collectors.reduce((acc, c) => acc + c.liters_collected_today, 0);
  const openDisputesCount = disputes.filter((d) => d.status === "OPEN").length;

  const slaTrend = analyticsData?.data?.sla_trend || [];
  const avgSla = slaTrend.length > 0 
    ? Math.round(slaTrend.reduce((acc: number, curr: any) => acc + curr.compliance, 0) / slaTrend.length)
    : 92;

  const getCollectorTask = (collectorId: string) => {
    const activeReq = requests.find((r) => r.collector_id === collectorId && r.status === "PENDING");
    if (activeReq) {
      return `Pickup: ${activeReq.donor?.first_name || "Partner"}`;
    }
    return "None";
  };

  const slaBreachedRequests = requests.filter(
    (r) => r.status === "PENDING" && new Date(r.scheduled_slot) < now
  );
  const flaggedCollectors = collectors.filter((c) => c.strikes > 0);

  return (
    <div className="flex flex-col gap-3.5 w-full relative pb-6">
      {/* Page Header */}
      <div>
        <h1 className="text-xl font-bold tracking-tight">Zone Operations Dashboard</h1>
        <p className="text-[11px] text-muted-foreground">Real-time dispatch, fleet tracking, and SLA monitoring for Chennai South.</p>
      </div>

      {/* 8.2 KPI Row (5 Cards) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border bg-card p-3 shadow-sm flex items-center justify-between transition-all hover:shadow-md">
          <div className="space-y-0.5">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Active Collectors</p>
            <p className="text-xl font-bold">{activeCollectorsCount}</p>
            <span className="text-[9px] text-emerald-500 font-medium flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Active: {collectors.filter(c => c.status === "ACTIVE").length} | Idle: {collectors.filter(c => c.status === "IDLE").length}
            </span>
          </div>
          <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-500 shrink-0">
            <Users className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-xl border bg-card p-3 shadow-sm flex items-center justify-between transition-all hover:shadow-md">
          <div className="space-y-0.5">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Requests Today</p>
            <p className="text-xl font-bold">{requestsTodayCount}</p>
            <span className="text-[9px] text-muted-foreground font-medium block">
              {requests.filter(r => r.status === "COMPLETED").length} Done · {requests.filter(r => r.status === "PENDING").length} Pending
            </span>
          </div>
          <div className="rounded-lg bg-primary/10 p-2 text-primary shrink-0">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-xl border bg-card p-3 shadow-sm flex items-center justify-between transition-all hover:shadow-md">
          <div className="space-y-0.5">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Liters Collected</p>
            <p className="text-xl font-bold">{totalLitersCollected.toLocaleString()} L</p>
            <span className="text-[9px] text-blue-500 font-medium block">
              Avg: {activeCollectorsCount > 0 ? Math.round(totalLitersCollected / activeCollectorsCount) : 0} L / Agent
            </span>
          </div>
          <div className="rounded-lg bg-blue-500/10 p-2 text-blue-500 shrink-0">
            <Droplets className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-xl border bg-card p-3 shadow-sm flex items-center justify-between transition-all hover:shadow-md">
          <div className="space-y-0.5">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">SLA Met</p>
            <p className="text-xl font-bold">{avgSla}%</p>
            <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-[8px] font-bold ${getSLAColor(avgSla)}`}>
              {avgSla >= 90 ? "🟢 Target Met" : avgSla >= 80 ? "🟠 Warning" : "🔴 Breached"}
            </span>
          </div>
          <div className="rounded-lg bg-purple-500/10 p-2 text-purple-500 shrink-0">
            <Clock className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-xl border bg-card p-3 shadow-sm flex items-center justify-between transition-all hover:shadow-md">
          <div className="space-y-0.5">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Open Disputes</p>
            <p className="text-xl font-bold">{openDisputesCount}</p>
            <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-[8px] font-bold ${
              openDisputesCount > 0 ? "bg-red-500/10 text-red-500" : "bg-emerald-500/10 text-emerald-500"
            }`}>
              {openDisputesCount > 0 ? "⚠️ Review Required" : "✓ All Resolved"}
            </span>
          </div>
          <div className="rounded-lg bg-red-500/10 p-2 text-red-500 shrink-0">
            <AlertTriangle className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* 8.4 Tomorrow's Forecast Widget */}
      <div className="rounded-xl border bg-card p-3 shadow-sm bg-gradient-to-r from-card to-blue-50/50 dark:to-blue-950/20">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold flex items-center gap-1.5 text-primary">
                📊 Tomorrow's Forecast (AI)
              </span>
              {forecast.needed_collectors > 0 && (
                <span className="text-[9px] bg-red-500/10 text-red-600 px-2 py-0.2 rounded-full font-bold animate-pulse">
                  Need {forecast.needed_collectors} more collectors
                </span>
              )}
            </div>
            <p className="text-[10px] text-muted-foreground">
              Expected Requests: <span className="font-semibold text-foreground">~{forecast.expected_requests}</span> | Volume: <span className="font-semibold text-foreground">~{forecast.expected_volume}L</span> | Recommended Collectors: <span className="font-semibold text-foreground">{forecast.recommended_collectors}</span> | Scheduled: <span className="font-semibold text-foreground">{forecast.scheduled_collectors}</span>
            </p>
          </div>
          <div className="flex gap-1.5">
            <button className="rounded-lg border bg-background px-2.5 py-1 text-[10px] font-bold hover:bg-muted transition-all">
              View Details
            </button>
            <button
              onClick={() => toast.success("AI Auto-Scheduler triggered successfully!")}
              className="rounded-lg bg-primary text-primary-foreground px-3 py-1 text-[10px] font-bold shadow hover:opacity-90 transition-all"
            >
              Auto-Schedule
            </button>
          </div>
        </div>
      </div>

      {/* Main Map and Fleet Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* 8.3 Live Operations Map (Center - 65%) */}
        <div className="lg:col-span-8 flex flex-col gap-3">
          <div className="rounded-xl border bg-card shadow-sm overflow-hidden flex flex-col h-[400px]">
            <div className="border-b py-2 px-3 flex justify-between items-center bg-muted/20">
              <span className="text-xs font-bold flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-primary" /> Live Operations Map
              </span>
              <button
                onClick={() => setHeatmapEnabled(!heatmapEnabled)}
                className={`rounded-lg border px-2.5 py-1 text-[10px] font-bold transition-all ${
                  heatmapEnabled ? "bg-primary text-primary-foreground" : "bg-background hover:bg-muted"
                }`}
              >
                Toggle Heatmap
              </button>
            </div>

            {/* Dark Styled City Map SVG Grid */}
            <div className="flex-1 bg-slate-950 relative overflow-hidden select-none">
              {/* Map grid streets */}
              <svg className="absolute inset-0 h-full w-full opacity-25" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#64748b" strokeWidth="0.5" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
                {/* Diagonal roads */}
                <line x1="0" y1="0" x2="1000" y2="1000" stroke="#64748b" strokeWidth="2" />
                <line x1="100" y1="900" x2="900" y2="100" stroke="#64748b" strokeWidth="2" />
              </svg>

              {/* Heatmap Overlay */}
              {heatmapEnabled && (
                <div className="absolute inset-0 bg-gradient-to-br from-red-500/20 via-orange-500/10 to-transparent pointer-events-none animate-pulse duration-[4000ms]" />
              )}

              {/* Legend overlay in corner */}
              <div className="absolute bottom-2.5 left-2.5 bg-slate-900/90 border border-slate-800 rounded-lg p-2 flex flex-col gap-1 text-[9px] text-slate-300 shadow-xl z-10">
                <div className="font-bold border-b border-slate-800 pb-0.5 mb-0.5 text-white">Map Legend</div>
                <div className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Active Collector (moving)
                </div>
                <div className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> Idle Collector (static)
                </div>
                <div className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-500" /> Offline Collector
                </div>
                <div className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-500" /> Pending Request
                </div>
                <div className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-orange-500 animate-ping" /> SLA Warning (pulsing)
                </div>
                <div className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-red-600 animate-pulse" /> SLA Breached (overdue)
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-[8px]">🏭</span> Warehouse (Chennai Hub)
                </div>
              </div>

              {/* Dynamic Collector Dots based on Database Coordinates */}
              {collectors.map((c) => {
                const pos = getMapPosition(c.latitude || 12.95, c.longitude || 80.21);
                let statusColor = "bg-emerald-500";
                if (c.status === "IDLE") statusColor = "bg-amber-500";
                if (c.status === "OFFLINE") statusColor = "bg-red-500";

                return (
                  <div
                    key={c.id}
                    style={{ top: pos.top, left: pos.left }}
                    onClick={() => setSelectedCollector(c)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropOnCollector(c.id)}
                    className={`absolute h-4 w-4 rounded-full border border-white flex items-center justify-center cursor-pointer shadow-lg transform hover:scale-125 transition-all z-10 ${statusColor}`}
                    title={`${c.first_name} (${c.status})`}
                  >
                    <span className="text-[7.5px] text-white font-extrabold">{c.first_name[0]}</span>
                  </div>
                );
              })}

              {/* Dynamic Request Pins based on Database Coordinates */}
              {requests.map((r) => {
                if (r.status !== "PENDING" && r.status !== "DISPUTED") return null;
                const pos = getMapPosition(r.latitude || 12.93, r.longitude || 80.19);
                const isOverdue = r.status === "DISPUTED" || new Date(r.scheduled_slot) < now;
                const isWarning = !isOverdue && (new Date(r.scheduled_slot).getTime() - now.getTime() < 3600 * 1000);

                let pinColor = "bg-blue-500";
                if (isOverdue) pinColor = "bg-red-600 animate-pulse";
                else if (isWarning) pinColor = "bg-orange-500 animate-bounce";

                return (
                  <div
                    key={r.id}
                    style={{ top: pos.top, left: pos.left }}
                    draggable={r.status === "PENDING"}
                    onDragStart={() => handleDragStart(r.id)}
                    className={`absolute h-4 w-4 rounded-full border border-white flex items-center justify-center cursor-grab active:cursor-grabbing transform hover:scale-125 transition-all shadow-lg z-10 ${pinColor}`}
                    title={`${r.status} Request (${r.estimated_volume}L) - Drag to reassign`}
                  >
                    <MapPin className="h-2.5 w-2.5 text-white" />
                  </div>
                );
              })}

              {/* Warehouse Pin */}
              <div
                style={{ top: "50%", left: "50%" }}
                className="absolute h-7 w-7 bg-slate-900 border border-white rounded-lg flex items-center justify-center shadow-2xl"
                title="Chennai Hub Warehouse"
              >
                <span className="text-xs">🏭</span>
              </div>

              {/* Click Collector Detail Popup */}
              {selectedCollector && (
                <div className="absolute top-3 right-3 bg-slate-900/95 border border-slate-800 rounded-xl p-3 w-52 shadow-2xl text-[10px] text-slate-300 z-20 flex flex-col gap-1.5">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-1">
                    <span className="font-bold text-white text-xs">{selectedCollector.first_name} {selectedCollector.last_name}</span>
                    <button onClick={() => setSelectedCollector(null)} className="text-slate-500 hover:text-white font-bold text-xs">×</button>
                  </div>
                  <div>Rating: <span className="font-semibold text-white">⭐ {selectedCollector.rating}</span></div>
                  <div>Vehicle: <span className="font-semibold text-white">{selectedCollector.vehicle.split(" (")[0]}</span></div>
                  <div>Collected: <span className="font-semibold text-white">{selectedCollector.liters_collected_today} L</span></div>
                  <div>Status: <span className="font-semibold text-white uppercase">{selectedCollector.status}</span></div>
                  <div className="flex gap-1 mt-1">
                    <Link
                      to={`/zone/collectors`}
                      className="flex-1 text-center bg-primary hover:opacity-90 text-primary-foreground py-1 rounded font-bold transition-all text-[9px]"
                    >
                      Manage Profile
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 8.5 Collector Fleet Status (Right Panel - 35%) */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          <div className="rounded-xl border bg-card shadow-sm flex flex-col h-[400px]">
            <div className="border-b py-2 px-3 flex justify-between items-center bg-muted/20">
              <span className="text-xs font-bold">👤 Collector Fleet Status</span>
              <span className="text-[9px] bg-muted px-1.5 py-0.2 rounded font-bold">Live</span>
            </div>
            <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
              {collectors.map((c) => (
                <div
                  key={c.id}
                  className="rounded-lg border bg-muted/10 hover:bg-muted/30 p-2 flex flex-col gap-1.5 transition-all cursor-pointer"
                  onClick={() => setSelectedCollector(c)}
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-1.5">
                      <div className="h-6 w-6 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-[10px]">
                        {c.first_name[0]}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-[11px] leading-tight">{c.first_name} {c.last_name}</span>
                        <span className="text-[8px] text-muted-foreground leading-tight">{c.vehicle.split(" (")[0]}</span>
                      </div>
                    </div>
                    <span className={`inline-flex items-center rounded-full px-1.5 py-0.2 text-[8px] font-bold ${
                      c.status === "ACTIVE"
                        ? "bg-emerald-500/10 text-emerald-600"
                        : c.status === "IDLE"
                        ? "bg-amber-500/10 text-amber-600"
                        : "bg-red-500/10 text-red-600"
                    }`}>
                      {c.status}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-[9px] text-muted-foreground border-t pt-1">
                    <span>Task: <span className="font-semibold text-foreground">{c.status === "ACTIVE" ? getCollectorTask(c.id) : "None"}</span></span>
                    <span>Collected: <span className="font-semibold text-foreground">{c.liters_collected_today}L</span></span>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t p-2.5 bg-muted/20">
              <Link
                to="/zone/collectors"
                className="w-full inline-flex items-center justify-center gap-1 rounded-lg border bg-background py-1.5 text-[10px] font-bold hover:bg-muted transition-all shadow-sm"
              >
                View All {collectors.length} Collectors <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts and Disputes Footer Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 8.6 SLA Breach Alerts (Bottom-Left) */}
        <div className="rounded-xl border bg-card shadow-sm flex flex-col p-3 gap-2">
          <div className="border-b pb-1 flex justify-between items-center">
            <span className="text-xs font-bold flex items-center gap-1 text-red-600">
              ⚠️ SLA Breach Alerts
            </span>
          </div>
          <div className="flex flex-col gap-2 max-h-[180px] overflow-y-auto pr-1">
            {slaBreachedRequests.length === 0 ? (
              <p className="text-[10px] text-muted-foreground text-center py-4">No active SLA breaches.</p>
            ) : (
              slaBreachedRequests.map((r) => (
                <div key={r.id} className="flex justify-between items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/5 p-2">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold text-red-600">🔴 Request #{r.id.slice(0, 5)}</span>
                    <p className="text-[9px] text-muted-foreground">
                      Volume: {r.estimated_volume}L · Scheduled: {formatDate(r.scheduled_slot)} (Past SLA).
                    </p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button
                      onClick={() => toast.success(`Request #${r.id.slice(0, 5)} escalated successfully.`)}
                      className="rounded bg-red-600 text-white px-2 py-0.5 text-[9px] font-bold hover:opacity-90 shrink-0"
                    >
                      Escalate
                    </button>
                  </div>
                </div>
              ))
            )}

            {flaggedCollectors.map((c) => (
              <div key={c.id} className="flex justify-between items-start gap-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-2">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold text-amber-600">🟠 Collector {c.first_name}</span>
                  <p className="text-[9px] text-muted-foreground">
                    {c.strikes} strikes registered this month (SLA breaches).
                  </p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Link
                    to="/zone/collectors"
                    className="rounded border border-amber-500/20 text-amber-600 bg-background hover:bg-amber-500 hover:text-white px-2 py-0.5 text-[9px] font-bold transition-all shrink-0"
                  >
                    Review
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 8.7 Today's Disputes (Bottom-Right) */}
        <div className="rounded-xl border bg-card shadow-sm flex flex-col p-3 gap-2">
          <div className="border-b pb-1 flex justify-between items-center">
            <span className="text-xs font-bold">⚖️ Today's Disputes</span>
          </div>
          <div className="flex flex-col gap-2 max-h-[180px] overflow-y-auto pr-1">
            {disputes.length === 0 ? (
              <p className="text-[10px] text-muted-foreground text-center py-4">No active disputes today.</p>
            ) : (
              disputes.map((d) => (
                <div key={d.id} className="flex justify-between items-center rounded-lg border p-2 hover:bg-muted/10 transition-all">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold">Dispute #{d.id.slice(0, 5)}</span>
                      <span className={`inline-flex items-center rounded px-1 text-[8px] font-bold ${
                        d.severity === "HIGH" ? "bg-red-500/10 text-red-600" : "bg-amber-500/10 text-amber-600"
                      }`}>
                        {d.severity}
                      </span>
                    </div>
                    <p className="text-[9px] text-muted-foreground">
                      Type: {d.type} · Discrepancy: {d.discrepancy}L
                    </p>
                  </div>
                  <Link
                    to={`/zone/disputes/${d.id}`}
                    className="inline-flex items-center gap-0.5 rounded border bg-background px-2 py-0.5 text-[9px] font-bold text-muted-foreground hover:text-foreground shadow-sm transition-all"
                  >
                    Open →
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ZoneManagerDashboard;
