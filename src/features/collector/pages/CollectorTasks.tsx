import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../../app/store";
import LiveTrackingMap from "../../../components/common/LiveTrackingMap";
import {
  useGetPickupsQuery,
  useAssignPickupMutation,
  useUpdatePickupStatusMutation,
} from "../../../services/api/pickupApi";
import {
  Check,
  X,
  MapPin,
  Clock,
  Droplets,
  User,
  ArrowRight,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Search,
  Calendar,
  Loader2,
  Navigation,
} from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "../../../lib/utils";

// --- Swipeable Card Component ---
interface SwipeableCardProps {
  task: any;
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
  onExpand: (id: string) => void;
  isExpanded: boolean;
}

const SwipeableCard: React.FC<SwipeableCardProps> = ({
  task,
  onAccept,
  onReject,
  onExpand,
  isExpanded,
}) => {
  const [dragStart, setDragStart] = useState<{ x: number } | null>(null);
  const [translateX, setTranslateX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const handleStart = (clientX: number) => {
    // Only allow swipe if the card is NOT expanded and is in PENDING/ASSIGNED status for acceptance
    if (isExpanded) return;
    setDragStart({ x: clientX });
    setIsDragging(true);
  };

  const handleMove = (clientX: number) => {
    if (!dragStart || !isDragging) return;
    const diffX = clientX - dragStart.x;
    
    // Dampen the drag resistance
    setTranslateX(diffX);
  };

  const handleEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    setDragStart(null);

    // Threshold for action
    const threshold = 120;
    if (translateX > threshold) {
      onAccept(task.id);
    } else if (translateX < -threshold) {
      onReject(task.id);
    }
    
    setTranslateX(0);
  };

  // Touch handlers
  const handleTouchStart = (e: React.TouchEvent) => handleStart(e.touches[0].clientX);
  const handleTouchMove = (e: React.TouchEvent) => handleMove(e.touches[0].clientX);
  
  // Mouse handlers (supports desktop preview swiping)
  const handleMouseDown = (e: React.MouseEvent) => {
    // Prevent dragging on button/input clicks
    if ((e.target as HTMLElement).closest("button") || (e.target as HTMLElement).closest("a")) return;
    handleStart(e.clientX);
  };
  const handleMouseMove = (e: React.MouseEvent) => handleMove(e.clientX);

  // Background action states
  const showAcceptIndicator = translateX > 30;
  const showRejectIndicator = translateX < -30;

  return (
    <div className="relative overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all duration-300">
      {/* Background Swipe Actions */}
      <div className="absolute inset-0 flex items-center justify-between px-6">
        {/* Left Side: Dragged Right = Accept (Green) */}
        <div
          className={`absolute left-0 top-0 bottom-0 flex items-center pl-6 bg-emerald-600/90 text-white transition-opacity duration-150 rounded-l-xl`}
          style={{ width: `${Math.max(0, translateX)}px`, opacity: showAcceptIndicator ? 1 : 0 }}
        >
          <div className="flex items-center gap-2 font-bold text-xs whitespace-nowrap">
            <Check className="h-5 w-5 animate-pulse" />
            <span>Swipe Right to Accept</span>
          </div>
        </div>

        {/* Right Side: Dragged Left = Reject (Red) */}
        <div
          className={`absolute right-0 top-0 bottom-0 flex items-center justify-end pr-6 bg-red-600/90 text-white transition-opacity duration-150 rounded-r-xl`}
          style={{ width: `${Math.max(0, -translateX)}px`, opacity: showRejectIndicator ? 1 : 0 }}
        >
          <div className="flex items-center gap-2 font-bold text-xs whitespace-nowrap">
            <span>Swipe Left to Reject</span>
            <X className="h-5 w-5 animate-pulse" />
          </div>
        </div>
      </div>

      {/* Foreground Card */}
      <div
        style={{
          transform: `translateX(${translateX}px)`,
          transition: isDragging ? "none" : "transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)",
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleEnd}
        onMouseLeave={handleEnd}
        className="relative z-10 select-none bg-card p-4 transition-colors duration-200 cursor-grab active:cursor-grabbing"
      >
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-muted-foreground uppercase">
                #{task.id.slice(0, 8)}
              </span>
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                  task.status === "COMPLETED" || task.status === "COLLECTED"
                    ? "bg-emerald-500/10 text-emerald-500"
                    : task.status === "ASSIGNED" || task.status === "EN_ROUTE"
                    ? "bg-blue-500/10 text-blue-500"
                    : task.status === "REJECTED"
                    ? "bg-red-500/10 text-red-500"
                    : "bg-amber-500/10 text-amber-500"
                }`}
              >
                {task.status}
              </span>
            </div>
            <h3 className="font-bold text-foreground mt-1">
              {task.donor?.first_name || "Green Grid Grill"}
            </h3>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
              <span>{task.donor?.address || "12 Cathedral Road, Chennai"}</span>
            </p>
          </div>

          <div className="text-right">
            <div className="text-xs font-semibold text-emerald-500 flex items-center justify-end gap-1">
              <Droplets className="h-3.5 w-3.5" />
              <span>{task.estimated_volume}L Est.</span>
            </div>
            <div className="text-[10px] text-muted-foreground mt-1 flex items-center justify-end gap-1">
              <Clock className="h-3.5 w-3.5 text-primary" />
              <span>{formatDate(task.scheduled_slot)}</span>
            </div>
          </div>
        </div>

        {/* Swipe Hint */}
        {task.status === "PENDING" && !isExpanded && (
          <div className="mt-3 flex items-center justify-between border-t border-border/40 pt-2 text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <ArrowRight className="h-3 w-3 animate-pulse text-emerald-500" />
              Swipe Right to Accept
            </span>
            <span className="flex items-center gap-1">
              Swipe Left to Reject
              <X className="h-3 w-3 text-red-500" />
            </span>
          </div>
        )}

        {/* Expand Trigger Bar */}
        <div
          onClick={(e) => {
            e.stopPropagation();
            onExpand(task.id);
          }}
          className="mt-3 flex items-center justify-center border-t border-border/40 pt-2 cursor-pointer text-muted-foreground hover:text-foreground transition-colors"
        >
          {isExpanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </div>

        {/* Expanded View */}
        {isExpanded && (
          <div className="mt-4 space-y-4 border-t border-border/40 pt-4 text-xs animate-fadeIn">
            <div className="grid grid-cols-2 gap-3 bg-muted/20 p-3 rounded-lg border border-border/40">
              <div>
                <p className="text-muted-foreground text-[10px]">OIL TYPE</p>
                <p className="font-semibold text-foreground mt-0.5">{task.oil_type}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-[10px]">EST. PAYOUT</p>
                <p className="font-semibold text-emerald-500 mt-0.5">₹{task.estimated_volume * 18}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-[10px]">DONOR PHONE</p>
                <p className="font-semibold text-foreground mt-0.5">
                  {task.donor?.phone || "+91 98765 43210"}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground text-[10px]">ZONE ID</p>
                <p className="font-mono text-foreground mt-0.5 text-[10px]">
                  {task.zone_id ? task.zone_id.slice(0, 8) : "N/A"}
                </p>
              </div>
            </div>

            {/* Real Route Map Preview */}
            <LiveTrackingMap
              pickupId={task.id}
              collectorLat={task.collector?.current_latitude}
              collectorLng={task.collector?.current_longitude}
              destinationLat={task.latitude}
              destinationLng={task.longitude}
              collectorName="My Position"
              height="160px"
            />

            {/* Manual Action Buttons (For backup in case of non-swipe devices) */}
            <div className="flex gap-2 justify-end">
              {task.status === "PENDING" && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onReject(task.id);
                    }}
                    className="flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/5 hover:bg-red-500/10 text-red-500 px-3 py-1.5 font-bold transition-all text-[11px]"
                  >
                    <X className="h-3.5 w-3.5" /> Reject Task
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAccept(task.id);
                    }}
                    className="flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 font-bold shadow-md shadow-emerald-500/10 transition-all text-[11px]"
                  >
                    <Check className="h-3.5 w-3.5" /> Accept Task
                  </button>
                </>
              )}
              {task.status === "ASSIGNED" && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    // Navigate to main dashboard to run collection flow
                    window.location.href = "/dashboard";
                  }}
                  className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground px-3 py-1.5 font-bold shadow-md shadow-primary/10 transition-all text-[11px]"
                >
                  <Navigation className="h-3.5 w-3.5" /> Start Navigation Flow
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Main CollectorTasks Component ---
const CollectorTasks: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [activeTab, setActiveTab] = useState<"today" | "upcoming" | "history">("today");
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
  
  // Rejection reason modal
  const [rejectingTaskId, setRejectingTaskId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectNotes, setRejectNotes] = useState("");

  const { data: pickupsResponse, isLoading, refetch } = useGetPickupsQuery({}, { pollingInterval: 6000 });
  const [assignPickup] = useAssignPickupMutation();
  const [updatePickupStatus] = useUpdatePickupStatusMutation();

  const pickups = pickupsResponse?.data || [];

  // Filter tasks:
  // Today: assigned to me, not finished
  const todayTasks = pickups.filter(
    (p) => p.collector_id === user?.id && p.status !== "COMPLETED" && p.status !== "COLLECTED" && p.status !== "REJECTED"
  );

  // Upcoming: tasks in my zones that are PENDING and have no collector assigned yet
  const upcomingTasks = pickups.filter(
    (p) => p.status === "PENDING" && (!p.collector_id || p.collector_id === null)
  );

  // History: tasks assigned to me that are COMPLETED, COLLECTED or REJECTED
  const historyTasks = pickups.filter(
    (p) => p.collector_id === user?.id && (p.status === "COMPLETED" || p.status === "COLLECTED" || p.status === "REJECTED")
  );

  const getFilteredList = () => {
    switch (activeTab) {
      case "today":
        return todayTasks;
      case "upcoming":
        return upcomingTasks;
      case "history":
        return historyTasks;
      default:
        return [];
    }
  };

  const handleAccept = async (id: string) => {
    if (!user?.id) return;
    try {
      await assignPickup({ id, collector_id: user.id }).unwrap();
      toast.success("Task accepted! Assigned to your route.");
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to accept task.");
    }
  };

  const handleRejectPrompt = (id: string) => {
    setRejectingTaskId(id);
    setRejectReason("Donor Unavailable");
    setRejectNotes("");
  };

  const submitRejection = async () => {
    if (!rejectingTaskId) return;
    try {
      // Mark pickup status as REJECTED in the database
      // The API accepts status update. We can use reject reason in the notes field.
      await updatePickupStatus({
        id: rejectingTaskId,
        status: "REJECTED",
      }).unwrap();
      
      toast.success("Task rejected and removed from feed.");
      setRejectingTaskId(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to reject task.");
    }
  };

  const handleExpandToggle = (id: string) => {
    setExpandedTaskId(expandedTaskId === id ? null : id);
  };

  return (
    <div className="flex flex-col gap-5 w-full max-w-2xl mx-auto p-1">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Your Tasks</h1>
        <p className="text-xs text-muted-foreground">
          Manage, accept, and navigation schedules for oil pickups in your territory.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex rounded-xl bg-muted p-1">
        <button
          onClick={() => {
            setActiveTab("today");
            setExpandedTaskId(null);
          }}
          className={`flex-1 rounded-lg py-2 text-xs font-bold transition-all ${
            activeTab === "today"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Today ({todayTasks.length})
        </button>
        <button
          onClick={() => {
            setActiveTab("upcoming");
            setExpandedTaskId(null);
          }}
          className={`flex-1 rounded-lg py-2 text-xs font-bold transition-all ${
            activeTab === "upcoming"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Upcoming ({upcomingTasks.length})
        </button>
        <button
          onClick={() => {
            setActiveTab("history");
            setExpandedTaskId(null);
          }}
          className={`flex-1 rounded-lg py-2 text-xs font-bold transition-all ${
            activeTab === "history"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          History ({historyTasks.length})
        </button>
      </div>

      {/* Task List */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center h-48 rounded-xl border border-dashed">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-xs text-muted-foreground mt-2">Loading tasks from your zone...</p>
        </div>
      ) : getFilteredList().length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 rounded-xl border border-dashed border-border/60 bg-muted/10 text-center p-6">
          <Calendar className="h-8 w-8 text-muted-foreground mb-2" />
          <p className="font-bold text-sm text-foreground">No tasks found</p>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm">
            {activeTab === "today"
              ? "You don't have any active pickups assigned for today. Go to the 'Upcoming' tab to claim available collection requests."
              : activeTab === "upcoming"
              ? "No pending collection requests raised in your zone coordinates at this moment."
              : "You haven't completed or rejected any tasks today."}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {getFilteredList().map((task) => (
            <SwipeableCard
              key={task.id}
              task={task}
              onAccept={handleAccept}
              onReject={handleRejectPrompt}
              onExpand={handleExpandToggle}
              isExpanded={expandedTaskId === task.id}
            />
          ))}
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectingTaskId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl animate-scaleIn">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-base font-bold text-foreground">Reject Collection Request</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Please provide a compliance reason to logs for auditing.
                </p>
              </div>
              <button
                onClick={() => setRejectingTaskId(null)}
                className="rounded-lg p-1 hover:bg-muted text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                  Reason Category
                </label>
                <select
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  <option value="Donor Unavailable">Donor Unavailable</option>
                  <option value="Wrong/Inaccessible Address">Wrong/Inaccessible Address</option>
                  <option value="Contaminated Oil">Oil Contaminated Beyond Grade C</option>
                  <option value="Safety Hazard">Safety Hazard at Location</option>
                  <option value="Vehicle Breakdown">Vehicle Breakdown</option>
                  <option value="Capacity Exceeded">Collector Vehicle Capacity Full</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                  Additional Notes (Optional)
                </label>
                <textarea
                  value={rejectNotes}
                  onChange={(e) => setRejectNotes(e.target.value)}
                  placeholder="Specify details about address blocks, hazard details, or contamination metrics..."
                  rows={3}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none resize-none"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  onClick={() => setRejectingTaskId(null)}
                  className="rounded-xl border border-border px-4 py-2 hover:bg-muted font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  onClick={submitRejection}
                  className="rounded-xl bg-red-600 hover:bg-red-700 text-white px-4 py-2 font-bold text-xs shadow-md shadow-red-500/10"
                >
                  Submit Rejection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CollectorTasks;
