import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe, Target } from 'lucide-react';
import { kazakhstanData } from '../../data/kazakhstanData';
import L from 'leaflet';

// IMPORT LEAFLET CSS STYLESHEET GLOBALLY FOR CORRECT RENDERING
import 'leaflet/dist/leaflet.css';

// Bespoke palette of vibrant neon colors for regional oblast borders
const NEON_COLORS = [
  '#ef4444', // Red
  '#06b6d4', // Cyan
  '#8b5cf6', // Purple
  '#10b981', // Emerald
  '#fbbf24', // Gold
  '#f43f5e', // Rose
  '#3b82f6', // Blue
  '#f97316', // Orange
  '#ec4899', // Pink
  '#14b8a6', // Teal
  '#84cc16', // Lime
  '#a855f7'  // Light Purple
];

export const GoogleEarthMap = ({ onSelectCity, activeCityId }) => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language;
  
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerInstancesRef = useRef({});

  const [mapCenter, setMapCenter] = useState({ lat: 48.0196, lon: 66.9237 });
  const [mapZoom, setMapZoom] = useState(5);

  useEffect(() => {
    if (!mapRef.current) return;

    // Avoid double initialization
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    // 1. Establish tight geographical bounds to lock focus 100% inside Kazakhstan
    const southWest = L.latLng(39.5, 45.0);
    const northEast = L.latLng(56.5, 88.5);
    const bounds = L.latLngBounds(southWest, northEast);

    // 2. Initialize map locked exclusively to Kazakhstan bounds
    const map = L.map(mapRef.current, {
      center: [48.0, 68.0], // Centered at geographical middle of Kazakhstan
      zoom: 5,
      minZoom: 5, // Prevent zooming out to see the whole world
      maxZoom: 12,
      maxBounds: bounds, // Lock user within Kazakhstan bounds
      maxBoundsViscosity: 1.0, // Force map to bounce back if panned outside
      zoomControl: false,
      attributionControl: false
    });

    // 3. Load highly colorful, premium CartoDB Voyager tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 18
    }).addTo(map);

    // 4. Fetch and render the OFFICIAL HIGH-RESOLUTION REGIONS of Kazakhstan
    // Fills the inside transparent and colors region borders differently
    // USING 100% STANDARDIZED wmgeolab geoBoundaries ADM1 SIMPLIFIED REGIONS
    fetch('https://raw.githubusercontent.com/wmgeolab/geoBoundaries/main/releaseData/gbOpen/KAZ/ADM1/geoBoundaries-KAZ-ADM1_simplified.geojson')
      .then(response => {
        if (!response.ok) throw new Error("Regions fetch failed");
        return response.json();
      })
      .then(regionsGeoJson => {
        if (!mapInstanceRef.current) return;

        L.geoJSON(regionsGeoJson, {
          style: (feature) => {
            // Assign a different neon color based on region name/id
            const name = feature.properties.shapeName || feature.properties.name || feature.properties.NAME_1 || "";
            const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
            const color = NEON_COLORS[hash % NEON_COLORS.length];

            return {
              color: color,          // Different border color for each region!
              weight: 2,             // Clean regional boundary lines
              fillColor: 'transparent', // Fully transparent to let colorful tiles show
              fillOpacity: 0,
              dashArray: '3, 5'      // Dashed regional borders
            };
          },
          interactive: false
        }).addTo(mapInstanceRef.current);
        
        // Draw the main outer red border on top for clean national definition
        drawOuterBorder(mapInstanceRef.current);
      })
      .catch(err => {
        console.warn("Failed to load regions GeoJSON, drawing fallback country polygon:", err);
        // Fallback to transparent country background if regions fetch fails
        drawFallbackCountry(mapInstanceRef.current);
      });

    // Fallback draw country outline filled with transparent
    const drawFallbackCountry = (mapObj) => {
      fetch('https://raw.githubusercontent.com/johan/world.geo.json/master/countries/KAZ.geo.json')
        .then(res => res.json())
        .then(countryData => {
          L.geoJSON(countryData, {
            style: {
              color: '#ef4444',
              weight: 3.5,
              fillColor: 'transparent',
              fillOpacity: 0,
              dashArray: '6, 10'
            },
            interactive: false
          }).addTo(mapObj);
        });
    };

    // Draw the thick red outer border around the country
    const drawOuterBorder = (mapObj) => {
      fetch('https://raw.githubusercontent.com/johan/world.geo.json/master/countries/KAZ.geo.json')
        .then(res => res.json())
        .then(countryData => {
          L.geoJSON(countryData, {
            style: {
              color: '#ef4444',     // Thicker red national outline
              weight: 3.8,
              fillColor: 'transparent',
              fillOpacity: 0,
              dashArray: '6, 10',
            },
            interactive: false
          }).addTo(mapObj);
        });
    };

    // 5. Map the 16 target city beacons from your reference image
    const markers = {};
    Object.values(kazakhstanData.cities).forEach((city) => {
      
      // Beautiful glowing red point matching your image
      const pulsingRedIcon = L.divIcon({
        className: 'custom-red-city-marker',
        html: `
          <div class="relative flex items-center justify-center w-6 h-6">
            <div class="absolute w-5 h-5 rounded-full bg-red-500/35 animate-ping"></div>
            <div class="absolute w-3.5 h-3.5 rounded-full bg-red-500/50 animate-pulse"></div>
            <div class="w-2.5 h-2.5 rounded-full bg-red-600 border border-white shadow-[0_0_10px_rgba(239,68,68,1)]"></div>
          </div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      const marker = L.marker([city.weatherCoords.lat, city.weatherCoords.lon], { icon: pulsingRedIcon }).addTo(map);
      
      // Localized tooltip on hover
      const localizedCityName = city.name[currentLang] || city.name.en;
      marker.bindTooltip(`
        <div class="glass-panel backdrop-blur-md border-red-500/30 bg-red-950/20 py-1.5 px-3 text-[11px] font-extrabold text-white uppercase font-sans tracking-wider shadow-[0_0_12px_rgba(239,68,68,0.25)]">
          ${localizedCityName}
        </div>
      `, {
        permanent: false,
        direction: 'top',
        offset: [0, -10],
        className: 'custom-leaflet-tooltip-override'
      });

      // Fly-to camera animation on click
      marker.on('click', () => {
        map.flyTo([city.weatherCoords.lat, city.weatherCoords.lon], 9, {
          duration: 2.0,
          easeLinearity: 0.25
        });
        onSelectCity(city.id);
      });

      markers[city.id] = marker;
    });

    markerInstancesRef.current = markers;

    // Track coordinates on move for HUD telemetry
    map.on('move', () => {
      const c = map.getCenter();
      setMapCenter({ lat: c.lat, lon: c.lng });
    });
    map.on('zoomend', () => {
      setMapZoom(map.getZoom());
    });

    // Force invalidate size trigger to handle container rendering race conditions
    setTimeout(() => {
      map.invalidateSize();
    }, 150);

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [currentLang]);

  // Center selected city automatically
  useEffect(() => {
    if (!mapInstanceRef.current || !activeCityId) return;
    const city = kazakhstanData.cities[activeCityId];
    if (city) {
      mapInstanceRef.current.flyTo([city.weatherCoords.lat, city.weatherCoords.lon], 9, {
        duration: 2.0
      });
      // Invalidate layout just to be absolutely safe
      setTimeout(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      }, 200);
    }
  }, [activeCityId]);

  const triggerResetMap = () => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.flyTo([48.0, 68.0], 5, { duration: 1.6 });
    onSelectCity(null);
  };

  const getFovText = () => {
    const zoom = mapInstanceRef.current ? mapInstanceRef.current.getZoom() : 5;
    return `${11 - zoom}00 KM`;
  };

  return (
    <div className="relative w-full h-full">
      
      {/* HUD Telemetry Overlay on Map Top Left */}
      <div className="absolute top-20 left-6 z-20 pointer-events-none flex flex-col space-y-2">
        <div className="glass-panel backdrop-blur-md border-red-500/20 bg-red-950/10 py-2 px-3 text-[9px] font-mono text-red-400 flex flex-col space-y-1 text-left shadow-[0_0_15px_rgba(239,68,68,0.1)]">
          <div className="flex items-center space-x-1.5 border-b border-red-500/10 pb-1 mb-1">
            <Globe className="w-3.5 h-3.5 text-red-500 animate-spin-slow" />
            <span className="font-bold">KZ_ORBIT_HUD</span>
          </div>
          <span>LAT: {mapCenter.lat.toFixed(4)}° N</span>
          <span>LON: {mapCenter.lon.toFixed(4)}° E</span>
          <span>ALT: {getFovText()}</span>
        </div>

        {/* Home reset target button */}
        <button 
          onClick={triggerResetMap}
          className="pointer-events-auto flex items-center space-x-1.5 py-1.5 px-3 glass-button text-[9px] uppercase font-mono font-bold text-red-400 border-red-500/20 bg-red-950/5 shadow-[0_0_12px_rgba(239,68,68,0.1)]"
        >
          <Target className="w-3.5 h-3.5 text-red-500" />
          <span>Reset Map</span>
        </button>
      </div>

      {/* Mounting spot for Leaflet */}
      <div 
        ref={mapRef} 
        className="w-full h-full bg-[#f8f9fa]"
      ></div>

    </div>
  );
};
export default GoogleEarthMap;
