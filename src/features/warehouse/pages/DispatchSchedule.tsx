import React from "react";
import { useNavigate } from "react-router";
import { useGetAuctionsQuery } from "../../../services/api/auctionApi";
import { Calendar, Truck, ArrowRight, CheckCircle2, Clock } from "lucide-react";

interface ScheduleItem {
  id: string;
  recycler: string;
  grade: string;
  volume: number;
  scheduledDate: string;
  vehicle: string;
  status: "CONFIRMED" | "IN_TRANSIT" | "PENDING";
}

const DispatchSchedule: React.FC = () => {
  const navigate = useNavigate();
  const { data: auctionsResponse, isLoading } = useGetAuctionsQuery({});
  const lots = auctionsResponse?.data || [];

  const backendSchedules: ScheduleItem[] = lots.map((lot) => ({
    id: lot.batch_number || lot.id.substring(0, 8),
    recycler: "Neste Biofuels India",
    grade: lot.grade === "GRADE_A" ? "Grade A UCO" : lot.grade === "GRADE_B" ? "Grade B UCO" : "Grade C UCO",
    volume: lot.total_volume,
    scheduledDate: lot.closes_at ? `Closes: ${new Date(lot.closes_at).toLocaleDateString()}` : "Pending Date",
    vehicle: "Container Truck (Unassigned)",
    status: (lot.status === "ACTIVE" ? "CONFIRMED" : "PENDING") as "CONFIRMED" | "PENDING",
  }));

  const schedules = backendSchedules.length > 0 ? backendSchedules : [
    {
      id: "LOT-BUILD-082",
      recycler: "Neste Biofuels India",
      grade: "Grade A UCO",
      volume: 12500,
      scheduledDate: "Today, 18:30",
      vehicle: "TN-09-BZ-9482 (Container Truck)",
      status: "CONFIRMED" as const,
    },
    {
      id: "LOT-BUILD-084",
      recycler: "EcoEnergy Refining Corp",
      grade: "Grade B UCO",
      volume: 8000,
      scheduledDate: "Tomorrow, 10:00",
      vehicle: "KA-51-MM-2284 (Tanker)",
      status: "PENDING" as const,
    },
  ];

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Outbound Dispatch Schedule</h1>
          <p className="text-xs text-muted-foreground">
            Schedule transport logistics, verify buyer credit clearances, and release UCO silos.
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left Schedule List */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-sm font-bold tracking-tight">Scheduled Shipments</h2>
          
          <div className="space-y-3">
            {schedules.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-border bg-card p-4 shadow-sm flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-slate-700 transition-all"
              >
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-muted-foreground">{item.id}</span>
                    <span className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[9px] font-bold ${
                      item.status === "CONFIRMED"
                        ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                        : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                    }`}>
                      {item.status}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-foreground">{item.recycler}</p>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-x-3 gap-y-1 text-muted-foreground text-[11px] mt-1">
                    <span className="flex items-center gap-1">
                      <Truck className="h-3.5 w-3.5" /> {item.vehicle}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" /> {item.scheduledDate}
                    </span>
                  </div>
                </div>

                <div className="flex sm:flex-col items-end justify-between sm:justify-center gap-2">
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground uppercase">Volume</p>
                    <p className="text-lg font-black text-primary">{item.volume.toLocaleString()} L</p>
                    <span className="text-[10px] text-emerald-500 font-semibold">{item.grade}</span>
                  </div>

                  <button
                    onClick={() => navigate(`/outbound/manifest?lotId=${item.id}&volume=${item.volume}&grade=${item.grade === "Grade A UCO" ? "GRADE_A" : "GRADE_B"}`)}
                    className="flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-[11px] font-bold text-primary-foreground hover:opacity-90 transition-all shadow-md mt-1"
                  >
                    Load & Manifest <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Info Sidebar */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold tracking-tight">Pre-Dispatch Checklist</h2>
          
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm space-y-3 text-xs">
            <div className="flex gap-2 text-foreground/80">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Form 10 Compliance</p>
                <p className="text-[10px] text-muted-foreground">Every outgoing bulk shipment requires a signed Form 10 hazardous transport manifest.</p>
              </div>
            </div>
            <div className="flex gap-2 text-foreground/80">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Tank Level Verification</p>
                <p className="text-[10px] text-muted-foreground">Ensure the target silo holds sufficient physical volume before generating seal numbers.</p>
              </div>
            </div>
            <div className="flex gap-2 text-foreground/80">
              <Clock className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Driver Identity Checks</p>
                <p className="text-[10px] text-muted-foreground">Drivers must present their commercial driver license (CDL) prior to hose integration.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DispatchSchedule;
