import React, { useState } from "react";
import { Users, Shield, Calendar, ClipboardCheck, Clock } from "lucide-react";

interface RosterItem {
  name: string;
  role: string;
  shift: string;
  status: "ACTIVE" | "ON_LEAVE" | "OFF_DUTY";
}

const Staff: React.FC = () => {
  const [activeChecklist, setActiveChecklist] = useState({
    scaleCalibrated: false,
    testStripsQty: 50,
    containersLoaded: false,
    safetyGearOK: false,
    handoverNotes: "",
  });

  const staffRoster: RosterItem[] = [
    { name: "Priya M.", role: "Warehouse Admin / Shift B Lead", shift: "Shift B (14:00 - 22:00)", status: "ACTIVE" },
    { name: "Suresh Pillai", role: "QA Lab Technician", shift: "Shift B (14:00 - 22:00)", status: "ACTIVE" },
    { name: "David Raj", role: "Silo Maintenance Engineer", shift: "Shift A (06:00 - 14:00)", status: "OFF_DUTY" },
    { name: "Archana K.", role: "Operations Assistant", shift: "Shift C (22:00 - 06:00)", status: "OFF_DUTY" },
  ];

  const handleHandoverSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Shift handover checklist successfully submitted and signed!");
    setActiveChecklist({
      scaleCalibrated: false,
      testStripsQty: 50,
      containersLoaded: false,
      safetyGearOK: false,
      handoverNotes: "",
    });
  };

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Staff Roster & Shift Handovers</h1>
        <p className="text-xs text-muted-foreground">
          Coordinate shifts, record shift log checklists, and verify safety compliances.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Roster list */}
        <div className="rounded-xl border border-border bg-card p-4 shadow-sm space-y-4">
          <h2 className="text-sm font-bold tracking-tight flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" /> Active Duty Roster
          </h2>
          
          <div className="space-y-2.5">
            {staffRoster.map((s, idx) => (
              <div key={idx} className="p-3 rounded-xl border border-border bg-muted/20 flex justify-between items-center text-xs">
                <div className="space-y-1">
                  <p className="font-bold text-foreground">{s.name}</p>
                  <p className="text-muted-foreground font-medium text-[11px]">{s.role}</p>
                  <span className="text-[10px] text-muted-foreground block">{s.shift}</span>
                </div>
                <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                  s.status === "ACTIVE"
                    ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                    : "bg-muted/30 text-muted-foreground border border-border"
                }`}>
                  {s.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Handover checklist form */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card p-5 shadow-sm space-y-4">
          <h2 className="text-sm font-bold tracking-tight flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-emerald-400" /> Shift Handover Protocol
          </h2>

          <form onSubmit={handleHandoverSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex items-center gap-3 p-3 rounded-xl border border-border bg-muted/10 cursor-pointer hover:border-slate-700 select-none">
                <input
                  type="checkbox"
                  checked={activeChecklist.scaleCalibrated}
                  onChange={(e) => setActiveChecklist({ ...activeChecklist, scaleCalibrated: e.target.checked })}
                  className="rounded border-border text-primary focus:ring-0 focus:ring-offset-0 h-4 w-4 bg-card"
                />
                <div>
                  <p className="font-bold text-foreground/80">Weigh-in scale calibrated</p>
                  <p className="text-[10px] text-muted-foreground">Confirm zero-balance tare</p>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 rounded-xl border border-border bg-muted/10 cursor-pointer hover:border-slate-700 select-none">
                <input
                  type="checkbox"
                  checked={activeChecklist.safetyGearOK}
                  onChange={(e) => setActiveChecklist({ ...activeChecklist, safetyGearOK: e.target.checked })}
                  className="rounded border-border text-primary focus:ring-0 focus:ring-offset-0 h-4 w-4 bg-card"
                />
                <div>
                  <p className="font-bold text-foreground/80">Safety & spill kits checked</p>
                  <p className="text-[10px] text-muted-foreground">No spills or leakage detected</p>
                </div>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex items-center gap-3 p-3 rounded-xl border border-border bg-muted/10 cursor-pointer hover:border-slate-700 select-none">
                <input
                  type="checkbox"
                  checked={activeChecklist.containersLoaded}
                  onChange={(e) => setActiveChecklist({ ...activeChecklist, containersLoaded: e.target.checked })}
                  className="rounded border-border text-primary focus:ring-0 focus:ring-offset-0 h-4 w-4 bg-card"
                />
                <div>
                  <p className="font-bold text-foreground/80">Silo values & valves locked</p>
                  <p className="text-[10px] text-muted-foreground">Inspect valves to prevent leakages</p>
                </div>
              </label>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground/80">QA Strip Test Kit Count</label>
                <input
                  type="number"
                  value={activeChecklist.testStripsQty}
                  onChange={(e) => setActiveChecklist({ ...activeChecklist, testStripsQty: Number(e.target.value) })}
                  className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-foreground/80">Handover Logs / Notes</label>
              <textarea
                value={activeChecklist.handoverNotes}
                onChange={(e) => setActiveChecklist({ ...activeChecklist, handoverNotes: e.target.value })}
                rows={3}
                placeholder="Include maintenance issues, temperature warnings, or log summaries for the incoming shift lead..."
                className="w-full bg-muted/30 border border-border rounded-xl p-2.5 focus:outline-none focus:border-primary text-xs"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:opacity-90 transition-all shadow-md"
            >
              Sign & Complete Handover
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Staff;
