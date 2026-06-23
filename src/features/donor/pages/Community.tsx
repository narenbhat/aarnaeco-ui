import React from "react";
import {
  Users,
  Trophy,
  Zap,
  Sparkles,
  Flame,
  Globe,
  TrendingUp,
} from "lucide-react";
import {
  useGetCommunitySummaryQuery,
  useGetCommunityLeaderboardQuery,
  useGetCommunityStreamQuery,
} from "../../../services/api/pickupApi";

const Community: React.FC = () => {
  const { data: summaryResponse, isLoading: isSummaryLoading } = useGetCommunitySummaryQuery();
  const { data: leaderboardResponse, isLoading: isLeaderboardLoading } = useGetCommunityLeaderboardQuery();
  const { data: streamResponse, isLoading: isStreamLoading } = useGetCommunityStreamQuery();

  const summary = summaryResponse?.data;
  const leaderboard = leaderboardResponse?.data || [];
  const feedEvents = streamResponse?.data || [];

  const streakWeeks = summary?.streak_weeks ?? 0;
  const totalVolume = summary?.total_volume ?? 0;
  const tier = summary?.tier ?? "Bronze Partner";
  const nextTier = summary?.next_tier ?? "Silver Partner";
  const targetVolume = summary?.target_volume ?? 100;
  const progressPercentage = summary?.progress_percentage ?? 0;
  const city = summary?.city ?? "Chennai";
  const rank = summary?.rank ?? 1;
  const totalPartners = summary?.total_partners ?? 1;
  const cityTotalVolume = summary?.city_total_volume ?? 0;

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">EcoLoop Community</h1>
        <p className="text-xs text-muted-foreground">Collaborate with local circular partners, track leaderboards, and count streaks.</p>
      </div>

      {/* Streaks & Carbon Badge Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
        {/* Streak Counter */}
        <div className="rounded-xl border bg-gradient-to-br from-amber-500/10 to-orange-500/5 p-4 shadow-sm flex items-center justify-between border-amber-500/20">
          <div className="space-y-1">
            <span className="text-[10px] text-amber-500 font-bold uppercase tracking-wider block">Daily Active Streak</span>
            <p className="text-2xl font-bold text-foreground flex items-center gap-1.5">
              {isSummaryLoading ? "..." : `${streakWeeks} Weeks`} <Flame className="h-6 w-6 text-orange-500 fill-orange-500 animate-pulse" />
            </p>
            <span className="text-[10px] text-muted-foreground">Keep up your active pickup streak!</span>
          </div>
          <Zap className="h-10 w-10 text-amber-500 opacity-20" />
        </div>

        {/* Carbon Badge */}
        <div className="rounded-xl border bg-gradient-to-br from-primary/10 to-emerald-500/5 p-4 shadow-sm flex items-center justify-between border-primary/20">
          <div className="space-y-1 flex-1 pr-2">
            <span className="text-[10px] text-primary font-bold uppercase tracking-wider block">Eco Badge Tier</span>
            <p className="text-2xl font-bold text-foreground flex items-center gap-1.5">
              {isSummaryLoading ? "Calculating..." : tier} <Trophy className="h-5 w-5 text-primary" />
            </p>
            <div className="w-full bg-slate-800 rounded-full h-1.5 mt-1">
              <div className="bg-primary h-1.5 rounded-full" style={{ width: `${progressPercentage}%` }} />
            </div>
            <span className="text-[9px] text-muted-foreground block mt-1">
              {isSummaryLoading ? "Calculating..." : `${Math.max(0, targetVolume - totalVolume).toFixed(0)}L to ${nextTier}`}
            </span>
          </div>
          <Sparkles className="h-10 w-10 text-primary opacity-20 shrink-0" />
        </div>

        {/* Global Impact Ring */}
        <div className="rounded-xl border bg-gradient-to-br from-blue-500/10 to-cyan-500/5 p-4 shadow-sm flex items-center justify-between border-blue-500/20">
          <div className="space-y-1">
            <span className="text-[10px] text-blue-400 font-bold uppercase tracking-wider block">City-Wide Impact</span>
            <p className="text-2xl font-bold text-foreground">
              {isSummaryLoading ? "Calculating..." : `${cityTotalVolume.toLocaleString()} Liters`}
            </p>
            <span className="text-[10px] text-muted-foreground">Total UCO recycled in {city}</span>
          </div>
          <Globe className="h-10 w-10 text-blue-500 opacity-20" />
        </div>
      </div>

      {/* Main Grid: Leaderboard & Impact Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Locality Leaderboard */}
        <div className="rounded-xl border bg-card p-4 shadow-sm lg:col-span-2 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-sm font-bold tracking-tight">{city} Leaderboard</h2>
              <p className="text-[10px] text-muted-foreground">Top recycling hospitality partners in your city.</p>
            </div>
            {!isSummaryLoading && (
              <span className="text-xs font-bold text-primary flex items-center gap-1">
                Rank {rank} of {totalPartners} <TrendingUp className="h-3.5 w-3.5" />
              </span>
            )}
          </div>
          <div className="flex flex-col gap-2">
            {isLeaderboardLoading ? (
              <div className="text-center py-8 text-xs text-muted-foreground">Loading leaderboard...</div>
            ) : leaderboard.length === 0 ? (
              <div className="text-center py-8 text-xs text-muted-foreground">No circular partners registered in your city yet.</div>
            ) : (
              leaderboard.map((item) => {
                const isUser = item.is_user;
                return (
                  <div
                    key={item.rank}
                    className={`rounded-xl border p-3.5 flex justify-between items-center transition-all ${
                      isUser
                        ? "border-primary bg-primary/5 shadow-sm"
                        : "bg-muted/10 hover:bg-muted/30"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`h-6 w-6 rounded-full flex items-center justify-center font-bold text-xs ${
                        item.rank === 1 ? "bg-amber-500 text-black" :
                        item.rank === 2 ? "bg-slate-400 text-black" :
                        item.rank === 3 ? "bg-amber-700 text-white" :
                        "bg-muted text-muted-foreground"
                      }`}>
                        {item.rank}
                      </span>
                      <div className="text-xs">
                        <p className="font-bold text-foreground flex items-center gap-1.5">
                          {item.name} {isUser && <span className="rounded bg-primary/20 text-primary px-1.5 py-0.2 text-[8px] font-extrabold uppercase">You</span>}
                        </p>
                        <p className="text-[10px] text-muted-foreground">{item.badge}</p>
                      </div>
                    </div>
                    <div className="text-right text-xs">
                      <p className="font-bold text-foreground">{item.volume}</p>
                      <p className="text-[10px] text-muted-foreground">{item.points} Points</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Live Locality Impact Feed */}
        <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col gap-4">
          <div>
            <h2 className="text-sm font-bold tracking-tight">Eco-Loop Activity Stream</h2>
            <p className="text-[10px] text-muted-foreground">Recent ecological updates from your city.</p>
          </div>
          <div className="flex flex-col gap-3 overflow-y-auto max-h-[350px] pr-1">
            {isStreamLoading ? (
              <div className="text-center py-8 text-xs text-muted-foreground">Loading stream...</div>
            ) : feedEvents.length === 0 ? (
              <div className="text-center py-8 text-xs text-muted-foreground">No recent circular activities.</div>
            ) : (
              feedEvents.map((event, idx) => (
                <div key={idx} className="flex items-start gap-3 border-b border-border/50 pb-3 last:border-b-0 last:pb-0">
                  <div className="rounded-full bg-primary/10 p-1.5 text-primary mt-0.5 shrink-0">
                    <Users className="h-4 w-4" />
                  </div>
                  <div className="space-y-0.5 text-xs min-w-0">
                    <p className="font-semibold text-foreground truncate">{event.partner}</p>
                    <p className="text-[10px] text-muted-foreground leading-normal">{event.action}</p>
                    <div className="flex items-center justify-between mt-1 text-[9px] font-semibold text-primary">
                      <span>{event.impact}</span>
                      <span className="text-muted-foreground font-normal">{event.time}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Community;
