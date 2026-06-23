import React, { useState } from "react";
import {
  Calendar,
  DollarSign,
  TrendingUp,
  FileText,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  Clock,
  Sparkles,
  ArrowUpRight,
  TrendingDown,
  Award,
  Zap,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

// Mock earnings chart data based on weekly trend
const weeklyChartData = [
  { day: "Mon", amount: 1850 },
  { day: "Tue", amount: 2100 },
  { day: "Wed", amount: 1900 },
  { day: "Thu", amount: 2300 },
  { day: "Fri", amount: 2150 },
  { day: "Sat", amount: 2150 },
  { day: "Sun", amount: 0 },
];

const CollectorEarnings: React.FC = () => {
  const [period, setPeriod] = useState<"today" | "week" | "month" | "custom">("week");
  const [expandedDay, setExpandedDay] = useState<string | null>(null);

  // Accordion daily data
  const dailyBreakdown = [
    {
      id: "day-6",
      date: "Sat Jun 7",
      total: 2150,
      pickups: 5,
      liters: 285,
      base: 1300,
      volumeBonus: 570, // 285L * 2
      gradeABonus: 200,
      referral: 80,
    },
    {
      id: "day-5",
      date: "Fri Jun 6",
      total: 2150,
      pickups: 5,
      liters: 290,
      base: 1300,
      volumeBonus: 580, // 290L * 2
      gradeABonus: 270,
      referral: 0,
    },
    {
      id: "day-4",
      date: "Thu Jun 5",
      total: 2300,
      pickups: 6,
      liters: 310,
      base: 1400,
      volumeBonus: 620, // 310L * 2
      gradeABonus: 280,
      referral: 0,
    },
    {
      id: "day-3",
      date: "Wed Jun 4",
      total: 1900,
      pickups: 4,
      liters: 220,
      base: 1200,
      volumeBonus: 440, // 220L * 2
      gradeABonus: 150,
      referral: 110,
    },
    {
      id: "day-2",
      date: "Tue Jun 3",
      total: 2100,
      pickups: 6,
      liters: 280,
      base: 1300,
      volumeBonus: 560, // 280L * 2
      gradeABonus: 240,
      referral: 0,
    },
    {
      id: "day-1",
      date: "Mon Jun 2",
      total: 1850,
      pickups: 5,
      liters: 245,
      base: 1200,
      volumeBonus: 490, // 245L * 2
      gradeABonus: 160,
      referral: 0,
    },
  ];

  // Adjust stats based on period state
  const getStats = () => {
    switch (period) {
      case "today":
        return {
          total: 2150,
          base: 1300,
          bonus: 570,
          gradeA: 200,
          referral: 80,
          liters: 285,
          pickups: 5,
        };
      case "week":
        return {
          total: 12450,
          base: 8000,
          bonus: 3200, // volume bonus (₹2/L)
          gradeA: 1000,
          referral: 250,
          liters: 1600,
          pickups: 31,
        };
      case "month":
        return {
          total: 51200,
          base: 32000,
          bonus: 13100,
          gradeA: 4800,
          referral: 1300,
          liters: 6550,
          pickups: 124,
        };
      case "custom":
        return {
          total: 18450,
          base: 12000,
          bonus: 4600,
          gradeA: 1500,
          referral: 350,
          liters: 2300,
          pickups: 45,
        };
    }
  };

  const currentStats = getStats();

  const toggleDayAccordion = (id: string) => {
    setExpandedDay(expandedDay === id ? null : id);
  };

  return (
    <div className="flex flex-col gap-5 w-full max-w-3xl mx-auto p-1">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Earnings Hub</h1>
          <p className="text-xs text-muted-foreground">
            Track base pay payouts, collection bonuses, and referral credits.
          </p>
        </div>
        <button
          onClick={() => alert("Statement downloaded successfully!")}
          className="flex items-center gap-1.5 rounded-xl border border-border bg-card hover:bg-muted text-foreground px-4 py-2 font-bold text-xs transition-all shadow-sm"
        >
          <FileText className="h-4 w-4 text-primary" /> Download Statement
        </button>
      </div>

      {/* Period Selection */}
      <div className="flex rounded-xl bg-muted p-1">
        {(["today", "week", "month", "custom"] as const).map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`flex-1 rounded-lg py-2 text-xs font-bold transition-all capitalize ${
              period === p
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {p === "week" ? "This Week" : p === "month" ? "This Month" : p}
          </button>
        ))}
      </div>

      {/* Main Stats Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Large Total Earned Card */}
        <div className="md:col-span-2 rounded-2xl border bg-card p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
          {/* Decorative glows */}
          <div className="absolute right-0 top-0 -mt-6 -mr-6 h-24 w-24 rounded-full bg-primary/10 blur-xl" />
          
          <div>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Total Earned
                </p>
                <h2 className="text-4xl font-extrabold text-foreground mt-1.5">
                  ₹{currentStats.total.toLocaleString()}
                </h2>
              </div>
              <span className="rounded-lg bg-emerald-500/10 text-emerald-500 p-2 flex items-center gap-1 text-xs font-bold">
                <TrendingUp className="h-4 w-4" />
                +12.4%
              </span>
            </div>

            {/* Sub telemetry */}
            <div className="flex items-center gap-4 mt-6 text-xs text-muted-foreground">
              <div>
                <span className="font-bold text-foreground">{currentStats.pickups}</span> Pickups
              </div>
              <div className="h-3 w-px bg-border" />
              <div>
                <span className="font-bold text-foreground">{currentStats.liters}L</span> Collected
              </div>
              <div className="h-3 w-px bg-border" />
              <div>
                Avg. <span className="font-bold text-emerald-500">₹{(currentStats.total / currentStats.pickups).toFixed(0)}</span> / pickup
              </div>
            </div>
          </div>

          {/* Simple Trend Sparkline (AreaChart) */}
          <div className="h-24 w-full mt-4 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyChartData}>
                <defs>
                  <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-primary, #10b981)" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="var(--color-primary, #10b981)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" hide />
                <YAxis hide />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#18181b",
                    borderColor: "#27272a",
                    borderRadius: "12px",
                    fontSize: "10px",
                  }}
                  itemStyle={{ color: "#fff" }}
                  labelStyle={{ color: "#71717a" }}
                  formatter={(value) => [`₹${value}`, "Amount"]}
                />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#10b981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorEarnings)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment Cycle Card */}
        <div className="rounded-2xl border bg-card p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                Last Payout
              </p>
              <div className="flex items-center gap-1.5 mt-1">
                <p className="text-lg font-extrabold text-foreground">₹8,400</p>
                <span className="rounded bg-emerald-500/10 text-emerald-500 px-1 py-0.5 text-[8px] font-bold flex items-center gap-0.5">
                  <CheckCircle className="h-2 w-2" /> Released Jun 1
                </span>
              </div>
            </div>

            <div className="border-t border-border/40 pt-4">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                Next Scheduled Payout
              </p>
              <div className="flex items-center gap-1.5 mt-1">
                <p className="text-lg font-extrabold text-primary">₹{currentStats.total.toLocaleString()}</p>
                <span className="rounded bg-blue-500/10 text-blue-500 px-1 py-0.5 text-[8px] font-bold flex items-center gap-0.5">
                  <Clock className="h-2 w-2" /> Est. Jun 8
                </span>
              </div>
              <p className="text-[9px] text-muted-foreground mt-1">
                Disbursements clear automatically to your registered UPI address.
              </p>
            </div>
          </div>

          <div className="bg-muted/30 p-2.5 rounded-lg border border-border/40 text-[9px] text-muted-foreground flex items-center gap-1.5 mt-4">
            <Zap className="h-3.5 w-3.5 text-primary shrink-0" />
            <span>Bonus multiplier active for Chennai Central Zone!</span>
          </div>
        </div>
      </div>

      {/* Breakdown Items List */}
      <div className="rounded-2xl border bg-card p-5 shadow-sm space-y-4">
        <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
          Earnings Breakdown
        </h3>
        
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div className="flex items-center justify-between py-2 border-b">
            <span className="text-muted-foreground">Base Pay</span>
            <span className="font-bold text-foreground">₹{currentStats.base.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b">
            <span className="text-muted-foreground flex items-center gap-1">
              Collection Bonus <span className="text-[9px] text-muted-foreground font-normal">(₹2/L)</span>
            </span>
            <span className="font-bold text-foreground">₹{currentStats.bonus.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b">
            <span className="text-muted-foreground">Grade A Quality Bonus</span>
            <span className="font-bold text-foreground">₹{currentStats.gradeA.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b">
            <span className="text-muted-foreground">Referral Bonus</span>
            <span className="font-bold text-foreground">₹{currentStats.referral.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Daily Breakdown Accordion */}
      <div>
        <h3 className="text-sm font-bold text-foreground mb-3">Daily Breakdown Log</h3>
        
        <div className="flex flex-col gap-2">
          {dailyBreakdown.map((day) => {
            const isExpanded = expandedDay === day.id;
            return (
              <div
                key={day.id}
                className="rounded-xl border border-border bg-card overflow-hidden transition-all duration-200"
              >
                {/* Header Row */}
                <div
                  onClick={() => toggleDayAccordion(day.id)}
                  className="p-4 flex items-center justify-between cursor-pointer hover:bg-muted/10 transition-colors"
                >
                  <div className="space-y-0.5">
                    <p className="font-bold text-xs text-foreground">{day.date}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {day.pickups} pickups · {day.liters}L collected
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <span className="font-extrabold text-sm text-foreground">
                      ₹{day.total.toLocaleString()}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                </div>

                {/* Expanded Accordion Body */}
                {isExpanded && (
                  <div className="bg-muted/20 border-t border-border/40 p-4 text-xs space-y-2 animate-fadeIn">
                    <div className="flex justify-between items-center text-muted-foreground">
                      <span>Base shift allowance:</span>
                      <span className="font-semibold text-foreground">₹{day.base.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-muted-foreground">
                      <span>Volume density bonus (₹2/L):</span>
                      <span className="font-semibold text-foreground">₹{day.volumeBonus.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-muted-foreground">
                      <span>Grade A purity bonus:</span>
                      <span className="font-semibold text-foreground">₹{day.gradeABonus.toLocaleString()}</span>
                    </div>
                    {day.referral > 0 && (
                      <div className="flex justify-between items-center text-muted-foreground">
                        <span>Referral conversions:</span>
                        <span className="font-semibold text-foreground">₹{day.referral.toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CollectorEarnings;
