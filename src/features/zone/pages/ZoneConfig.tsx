import React, { useState, useEffect } from "react";
import {
  useGetZoneConfigQuery,
  useUpdateZoneConfigMutation,
  useCreateZoneConfigMutation,
  useDeleteZoneConfigMutation,
  useGetZoneCollectorsQuery,
} from "../../../services/api/zoneApi";
import {
  Map,
  Settings,
  DollarSign,
  Plus,
  Trash2,
  Clock,
  Compass,
} from "lucide-react";
import { toast } from "sonner";

const ZoneConfig: React.FC = () => {
  const { data: configData, refetch } = useGetZoneConfigQuery();
  const { data: collectorsData } = useGetZoneCollectorsQuery();
  const [updateConfig] = useUpdateZoneConfigMutation();
  const [createConfig] = useCreateZoneConfigMutation();
  const [deleteConfig] = useDeleteZoneConfigMutation();

  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  const [zoneName, setZoneName] = useState("Chennai South");
  const [operatingHours, setOperatingHours] = useState("08:00 - 18:00");
  const [minVolume, setMinVolume] = useState(15.00);
  const [slaTarget, setSlaTarget] = useState(92);
  const [boundaryPoints, setBoundaryPoints] = useState<string>("");
  const [stateName, setStateName] = useState("Tamil Nadu");
  const [districtName, setDistrictName] = useState("Chennai");
  const [citiesInput, setCitiesInput] = useState("");
  const [pincodesInput, setPincodesInput] = useState("");

  const zones = configData?.data || [];
  const activeConfig = zones.find((z: any) => z.id === selectedZoneId) || (isCreatingNew ? null : zones[0]);
  const collectors = (collectorsData?.data || []).filter((c: any) =>
    activeConfig && c.zones?.includes(activeConfig.name)
  );

  useEffect(() => {
    if (!selectedZoneId && zones.length > 0 && !isCreatingNew) {
      setSelectedZoneId(zones[0].id);
    }
  }, [zones, selectedZoneId, isCreatingNew]);

  useEffect(() => {
    if (activeConfig && !isCreatingNew) {
      setZoneName(activeConfig.name);
      setOperatingHours(activeConfig.operating_hours);
      setMinVolume(activeConfig.min_volume);
      setSlaTarget(activeConfig.sla_target);
      setBoundaryPoints(activeConfig.boundary_coords || "");
      setStateName(activeConfig.state || "");
      setDistrictName(activeConfig.district || "");
      
      try {
        if (activeConfig.cities) {
          const parsed = JSON.parse(activeConfig.cities);
          setCitiesInput(Array.isArray(parsed) ? parsed.join(", ") : activeConfig.cities);
        } else {
          setCitiesInput("");
        }
      } catch (e) {
        setCitiesInput(activeConfig.cities || "");
      }

      try {
        if (activeConfig.pincodes) {
          const parsed = JSON.parse(activeConfig.pincodes);
          setPincodesInput(Array.isArray(parsed) ? parsed.join(", ") : activeConfig.pincodes);
        } else {
          setPincodesInput("");
        }
      } catch (e) {
        setPincodesInput(activeConfig.pincodes || "");
      }
    } else if (isCreatingNew) {
      setZoneName("");
      setOperatingHours("09:00 - 18:00");
      setMinVolume(10.00);
      setSlaTarget(90);
      setBoundaryPoints(`[[12.97,80.22],[12.95,80.25],[12.92,80.21],[12.94,80.18]]`);
      setStateName("Tamil Nadu");
      setDistrictName("Chennai");
      setCitiesInput("");
      setPincodesInput("");
    }
  }, [activeConfig, isCreatingNew]);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    const citiesArray = citiesInput.split(",").map(c => c.trim()).filter(Boolean);
    const pincodesArray = pincodesInput.split(",").map(p => p.trim()).filter(Boolean);

    try {
      if (isCreatingNew) {
        const response = await createConfig({
          name: zoneName,
          boundary_coords: boundaryPoints,
          operating_hours: operatingHours,
          min_volume: minVolume,
          sla_target: slaTarget,
          state: stateName,
          district: districtName,
          cities: JSON.stringify(citiesArray),
          pincodes: JSON.stringify(pincodesArray),
        }).unwrap();
        toast.success("Zone config created successfully!");
        setIsCreatingNew(false);
        if (response?.data?.id) {
          setSelectedZoneId(response.data.id);
        }
      } else {
        await updateConfig({
          id: selectedZoneId,
          name: zoneName,
          boundary_coords: boundaryPoints,
          operating_hours: operatingHours,
          min_volume: minVolume,
          sla_target: slaTarget,
          state: stateName,
          district: districtName,
          cities: JSON.stringify(citiesArray),
          pincodes: JSON.stringify(pincodesArray),
        }).unwrap();
        toast.success("Zone settings saved successfully!");
      }
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to save settings");
    }
  };

  const handleDeleteZoneClick = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete the zone "${name}"?`)) return;
    try {
      await deleteConfig(id).unwrap();
      toast.success("Zone deleted successfully!");
      setSelectedZoneId(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to delete zone");
    }
  };

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Zone Settings &amp; Configuration</h1>
          <p className="text-xs text-muted-foreground">Adjust geographical boundaries, dispatch hours, pricing, and collector assignments.</p>
        </div>
        <div className="flex items-center gap-2 select-none">
          <select
            value={isCreatingNew ? "new" : selectedZoneId || ""}
            onChange={(e) => {
              if (e.target.value === "new") {
                setIsCreatingNew(true);
                setSelectedZoneId(null);
              } else {
                setIsCreatingNew(false);
                setSelectedZoneId(e.target.value);
              }
            }}
            className="rounded border py-1.5 px-3 text-xs bg-slate-900 border-slate-800 text-white cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary"
          >
            {zones.map((zone: any) => (
              <option key={zone.id} value={zone.id}>{zone.name}</option>
            ))}
            <option value="new">+ Add New Zone</option>
          </select>
          
          {zones.length > 1 && !isCreatingNew && selectedZoneId && (
            <button
              onClick={() => handleDeleteZoneClick(selectedZoneId, zoneName)}
              className="flex items-center gap-1.5 rounded border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-xs font-bold px-3 py-1.5 transition-all cursor-pointer"
            >
              <Trash2 className="h-4 w-4" /> Delete Zone
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Columns - Map and Settings */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {/* Map boundary editor */}
          <div className="rounded-xl border bg-card shadow-sm overflow-hidden flex flex-col h-[350px]">
            <div className="border-b py-3 px-4 bg-muted/20 flex justify-between items-center">
              <span className="text-xs font-bold flex items-center gap-1.5">
                <Compass className="h-4 w-4 text-primary" /> Boundary Polygon Editor
              </span>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded-full font-bold">
                Map Active
              </span>
            </div>
            <div className="flex-1 bg-slate-900 relative flex items-center justify-center overflow-hidden">
              {/* Mock Vector Map of Zone */}
              <svg className="absolute inset-0 h-full w-full opacity-30" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="street-grid" width="30" height="30" patternUnits="userSpaceOnUse">
                    <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#475569" strokeWidth="0.5" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#street-grid)" />
              </svg>

              {/* Editable Polygon representation */}
              <svg className="absolute inset-0 h-full w-full" xmlns="http://www.w3.org/2000/svg">
                <polygon
                  points="200,80 320,120 280,240 120,200"
                  className="fill-primary/20 stroke-primary stroke-2 stroke-dasharray-[5]"
                />
                <circle cx="200" cy="80" r="5" className="fill-white stroke-primary stroke-2 cursor-pointer" />
                <circle cx="320" cy="120" r="5" className="fill-white stroke-primary stroke-2 cursor-pointer" />
                <circle cx="280" cy="240" r="5" className="fill-white stroke-primary stroke-2 cursor-pointer" />
                <circle cx="120" cy="200" r="5" className="fill-white stroke-primary stroke-2 cursor-pointer" />
              </svg>
              <div className="absolute bottom-3 right-3 text-[10px] text-slate-400 bg-slate-950/80 border border-slate-800 rounded px-2.5 py-1.5 shadow-xl">
                Drag vertices on map to update zone coverage.
              </div>
            </div>
          </div>

          {/* Settings form */}
          <div className="rounded-xl border bg-card p-5 shadow-sm">
            <h3 className="text-xs font-bold mb-4 flex items-center gap-1.5">
              <Settings className="h-4 w-4 text-muted-foreground" /> Operational Settings
            </h3>
            <form onSubmit={handleSaveConfig} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1 col-span-2">
                <label className="text-xs font-semibold text-muted-foreground">Zone Name</label>
                <input
                  type="text"
                  value={zoneName}
                  onChange={(e) => setZoneName(e.target.value)}
                  className="rounded border py-1.5 px-3 text-xs bg-muted/40"
                />
              </div>

              <div className="flex flex-col gap-1 col-span-2 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-muted-foreground">State</label>
                    <input
                      type="text"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="rounded border py-1.5 px-3 text-xs bg-muted/40"
                      placeholder="e.g. Tamil Nadu"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-muted-foreground">District</label>
                    <input
                      type="text"
                      value={districtName}
                      onChange={(e) => setDistrictName(e.target.value)}
                      className="rounded border py-1.5 px-3 text-xs bg-muted/40"
                      placeholder="e.g. Chennai"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1 col-span-2">
                <label className="text-xs font-semibold text-muted-foreground">Cities / Villages (comma separated)</label>
                <input
                  type="text"
                  value={citiesInput}
                  onChange={(e) => setCitiesInput(e.target.value)}
                  className="rounded border py-1.5 px-3 text-xs bg-muted/40"
                  placeholder="e.g. Adyar, Velachery, Thiruvanmiyur"
                />
              </div>

              <div className="flex flex-col gap-1 col-span-2">
                <label className="text-xs font-semibold text-muted-foreground">Covered Pincodes (comma separated)</label>
                <input
                  type="text"
                  value={pincodesInput}
                  onChange={(e) => setPincodesInput(e.target.value)}
                  className="rounded border py-1.5 px-3 text-xs bg-muted/40"
                  placeholder="e.g. 600020, 600042, 600041"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-muted-foreground">Operating Dispatch Hours</label>
                <input
                  type="text"
                  value={operatingHours}
                  onChange={(e) => setOperatingHours(e.target.value)}
                  className="rounded border py-1.5 px-3 text-xs bg-muted/40"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-muted-foreground">Minimum Pickup Volume (Liters)</label>
                <input
                  type="number"
                  value={minVolume}
                  onChange={(e) => setMinVolume(parseFloat(e.target.value))}
                  className="rounded border py-1.5 px-3 text-xs bg-muted/40"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-muted-foreground">SLA Compliance Target (%)</label>
                <input
                  type="number"
                  value={slaTarget}
                  onChange={(e) => setSlaTarget(parseInt(e.target.value))}
                  className="rounded border py-1.5 px-3 text-xs bg-muted/40"
                />
              </div>

              <button
                type="submit"
                className="w-full md:col-span-2 bg-primary hover:bg-primary/95 text-primary-foreground py-2 text-xs font-bold rounded-lg shadow-md transition-all mt-2"
              >
                Save Zone Configuration
              </button>
            </form>
          </div>
        </div>

        {/* Right Column - Pricing & Collectors */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          {/* View-only pricing set by Super Admin */}
          <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col gap-3">
            <h3 className="text-xs font-bold flex items-center gap-1.5">
              <DollarSign className="h-4 w-4 text-muted-foreground" /> Seeding Prices (View-Only)
            </h3>
            <div className="flex flex-col gap-2 text-xs">
              <div className="flex justify-between items-center border-b pb-2">
                <span className="font-semibold">Grade A rate per L</span>
                <span className="font-bold text-emerald-600">₹32.00</span>
              </div>
              <div className="flex justify-between items-center border-b pb-2">
                <span className="font-semibold">Grade B rate per L</span>
                <span className="font-bold text-primary">₹24.00</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-semibold">Grade C rate per L</span>
                <span className="font-bold text-amber-500">₹15.00</span>
              </div>
            </div>
            <div className="text-[10px] text-muted-foreground bg-muted/20 border p-2 rounded italic">
              Pricing is configured globally by Super Admin.
            </div>
          </div>

          {/* Assigned Collectors */}
          <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col gap-3">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="text-xs font-bold">👤 Assigned Collectors</h3>
              <button
                onClick={() => toast.success("Collector allocation list opened")}
                className="rounded border p-1 hover:bg-muted text-primary"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-col gap-2.5 max-h-56 overflow-y-auto">
              {collectors.map((c) => (
                <div key={c.id} className="flex justify-between items-center rounded border p-2 text-xs">
                  <span className="font-semibold">{c.first_name} {c.last_name}</span>
                  <button
                    onClick={() => toast.success(`${c.first_name} removed from Chennai South`)}
                    className="rounded text-red-500 hover:bg-red-50/50 p-1 transition-all"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ZoneConfig;
