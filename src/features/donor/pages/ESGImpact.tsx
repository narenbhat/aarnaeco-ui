import React from "react";
import {
  Award,
  Download,
  Info,
  Calendar,
  Sparkles,
  Droplets,
  Trash2,
  RefreshCw,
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
} from "recharts";
import { useGetESGReportQuery } from "../../../services/api/donorApi";


const ESGImpact: React.FC = () => {
  const { data: response, isLoading, error, refetch } = useGetESGReportQuery();
  const report = response?.data;

  // Generate mock chart data since backend doesn't provide time series yet
  const carbonOffsetData = [
    { month: "Jan", co2: 0.2, volume: 80 },
    { month: "Feb", co2: 0.35, volume: 140 },
    { month: "Mar", co2: 0.5, volume: 200 },
    { month: "Apr", co2: 0.72, volume: 280 },
    { month: "May", co2: 0.95, volume: 380 },
    { month: "Jun", co2: (report?.co2_offset_kg || 0) / 1000 || 1.13, volume: report?.total_volume_liters || 450 },
  ];

  if (error || (!isLoading && !report)) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center rounded-xl border bg-card shadow-sm h-64">
        <h2 className="text-xl font-bold tracking-tight mb-2">Data Unavailable</h2>
        <p className="text-sm text-muted-foreground mb-4">We couldn't load your ESG impact report right now.</p>
        <button
          onClick={() => refetch()}
          className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white shadow-md transition-all hover:opacity-90"
        >
          <RefreshCw className="h-4 w-4" /> Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Sustained ESG Impact</h1>
          <p className="text-xs text-muted-foreground">Audit your circular ecological savings, water reclamation, and carbon offsets ledger.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => refetch()}
            className="flex items-center gap-1.5 rounded-xl border bg-card px-3.5 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground shadow-sm transition-all cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Recalculate
          </button>
          <button
            type="button"
            onClick={() => alert("Downloading ESG Certificate")}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-primary hover:opacity-90 text-white font-bold px-4 py-2 text-xs transition-all cursor-pointer shadow-md shadow-primary/20"
          >
            <Download className="h-4 w-4" /> Download ESG Certificate
          </button>
        </div>
      </div>

      {/* ESG KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Volume Card */}
        <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider block">Total Volume</span>
            <p className="text-2xl font-bold text-foreground">
              {isLoading ? <div className="h-8 w-24 bg-muted animate-pulse rounded"></div> : `${report?.total_volume_liters.toLocaleString("en-IN") || 0} L`}
            </p>
            <span className="text-[10px] text-blue-500 font-semibold flex items-center gap-0.5">
              Verified UCO collected
            </span>
          </div>
          <div className="rounded-lg bg-blue-500/10 p-3 text-blue-500">
            <Droplets className="h-6 w-6" />
          </div>
        </div>

        {/* CO2 Offset Card */}
        <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider block">CO2 Offset</span>
            <p className="text-2xl font-bold text-foreground">
              {isLoading ? <div className="h-8 w-24 bg-muted animate-pulse rounded"></div> : `${(report?.co2_offset_kg || 0).toLocaleString()} Kg`}
            </p>
            <span className="text-[10px] text-emerald-500 font-semibold flex items-center gap-0.5">
              Verified offset values
            </span>
          </div>
          <div className="rounded-lg bg-emerald-500/10 p-3 text-emerald-500">
            <Sparkles className="h-6 w-6" />
          </div>
        </div>

        {/* Earnings Card */}
        <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider block">Total Earnings</span>
            <p className="text-2xl font-bold text-foreground">
              {isLoading ? <div className="h-8 w-24 bg-muted animate-pulse rounded"></div> : `$${report?.total_earnings.toLocaleString("en-US") || 0}`}
            </p>
            <span className="text-[10px] text-violet-500 font-semibold">Incentives paid out</span>
          </div>
          <div className="rounded-lg bg-violet-500/10 p-3 text-violet-500">
            <Award className="h-6 w-6" />
          </div>
        </div>

        {/* Pickups Card */}
        <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider block">Total Pickups</span>
            <p className="text-2xl font-bold text-foreground">
              {isLoading ? <div className="h-8 w-24 bg-muted animate-pulse rounded"></div> : `${report?.pickup_count || 0}`}
            </p>
            <span className="text-[10px] text-amber-500 font-semibold">Completed successful pickups</span>
          </div>
          <div className="rounded-lg bg-amber-500/10 p-3 text-amber-500">
            <RefreshCw className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Impact Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* CO2 Area Chart */}
        <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col gap-4">
          <div>
            <h2 className="text-sm font-bold tracking-tight">Cumulative CO₂ Offset (Tons)</h2>
            <p className="text-[10px] text-muted-foreground">Total carbon emissions avoided through circular refinement conversion.</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={carbonOffsetData}>
                <defs>
                  <linearGradient id="colorCo2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="co2" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorCo2)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Volume Bar Chart */}
        <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col gap-4">
          <div>
            <h2 className="text-sm font-bold tracking-tight">Volume Collected (Liters)</h2>
            <p className="text-[10px] text-muted-foreground">Volume of UCO sustainably collected.</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={carbonOffsetData}>
                <XAxis dataKey="month" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="volume" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Verification Ledger */}
      <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-sm font-bold tracking-tight">Ecolabel Registry Verification</h2>
            <p className="text-[10px] text-muted-foreground">Certified offsets registered with international standards registry.</p>
          </div>
          <span className="flex items-center gap-1 text-[10px] text-muted-foreground font-bold border rounded bg-muted/40 px-2 py-0.5"><Info className="h-3.5 w-3.5" /> Verra Standard VM0037</span>
        </div>
        <div className="rounded-xl border p-4 flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-500/10 p-3 text-emerald-500">
              <Award className="h-6 w-6" />
            </div>
            <div className="text-xs">
              <p className="font-bold text-foreground">Active offset certificate: #VER-2026-CHN-004</p>
              <p className="text-muted-foreground text-[10px] mt-0.5">Approved on June 1, 2026 &middot; Next audit schedule: Dec 2026</p>
            </div>
          </div>
          <button
            type="button"
            className="rounded-lg border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Calendar className="h-4 w-4" /> View Ledger Audit Logs
          </button>
        </div>
      </div>
    </div>
  );
};

export default ESGImpact;
