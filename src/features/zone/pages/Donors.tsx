import React, { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../../app/store";
import {
  useGetZoneDonorsQuery,
  useGetZoneConfigQuery,
} from "../../../services/api/zoneApi";
import {
  Search,
  MapPin,
  Mail,
  Phone,
  Calendar,
  Building,
  User,
  CheckCircle,
  XCircle,
  RefreshCw,
  Clock,
} from "lucide-react";
import { formatDate } from "../../../lib/utils";

const Donors: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const userRoles = user?.roles || [];
  const isSuperAdmin = userRoles.includes("SUPER_ADMIN");

  const [selectedZoneId, setSelectedZoneId] = useState<string>("");
  const { data: configsData } = useGetZoneConfigQuery();
  const zones = configsData?.data || [];

  const { data: donorsData, isLoading, refetch } = useGetZoneDonorsQuery(
    isSuperAdmin && selectedZoneId ? { zone_id: selectedZoneId } : undefined
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const donors = donorsData?.data || [];

  const filteredDonors = donors.filter((d) => {
    // Status Filter
    if (statusFilter === "ACTIVE" && !d.is_active) return false;
    if (statusFilter === "INACTIVE" && d.is_active) return false;
    if (statusFilter === "ONBOARDED" && !d.is_onboarded) return false;
    if (statusFilter === "PENDING" && d.is_onboarded) return false;

    // Search Query Filter
    const fullName = `${d.first_name || ""} ${d.last_name || ""}`.toLowerCase();
    const email = (d.email || "").toLowerCase();
    const city = (d.city || "").toLowerCase();
    
    return (
      fullName.includes(searchQuery.toLowerCase()) ||
      email.includes(searchQuery.toLowerCase()) ||
      city.includes(searchQuery.toLowerCase())
    );
  });

  const activeZoneName = isSuperAdmin
    ? (zones.find((z: any) => z.id === selectedZoneId)?.name || "All Zones")
    : (zones[0]?.name || "assigned territory");

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Zone Donors Directory</h1>
          <p className="text-xs text-muted-foreground">View and map commercial kitchen and restaurant donors for {activeZoneName}.</p>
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
          <button
            onClick={() => refetch()}
            className="flex items-center justify-center gap-1.5 rounded-lg border bg-muted/20 hover:bg-muted/30 px-3 py-1.5 text-xs font-semibold transition-all shrink-0"
            title="Refresh List"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>
      </div>

      {/* Query Filters */}
      <div className="flex flex-col sm:flex-row gap-3 bg-card border rounded-xl p-4 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name, email or city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg bg-muted/40 border py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg bg-card border py-2 px-3 text-xs font-semibold focus:outline-none"
          >
            <option value="ALL">All Donors</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Suspended</option>
            <option value="ONBOARDED">Onboarded</option>
            <option value="PENDING">Pending Onboarding</option>
          </select>
        </div>
      </div>

      {/* Table view */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-muted/40 border-b text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                <th className="py-3 px-4">Donor Details</th>
                <th className="py-3 px-4">Address / Coordinates</th>
                <th className="py-3 px-4">Region</th>
                <th className="py-3 px-4">Registered On</th>
                <th className="py-3 px-4">Onboarded</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-muted-foreground">
                    <div className="flex justify-center items-center gap-2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" /> Loading donors...
                    </div>
                  </td>
                </tr>
              ) : filteredDonors.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-muted-foreground">No donors found.</td>
                </tr>
              ) : (
                filteredDonors.map((d) => {
                  const hasCoords = d.current_latitude && d.current_longitude;
                  
                  return (
                    <tr key={d.id} className="border-b last:border-0 hover:bg-muted/15">
                      <td className="py-3 px-4">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-semibold text-foreground">
                            {d.first_name || ""} {d.last_name || ""}
                          </span>
                          <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                            <Mail className="h-3 w-3" /> {d.email}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs">
                        {d.address ? (
                          <div className="flex flex-col gap-0.5 max-w-[250px]">
                            <span className="truncate text-foreground/90 font-medium">{d.address}</span>
                            {hasCoords && (
                              <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-mono">
                                <MapPin className="h-3 w-3 text-primary" /> {d.current_latitude.toFixed(4)}, {d.current_longitude.toFixed(4)}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-muted-foreground italic text-[11px]">No address registered</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        <div className="flex flex-col gap-0.5">
                          {d.city || d.district || d.state ? (
                            <>
                              <span className="font-semibold text-foreground/80">
                                {[d.city, d.district].filter(Boolean).join(", ")}
                              </span>
                              <span className="text-[10px] text-muted-foreground">
                                {d.state} {d.pincode && ` - ${d.pincode}`}
                              </span>
                            </>
                          ) : (
                            <span className="text-muted-foreground italic">—</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-muted-foreground">
                        {formatDate(d.created_at)}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        {d.is_onboarded ? (
                          <span className="inline-flex items-center gap-1 font-bold text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-2 py-0.5 text-[9px] uppercase">
                            <CheckCircle className="h-3 w-3" /> YES
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-bold text-amber-600 bg-amber-500/10 border border-amber-500/20 rounded-full px-2 py-0.5 text-[9px] uppercase">
                            <Clock className="h-3 w-3" /> PENDING
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        {d.is_active ? (
                          <span className="inline-flex items-center gap-1 font-bold text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-2.5 py-0.5 text-[9px]">
                            ACTIVE
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-bold text-red-600 bg-red-500/10 border border-red-500/20 rounded-full px-2.5 py-0.5 text-[9px]">
                            SUSPENDED
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Donors;
