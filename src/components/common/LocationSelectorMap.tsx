import React, { useState, useEffect, useRef, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Search } from 'lucide-react';
import { toast } from 'sonner';

interface LocationSelectorMapProps {
  latitude: number;
  longitude: number;
  onChange: (lat: number, lng: number) => void;
  height?: string;
}

// Custom pin icon for the map marker
const pinIcon = L.divIcon({
  className: "custom-onboarding-pin",
  html: `
    <div style="
      background-color: #3B82F6;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: 3px solid #FFF;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"></path>
        <circle cx="12" cy="10" r="3"></circle>
      </svg>
    </div>
  `,
  iconSize: [36, 36],
  iconAnchor: [18, 36],
});

// Component to handle auto-centering map when search results change
const MapController: React.FC<{ lat: number; lng: number }> = ({ lat, lng }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], 16);
  }, [map, lat, lng]);
  return null;
};

// Component to handle click-to-pin on map
const MapClickEvents: React.FC<{ onChange: (lat: number, lng: number) => void }> = ({ onChange }) => {
  useMapEvents({
    click(e) {
      onChange(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

const LocationSelectorMap: React.FC<LocationSelectorMapProps> = ({
  latitude,
  longitude,
  onChange,
  height = '180px',
}) => {
  const isDarkMode = document.documentElement.classList.contains("dark");
  const tileUrl = isDarkMode
    ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
    : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";

  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const markerRef = useRef<any>(null);

  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current;
        if (marker != null) {
          const latLng = marker.getLatLng();
          onChange(latLng.lat, latLng.lng);
        }
      },
    }),
    [onChange]
  );

  const handleSearchLocation = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          searchQuery
        )}&limit=1`
      );
      const data = await response.json();
      if (data && data.length > 0) {
        const result = data[0];
        const newLat = parseFloat(result.lat);
        const newLng = parseFloat(result.lon);
        
        onChange(newLat, newLng);
        toast.success("Location found and pinned!");
      } else {
        toast.error("Location not found. Try adding city or landmark names.");
      }
    } catch (err) {
      console.error("Geocoding failed:", err);
      toast.error("Failed to connect to location search service.");
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="flex flex-col gap-2 w-full text-xs">
      {/* Search Input Box */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search address, landmark, or city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSearchLocation();
              }
            }}
            className="w-full rounded-lg border border-slate-800 bg-slate-950/50 py-2 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950"
          />
        </div>
        <button
          type="button"
          onClick={handleSearchLocation}
          disabled={isSearching}
          className="rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs px-4 py-2 border border-slate-700 transition-all cursor-pointer disabled:opacity-50 shrink-0"
        >
          {isSearching ? "Searching..." : "Search"}
        </button>
      </div>

      {/* Map Container */}
      <div style={{ height }} className="rounded-xl overflow-hidden border border-slate-800 relative bg-slate-950">
        <MapContainer
          center={[latitude, longitude]}
          zoom={14}
          style={{ height: "100%", width: "100%" }}
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url={tileUrl}
          />
          <Marker
            position={[latitude, longitude]}
            icon={pinIcon}
            draggable={true}
            eventHandlers={eventHandlers}
            ref={markerRef}
          />
          <MapController lat={latitude} lng={longitude} />
          <MapClickEvents onChange={onChange} />
        </MapContainer>
      </div>

      {/* Coordinates Display */}
      <div className="flex justify-between items-center bg-slate-950/40 border border-slate-800/60 rounded-lg p-2 font-mono text-[9px] text-slate-400">
        <span>Lat: {latitude.toFixed(6)}</span>
        <span>Lng: {longitude.toFixed(6)}</span>
        <span className="text-[8px] text-amber-500 font-sans font-semibold">ℹ️ Drag marker or click map to adjust</span>
      </div>
    </div>
  );
};

export default LocationSelectorMap;
