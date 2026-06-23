import React, { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../../app/store";
import { useGetZoneAnalyticsQuery, useGetZoneConfigQuery } from "../../../services/api/zoneApi";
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
  ComposedChart,
  Line,
} from "recharts";
import { Download, Calendar, Filter, Sparkles, MapPin } from "lucide-react";
import { toast } from "sonner";

const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#8b5cf6", "#ef4444"];

const Analytics: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const userRoles = user?.roles || [];
  const isSuperAdmin = userRoles.includes("SUPER_ADMIN");

  const [selectedZoneId, setSelectedZoneId] = useState<string>("");
  const { data: configsData } = useGetZoneConfigQuery();
  const zones = configsData?.data || [];

  const { data: analyticsData, isLoading } = useGetZoneAnalyticsQuery(
    isSuperAdmin && selectedZoneId ? { zone_id: selectedZoneId } : undefined
  );
  const [period, setPeriod] = useState("This Month");

  const handleExport = (format: "PDF" | "CSV") => {
    toast.success(`Regional report successfully generated as ${format}!`);
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  const data = analyticsData?.data || {};

  const volumeData = data.volume_trend || [];
  const donorData = data.donor_growth || [];
  const slaData = data.sla_trend || [];
  const gradeData = data.grade_distribution || [];
  const revenueData = data.revenue_by_zone || [];

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Zone Analytics</h1>
          <p className="text-xs text-muted-foreground">Detailed metrics on collection performance, volumes, and SLA compliance.</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto select-none">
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
          <button
            onClick={() => handleExport("CSV")}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 rounded-lg border bg-card px-3.5 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground shadow-sm transition-all"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
          <button
            onClick={() => handleExport("PDF")}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground px-4 py-2 text-xs font-semibold shadow-md transition-all"
          >
            <Download className="h-4 w-4" /> Export PDF Report
          </button>
        </div>
      </div>

      {/* Period Select Panel */}
      <div className="flex flex-col sm:flex-row gap-3 bg-card border rounded-xl p-4 shadow-sm items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
          <Calendar className="h-4 w-4" /> Select Reporting Range
        </div>
        <div className="flex gap-2">
          {["This Week", "This Month", "Quarter", "Custom"].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all border ${
                period === p
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background hover:bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Liters Collected Trend */}
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <h3 className="text-xs font-bold mb-4">Volume Trend (Liters Recycled)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={volumeData}>
                <defs>
                  <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="volume" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#volGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* SLA Compliance (with 90% target line) */}
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <h3 className="text-xs font-bold mb-4">SLA Compliance Trend vs Target</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={slaData}>
                <XAxis dataKey="date" stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={10} tickLine={false} axisLine={false} domain={[50, 100]} />
                <Tooltip />
                <Bar dataKey="compliance" barSize={30} fill="#10b981" radius={[4, 4, 0, 0]} />
                <Line type="monotone" dataKey={() => 90} name="90% Target Line" stroke="#ef4444" strokeWidth={2} strokeDasharray="5 5" dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Grade Distribution */}
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <h3 className="text-xs font-bold mb-4">UCO Grade Distribution</h3>
          <div className="h-64 w-full flex items-center">
            <div className="w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={gradeData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {gradeData.map((_entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-1/2 flex flex-col gap-2 pl-4 text-xs">
              {gradeData.map((g: any, index: number) => (
                <div key={g.name} className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="font-semibold">{g.name}: <span className="text-muted-foreground font-normal">{g.value}%</span></span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Revenue by Zone */}
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <h3 className="text-xs font-bold mb-4">Revenue Generation by Sub-Zone</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData}>
                <XAxis dataKey="zone" stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="revenue" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Heatmap Overlay Representations */}
      <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col gap-3">
        <h3 className="text-xs font-bold">🗺️ Regional Density Heatmaps</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-lg border bg-muted/10 p-4 flex flex-col items-center justify-center gap-2 text-center h-32 cursor-pointer hover:bg-muted/20 transition-all">
            <MapPin className="h-8 w-8 text-primary animate-bounce" />
            <span className="font-semibold text-xs">Donor Density Heatmap</span>
            <span className="text-[9px] text-muted-foreground">Displaying collection hotspots in Chennai South.</span>
          </div>

          <div className="rounded-lg border bg-muted/10 p-4 flex flex-col items-center justify-center gap-2 text-center h-32 cursor-pointer hover:bg-muted/20 transition-all">
            <Sparkles className="h-8 w-8 text-emerald-500" />
            <span className="font-semibold text-xs">Collection Volume Heatmap</span>
            <span className="text-[9px] text-muted-foreground">Volume yield metrics by micro-district.</span>
          </div>

          <div className="rounded-lg border bg-muted/10 p-4 flex flex-col items-center justify-center gap-2 text-center h-32 cursor-pointer hover:bg-muted/20 transition-all">
            <Filter className="h-8 w-8 text-red-500 animate-pulse" />
            <span className="font-semibold text-xs">SLA Breach Hotspots</span>
            <span className="text-[9px] text-muted-foreground">Location grids with high delayed dispatch rates.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
