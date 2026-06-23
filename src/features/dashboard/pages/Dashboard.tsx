import React from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../../app/store";
import { Link } from "react-router";
import ZoneManagerDashboard from "../../zone/pages/ZoneManagerDashboard";
import CollectorDashboard from "../../collector/pages/CollectorDashboard";
import { useGetPickupsQuery } from "../../../services/api/pickupApi";
import { useGetTanksQuery } from "../../../services/api/tankApi";
import { formatDate } from "../../../lib/utils";
import LiveTrackingMap from "../../../components/common/LiveTrackingMap";

import {
  Users as UsersIcon,
  ShieldCheck,
  KeyRound,
  Activity,
  UserPlus,
  Lock,
  RefreshCw,
  Truck,
  Database,
  Gavel,
  Droplets,
  Calendar,
  Sparkles,
  TrendingUp,
  MapPin,
  ClipboardList,
  AlertCircle,
  Clock,
  Zap,
  Plus,
  DollarSign,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

// Mock Data for Charts
const growthData = [
  { month: "Jan", users: 400 },
  { month: "Feb", users: 600 },
  { month: "Mar", users: 800 },
  { month: "Apr", users: 1200 },
  { month: "May", users: 1800 },
  { month: "Jun", users: 2400 },
];

const loginActivityData = [
  { day: "Mon", logins: 120 },
  { day: "Tue", logins: 200 },
  { day: "Wed", logins: 150 },
  { day: "Thu", logins: 300 },
  { day: "Fri", logins: 250 },
  { day: "Sat", logins: 90 },
  { day: "Sun", logins: 70 },
];

const roleDistributionData = [
  { name: "Super Admin", value: 3 },
  { name: "Admin", value: 15 },
  { name: "Donors", value: 45 },
  { name: "Collectors", value: 20 },
  { name: "Warehouse Admins", value: 10 },
  { name: "Recyclers", value: 7 },
];

const COLORS = ["#10b981", "#3b82f6", "#8b5cf6", "#f59e0b", "#ef4444", "#64748b"];

const Dashboard: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const userRoles = user?.roles || [];
  
  const isDonor = userRoles.includes("DONOR");
  const isCollector = userRoles.includes("COLLECTOR");
  const isWarehouse = userRoles.includes("WAREHOUSE_ADMIN");
  const isRecycler = userRoles.includes("RECYCLER");
  const isZoneManager = userRoles.includes("ZONE_MANAGER");
  const isAdminOrManager = userRoles.includes("SUPER_ADMIN") || userRoles.includes("ADMIN");

  const getGreeting = () => {
    return `Welcome back, ${user?.first_name || "EcoLoop Partner"}! 👋`;
  };

  // Fetch pickups if user is donor
  const { data: pickupsResponse } = useGetPickupsQuery({}, { skip: !isDonor });
  const pickups = pickupsResponse?.data || [];
  
  const completedPickups = pickups.filter(
    (p) => p.status === "COMPLETED" || p.status === "COLLECTED"
  );
  const totalLitersRecycled = completedPickups.reduce(
    (acc, p) => acc + (p.actual_volume || p.estimated_volume || 0),
    0
  );
  
  const totalPayouts = completedPickups.reduce(
    (acc, p) => acc + (p.payout_amount || (p.actual_volume || p.estimated_volume || 0) * 18),
    0
  );
  
  const co2Offset = totalLitersRecycled * 0.0025; // Tons

  // Fetch warehouse tanks if user is WAREHOUSE_ADMIN
  const { data: tanksResponse } = useGetTanksQuery(undefined, { skip: !isWarehouse });
  const tanks = tanksResponse?.data || [];

  const totalCapacity = tanks.reduce((acc, t) => acc + t.capacity, 0);
  const totalVolume = tanks.reduce((acc, t) => acc + t.current_volume, 0);
  const usagePercent = totalCapacity > 0 ? (totalVolume / totalCapacity) * 100 : 0;

  const gradeAVolume = tanks.filter((t) => t.grade === "GRADE_A").reduce((acc, t) => acc + t.current_volume, 0);
  const gradeBVolume = tanks.filter((t) => t.grade === "GRADE_B").reduce((acc, t) => acc + t.current_volume, 0);
  const gradeCVolume = tanks.filter((t) => t.grade === "GRADE_C").reduce((acc, t) => acc + t.current_volume, 0);

  // Real-time Liters Recycled Growth (v/s last month)
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

  let volumeLast30Days = 0;
  let volumePrev30Days = 0;

  completedPickups.forEach((p) => {
    const date = new Date(p.scheduled_slot || p.updated_at || p.created_at);
    const vol = p.actual_volume || p.estimated_volume || 0;
    if (date >= thirtyDaysAgo && date <= now) {
      volumeLast30Days += vol;
    } else if (date >= sixtyDaysAgo && date < thirtyDaysAgo) {
      volumePrev30Days += vol;
    }
  });

  let volumeGrowthPercentage = 0;
  if (volumePrev30Days > 0) {
    volumeGrowthPercentage = ((volumeLast30Days - volumePrev30Days) / volumePrev30Days) * 100;
  } else if (volumeLast30Days > 0) {
    volumeGrowthPercentage = 100;
  }
  
  let loyaltyTier = "Silver Tier";
  let remainingForNextTier = 100 - totalLitersRecycled;
  let nextTierName = "Gold Perks";
  if (totalLitersRecycled >= 500) {
    loyaltyTier = "Platinum Tier";
    remainingForNextTier = 0;
    nextTierName = "";
  } else if (totalLitersRecycled >= 100) {
    loyaltyTier = "Gold Tier";
    remainingForNextTier = 500 - totalLitersRecycled;
    nextTierName = "Platinum Perks";
  }
  if (remainingForNextTier < 0) remainingForNextTier = 0;

  const activePickups = pickups.filter(
    (p) => p.status === "PENDING" || p.status === "ASSIGNED" || p.status === "EN_ROUTE" || p.status === "ARRIVED"
  );

  const [selectedActiveId, setSelectedActiveId] = React.useState<string | null>(null);

  const activeRequest = selectedActiveId && activePickups.some(p => p.id === selectedActiveId)
    ? activePickups.find((p) => p.id === selectedActiveId)
    : activePickups[0];

  const [liveCoords, setLiveCoords] = React.useState<{ latitude: number; longitude: number } | null>(null);

  React.useEffect(() => {
    if (!activeRequest || (activeRequest.status !== "EN_ROUTE" && activeRequest.status !== "ARRIVED")) {
      setLiveCoords(null);
      return;
    }

    // Set initial coordinates if collector has them
    if (activeRequest.collector?.current_latitude && activeRequest.collector?.current_longitude) {
      setLiveCoords({
        latitude: activeRequest.collector.current_latitude,
        longitude: activeRequest.collector.current_longitude,
      });
    }

    const token = localStorage.getItem("token") || "";
    const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api/v1";
    
    // Connect to SSE stream
    const eventSource = new EventSource(
      `${API_BASE}/pickups/${activeRequest.id}/tracking/stream?token=${encodeURIComponent(token)}`
    );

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
        console.error("Failed to parse SSE location data in Dashboard:", err);
      }
    });

    let pollInterval: any;

    eventSource.onerror = (err) => {
      console.warn("SSE connection error in Dashboard, falling back to REST polling", err);
      eventSource.close();
      
      // Start polling REST fallback if not already started
      if (!pollInterval) {
        const fetchLatestLocation = async () => {
          try {
            const res = await fetch(
              `${API_BASE}/pickups/${activeRequest.id}/tracking/latest?token=${encodeURIComponent(token)}`
            );
            const json = await res.json();
            if (json.status === "success" && json.data) {
              setLiveCoords({
                latitude: json.data.latitude,
                longitude: json.data.longitude,
              });
            }
          } catch (pollErr) {
            console.warn("Polling fallback location update failed in Dashboard:", pollErr);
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
  }, [activeRequest]);

  const getGpsTrackingContent = () => {
    if (!activeRequest) return null;
    
    switch (activeRequest.status) {
      case "PENDING":
        return (
          <div className="h-32 bg-background/60 rounded-lg flex items-center justify-center border text-[11px] text-muted-foreground overflow-hidden relative select-none">
            <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:12px_12px]" />
            <span className="z-10 text-[10px] text-amber-500/80 font-mono flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 animate-spin" /> Awaiting Zone Manager Assignment...
            </span>
          </div>
        );
      case "ASSIGNED":
        return (
          <div className="h-32 bg-card/80 rounded-lg flex flex-col items-center justify-center border text-[11px] text-muted-foreground overflow-hidden relative select-none p-3 gap-1">
            <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:12px_12px]" />
            <span className="z-10 text-[10px] text-blue-400 font-mono flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" /> Agent Assigned &bull; Awaiting Shift Start
            </span>
            <p className="z-10 text-[9px] text-muted-foreground text-center">
              Agent will start shift and navigate to your location at the scheduled slot.
            </p>
          </div>
        );
      case "EN_ROUTE":
      case "ARRIVED":
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[10px] font-mono">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${activeRequest.status === "EN_ROUTE" ? "bg-blue-500 animate-ping" : "bg-emerald-500 animate-pulse"}`} />
                {activeRequest.status === "EN_ROUTE" ? "Live GPS Tracking Active (En Route)" : "Collector Arrived at Facility"}
              </span>
              {liveCoords && (
                <span className="text-muted-foreground/80">
                  GPS: {liveCoords.latitude.toFixed(5)}, {liveCoords.longitude.toFixed(5)}
                </span>
              )}
            </div>
            
            <LiveTrackingMap
              collectorLat={liveCoords?.latitude}
              collectorLng={liveCoords?.longitude}
              destinationLat={activeRequest.latitude}
              destinationLng={activeRequest.longitude}
              collectorName={
                activeRequest.collector
                  ? `${activeRequest.collector.first_name} ${activeRequest.collector.last_name}`
                  : "Collector"
              }
              height="240px"
            />
          </div>
        );
      default:
        return null;
    }
  };

  const getMonthlyRecyclingData = () => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const now = new Date();
    
    // Initialize last 6 months
    const last6Months: Array<{ month: string; year: number; monthIndex: number; volume: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      last6Months.push({
        month: months[d.getMonth()],
        year: d.getFullYear(),
        monthIndex: d.getMonth(),
        volume: 0,
      });
    }

    completedPickups.forEach((p) => {
      const date = new Date(p.scheduled_slot || p.updated_at || p.created_at);
      const vol = p.actual_volume || p.estimated_volume || 0;
      
      const match = last6Months.find(
        (m) => m.monthIndex === date.getMonth() && m.year === date.getFullYear()
      );
      if (match) {
        match.volume += vol;
      }
    });

    return last6Months.map((m) => ({
      month: m.month,
      volume: Number(m.volume.toFixed(1)),
    }));
  };

  const monthlyData = getMonthlyRecyclingData();
  const verifiedOffsets = totalLitersRecycled > 0 ? Math.max(1, Math.floor(totalLitersRecycled / 100)) : 0;

  // --- RENDER 0: ZONE MANAGER DASHBOARD ---
  if (isZoneManager) {
    return <ZoneManagerDashboard />;
  }

  // --- RENDER 1: DONOR DASHBOARD ---
  if (isDonor) {
    return (
      <div className="flex flex-col gap-5 w-full">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{getGreeting()}</h1>
            <p className="text-xs text-muted-foreground">Monitor your oil deposits, payouts, and environmental footprint.</p>
          </div>
          <Link
            to="/pickups"
            className="flex items-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground shadow-md shadow-primary/20 hover:opacity-90 transition-all"
          >
            <Plus className="h-4 w-4" /> Schedule Pickup
          </Link>
        </div>

        {/* Donor KPIs */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground tracking-wider uppercase">Liters Recycled</p>
              <p className="text-2xl font-bold">{totalLitersRecycled} L</p>
              <span className={`text-[10px] font-semibold flex items-center gap-0.5 ${volumeGrowthPercentage >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                {volumeGrowthPercentage >= 0 ? `+${volumeGrowthPercentage.toFixed(0)}%` : `${volumeGrowthPercentage.toFixed(0)}%`}
                <span className="text-muted-foreground font-normal"> vs last month</span>
              </span>
            </div>
            <div className="rounded-lg bg-emerald-500/10 p-3 text-emerald-500">
              <Droplets className="h-6 w-6" />
            </div>
          </div>

          <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground tracking-wider uppercase">Total Payouts</p>
              <p className="text-2xl font-bold">₹{totalPayouts.toLocaleString("en-IN")}</p>
              <span className="text-[10px] text-muted-foreground font-semibold text-emerald-500">
                {completedPickups.length} payouts processed &bull; UPI
              </span>
            </div>
            <div className="rounded-lg bg-primary/10 p-3 text-primary">
              <TrendingUp className="h-6 w-6" />
            </div>
          </div>

          <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground tracking-wider uppercase">CO2 Offset</p>
              <p className="text-2xl font-bold">{co2Offset.toFixed(2)} Tons</p>
              <span className="text-[10px] text-blue-500 font-semibold">≈ {Math.round(totalLitersRecycled * 0.05)} trees planted</span>
            </div>
            <div className="rounded-lg bg-blue-500/10 p-3 text-blue-500">
              <Sparkles className="h-6 w-6" />
            </div>
          </div>

          <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground tracking-wider uppercase">Loyalty Status</p>
              <p className="text-2xl font-bold text-amber-500">{loyaltyTier}</p>
              <span className="text-[10px] text-muted-foreground">
                {remainingForNextTier > 0 ? `${remainingForNextTier}L to ${nextTierName}` : "Max Perks Activated"}
              </span>
            </div>
            <div className="rounded-lg bg-amber-500/10 p-3 text-amber-500">
              <Zap className="h-6 w-6" />
            </div>
          </div>
        </div>

        {/* Split View */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Active Pickups */}
          <div className="rounded-xl border bg-card p-4 shadow-sm lg:col-span-2 flex flex-col gap-4">
            <div>
              <h2 className="text-sm font-bold tracking-tight">Your Active Requests ({activePickups.length})</h2>
              <p className="text-[10px] text-muted-foreground">Real-time collection task en-route tracking.</p>
            </div>

            {activePickups.length > 1 && (
              <div className="flex gap-2 pb-2 overflow-x-auto border-b border-border/20 mb-1 scrollbar-thin">
                {activePickups.map((p) => {
                  const isActive = activeRequest?.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedActiveId(p.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-all truncate min-w-[140px] cursor-pointer ${
                        isActive
                          ? "bg-primary border-primary text-primary-foreground shadow-sm"
                          : "bg-background border-border hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{formatDate(p.scheduled_slot).split(",")[0]}</span>
                      <span className="opacity-80">({p.status})</span>
                    </button>
                  );
                })}
              </div>
            )}

            {activeRequest ? (
              <div className="rounded-xl border border-border/40 bg-muted/20 p-4 flex flex-col gap-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-mono text-muted-foreground">#{activeRequest.id.slice(0, 8).toUpperCase()}</span>
                  <span className="rounded bg-blue-500/10 text-blue-500 px-2 py-0.5 text-[10px] font-bold uppercase">
                    {activeRequest.status}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xs uppercase">
                      {activeRequest.collector?.first_name ? activeRequest.collector.first_name.slice(0, 2) : "EC"}
                    </div>
                    <div className="text-xs">
                      <p className="font-semibold text-foreground">
                        {activeRequest.collector
                          ? `${activeRequest.collector.first_name} ${activeRequest.collector.last_name}`
                          : "Assigning Collector Agent..."}
                      </p>
                      <p className="text-muted-foreground text-[10px]">
                        {activeRequest.collector ? "Standard EV Loader Scooter" : "Waiting for dispatcher..."}
                      </p>
                    </div>
                  </div>
                  {activeRequest.collector?.phone && (
                    <a
                      href={`tel:${activeRequest.collector.phone}`}
                      className="rounded-lg border bg-card px-2.5 py-1 text-[10px] font-semibold hover:bg-muted text-muted-foreground hover:text-foreground transition-all"
                    >
                      Call Agent
                    </a>
                  )}
                </div>
                <div className="text-xs space-y-1 bg-background/50 p-2.5 rounded-lg border border-border/40">
                  <p className="flex justify-between">
                    <span className="text-muted-foreground">Scheduled Slot:</span>
                    <span className="font-semibold text-foreground">{formatDate(activeRequest.scheduled_slot)}</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-muted-foreground">Estimated Volume:</span>
                    <span className="font-semibold text-emerald-500">{activeRequest.estimated_volume} L ({activeRequest.oil_type})</span>
                  </p>
                </div>
                {getGpsTrackingContent()}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border/60 bg-muted/10 p-8 flex flex-col items-center justify-center text-center gap-3 h-full min-h-[200px]">
                <Truck className="h-8 w-8 text-muted-foreground animate-bounce" />
                <div>
                  <p className="font-bold text-xs">No Active Pickup Request</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    Schedule a pickup to recycle your kitchen waste oil.
                  </p>
                </div>
                <Link
                  to="/pickups"
                  className="rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-4 py-2 text-[10px] transition-all shadow-sm"
                >
                  Schedule Now
                </Link>
              </div>
            )}
          </div>

          {/* Environmental Goals */}
          <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col gap-4">
            <div>
              <h2 className="text-sm font-bold tracking-tight">Sustained ESG Impact</h2>
              <p className="text-[10px] text-muted-foreground">Resource savings breakdown.</p>
            </div>
            <div className="flex flex-col gap-3 text-xs">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-muted-foreground">Water Saved</span>
                <span className="font-bold text-foreground">{(totalLitersRecycled * 1000).toLocaleString()} Liters</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-muted-foreground">Landfill Diverted</span>
                <span className="font-bold text-foreground">{(totalLitersRecycled * 0.92).toFixed(1)} kg</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-muted-foreground">Verified Offsets Issued</span>
                <span className="text-primary font-bold">
                  {verifiedOffsets > 0 ? `${verifiedOffsets} Cert${verifiedOffsets > 1 ? 's' : ''} (Verra Standard)` : "0 Certs"}
                </span>
              </div>
              {totalLitersRecycled > 0 ? (
                <button
                  onClick={() => alert("Downloading your ESG Offset Certificate (Verra Standards format)...")}
                  className="mt-2 text-center rounded-lg border py-2 font-semibold text-muted-foreground hover:text-foreground text-[11px] hover:bg-muted/40 cursor-pointer"
                >
                  Download ESG Certification
                </button>
              ) : (
                <span className="mt-2 text-center text-muted-foreground text-[10px] py-2">
                  Recycle oil to generate certificates
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Recycling History Chart */}
        <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col gap-4">
          <div>
            <h2 className="text-sm font-bold tracking-tight">Recycling Trends (Liters)</h2>
            <p className="text-[10px] text-muted-foreground">Your monthly volume of recycled Used Cooking Oil.</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} unit="L" />
                <Tooltip contentStyle={{ backgroundColor: "#1e293b", borderColor: "#334155" }} labelStyle={{ color: "#94a3b8" }} />
                <Area type="monotone" dataKey="volume" name="Recycled Volume" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorVolume)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    );
  }

  // --- RENDER 2: COLLECTOR DASHBOARD ---
  if (isCollector) {
    return <CollectorDashboard />;
  }

  // --- RENDER 3: WAREHOUSE ADMIN DASHBOARD ---
  if (isWarehouse) {
    // Semicircular SVG math
    const totalCap = totalCapacity > 0 ? totalCapacity : 62500;
    const totalVol = totalVolume > 0 ? totalVolume : 45000;
    const loadPercent = Math.min((totalVol / totalCap) * 100, 100);
    const strokeDash = 125.6;
    const strokeOffset = strokeDash - (loadPercent / 100) * strokeDash;

    const gaugeColor =
      loadPercent > 95 ? "#ef4444" : loadPercent > 80 ? "#f59e0b" : "#10b981";

    // Silos Grid (6 vertical cylinders)
    const cylinders = [
      { id: "1", name: "Tank T-01", grade: "GRADE_A", vol: gradeAVolume || 28000, cap: 30000, temp: 32.5, age: 12 },
      { id: "2", name: "Tank T-02", grade: "GRADE_B", vol: gradeBVolume || 12000, cap: 15000, temp: 34.0, age: 18 },
      { id: "3", name: "Tank T-03", grade: "GRADE_C", vol: gradeCVolume || 5000, cap: 10000, temp: 41.5, age: 22 }, // High temperature warning (>40)
      { id: "4", name: "Tank T-04", grade: "GRADE_A", vol: 0, cap: 10000, temp: 25.0, age: 35 }, // Age warning (>30 days since clean)
      { id: "5", name: "Tank T-05", grade: "GRADE_B", vol: 0, cap: 5000, temp: 24.5, age: 5 },
      { id: "6", name: "Tank T-06", grade: "GRADE_C", vol: 0, cap: 5000, temp: 26.0, age: 2 },
    ];

    // Replace first 3 cylinders with actual backend tank data if available
    tanks.forEach((t, idx) => {
      if (idx < 6) {
        cylinders[idx] = {
          id: t.id,
          name: t.name,
          grade: t.grade,
          vol: t.current_volume,
          cap: t.capacity,
          temp: t.temperature,
          age: t.last_cleaned_at ? Math.floor((Date.now() - new Date(t.last_cleaned_at).getTime()) / (1000 * 60 * 60 * 24)) : 10,
        };
      }
    });

    return (
      <div className="flex flex-col gap-6 w-full font-sans text-xs">
        {/* 6.1 Top Bar */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-card border border-border rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-primary to-blue-400 text-white shadow-md shadow-primary/20 shrink-0">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm tracking-tight text-foreground">EcoLoop Hub</span>
                <select className="bg-muted/30 border border-border rounded-lg px-2 py-0.5 text-[11px] font-bold text-foreground/80 focus:outline-none">
                  <option>📍 Chennai Hub Warehouse</option>
                  <option>📍 Bengaluru South Hub</option>
                  <option>📍 Mumbai West Hub</option>
                </select>
              </div>
              <p className="text-[10px] text-muted-foreground mt-0.5">Autonomous Circular Bio-Refining Node</p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end md:self-auto">
            {/* Notification Bell */}
            <div className="relative rounded-lg border border-border bg-muted/30 p-2 text-muted-foreground hover:text-foreground cursor-pointer transition-all">
              <Zap className="h-4 w-4" />
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[8px] font-black text-white">3</span>
            </div>

            {/* Language Selector */}
            <select className="bg-muted/30 border border-border rounded-lg px-2 py-1 text-[10px] font-bold text-foreground/80 focus:outline-none">
              <option>EN</option>
              <option>ES</option>
              <option>HI</option>
            </select>

            {/* Shift/Operator Context */}
            <div className="rounded-lg border border-border bg-muted/30 px-3 py-1 text-right">
              <p className="font-bold text-foreground/80 text-[10px]">Operator: {user?.first_name} {user?.last_name || ""}</p>
              <span className="text-[9px] text-primary font-bold">Shift B (Active)</span>
            </div>
          </div>
        </div>

        {/* 6.2 KPI Cards & Capacity Gauge */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Capacity Gauge */}
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm flex items-center gap-4">
            <div className="relative w-24 h-12 flex justify-center overflow-hidden">
              <svg viewBox="0 0 100 50" className="w-24 h-12">
                <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="#1e293b" strokeWidth="10" />
                <path
                  d="M 10 50 A 40 40 0 0 1 90 50"
                  fill="none"
                  stroke={gaugeColor}
                  strokeWidth="10"
                  strokeDasharray={strokeDash}
                  strokeDashoffset={strokeOffset}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute bottom-0 text-center">
                <span className="text-lg font-black text-foreground">{loadPercent.toFixed(0)}%</span>
              </div>
            </div>
            <div className="flex-1 space-y-1">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Storage Capacity</p>
              <p className="text-sm font-extrabold">{totalVol.toLocaleString()} / {totalCap.toLocaleString()} L</p>
              <span className="text-[9px] text-muted-foreground/80">Continuous bulk silo load</span>
            </div>
          </div>

          {/* Grade A */}
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Grade A Stock</p>
              <p className="text-2xl font-black text-emerald-500">{(gradeAVolume || 28000).toLocaleString()} L</p>
              <span className="text-[9px] text-muted-foreground/80">Low FFA, premium biodiesel feedstock</span>
            </div>
            <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-500">
              <Plus className="h-5 w-5" />
            </div>
          </div>

          {/* Grade B */}
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Grade B Stock</p>
              <p className="text-2xl font-black text-blue-400">{(gradeBVolume || 12000).toLocaleString()} L</p>
              <span className="text-[9px] text-muted-foreground/80">Standard quality, minor filtration required</span>
            </div>
            <div className="rounded-lg bg-blue-500/10 p-2 text-blue-400">
              <Plus className="h-5 w-5" />
            </div>
          </div>

          {/* Grade C */}
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Grade C Stock</p>
              <p className="text-2xl font-black text-amber-500">{(gradeCVolume || 5000).toLocaleString()} L</p>
              <span className="text-[9px] text-muted-foreground/80">High acidity, chemical conversion required</span>
            </div>
            <div className="rounded-lg bg-amber-500/10 p-2 text-amber-500">
              <Plus className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* 6.4 Active Silos Cylinder Grid */}
        <div className="rounded-xl border border-border bg-card p-4 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-sm font-bold tracking-tight text-foreground">Active Storage Silos Load</h2>
              <p className="text-[10px] text-muted-foreground">FIFO cleaning calendars, temperatures, and fill logs.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {cylinders.map((cyl) => {
              const fillPct = Math.min((cyl.vol / cyl.cap) * 100, 100);
              const isTempHigh = cyl.temp > 40;
              const isOld = cyl.age > 30;

              const cylinderTheme =
                cyl.grade === "GRADE_A"
                  ? "from-emerald-500/80 to-emerald-600/90"
                  : cyl.grade === "GRADE_B"
                    ? "from-blue-500/80 to-blue-600/90"
                    : "from-amber-500/80 to-amber-600/90";

              return (
                <div
                  key={cyl.id}
                  className={`rounded-xl border bg-muted/30 p-3 flex flex-col gap-3 shadow-sm ${
                    isTempHigh || isOld ? "border-red-500/30 bg-red-950/5" : "border-border/80"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="min-w-0">
                      <p className="font-bold text-[11px] truncate text-foreground/80">{cyl.name}</p>
                      <span className="text-[9px] text-muted-foreground/80 font-semibold block uppercase">
                        {cyl.grade.replace("GRADE_", "Grade ")}
                      </span>
                    </div>
                  </div>

                  {/* Vertical Cylinder Fluid Container */}
                  <div className="relative h-28 w-14 mx-auto bg-card border border-border rounded-t-3xl rounded-b-3xl overflow-hidden shadow-inner flex flex-col justify-end">
                    <div
                      className={`w-full bg-gradient-to-t ${cylinderTheme} rounded-b-2xl transition-all duration-700`}
                      style={{ height: `${fillPct}%` }}
                    >
                      {/* Fluid wave bubble */}
                      <div className="h-1.5 w-full bg-white/20 animate-pulse rounded-t-full" />
                    </div>
                    {/* Centered % overlay */}
                    <div className="absolute inset-0 flex items-center justify-center font-black text-[11px] text-white/90 mix-blend-difference select-none">
                      {fillPct.toFixed(0)}%
                    </div>
                  </div>

                  <div className="text-center space-y-1">
                    <p className="text-[10px] font-bold text-foreground/80">
                      {cyl.vol.toLocaleString()}L / {cyl.cap.toLocaleString()}L
                    </p>
                    <div className="flex flex-wrap justify-center gap-1">
                      <span className={`rounded px-1 text-[8px] font-bold ${
                        isTempHigh ? "bg-red-500/10 text-red-500 border border-red-500/20 animate-pulse" : "bg-muted/30 text-muted-foreground"
                      }`}>
                        {cyl.temp}°C
                      </span>
                      <span className={`rounded px-1 text-[8px] font-bold ${
                        isOld ? "bg-red-500/10 text-red-500 border border-red-500/20" : "bg-muted/30 text-muted-foreground"
                      }`}>
                        {cyl.age}d
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Recommendation Banner */}
          <div className="rounded-xl bg-muted/40 border border-border/80 p-3 text-xs text-primary flex items-center gap-2 font-semibold">
            <Zap className="h-4.5 w-4.5 text-primary shrink-0" />
            <span className="tracking-wide">
              FIFO Suggestion: Tank T-03 contains oldest stock (22 days) — dispatch first.
            </span>
          </div>
        </div>

        {/* 6.3 Inbound expected shift queue */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl border border-border bg-card p-4 shadow-sm space-y-4">
            <div>
              <h2 className="text-sm font-bold tracking-tight text-foreground">Inbound Queue Logs</h2>
              <p className="text-[10px] text-muted-foreground">Monitor arriving driver shifts, ETAs, and expected collection payloads.</p>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="border-b border-border text-muted-foreground font-semibold uppercase text-[9px]">
                    <th className="py-2.5 px-3">Collector</th>
                    <th className="py-2.5 px-3">Expected Volume</th>
                    <th className="py-2.5 px-3">ETA</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {[
                    { id: "1", name: "Rajesh Kumar", vol: 120, eta: "Arrived", status: "EN_ROUTE", badge: "bg-blue-500/10 text-blue-500 border border-blue-500/20" },
                    { id: "2", name: "Amit Singh", vol: 95, eta: "15 mins", status: "EN_ROUTE", badge: "bg-amber-500/10 text-amber-500 border border-amber-500/20" },
                    { id: "3", name: "Vijay R.", vol: 150, eta: "45 mins", status: "EN_ROUTE", badge: "bg-amber-500/10 text-amber-500 border border-amber-500/20" },
                  ].map((col) => (
                    <tr key={col.id} className="hover:bg-muted/10">
                      <td className="py-3 px-3 font-bold text-foreground/80">{col.name}</td>
                      <td className="py-3 px-3 text-foreground font-semibold">{col.vol} Liters</td>
                      <td className="py-3 px-3 text-muted-foreground font-medium">{col.eta}</td>
                      <td className="py-3 px-3">
                        <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${col.badge}`}>{col.status}</span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <Link
                          to={`/inbound/weigh-in?pickupId=${col.id}`}
                          className="inline-flex items-center gap-1 rounded bg-primary px-2.5 py-1 text-[10px] font-bold text-primary-foreground hover:opacity-90 transition-all shadow-sm"
                        >
                          Weigh-In
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-4 shadow-sm space-y-4">
            <div>
              <h2 className="text-sm font-bold tracking-tight text-foreground">Accident & Spill Alarm Log</h2>
              <p className="text-[10px] text-muted-foreground">Active incidents registered in this facility context.</p>
            </div>
            
            <div className="space-y-2 text-xs">
              <div className="rounded-xl border border-red-500/20 bg-red-950/5 p-3 flex gap-2 text-red-400">
                <Zap className="h-4.5 w-4.5 shrink-0 mt-0.5 animate-pulse" />
                <div>
                  <p className="font-bold">Minor leakage Silo T-02</p>
                  <p className="text-[9px] opacity-80 mt-0.5">Tightened valve joint seal and deployed spill absorbent sand kits.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- RENDER 4: RECYCLER MARKETING PORTAL ---
  if (isRecycler) {
    return (
      <div className="flex flex-col gap-5 w-full">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{getGreeting()}</h1>
            <p className="text-xs text-muted-foreground">Browse bulk aggregates, place bids, and track cargo releases.</p>
          </div>
          <Link
            to="/auctions"
            className="flex items-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground shadow-md hover:opacity-90 transition-all"
          >
            <Gavel className="h-4 w-4" /> Place Lot Bids
          </Link>
        </div>

        {/* Recycler KPIs */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground uppercase">Available Credit Limit</p>
              <p className="text-2xl font-bold">₹16,50,000</p>
              <span className="text-[10px] text-muted-foreground">Total credit limit: ₹25L</span>
            </div>
            <div className="rounded-lg bg-emerald-500/10 p-3 text-emerald-500">
              <DollarSign className="h-6 w-6" />
            </div>
          </div>

          <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground uppercase">Active Bids Placed</p>
              <p className="text-2xl font-bold">2 Lots</p>
              <span className="text-[10px] text-primary font-semibold">Leads in BATCH-047</span>
            </div>
            <div className="rounded-lg bg-primary/10 p-3 text-primary">
              <Gavel className="h-6 w-6" />
            </div>
          </div>

          <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground uppercase">Aggregated Purchases</p>
              <p className="text-2xl font-bold">45,000 L</p>
              <span className="text-[10px] text-muted-foreground">Delivered since join date</span>
            </div>
            <div className="rounded-lg bg-violet-500/10 p-3 text-violet-500">
              <Truck className="h-6 w-6" />
            </div>
          </div>
        </div>

        {/* Active Auction Feed */}
        <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-sm font-bold tracking-tight">Active UCO Auctions</h2>
              <p className="text-[10px] text-muted-foreground">Latest certified batches listed by warehouses.</p>
            </div>
            <Link to="/auctions" className="text-xs text-primary font-bold hover:underline">
              Browse All Lots →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="rounded-xl border p-4 flex flex-col gap-2">
              <div className="flex justify-between font-bold">
                <span>LOT-2026-CHN-A-047</span>
                <span className="text-emerald-500">GRADE A</span>
              </div>
              <p className="text-muted-foreground text-[10px]">Chennai Hub Aggregation &middot; 5,000 Liters</p>
              <div className="flex justify-between items-center mt-2 pt-2 border-t text-[11px]">
                <span>Floor Price: ₹38/L</span>
                <span className="text-amber-500 font-semibold flex items-center gap-1"><Clock className="h-3 w-3" /> 18h remaining</span>
              </div>
              <Link
                to="/auctions"
                className="mt-3 text-center rounded-lg bg-primary text-white font-bold py-2 hover:opacity-95"
              >
                Place Sealed Offer
              </Link>
            </div>

            <div className="rounded-xl border p-4 flex flex-col gap-2">
              <div className="flex justify-between font-bold">
                <span>LOT-2026-BLR-B-039</span>
                <span className="text-blue-500">GRADE B</span>
              </div>
              <p className="text-muted-foreground text-[10px]">Bangalore Hub Aggregation &middot; 10,000 Liters</p>
              <div className="flex justify-between items-center mt-2 pt-2 border-t text-[11px]">
                <span>Floor Price: ₹32/L</span>
                <span className="text-amber-500 font-semibold flex items-center gap-1"><Clock className="h-3 w-3" /> 2d remaining</span>
              </div>
              <Link
                to="/auctions"
                className="mt-3 text-center rounded-lg bg-primary text-white font-bold py-2 hover:opacity-95"
              >
                Place Sealed Offer
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- RENDER 5: ADMIN / SUPER ADMIN / MANAGER DASHBOARD ---
  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Overview Dashboard</h1>
          <p className="text-xs text-muted-foreground">Monitor system statistics, registrations, and logs.</p>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="flex items-center gap-2 rounded-lg border bg-card px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground shadow-sm transition-all"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh Metrics
        </button>
      </div>

      {/* Grid Metrics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground tracking-wider uppercase">Total Users</p>
            <p className="text-2xl font-bold">85 Partners</p>
            <p className="text-[10px] text-emerald-500 font-semibold flex items-center gap-1">
              +12% <span className="text-muted-foreground font-normal">from last month</span>
            </p>
          </div>
          <div className="rounded-lg bg-blue-500/10 p-3 text-blue-500">
            <UsersIcon className="h-6 w-6" />
          </div>
        </div>

        <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground tracking-wider uppercase">Active Sessions</p>
            <p className="text-2xl font-bold">14 Active</p>
            <p className="text-[10px] text-emerald-500 font-semibold flex items-center gap-1">
              +5% <span className="text-muted-foreground font-normal">in last 24h</span>
            </p>
          </div>
          <div className="rounded-lg bg-emerald-500/10 p-3 text-emerald-500">
            <Activity className="h-6 w-6" />
          </div>
        </div>

        <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground tracking-wider uppercase">Platform Roles</p>
            <p className="text-2xl font-bold">8 Seeded</p>
            <p className="text-[10px] text-muted-foreground">Dynamic RBAC assignments</p>
          </div>
          <div className="rounded-lg bg-violet-500/10 p-3 text-violet-500">
            <ShieldCheck className="h-6 w-6" />
          </div>
        </div>

        <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground tracking-wider uppercase">Seeded Permissions</p>
            <p className="text-2xl font-bold">54 Permissions</p>
            <p className="text-[10px] text-muted-foreground">Granular matrix coverage</p>
          </div>
          <div className="rounded-lg bg-amber-500/10 p-3 text-amber-500">
            <KeyRound className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Visualizer Charts Section */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* User Growth Chart */}
        <div className="rounded-xl border bg-card p-4 shadow-sm lg:col-span-2 flex flex-col gap-4">
          <div>
            <h2 className="text-sm font-bold tracking-tight">User Registration Growth</h2>
            <p className="text-[10px] text-muted-foreground">Total users registered over the last 6 months.</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growthData}>
                <defs>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="users" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorUsers)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Roles Distribution */}
        <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col gap-4">
          <div>
            <h2 className="text-sm font-bold tracking-tight">Role Distribution</h2>
            <p className="text-[10px] text-muted-foreground">Percentage representation of assigned user roles.</p>
          </div>
          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={roleDistributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {roleDistributionData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend layout="horizontal" verticalAlign="bottom" align="center" iconSize={8} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Logins Bar Chart */}
        <div className="rounded-xl border bg-card p-4 shadow-sm lg:col-span-2 flex flex-col gap-4">
          <div>
            <h2 className="text-sm font-bold tracking-tight">Weekly Authentication Activity</h2>
            <p className="text-[10px] text-muted-foreground">Number of successful user sign-ins per day.</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={loginActivityData}>
                <XAxis dataKey="day" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="logins" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity Logs */}
        <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col gap-4">
          <div>
            <h2 className="text-sm font-bold tracking-tight">Recent System Events</h2>
            <p className="text-[10px] text-muted-foreground">Real-time state modification tracking.</p>
          </div>
          <div className="flex flex-col gap-3 overflow-y-auto max-h-64 pr-2">
            <div className="flex items-start gap-3 border-b pb-3">
              <div className="rounded bg-blue-500/10 p-1.5 text-blue-500 mt-0.5">
                <UserPlus className="h-4 w-4" />
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-foreground">User Created</p>
                <p className="text-[10px] text-muted-foreground">Super Admin created donor1@example.com</p>
                <p className="text-[9px] text-muted-foreground font-mono">10 minutes ago</p>
              </div>
            </div>
            <div className="flex items-start gap-3 border-b pb-3">
              <div className="rounded bg-violet-500/10 p-1.5 text-violet-500 mt-0.5">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-foreground">Role Permissions Updated</p>
                <p className="text-[10px] text-muted-foreground">ADMIN role permissions modified</p>
                <p className="text-[9px] text-muted-foreground font-mono">1 hour ago</p>
              </div>
            </div>
            <div className="flex items-start gap-3 pb-1">
              <div className="rounded bg-amber-500/10 p-1.5 text-amber-500 mt-0.5">
                <Lock className="h-4 w-4" />
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-foreground">Security Lockdown</p>
                <p className="text-[10px] text-muted-foreground">Account lock triggered: user@b2b.com</p>
                <p className="text-[9px] text-muted-foreground font-mono">3 hours ago</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
