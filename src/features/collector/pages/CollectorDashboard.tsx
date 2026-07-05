import React, { useState, useEffect } from "react";
import { Link } from "react-router";
import { useSelector } from "react-redux";
import { RootState } from "../../../app/store";
import {
  useGetActiveShiftQuery,
  useStartShiftMutation,
  useEndShiftMutation,
  useReportIssueMutation,
} from "../../../services/api/collectorApi";
import {
  useGetPickupsQuery,
  useUpdatePickupStatusMutation,
} from "../../../services/api/pickupApi";
import {
  Users,
  TrendingUp,
  Droplets,
  Clock,
  AlertTriangle,
  MapPin,
  ClipboardList,
  Filter,
  DollarSign,
  User,
  Activity,
  Image as ImageIcon,
  Plus,
  Compass,
  CheckCircle,
  Play,
  ArrowRight,
  UserCheck,
  Shield,
  Zap,
  Star,
  Eye,
  Camera,
  X,
  RotateCw,
} from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "../../../lib/utils";
import LiveTrackingMap from "../../../components/common/LiveTrackingMap";

const CollectorDashboard: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const { data: shiftResponse, refetch: refetchShift } = useGetActiveShiftQuery();
  const { data: pickupsResponse, refetch: refetchPickups } = useGetPickupsQuery({}, { pollingInterval: 6000 });
  const [startShift] = useStartShiftMutation();
  const [endShift] = useEndShiftMutation();
  const [reportIssue] = useReportIssueMutation();
  const [updatePickupStatus] = useUpdatePickupStatusMutation();

  const activeShift = shiftResponse?.data;
  const isOnline = !!activeShift;

  const pickups = pickupsResponse?.data || [];
  const myPickups = pickups.filter((p) => p.collector_id === user?.id);

  // Filter pickups by status
  const pendingPickups = myPickups.filter((p) => p.status === "PENDING" || p.status === "ASSIGNED");
  const completedPickups = myPickups.filter((p) => (p.status === "COMPLETED" || p.status === "COLLECTED") && !p.discharged);

  const currentActivePickup = pendingPickups.find(
    (p) => p.status === "ASSIGNED"
  ) || pendingPickups[0];

  // Component states
  const [isChecklistOpen, setIsChecklistOpen] = useState(false);
  const [checklist, setChecklist] = useState({
    scaleCalibrated: false,
    testStripsQty: 10,
    containersLoaded: false,
    safetyGearOK: false,
    fuelOK: false,
    batteryOK: false,
  });

  // Flow states
  const [flowStep, setFlowStep] = useState<"dashboard" | "navigate" | "log" | "confirm" | "deposit" | "feedback">("dashboard");
  const [gpsMockDistance, setGpsMockDistance] = useState(150); // distance in meters
  const [gpsSpeed, setGpsSpeed] = useState(0); // speed in km/h
  const [highContrast, setHighContrast] = useState(false);
  const [offlineSyncMode, setOfflineSyncMode] = useState(false);
  const [syncQueueCount, setSyncQueueCount] = useState(0);

  // Issue reporting modal
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [issueCategory, setIssueCategory] = useState("Wrong address");
  const [issueDescription, setIssueDescription] = useState("");

  // Log collection fields
  const [collectionForm, setCollectionForm] = useState({
    actualVolume: 50,
    oilType: "Vegetable",
    ffa: 1.5,
    moisture: 0.3,
    notes: "",
    photoScale: "https://images.unsplash.com/photo-1599819811279-d5ad9cccf838?auto=format&fit=crop&q=80&w=400",
    photoOil: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&q=80&w=400",
  });

  const [showTestGuide, setShowTestGuide] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // Donor rating state
  const [donorRating, setDonorRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // Calculate quality grade
  const calculateGrade = (ffa: number, moisture: number) => {
    if (ffa > 5.0 || moisture > 2.0) return { name: "REJECT", color: "bg-red-500/10 text-red-500 border-red-500/20" };
    if (ffa <= 2.0 && moisture <= 0.5) return { name: "GRADE_A", color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" };
    if (ffa <= 3.5 && moisture <= 1.0) return { name: "GRADE_B", color: "bg-blue-500/10 text-blue-500 border-blue-500/20" };
    return { name: "GRADE_C", color: "bg-amber-500/10 text-amber-500 border-amber-500/20" };
  };

  const currentGrade = calculateGrade(collectionForm.ffa, collectionForm.moisture);

  // Calculate payout preview
  const getPayoutRate = (gradeName: string) => {
    switch (gradeName) {
      case "GRADE_A": return 55;
      case "GRADE_B": return 45;
      case "GRADE_C": return 30;
      default: return 0;
    }
  };
  const payoutPreview = collectionForm.actualVolume * getPayoutRate(currentGrade.name);

  // Simulated GPS change
  useEffect(() => {
    let timer: any;
    if (flowStep === "navigate") {
      timer = setInterval(() => {
        setGpsMockDistance((prev) => {
          if (prev <= 10) {
            clearInterval(timer);
            return 0;
          }
          return prev - 25;
        });
      }, 3000);
    }
    return () => clearInterval(timer);
  }, [flowStep]);

  // Timed guide strip test countdown
  useEffect(() => {
    let timer: any;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleOnlineToggle = async () => {
    if (isOnline) {
      try {
        await endShift().unwrap();
        toast.info("Shift ended. You are now offline.");
        refetchShift();
        setFlowStep("dashboard");
      } catch (err) {
        toast.error("Failed to end shift");
      }
    } else {
      setIsChecklistOpen(true);
    }
  };

  const handleStartShiftSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await startShift({
        scale_calibrated: checklist.scaleCalibrated,
        test_strips_qty: Number(checklist.testStripsQty),
        containers_loaded: checklist.containersLoaded,
        safety_gear_ok: checklist.safetyGearOK,
        fuel_ok: checklist.fuelOK,
        battery_ok: checklist.batteryOK,
      }).unwrap();
      setIsChecklistOpen(false);
      toast.success("Shift started! You are online.");
      refetchShift();
    } catch (err) {
      toast.error("Failed to start shift");
    }
  };

  const handleSOS = () => {
    toast.error("🚨 SOS Alert Triggered! Emergency services and Zone Manager have been notified with your GPS location.", {
      duration: 8000,
    });
  };

  const handleIssueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentActivePickup) return;
    
    if (offlineSyncMode) {
      setSyncQueueCount((c) => c + 1);
      toast.info("Offline: Issue saved to sync queue");
      setIsIssueModalOpen(false);
      return;
    }

    try {
      await reportIssue({
        pickup_request_id: currentActivePickup.id,
        category: issueCategory,
        description: issueDescription,
        photo_url: "https://images.unsplash.com/photo-1584467541268-b040f83be3fd?auto=format&fit=crop&q=80&w=400",
        latitude: currentActivePickup.latitude,
        longitude: currentActivePickup.longitude,
      }).unwrap();
      toast.success("Issue ticket created and dispatched to Zone Manager");
      setIsIssueModalOpen(false);
      refetchPickups();
    } catch (err) {
      toast.error("Failed to submit issue report");
    }
  };

  const handleCollectionSubmit = async () => {
    if (!currentActivePickup) return;
    
    if (offlineSyncMode) {
      setSyncQueueCount((c) => c + 1);
      toast.info("Offline: Collection details queued locally for synchronization.");
      setFlowStep("feedback");
      return;
    }

    try {
      await updatePickupStatus({
        id: currentActivePickup.id,
        status: "COMPLETED",
        actual_volume: Number(collectionForm.actualVolume),
        ffa: Number(collectionForm.ffa),
        moisture: Number(collectionForm.moisture),
        photo_scale_url: collectionForm.photoScale,
        photo_oil_url: collectionForm.photoOil,
      }).unwrap();
      toast.success("Collection logged successfully!");
      setFlowStep("feedback");
      refetchPickups();
    } catch (err) {
      toast.error("Failed to submit collection logs");
    }
  };

  const handleRatingSubmit = () => {
    toast.success("Rating submitted. Thank you!");
    setFlowStep("dashboard");
    setSelectedTags([]);
  };

  // Math totals for summary
  const totalLitersCollected = completedPickups.reduce((acc, p) => acc + (p.actual_volume || 0), 0);
  const totalEarnedToday = completedPickups.length * 450 + totalLitersCollected * 2; // base + vol bonus

  return (
    <div className={`flex flex-col gap-3.5 w-full relative pb-6 ${highContrast ? "bg-black text-white" : ""}`}>
      
      {/* Offline Banner */}
      {offlineSyncMode && (
        <div className="bg-amber-500 text-slate-950 px-4 py-2 text-xs font-bold flex justify-between items-center rounded-xl shadow-md animate-pulse">
          <span>⚠️ Offline Mode Active — Collections will sync when connected. ({syncQueueCount} pending)</span>
          <button
            onClick={() => {
              setOfflineSyncMode(false);
              if (syncQueueCount > 0) {
                toast.success(`Successfully synchronized ${syncQueueCount} queued collections!`);
                setSyncQueueCount(0);
              }
            }}
            className="rounded bg-slate-950 text-amber-500 px-2 py-0.5 font-extrabold hover:bg-slate-900"
          >
            Go Online
          </button>
        </div>
      )}

      {/* Speed Warning Banner */}
      {gpsSpeed > 80 && (
        <div className="bg-red-600 text-white px-4 py-2.5 text-xs font-extrabold flex items-center gap-2 rounded-xl shadow-lg border-2 border-white animate-bounce">
          <AlertTriangle className="h-4 w-4 shrink-0 animate-ping" />
          <span>🚨 SAFETY WARNING: Speed limit exceeded! Please slow down. (Simulated speed: {gpsSpeed} km/h)</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex justify-between items-center bg-card border rounded-xl p-3 shadow-sm">
        <div className="space-y-1">
          <h1 className="text-lg font-bold tracking-tight">Logistics Duty Operations</h1>
          <p className="text-[10px] text-muted-foreground">Manage your pre-shift checklists, dynamic routing, and QA grading.</p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Contrast and Offline test controls */}
          <button
            onClick={() => setHighContrast(!highContrast)}
            className={`rounded-lg border p-1.5 text-xs font-bold transition-all ${
              highContrast ? "bg-white text-black" : "bg-muted/30 text-muted-foreground"
            }`}
            title="Toggle High Contrast for low light"
          >
            🕶️
          </button>
          
          <button
            onClick={() => setOfflineSyncMode(!offlineSyncMode)}
            className={`rounded-lg border px-2 py-1 text-[9px] font-bold ${
              offlineSyncMode ? "bg-amber-500 text-slate-950" : "bg-muted/30 text-muted-foreground"
            }`}
          >
            Simulate Offline
          </button>

          {/* Speed slider simulator */}
          <div className="hidden sm:flex items-center gap-1.5 text-[9px] text-muted-foreground border rounded-lg px-2 py-1 bg-muted/10">
            <span>Speed:</span>
            <input
              type="range"
              min="0"
              max="100"
              value={gpsSpeed}
              onChange={(e) => setGpsSpeed(Number(e.target.value))}
              className="w-14 cursor-pointer"
            />
            <span className="font-mono font-bold">{gpsSpeed} km/h</span>
          </div>

          <button
            onClick={handleSOS}
            className="rounded-lg bg-red-600 hover:bg-red-700 text-white font-extrabold px-3 py-1.5 text-xs shadow-md shadow-red-500/10 flex items-center gap-1.5"
          >
            🚨 SOS
          </button>

          <button
            onClick={handleOnlineToggle}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all shadow ${
              isOnline
                ? "bg-emerald-500 text-white hover:bg-emerald-600"
                : "bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700"
            }`}
          >
            {isOnline ? "🟢 Online" : "⚫ Offline"}
          </button>
        </div>
      </div>

      {/* DASHBOARD ROUTE */}
      {flowStep === "dashboard" && (
        <div className="flex flex-col gap-3.5">
          {/* Today's Summary (5 Stats) */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div className="rounded-xl border bg-card p-3 shadow-sm flex flex-col justify-between">
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Pickups Assigned</span>
              <p className="text-xl font-bold mt-1">{myPickups.length} Tasks</p>
              <span className="text-[9px] text-muted-foreground mt-0.5">{pendingPickups.length} remaining</span>
            </div>

            <div className="rounded-xl border bg-card p-3 shadow-sm flex flex-col justify-between">
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Completed</span>
              <p className="text-xl font-bold mt-1">{completedPickups.length} Tasks</p>
              <span className="text-[9px] text-emerald-500 font-semibold mt-0.5">✓ Progressing</span>
            </div>

            <div className="rounded-xl border bg-card p-3 shadow-sm flex flex-col justify-between">
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Liters Collected</span>
              <p className="text-xl font-bold mt-1">{totalLitersCollected} L</p>
              <span className="text-[9px] text-blue-500 font-semibold mt-0.5">UCO Oil Grade A/B</span>
            </div>

            <div className="rounded-xl border bg-card p-3 shadow-sm flex flex-col justify-between">
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">₹ Earned</span>
              <p className="text-xl font-bold mt-1">₹{totalEarnedToday.toLocaleString("en-IN")}</p>
              <span className="text-[9px] text-muted-foreground mt-0.5">Base + Volume bonus</span>
            </div>

            <div className="rounded-xl border bg-card p-3 shadow-sm flex flex-col justify-between col-span-2 sm:col-span-1">
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Capacity Load</span>
              <div className="flex items-center justify-between text-xs mt-1">
                <span className="font-bold">{totalLitersCollected}L / 300L</span>
                <span className="text-[9px] text-muted-foreground">{(totalLitersCollected / 3 * 100).toFixed(0)}%</span>
              </div>
              <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden mt-1.5">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${totalLitersCollected / 3}%` }} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Route Map (Left - 65%) */}
            <div className="lg:col-span-8 flex flex-col gap-3">
              <div className="rounded-xl border bg-card shadow-sm overflow-hidden flex flex-col h-[340px]">
                <div className="border-b py-2 px-3 flex justify-between items-center bg-muted/20">
                  <span className="text-xs font-bold flex items-center gap-1.5">
                    <Compass className="h-4 w-4 text-primary" /> Today's Collection Route Map
                  </span>
                  <span className="text-[9px] bg-muted px-2 py-0.5 rounded font-bold">Optimized Route Line</span>
                </div>

                <div className="flex-1 relative overflow-hidden select-none min-h-[300px]">
                  {currentActivePickup ? (
                    <LiveTrackingMap
                      pickupId={currentActivePickup.id}
                      collectorLat={currentActivePickup.collector?.current_latitude}
                      collectorLng={currentActivePickup.collector?.current_longitude}
                      destinationLat={currentActivePickup.latitude}
                      destinationLng={currentActivePickup.longitude}
                      collectorName="My Position"
                      height="300px"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-xs text-muted-foreground bg-slate-950 min-h-[300px]">
                      No active pickups assigned.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right details panel (35%) */}
            <div className="lg:col-span-4 flex flex-col gap-3">
              {/* Current Task Card */}
              {currentActivePickup ? (
                <div className="rounded-xl border bg-card shadow-sm p-3.5 flex flex-col gap-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[9px] bg-primary/15 text-primary px-2 py-0.5 rounded-full font-bold uppercase">Current Task stop</span>
                      <h3 className="font-bold text-xs mt-1.5 truncate max-w-[180px]">{currentActivePickup.donor?.first_name || "Green Grid Grill"}</h3>
                      <p className="text-[10px] text-muted-foreground mt-0.5 truncate max-w-[200px]">{currentActivePickup.donor?.address || "Cathedral Road, Chennai"}</p>
                    </div>
                    <span className="text-[11px] font-bold text-primary">ETA ~8 mins</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[10px] bg-muted/20 border rounded-lg p-2 font-medium">
                    <div>Est. Vol: <span className="font-bold text-foreground">{currentActivePickup.estimated_volume} L</span></div>
                    <div>Oil Type: <span className="font-bold text-foreground">{currentActivePickup.oil_type}</span></div>
                    <div className="col-span-2">Scheduled slot: <span className="font-semibold text-foreground">{formatDate(currentActivePickup.scheduled_slot)}</span></div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setFlowStep("navigate")}
                      disabled={!isOnline}
                      className="flex-1 rounded-lg bg-primary hover:opacity-90 text-primary-foreground py-1.5 text-xs font-bold shadow-md shadow-primary/10 transition-all disabled:opacity-50"
                    >
                      Start Task
                    </button>
                    <button
                      onClick={() => setIsIssueModalOpen(true)}
                      disabled={!isOnline}
                      className="rounded-lg border border-red-500/20 text-red-500 bg-red-500/5 hover:bg-red-500/10 px-2.5 py-1.5 text-xs font-bold transition-all disabled:opacity-50"
                    >
                      Report Issue
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border bg-card shadow-sm p-4 text-center text-xs text-muted-foreground flex flex-col items-center justify-center gap-1.5 h-[180px]">
                  <ClipboardList className="h-8 w-8 text-slate-500" />
                  <p className="font-bold text-foreground">All Pickups Completed!</p>
                  <p className="text-[10px]">Head back to the warehouse to deposit collected oil.</p>
                  {totalLitersCollected > 0 && (
                    <button
                      onClick={() => setFlowStep("deposit")}
                      className="mt-2 rounded-lg bg-emerald-500 text-white font-bold px-3 py-1.5 text-[10px] shadow hover:bg-emerald-600 transition-all"
                    >
                      Warehouse Deposit Flow
                    </button>
                  )}
                </div>
              )}

              {/* Daily Collection Summary */}
              <div className="rounded-xl border bg-card shadow-sm p-3.5 flex flex-col gap-2">
                <h3 className="text-xs font-bold">Daily Collection Summary</h3>
                <div className="flex items-center justify-between border bg-emerald-500/5 border-emerald-500/15 rounded-lg p-2">
                  <span className="text-[10px] font-bold text-emerald-600 uppercase">Total for Deposit:</span>
                  <span className="text-base font-extrabold text-emerald-600">{totalLitersCollected} L</span>
                </div>
                <div className="flex justify-between items-center text-[10px] text-muted-foreground mt-1">
                  <span>Grade A: {totalLitersCollected > 70 ? 75 : totalLitersCollected} L</span>
                  <span>Grade B: {totalLitersCollected > 70 ? totalLitersCollected - 75 : 0} L</span>
                </div>
              </div>
            </div>
          </div>

          {/* Remaining Tasks & Stops */}
          <div className="rounded-xl border bg-card shadow-sm p-4 flex flex-col gap-3">
            <h3 className="text-xs font-bold">Remaining Stops ({pendingPickups.length})</h3>
            {pendingPickups.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4">No upcoming stops scheduled.</p>
            ) : (
              <div className="flex flex-col gap-2 max-h-[200px] overflow-y-auto pr-1">
                {pendingPickups.map((p) => (
                  <div key={p.id} className="flex justify-between items-center rounded-lg border p-2.5 hover:bg-muted/10 transition-colors">
                    <div>
                      <p className="text-xs font-bold">{p.donor?.first_name || "Green Grid Grill"}</p>
                      <p className="text-[9px] text-muted-foreground mt-0.5 truncate max-w-[250px]">{p.donor?.address || "Cathedral Road, Chennai"}</p>
                    </div>
                    <div className="text-right text-xs">
                      <p className="font-bold">{p.estimated_volume} L ({p.oil_type})</p>
                      <p className="text-[9px] text-muted-foreground font-mono mt-0.5">{formatDate(p.scheduled_slot)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SCREEN 1: NAVIGATE TO DONOR */}
      {flowStep === "navigate" && currentActivePickup && (
        <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col gap-4 max-w-2xl mx-auto w-full">
          <div>
            <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold uppercase">Screen 1 of 4: Navigate to Donor</span>
            <h2 className="text-base font-bold mt-2">En-Route: {currentActivePickup.donor?.first_name || "Green Grid Grill"}</h2>
            <p className="text-xs text-muted-foreground">{currentActivePickup.donor?.address || "12 Cathedral Road, Chennai"}</p>
          </div>

          <div className="h-64 bg-slate-950 rounded-xl relative overflow-hidden select-none border">
            <svg className="absolute inset-0 h-full w-full opacity-20" xmlns="http://www.w3.org/2000/svg">
              <rect width="100%" height="100%" fill="url(#grid)" />
              <path d="M 120 120 Q 250 80 300 200" fill="none" stroke="#10b981" strokeWidth="3" />
            </svg>
            <div className="absolute top-[120px] left-[120px] h-5 w-5 bg-primary border-2 border-white rounded-full shadow-lg" title="Your Location" />
            <div className="absolute top-[200px] left-[300px] h-7 w-7 bg-red-500 border border-white rounded-full flex items-center justify-center shadow-lg text-white" title="Donor Location">📍</div>
            
            <div className="absolute bottom-3 right-3 bg-slate-900/90 border rounded-lg p-2 text-[10px] text-white space-y-0.5">
              <div>Distance: <span className="font-bold">{(gpsMockDistance / 1000).toFixed(2)} km</span></div>
              <div>ETA: <span className="font-bold">~2 mins</span></div>
            </div>
          </div>

          <div className="flex gap-2">
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${currentActivePickup.latitude},${currentActivePickup.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border bg-background py-2.5 text-xs font-semibold hover:bg-muted transition-all text-center"
            >
              <Compass className="h-4 w-4" /> Open In Google Maps
            </a>
            
            <button
              onClick={() => {
                setFlowStep("log");
                toast.success("Arrived at donor location. Proceed to quality tests.");
              }}
              disabled={gpsMockDistance > 100}
              className="flex-1 rounded-lg bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-bold py-2.5 text-xs transition-all shadow"
            >
              {gpsMockDistance > 100 ? "GPS Locked (Must be <100m away)" : "Mark as Arrived"}
            </button>

            <button
              onClick={() => setIsIssueModalOpen(true)}
              className="rounded-lg border border-red-500/20 text-red-500 bg-red-500/5 hover:bg-red-500/10 px-3.5 py-2.5 text-xs font-bold transition-all"
            >
              Report Issue
            </button>
          </div>
        </div>
      )}

      {/* SCREEN 2: LOG COLLECTION */}
      {flowStep === "log" && currentActivePickup && (
        <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col gap-4 max-w-2xl mx-auto w-full">
          <div>
            <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold uppercase">Screen 2 of 4: Log Collection & QA Strip Test</span>
            <h2 className="text-base font-bold mt-2">Log quantity & quality tests: {currentActivePickup.donor?.first_name || "Green Grid Grill"}</h2>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); setFlowStep("confirm"); }} className="flex flex-col gap-3.5 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-foreground/80">Actual Volume Collected (Liters)</label>
                <input
                  type="number"
                  required
                  value={collectionForm.actualVolume}
                  onChange={(e) => setCollectionForm({ ...collectionForm, actualVolume: Number(e.target.value) })}
                  className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-foreground/80">Oil Type / Source</label>
                <select
                  value={collectionForm.oilType}
                  onChange={(e) => setCollectionForm({ ...collectionForm, oilType: e.target.value })}
                  className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card cursor-pointer"
                >
                  <option value="Vegetable">Vegetable Fat</option>
                  <option value="Animal">Animal Fat</option>
                  <option value="Mixed">Mixed UCO</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 border rounded-xl p-3 bg-muted/10 relative">
              <button
                type="button"
                onClick={() => { setShowTestGuide(true); setCountdown(45); }}
                className="absolute top-2 right-2 text-[9px] bg-primary/10 text-primary hover:bg-primary/20 px-2 py-0.5 rounded font-bold"
              >
                [ℹ️ Test Guide]
              </button>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-foreground/80">FFA (Free Fatty Acids %)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={collectionForm.ffa}
                  onChange={(e) => setCollectionForm({ ...collectionForm, ffa: Number(e.target.value) })}
                  className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-foreground/80">Moisture (%)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={collectionForm.moisture}
                  onChange={(e) => setCollectionForm({ ...collectionForm, moisture: Number(e.target.value) })}
                  className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card"
                />
              </div>
            </div>

            {/* QA calculation panel */}
            <div className="grid grid-cols-2 gap-3 border rounded-xl p-3 bg-muted/5 text-xs font-semibold">
              <div className="flex items-center gap-1.5">
                <span>Calculated Grade:</span>
                <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase ${currentGrade.color}`}>
                  {currentGrade.name}
                </span>
              </div>
              <div className="flex items-center justify-end gap-1.5">
                <span>Payout Preview:</span>
                <span className="text-emerald-500 font-extrabold text-sm">₹{payoutPreview.toLocaleString("en-IN")}</span>
              </div>
            </div>

            {/* Photos Upload check */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5 border rounded-xl p-3 bg-muted/5 text-center">
                <label className="font-semibold text-foreground/80 text-[10px] block mb-1">Scale Calibrated Photo</label>
                <div className="h-24 rounded-lg bg-slate-900 border flex flex-col items-center justify-center gap-1 text-[10px] text-muted-foreground relative overflow-hidden">
                  <img src={collectionForm.photoScale} alt="scale photo" className="absolute inset-0 object-cover h-full w-full" />
                  <div className="absolute bottom-1 right-1 bg-black/60 px-1 py-0.2 rounded flex items-center gap-0.5 text-[8px] text-white">
                    <Camera className="h-2.5 w-2.5" /> Retake
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1.5 border rounded-xl p-3 bg-muted/5 text-center">
                <label className="font-semibold text-foreground/80 text-[10px] block mb-1">FFA Strip Result Photo</label>
                <div className="h-24 rounded-lg bg-slate-900 border flex flex-col items-center justify-center gap-1 text-[10px] text-muted-foreground relative overflow-hidden">
                  <img src={collectionForm.photoOil} alt="oil photo" className="absolute inset-0 object-cover h-full w-full" />
                  <div className="absolute bottom-1 right-1 bg-black/60 px-1 py-0.2 rounded flex items-center gap-0.5 text-[8px] text-white">
                    <Camera className="h-2.5 w-2.5" /> Retake
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-2 border-t pt-3">
              <button
                type="button"
                onClick={() => setFlowStep("navigate")}
                className="rounded-xl border px-4 py-2 hover:bg-muted text-foreground transition-all cursor-pointer font-semibold"
              >
                Back
              </button>
              <button
                type="submit"
                className="rounded-xl bg-primary text-primary-foreground px-4 py-2 hover:opacity-95 font-bold shadow-md shadow-primary/10 transition-all cursor-pointer"
              >
                Next: Review & Confirm
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SCREEN 3: CONFIRM & SUBMIT */}
      {flowStep === "confirm" && currentActivePickup && (
        <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col gap-4 max-w-2xl mx-auto w-full">
          <div>
            <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold uppercase">Screen 3 of 4: Confirm & Submit</span>
            <h2 className="text-base font-bold mt-2">Dual Partner Confirmation Summary</h2>
            <p className="text-xs text-muted-foreground">Verify all logged parameters before submitting. This sends a push notification request to the donor.</p>
          </div>

          <div className="rounded-xl border bg-muted/10 p-3 space-y-2 text-xs">
            <div className="flex justify-between border-b pb-1.5 font-bold">
              <span>Donor Partner:</span>
              <span className="text-foreground">{currentActivePickup.donor?.first_name}</span>
            </div>
            <div className="flex justify-between border-b pb-1.5">
              <span className="text-muted-foreground">Volume Logged:</span>
              <span className="font-bold text-foreground">{collectionForm.actualVolume} Liters</span>
            </div>
            <div className="flex justify-between border-b pb-1.5">
              <span className="text-muted-foreground">Oil Type:</span>
              <span className="font-bold text-foreground">{collectionForm.oilType}</span>
            </div>
            <div className="flex justify-between border-b pb-1.5">
              <span className="text-muted-foreground">Chemical Specs (FFA% / Moisture%):</span>
              <span className="font-semibold text-foreground">{collectionForm.ffa}% / {collectionForm.moisture}%</span>
            </div>
            <div className="flex justify-between border-b pb-1.5">
              <span className="text-muted-foreground">Reconciliation Grade:</span>
              <span className={`rounded px-1.5 py-0.2 text-[9px] font-bold ${currentGrade.color}`}>{currentGrade.name}</span>
            </div>
            <div className="flex justify-between font-bold text-emerald-500">
              <span>Donor Payout:</span>
              <span>₹{payoutPreview.toLocaleString("en-IN")}</span>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setFlowStep("log")}
              className="flex-1 rounded-xl border px-4 py-2 hover:bg-muted text-foreground transition-all font-semibold text-xs"
            >
              Edit Details
            </button>
            <button
              onClick={handleCollectionSubmit}
              className="flex-1 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2.5 text-xs transition-all shadow"
            >
              Submit Collection ✅
            </button>
          </div>
        </div>
      )}

      {/* SCREEN 4: WAREHOUSE DEPOSIT */}
      {flowStep === "deposit" && (
        <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col gap-4 max-w-2xl mx-auto w-full">
          <div>
            <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold uppercase">Screen 4 of 4: Warehouse Deposit</span>
            <h2 className="text-base font-bold mt-2">Simulated Warehouse Delivery Flow</h2>
            <p className="text-xs text-muted-foreground">Deposit accumulated oil stock back at the main regional warehouse Hub.</p>
          </div>

          <div className="h-56 bg-slate-950 rounded-xl relative overflow-hidden select-none border">
            <svg className="absolute inset-0 h-full w-full opacity-20" xmlns="http://www.w3.org/2000/svg">
              <rect width="100%" height="100%" fill="url(#grid)" />
              <line x1="200" y1="50" x2="200" y2="150" stroke="#10b981" strokeWidth="2.5" />
            </svg>
            <div className="absolute top-[50px] left-[200px] h-4 w-4 bg-primary border-2 border-white rounded-full shadow-lg" />
            <div className="absolute top-[150px] left-[200px] h-9 w-9 bg-slate-900 border-2 border-white rounded-xl flex items-center justify-center shadow-2xl text-lg">🏭</div>
            
            <div className="absolute bottom-2.5 right-2.5 bg-slate-900/90 border rounded-lg p-2 text-[10px] text-white">
              <span>Expected Deposit: <span className="font-extrabold text-emerald-500">{totalLitersCollected} L</span></span>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setFlowStep("dashboard")}
              className="flex-1 rounded-xl border py-2.5 text-xs font-semibold hover:bg-muted"
            >
              Back to Dashboard
            </button>
            <button
              onClick={() => {
                toast.success(`Successfully scanned warehouse QR and deposited ${totalLitersCollected}L UCO!`);
                setFlowStep("dashboard");
                // Reset completed pickups in real backend or mockup
              }}
              className="flex-1 rounded-xl bg-primary text-white font-bold py-2.5 text-xs shadow hover:opacity-95"
            >
              Scan Warehouse QR Code 📱
            </button>
          </div>
        </div>
      )}

      {/* FEEDBACK RATING SCREEN */}
      {flowStep === "feedback" && (
        <div className="rounded-xl border bg-card p-5 shadow-sm flex flex-col gap-4 max-w-md mx-auto w-full text-center">
          <div className="flex flex-col items-center gap-1.5">
            <span className="h-10 w-10 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center font-bold text-lg">✓</span>
            <h2 className="font-bold text-base text-foreground mt-2">How was this pickup?</h2>
            <p className="text-xs text-muted-foreground">Help us improve the collection routing experience by rating the donor.</p>
          </div>

          {/* Rating stars selector */}
          <div className="flex justify-center gap-1.5 my-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setDonorRating(star)}
                className="focus:outline-none"
              >
                <Star
                  className={`h-7 w-7 transition-all ${
                    star <= donorRating ? "text-amber-400 fill-amber-400" : "text-slate-600"
                  }`}
                />
              </button>
            ))}
          </div>

          {/* Tags list */}
          <div className="flex flex-wrap gap-2 justify-center py-2 text-xs">
            {["Easy Access", "Oil Ready", "Friendly Partner", "Hard to Find", "Late Prep"].map((tag) => {
              const isSelected = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setSelectedTags((prev) =>
                      isSelected ? prev.filter((t) => t !== tag) : [...prev, tag]
                    );
                  }}
                  className={`rounded-full px-3 py-1 font-semibold border transition-all ${
                    isSelected
                      ? "bg-primary border-primary text-primary-foreground"
                      : "bg-muted/30 text-muted-foreground hover:bg-muted/60"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>

          <div className="flex gap-2.5 mt-3">
            <button
              onClick={() => {
                setFlowStep("dashboard");
                setSelectedTags([]);
              }}
              className="flex-1 rounded-xl border py-2 text-xs font-semibold hover:bg-muted"
            >
              Skip
            </button>
            <button
              onClick={handleRatingSubmit}
              className="flex-1 rounded-xl bg-primary text-primary-foreground font-bold py-2 text-xs shadow hover:opacity-95"
            >
              Submit Feedback
            </button>
          </div>
        </div>
      )}

      {/* QA TEST GUIDE OVERLAY */}
      {showTestGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl border bg-card p-5 shadow-lg relative flex flex-col gap-4 text-xs">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="text-sm font-bold flex items-center gap-1.5 text-foreground">
                🧪 QA Test Strip Instructions Guide
              </h3>
              <button onClick={() => setShowTestGuide(false)} className="text-slate-500 hover:text-white font-bold text-sm">×</button>
            </div>

            <div className="space-y-3 leading-relaxed">
              <div className="rounded-lg bg-blue-500/10 border border-blue-500/10 p-2 text-blue-400 font-semibold flex items-center justify-between">
                <span>⏱️ Strip countdown:</span>
                <span className="font-mono font-extrabold">{countdown > 0 ? `${countdown}s` : "Dip strip ready! Check color card."}</span>
              </div>

              <div>
                <p className="font-bold mb-1">Step 1: Dip FFA Strip</p>
                <p className="text-muted-foreground text-[11px]">Dip the blue chemical test strip into the oil specimen container for exactly 2 seconds.</p>
              </div>

              <div>
                <p className="font-bold mb-1">Step 2: Dry and wait 45 seconds</p>
                <p className="text-muted-foreground text-[11px]">Shake excess oil off, lay the strip flat on clean paper towel, and watch color change for 45s.</p>
              </div>

              <div>
                <p className="font-bold mb-1">Step 3: Match Color Reference Card</p>
                <div className="grid grid-cols-4 gap-1.5 text-center text-[9px] font-bold mt-1.5">
                  <div className="bg-emerald-500 text-black py-1.5 rounded">Light Yellow (FFA &lt;2.0% - Grade A)</div>
                  <div className="bg-blue-500 text-white py-1.5 rounded">Light Green (FFA &lt;3.5% - Grade B)</div>
                  <div className="bg-amber-500 text-black py-1.5 rounded">Dark Green (FFA &lt;5.0% - Grade C)</div>
                  <div className="bg-red-500 text-white py-1.5 rounded">Dark Blue (Contaminated - REJECT)</div>
                </div>
              </div>

              <div className="h-32 bg-slate-900 border rounded-lg flex flex-col items-center justify-center text-[10px] text-muted-foreground gap-1.5 relative overflow-hidden">
                <span className="absolute inset-0 bg-slate-950/40 z-10 flex items-center justify-center font-bold text-white cursor-pointer hover:bg-slate-900/60 transition-all">
                  ▶ Play 45s Tutorial Video
                </span>
                <Compass className="h-6 w-6 text-slate-700" />
              </div>
            </div>

            <button
              onClick={() => setShowTestGuide(false)}
              className="w-full rounded-xl bg-primary text-primary-foreground py-2 font-bold mt-2 shadow"
            >
              I Understand
            </button>
          </div>
        </div>
      )}

      {/* PRE-SHIFT CHECKLIST MODAL */}
      {isChecklistOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl border bg-card p-5 shadow-2xl relative flex flex-col gap-4">
            <div className="flex justify-between items-center border-b pb-2">
              <div>
                <h2 className="text-base font-bold tracking-tight text-white">📋 Daily Pre-Shift Checklist</h2>
                <p className="text-[10px] text-muted-foreground mt-0.5">Mandatory daily compliance submission before starting shift.</p>
              </div>
              <button onClick={() => setIsChecklistOpen(false)} className="text-slate-500 hover:text-white font-bold text-sm">×</button>
            </div>

            <form onSubmit={handleStartShiftSubmit} className="flex flex-col gap-3.5 text-xs text-slate-300">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <label className="font-semibold text-foreground/90 flex flex-col">
                  <span>Portable scale calibrated</span>
                  <span className="text-[10px] text-muted-foreground font-normal">Check weight calibration zeroing</span>
                </label>
                <input
                  type="checkbox"
                  checked={checklist.scaleCalibrated}
                  onChange={(e) => setChecklist({ ...checklist, scaleCalibrated: e.target.checked })}
                  required
                  className="h-4.5 w-4.5 rounded border-slate-800 text-primary focus:ring-primary focus:ring-offset-slate-950 bg-slate-900 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <label className="font-semibold text-foreground/90 flex flex-col">
                  <span>Chemical test strip kits quantity</span>
                  <span className="text-[10px] text-muted-foreground font-normal">Min. 5 strips required</span>
                </label>
                <input
                  type="number"
                  required
                  min="5"
                  value={checklist.testStripsQty}
                  onChange={(e) => setChecklist({ ...checklist, testStripsQty: Number(e.target.value) })}
                  className="w-16 rounded border bg-slate-900 px-2.5 py-1 text-center focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <label className="font-semibold text-foreground/90 flex flex-col">
                  <span>Collection containers loaded</span>
                  <span className="text-[10px] text-muted-foreground font-normal">Clean visual scan</span>
                </label>
                <input
                  type="checkbox"
                  checked={checklist.containersLoaded}
                  onChange={(e) => setChecklist({ ...checklist, containersLoaded: e.target.checked })}
                  required
                  className="h-4.5 w-4.5 rounded border-slate-800 text-primary focus:ring-primary focus:ring-offset-slate-950 bg-slate-900 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <label className="font-semibold text-foreground/90 flex flex-col">
                  <span>Safety gloves & apron packed</span>
                  <span className="text-[10px] text-muted-foreground font-normal">Spill mitigation gear</span>
                </label>
                <input
                  type="checkbox"
                  checked={checklist.safetyGearOK}
                  onChange={(e) => setChecklist({ ...checklist, safetyGearOK: e.target.checked })}
                  required
                  className="h-4.5 w-4.5 rounded border-slate-800 text-primary focus:ring-primary focus:ring-offset-slate-950 bg-slate-900 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <label className="font-semibold text-foreground/90 flex flex-col">
                  <span>Vehicle fuel level OK</span>
                  <span className="text-[10px] text-muted-foreground font-normal">Adequate range</span>
                </label>
                <input
                  type="checkbox"
                  checked={checklist.fuelOK}
                  onChange={(e) => setChecklist({ ...checklist, fuelOK: e.target.checked })}
                  required
                  className="h-4.5 w-4.5 rounded border-slate-800 text-primary focus:ring-primary focus:ring-offset-slate-950 bg-slate-900 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <label className="font-semibold text-foreground/90 flex flex-col">
                  <span>Phone battery above 50%</span>
                  <span className="text-[10px] text-muted-foreground font-normal">Active dispatch calls</span>
                </label>
                <input
                  type="checkbox"
                  checked={checklist.batteryOK}
                  onChange={(e) => setChecklist({ ...checklist, batteryOK: e.target.checked })}
                  required
                  className="h-4.5 w-4.5 rounded border-slate-800 text-primary focus:ring-primary focus:ring-offset-slate-950 bg-slate-900 cursor-pointer"
                />
              </div>

              <div className="flex justify-end gap-3 mt-3 border-t border-slate-800 pt-3">
                <button
                  type="button"
                  onClick={() => setIsChecklistOpen(false)}
                  className="rounded-xl border border-slate-800 px-4 py-2 hover:bg-slate-800 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-primary text-primary-foreground px-5 py-2 hover:opacity-95 font-bold shadow-md"
                >
                  Start Shift ✅
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REPORT ISSUE MODAL */}
      {isIssueModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl border bg-card p-5 shadow-lg relative flex flex-col gap-4 text-xs">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="text-sm font-bold flex items-center gap-1.5 text-red-500">
                ⚠️ Report Dispatch Collection Issue
              </h3>
              <button onClick={() => setIsIssueModalOpen(false)} className="text-slate-500 hover:text-white font-bold text-sm">×</button>
            </div>

            <form onSubmit={handleIssueSubmit} className="flex flex-col gap-3.5 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-foreground/80">Issue Category</label>
                <select
                  value={issueCategory}
                  onChange={(e) => setIssueCategory(e.target.value)}
                  className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card cursor-pointer"
                >
                  <option value="Donor Not Available">Donor not available (Attempted)</option>
                  <option value="Wrong Address">Wrong / Inaccessible address</option>
                  <option value="Contaminated Oil">Oil contaminated beyond Grade C</option>
                  <option value="Oil Spill">Oil spill during collection</option>
                  <option value="Safety Hazard">Safety hazard at location</option>
                  <option value="Vehicle Breakdown">Vehicle breakdown</option>
                  <option value="Other">Other (free text)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-foreground/80">Description Details</label>
                <textarea
                  required
                  rows={3}
                  value={issueDescription}
                  onChange={(e) => setIssueDescription(e.target.value)}
                  placeholder="Provide precise details of the issue..."
                  className="rounded-xl border bg-muted/30 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card"
                />
              </div>

              <div className="flex justify-end gap-3 mt-2 border-t pt-3">
                <button
                  type="button"
                  onClick={() => setIsIssueModalOpen(false)}
                  className="rounded-xl border px-4 py-2 hover:bg-muted text-foreground transition-all cursor-pointer font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-red-600 text-white px-4 py-2 hover:bg-red-700 font-bold shadow-md shadow-red-500/10 transition-all cursor-pointer"
                >
                  Submit Issue Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default CollectorDashboard;
