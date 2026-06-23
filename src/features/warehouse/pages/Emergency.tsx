import React, { useState } from "react";
import { useLogEmergencyMutation } from "../../../services/api/warehouseApi";
import { AlertOctagon, ShieldAlert, Send, Flame, Droplets, UserMinus, Clock } from "lucide-react";

interface IncidentLog {
  id: string;
  type: string;
  description: string;
  actionTaken: string;
  createdAt: string;
}

const Emergency: React.FC = () => {
  const [logEmergency, { isLoading: isSubmitting }] = useLogEmergencyMutation();

  // Form states
  const [type, setType] = useState("OIL_SPILL");
  const [description, setDescription] = useState("");
  const [actionTaken, setActionTaken] = useState("");
  const [incidentHistory, setIncidentHistory] = useState<IncidentLog[]>([
    {
      id: "INC-930",
      type: "OIL_SPILL",
      description: "Minor leak detected on Silo T-02 valve joint during discharge.",
      actionTaken: "Tightened valve joint seal and deployed dry spill absorbent sand kits.",
      createdAt: "2026-06-05T14:22:00Z",
    },
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !actionTaken) return;

    try {
      const res = await logEmergency({
        type,
        description,
        action_taken: actionTaken,
      }).unwrap();

      const newIncident: IncidentLog = {
        id: `INC-${Math.floor(100 + Math.random() * 900)}`,
        type,
        description,
        actionTaken,
        createdAt: new Date().toISOString(),
      };

      setIncidentHistory((prev) => [newIncident, ...prev]);
      alert("⚠️ Emergency incident registered successfully! Corporate Environmental Safety officers notified.");
      setDescription("");
      setActionTaken("");
    } catch (err) {
      console.error(err);
      alert("Error reporting incident.");
    }
  };

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header */}
      <div className="rounded-xl border border-red-500/30 bg-red-950/20 p-4 shadow-sm flex items-center gap-3">
        <div className="rounded-lg bg-red-600 p-2 text-white">
          <AlertOctagon className="h-6 w-6 animate-pulse" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-red-500">Emergency Incident Desk</h1>
          <p className="text-xs text-red-400/80">
            Log immediate security spills, fires, injuries, or hazards to trigger alarm notifications.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Form */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card p-5 shadow-sm space-y-4">
          <h2 className="text-sm font-bold tracking-tight text-red-400 flex items-center gap-2">
            <ShieldAlert className="h-5 w-5" /> Report Safety Incident
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="space-y-1">
              <label className="text-xs font-bold text-foreground/80">Incident Classification</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-red-500"
              >
                <option value="OIL_SPILL">Oil Spillage / Silo Leakage</option>
                <option value="FIRE">Fire hazard / Smoke alert</option>
                <option value="INJURY">Injury / Operational Medical Incident</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-foreground/80">Incident Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={3}
                placeholder="Details of the event (equipment involved, estimate volume spilled, etc.)..."
                className="w-full bg-muted/30 border border-border rounded-xl p-2.5 focus:outline-none focus:border-red-500 text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-foreground/80">Containment Action Taken</label>
              <textarea
                value={actionTaken}
                onChange={(e) => setActionTaken(e.target.value)}
                required
                rows={2}
                placeholder="Immediate response (valves shut, alarm sounded, safety gear deployed)..."
                className="w-full bg-muted/30 border border-border rounded-xl p-2.5 focus:outline-none focus:border-red-500 text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs transition-all shadow-md flex items-center justify-center gap-2"
            >
              <Send className="h-4 w-4" /> Trigger Alarm Notification
            </button>
          </form>
        </div>

        {/* Right Info Box */}
        <div className="rounded-xl border border-red-500/20 bg-red-950/5 p-4 shadow-sm space-y-3 text-xs h-fit text-red-400">
          <h3 className="font-bold flex items-center gap-1.5">
            <Clock className="h-4.5 w-4.5" /> Emergency Contacts
          </h3>
          <ul className="space-y-2 text-[11px] text-foreground/80">
            <li>🚨 Fire Station: **101**</li>
            <li>🚑 Ambulance Desk: **102**</li>
            <li>🏢 HSE Zone Officer: **+91 98765 43210**</li>
          </ul>
        </div>
      </div>

      {/* Incident logs list */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
        <h2 className="text-sm font-bold tracking-tight mb-4">Logged Safety Incidents</h2>

        <div className="space-y-3">
          {incidentHistory.map((inc) => (
            <div key={inc.id} className="p-4 rounded-xl border border-border bg-muted/5 flex items-start gap-3 text-xs">
              <div className="rounded bg-red-500/10 p-2 text-red-500 mt-0.5">
                {inc.type === "FIRE" ? <Flame className="h-5 w-5" /> : inc.type === "INJURY" ? <UserMinus className="h-5 w-5" /> : <Droplets className="h-5 w-5" />}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-foreground/80">{inc.type.replace("_", " ")}</span>
                  <span className="text-[10px] text-muted-foreground">{new Date(inc.createdAt).toLocaleString()}</span>
                </div>
                <p className="text-muted-foreground text-[11px] font-medium leading-relaxed">{inc.description}</p>
                <div className="text-[11px] pt-1">
                  <span className="font-bold text-emerald-500">Action: </span>
                  <span className="text-foreground/80">{inc.actionTaken}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Emergency;
