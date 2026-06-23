import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';

interface LiveTrackingMapProps {
  collectorLat?: number;
  collectorLng?: number;
  destinationLat: number;
  destinationLng: number;
  collectorName?: string;
  height?: string;
}

// Custom DivIcons for high-fidelity rendering
const donorIcon = L.divIcon({
  className: 'custom-donor-icon',
  html: `
    <div style="
      background-color: #10B981;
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
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
        <polyline points="9 22 9 12 15 12 15 22"></polyline>
      </svg>
    </div>
  `,
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});

const collectorIcon = L.divIcon({
  className: 'custom-collector-icon',
  html: `
    <div style="
      background-color: #3B82F6;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      border: 3px solid #FFF;
      box-shadow: 0 4px 10px rgba(59, 130, 246, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      animation: pulse-blue 2s infinite;
    ">
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="5.5" cy="18.5" r="2.5"></circle>
        <circle cx="18.5" cy="18.5" r="2.5"></circle>
        <path d="M3 6h5l2 9h6l3-7H8"></path>
      </svg>
    </div>
    <style>
      @keyframes pulse-blue {
        0% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.7); }
        70% { box-shadow: 0 0 0 10px rgba(59, 130, 246, 0); }
        100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
      }
    </style>
  `,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

// Helper component to auto-recenter/adjust view bounds
const MapController: React.FC<{
  collectorLat?: number;
  collectorLng?: number;
  destinationLat: number;
  destinationLng: number;
}> = ({ collectorLat, collectorLng, destinationLat, destinationLng }) => {
  const map = useMap();

  useEffect(() => {
    if (collectorLat && collectorLng) {
      // Fit both collector and destination in view
      const bounds = L.latLngBounds(
        [collectorLat, collectorLng],
        [destinationLat, destinationLng]
      );
      map.fitBounds(bounds, { padding: [60, 60], maxZoom: 16 });
    } else {
      // If no collector coordinates, focus on destination
      map.setView([destinationLat, destinationLng], 15);
    }
  }, [map, collectorLat, collectorLng, destinationLat, destinationLng]);

  return null;
};

const LiveTrackingMap: React.FC<LiveTrackingMapProps> = ({
  collectorLat,
  collectorLng,
  destinationLat,
  destinationLng,
  collectorName = 'Collector',
  height = '380px',
}) => {
  const [route, setRoute] = useState<[number, number][]>([]);

  useEffect(() => {
    if (!collectorLat || !collectorLng) {
      setRoute([]);
      return;
    }
    
    let isMounted = true;
    const fetchRoute = async () => {
      try {
        const res = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${collectorLng},${collectorLat};${destinationLng},${destinationLat}?overview=full&geometries=geojson`
        );
        const data = await res.json();
        if (isMounted && data.routes && data.routes.length > 0) {
          const coords = data.routes[0].geometry.coordinates.map(
            ([lng, lat]: [number, number]): [number, number] => [lat, lng]
          );
          setRoute(coords);
        }
      } catch (err) {
        console.warn("Failed to fetch OSRM route, falling back to straight line:", err);
      }
    };
    
    fetchRoute();
    return () => {
      isMounted = false;
    };
  }, [collectorLat, collectorLng, destinationLat, destinationLng]);
  const isDarkMode = document.documentElement.classList.contains('dark');
  const tileUrl = isDarkMode
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

  const defaultPosition: [number, number] = [destinationLat, destinationLng];

  return (
    <div style={{ height }} className="w-full rounded-xl overflow-hidden border shadow-inner relative bg-slate-900 border-slate-700/50">
      <MapContainer
        center={defaultPosition}
        zoom={14}
        style={{ height: '100%', width: '100%' }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url={tileUrl}
        />

        {/* Destination Marker */}
        <Marker position={[destinationLat, destinationLng]} icon={donorIcon}>
          <Popup>
            <div className="text-xs font-semibold text-slate-800">
              Pickup Point
            </div>
          </Popup>
        </Marker>

        {/* Collector Marker */}
        {collectorLat && collectorLng && (
          <>
            <Marker position={[collectorLat, collectorLng]} icon={collectorIcon}>
              <Popup>
                <div className="text-xs font-semibold text-slate-800">
                  {collectorName} (Live)
                </div>
              </Popup>
            </Marker>

            {/* Path Polyline */}
            <Polyline
              positions={route.length > 0 ? route : [
                [collectorLat, collectorLng],
                [destinationLat, destinationLng],
              ]}
              color="#3B82F6"
              weight={5}
              opacity={0.85}
              dashArray={route.length > 0 ? undefined : "8, 8"}
            />
          </>
        )}

        <MapController
          collectorLat={collectorLat}
          collectorLng={collectorLng}
          destinationLat={destinationLat}
          destinationLng={destinationLng}
        />
      </MapContainer>
    </div>
  );
};

export default LiveTrackingMap;
