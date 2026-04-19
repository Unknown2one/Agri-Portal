import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useGovtData } from '../hooks/useGovtData';

const HealthMap = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const { weather } = useGovtData(userLocation?.[0], userLocation?.[1]);

  useEffect(() => {
    // Get real-time user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation([latitude, longitude]);
        },
        (error) => {
          console.error("Error getting location", error);
          // Fallback to SKIT Jaipur if geolocation fails
          setUserLocation([26.8222, 75.8648]);
        }
      );
    } else {
      setUserLocation([26.8222, 75.8648]);
    }
  }, []);

  useEffect(() => {
    if (!mapRef.current || !userLocation) return;

    if (!mapInstance.current) {
      mapInstance.current = L.map(mapRef.current).setView(userLocation, 14);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(mapInstance.current);
    } else {
      mapInstance.current.setView(userLocation, 14);
    }

    // Clear existing markers/layers to prevent duplication on re-render
    mapInstance.current.eachLayer((layer) => {
      if (layer instanceof L.Marker || layer instanceof L.Polygon) {
        mapInstance.current?.removeLayer(layer);
      }
    });

    // User Location Marker
    const userMarker = L.marker(userLocation).addTo(mapInstance.current);
    userMarker.bindPopup(`
      <div class="p-2">
        <h4 class="font-bold text-emerald-800">Your Location</h4>
        ${weather ? `
          <div class="mt-2 text-xs space-y-1">
            <p><b>Temp:</b> ${Math.round(weather.temp)}°C</p>
            <p><b>Humidity:</b> ${weather.humidity}%</p>
            <p><b>Condition:</b> ${weather.condition}</p>
          </div>
        ` : '<p class="text-[10px] text-slate-400">Loading weather...</p>'}
      </div>
    `).openPopup();

    // Mock Field Polygons (relative to user location for demonstration)
    const fieldA = L.polygon([
      [userLocation[0] + 0.002, userLocation[1] + 0.002],
      [userLocation[0] + 0.005, userLocation[1] + 0.002],
      [userLocation[0] + 0.005, userLocation[1] + 0.005],
      [userLocation[0] + 0.002, userLocation[1] + 0.005]
    ], { 
      color: '#059669', 
      fillColor: '#10b981', 
      fillOpacity: 0.5 
    }).addTo(mapInstance.current);
    
    fieldA.bindPopup("<b>Field A (Wheat)</b><br>Status: Healthy<br>Moisture: 32%");

    const fieldB = L.polygon([
      [userLocation[0] - 0.005, userLocation[1] - 0.005],
      [userLocation[0] - 0.002, userLocation[1] - 0.005],
      [userLocation[0] - 0.002, userLocation[1] - 0.002],
      [userLocation[0] - 0.005, userLocation[1] - 0.002]
    ], { 
      color: '#dc2626', 
      fillColor: '#ef4444', 
      fillOpacity: 0.5 
    }).addTo(mapInstance.current);
    
    fieldB.bindPopup("<b>Field B (Mustard)</b><br>Status: Low Moisture<br>Moisture: 18%");

    return () => {
      // Don't remove map instance on every re-render, only on unmount
    };
  }, [userLocation, weather]);

  // Handle cleanup on unmount
  useEffect(() => {
    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  return (
    <div className="relative w-full h-[400px] rounded-3xl overflow-hidden shadow-inner border border-slate-100 z-0 group">
      <div ref={mapRef} className="w-full h-full" />
      
      {/* Real-time Environment Overlay */}
      <div className="absolute top-4 right-4 glass-morphism p-4 rounded-2xl z-[1000] border-none shadow-xl">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Live Environment</h4>
        {weather ? (
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-orange-50 rounded-lg flex items-center justify-center text-orange-500">
                <span className="text-xs font-bold">{Math.round(weather.temp)}°</span>
              </div>
              <div>
                <p className="text-xs font-black text-slate-900 leading-none">{weather.condition}</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase">{weather.forecast}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="w-24 h-8 bg-slate-100 animate-pulse rounded-lg" />
        )}
      </div>

      <div className="absolute bottom-4 left-4 glass-morphism p-4 rounded-2xl z-[1000] text-xs border-none shadow-xl">
        <h4 className="font-black mb-3 text-slate-900 uppercase tracking-widest border-b border-slate-100 pb-2 text-[10px]">Field Indices</h4>
        <div className="flex items-center gap-3 mb-2">
          <span className="w-3 h-3 bg-emerald-500 rounded-full ring-4 ring-emerald-50"></span>
          <span className="font-bold text-slate-600">Optimal Growth</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="w-3 h-3 bg-rose-500 rounded-full ring-4 ring-rose-50"></span>
          <span className="font-bold text-slate-600">Action Required</span>
        </div>
      </div>
    </div>
  );
};

export default HealthMap;
