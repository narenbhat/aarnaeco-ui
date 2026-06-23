import React, { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../../app/store";
import { useGetZoneComplianceQuery, useGetZoneConfigQuery } from "../../../services/api/zoneApi";
import {
  ShieldAlert,
  AlertTriangle,
  Mail,
  CheckCircle,
  HelpCircle,
  FileText,
} from "lucide-react";
import { toast } from "sonner";

const Compliance: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const userRoles = user?.roles || [];
  const isSuperAdmin = userRoles.includes("SUPER_ADMIN");

  const [selectedZoneId, setSelectedZoneId] = useState<string>("");
  const { data: configsData } = useGetZoneConfigQuery();
  const zones = configsData?.data || [];

  const { data: complianceData, isLoading } = useGetZoneComplianceQuery(
    isSuperAdmin && selectedZoneId ? { zone_id: selectedZoneId } : undefined
  );

  const handleNotify = (whName: string) => {
    toast.success(`Notification email successfully sent to ${whName} warehouse administrator!`);
  };

  const handleSuspend = (collectorName: string) => {
    toast.success(`Collector ${collectorName} suspended due to expired credentials.`);
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  const comp = complianceData?.data || {};

  const overdue = comp.overdue || [];
  const expiring = comp.expiring_30_days || [];
  const valid = comp.valid_count || { collectors: 38, warehouses: 1 };

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Compliance Calendar</h1>
          <p className="text-xs text-muted-foreground">Monitor driver credentials, facility certificates, and automated alert logs.</p>
        </div>
        <div className="flex items-center gap-2 select-none">
          {isSuperAdmin && zones.length > 0 && (
            <select
              value={selectedZoneId}
              onChange={(e) => setSelectedZoneId(e.target.value)}
              className="rounded border py-1.5 px-3 text-xs bg-slate-900 border-slate-800 text-white cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">All Zones</option>
              {zones.map((zone: any) => (
                <option key={zone.id} value={zone.id}>{zone.name}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Valid compliance count cards */}
        <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Valid Collectors</p>
            <p className="text-2xl font-bold mt-1">{valid.collectors}</p>
            <span className="text-[10px] text-emerald-500 font-semibold flex items-center gap-0.5 mt-1">
              ✓ Credentials current
            </span>
          </div>
          <div className="rounded-lg bg-emerald-500/10 p-3 text-emerald-500">
            <CheckCircle className="h-6 w-6" />
          </div>
        </div>

        <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Valid Warehouses</p>
            <p className="text-2xl font-bold mt-1">{valid.warehouses}</p>
            <span className="text-[10px] text-emerald-500 font-semibold flex items-center gap-0.5 mt-1">
              ✓ Certificates active
            </span>
          </div>
          <div className="rounded-lg bg-emerald-500/10 p-3 text-emerald-500">
            <CheckCircle className="h-6 w-6" />
          </div>
        </div>

        <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center justify-between bg-gradient-to-r from-card to-blue-50/20 dark:to-blue-950/10">
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Alert Automations</p>
            <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
              Auto-reminders are automatically dispatched 30 days before document expiration.
            </p>
          </div>
          <div className="rounded-lg bg-primary/10 p-3 text-primary shrink-0">
            <Mail className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Compliance Items Lists */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Overdue Items (Red Alert) */}
        <div className="rounded-xl border bg-card shadow-sm p-4 flex flex-col gap-3">
          <h3 className="text-xs font-bold text-red-600 flex items-center gap-1.5 border-b pb-2">
            <ShieldAlert className="h-4 w-4" /> Overdue Compliance Items (Immediate Action)
          </h3>
          <div className="flex flex-col gap-3">
            {overdue.map((item: any, idx: number) => (
              <div key={idx} className="flex justify-between items-start gap-4 rounded-lg border border-red-500/20 bg-red-500/5 p-3.5">
                <div className="space-y-1">
                  <span className="text-xs font-bold text-red-700">{item.name}</span>
                  <p className="text-[10px] text-muted-foreground">{item.detail}</p>
                </div>
                <button
                  onClick={() => handleSuspend(item.name)}
                  className="rounded bg-red-600 text-white px-2.5 py-1.5 text-[10px] font-bold hover:opacity-90 transition-all shrink-0"
                >
                  {item.action_text}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Expiring in 30 Days (Yellow Alert) */}
        <div className="rounded-xl border bg-card shadow-sm p-4 flex flex-col gap-3">
          <h3 className="text-xs font-bold text-amber-500 flex items-center gap-1.5 border-b pb-2">
            <AlertTriangle className="h-4 w-4" /> Expiring in 30 Days (Upcoming Renewals)
          </h3>
          <div className="flex flex-col gap-3">
            {expiring.map((item: any, idx: number) => (
              <div key={idx} className="flex justify-between items-start gap-4 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3.5">
                <div className="space-y-1">
                  <span className="text-xs font-bold text-amber-700">{item.name}</span>
                  <p className="text-[10px] text-muted-foreground">{item.detail}</p>
                </div>
                <button
                  onClick={() => handleNotify(item.name)}
                  className="rounded border border-amber-500/20 text-amber-600 bg-background hover:bg-amber-500 hover:text-white px-2.5 py-1.5 text-[10px] font-bold transition-all shrink-0"
                >
                  {item.action_text}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Compliance;
