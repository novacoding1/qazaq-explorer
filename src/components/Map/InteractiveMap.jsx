import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { MapPin, Info, Users, Compass, Maximize2 } from 'lucide-react';
import { kazakhstanData } from '../../data/kazakhstanData';

// Custom simplified high-tech regional polygon path database
const MAP_REGIONS = [
  {
    id: "mangystau-region",
    path: "M 20 180 L 100 150 L 140 180 L 110 260 L 50 280 L 20 220 Z",
    glowColor: "rgba(6, 182, 212, 0.4)", // Cyan
    colorClass: "from-cyan-900/40 to-cyan-700/20",
    hoverColorClass: "from-cyan-500/50 to-cyan-400/30 font-bold",
    cities: [
      { id: "aktau", name: "Aktau", x: 60, y: 220 }
    ]
  },
  {
    id: "akmola-region",
    path: "M 230 70 L 310 60 L 340 120 L 250 140 Z",
    glowColor: "rgba(139, 92, 246, 0.4)", // Purple
    colorClass: "from-purple-900/40 to-purple-700/20",
    hoverColorClass: "from-purple-500/50 to-purple-400/30",
    cities: [
      { id: "astana", name: "Astana", x: 288, y: 105 }
    ]
  },
  {
    id: "east-kazakhstan",
    path: "M 360 90 L 450 110 L 470 180 L 380 200 Z",
    glowColor: "rgba(16, 185, 129, 0.4)", // Emerald
    colorClass: "from-emerald-900/40 to-emerald-700/20",
    hoverColorClass: "from-emerald-500/50 to-emerald-400/30",
    cities: [
      { id: "oskemen", name: "Oskemen", x: 410, y: 140 }
    ]
  },
  {
    id: "almaty-region",
    path: "M 300 200 L 410 190 L 430 250 L 320 260 Z",
    glowColor: "rgba(244, 63, 94, 0.4)", // Rose
    colorClass: "from-rose-900/40 to-rose-700/20",
    hoverColorClass: "from-rose-500/50 to-rose-400/30",
    cities: [
      { id: "almaty", name: "Almaty", x: 360, y: 225 }
    ]
  },
  {
    id: "shymkent-city",
    path: "M 200 220 L 280 210 L 290 270 L 210 280 Z",
    glowColor: "rgba(251, 191, 36, 0.4)", // Gold
    colorClass: "from-amber-900/40 to-amber-700/20",
    hoverColorClass: "from-amber-500/50 to-amber-400/30",
    cities: [
      { id: "shymkent", name: "Shymkent", x: 245, y: 245 }
    ]
  }
];

export const InteractiveMap = ({ onSelectCity, onSelectRegion }) => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language;
  
  const [hoveredRegion, setHoveredRegion] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [tooltip, setTooltip] = useState({ show: false, x: 0, y: 0, content: null });

  // Play micro click sound if audio is initialized
  const playBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.015, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.12);
    } catch(e) {}
  };

  const handleRegionHover = (regionId, event) => {
    const regionObj = kazakhstanData.regions.find(r => r.id === regionId);
    if (!regionObj) return;

    setHoveredRegion(regionId);
    
    // Position tooltip nicely near mouse cursor
    const rect = event.currentTarget.getBoundingClientRect();
    const svgRect = event.currentTarget.parentElement.getBoundingClientRect();
    const x = event.clientX - svgRect.left + 15;
    const y = event.clientY - svgRect.top - 10;

    setTooltip({
      show: true,
      x,
      y,
      content: regionObj
    });
  };

  const handleRegionLeave = () => {
    setHoveredRegion(null);
    setTooltip(prev => ({ ...prev, show: false }));
  };

  const handleRegionClick = (regionId) => {
    playBeep();
    const regionObj = kazakhstanData.regions.find(r => r.id === regionId);
    if (!regionObj) return;

    if (selectedRegion === regionId) {
      // Zoom out
      setSelectedRegion(null);
      if (onSelectRegion) onSelectRegion(null);
    } else {
      setSelectedRegion(regionId);
      if (onSelectRegion) onSelectRegion(regionObj);
    }
  };

  // Find camera offset matrix based on active zoomed region
  const getTransformOrigin = () => {
    if (!selectedRegion) return { viewBox: "0 0 500 300" };
    
    const active = MAP_REGIONS.find(r => r.id === selectedRegion);
    if (!active) return { viewBox: "0 0 500 300" };
    
    // Zoom boundary math
    if (selectedRegion === 'mangystau-region') return { viewBox: "10 130 180 180" };
    if (selectedRegion === 'akmola-region') return { viewBox: "210 40 160 140" };
    if (selectedRegion === 'east-kazakhstan') return { viewBox: "340 70 160 160" };
    if (selectedRegion === 'almaty-region') return { viewBox: "280 160 180 140" };
    if (selectedRegion === 'shymkent-city') return { viewBox: "180 180 140 120" };

    return { viewBox: "0 0 500 300" };
  };

  const viewSettings = getTransformOrigin();

  return (
    <div className="relative w-full h-[320px] md:h-[480px] lg:h-[580px] glass-panel-glow border-cyan-500/20 overflow-hidden flex flex-col p-4">
      {/* 1. Futuristic Header HUD */}
      <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-2 z-10">
        <div className="flex items-center space-x-2">
          <Compass className="w-5 h-5 text-cyber-accent animate-spin-slow" />
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white font-sans">{t('interactiveMap')}</h3>
            <p className="text-[10px] text-gray-400 font-mono tracking-tighter">GRID SYSTEM REF: KZ_SYS_3.12</p>
          </div>
        </div>
        
        {/* Reset button if zoomed in */}
        {selectedRegion && (
          <button 
            onClick={() => { playBeep(); setSelectedRegion(null); if (onSelectRegion) onSelectRegion(null); }}
            className="flex items-center space-x-1 py-1 px-3 glass-button text-[10px] uppercase text-cyber-accent border-cyber-accent/30 font-mono"
          >
            <Maximize2 className="w-3 h-3" />
            <span>Reset View</span>
          </button>
        )}
      </div>

      <p className="text-xs text-gray-400 font-sans leading-tight mb-4">{t('mapHint')}</p>

      {/* 2. Interactive SVG Canvas */}
      <div className="relative flex-1 w-full h-full flex items-center justify-center">
        {/* Cyber Hologram Radar Sweeps */}
        <div className="absolute inset-0 bg-cyber-grid opacity-20 pointer-events-none z-0"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border border-cyan-500/10 rounded-full pointer-events-none animate-pulse-glow z-0"></div>
        
        <motion.svg
          animate={{ viewBox: viewSettings.viewBox }}
          transition={{ type: 'spring', stiffness: 80, damping: 15 }}
          className="w-full h-full max-h-[460px] z-10 cursor-grab active:cursor-grabbing select-none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Background grid lines inside SVG */}
          <g stroke="rgba(6, 182, 212, 0.05)" strokeWidth="0.5">
            <line x1="50" y1="0" x2="50" y2="300" />
            <line x1="150" y1="0" x2="150" y2="300" />
            <line x1="250" y1="0" x2="250" y2="300" />
            <line x1="350" y1="0" x2="350" y2="300" />
            <line x1="450" y1="0" x2="450" y2="300" />
            <line x1="0" y1="50" x2="500" y2="50" />
            <line x1="0" y1="150" x2="500" y2="150" />
            <line x1="0" y1="250" x2="500" y2="250" />
          </g>

          {/* Render regions */}
          {MAP_REGIONS.map((region) => {
            const isHovered = hoveredRegion === region.id;
            const isSelected = selectedRegion === region.id;
            const isAnySelected = selectedRegion !== null;
            
            return (
              <g key={region.id}>
                {/* Glowing underlay path on hover/select */}
                <AnimatePresence>
                  {(isHovered || isSelected) && (
                    <motion.path
                      d={region.path}
                      fill="none"
                      stroke={region.glowColor}
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity="0.3"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.3 }}
                      exit={{ opacity: 0 }}
                      className="pointer-events-none"
                    />
                  )}
                </AnimatePresence>

                {/* Base Interactive Polygon */}
                <motion.path
                  d={region.path}
                  className={`cursor-pointer transition-all duration-300`}
                  fill={isHovered ? "rgba(6, 182, 212, 0.25)" : isSelected ? "rgba(139, 92, 246, 0.3)" : "rgba(9, 13, 31, 0.6)"}
                  stroke={isSelected ? "#8b5cf6" : isHovered ? "#06b6d4" : "rgba(255, 255, 255, 0.15)"}
                  strokeWidth={isSelected ? 2 : isHovered ? 1.5 : 1}
                  strokeDasharray={isSelected ? "none" : isHovered ? "4,4" : "none"}
                  onClick={() => handleRegionClick(region.id)}
                  onMouseEnter={(e) => handleRegionHover(region.id, e)}
                  onMouseMove={(e) => handleRegionHover(region.id, e)}
                  onMouseLeave={handleRegionLeave}
                  style={{
                    filter: isHovered || isSelected ? `drop-shadow(0 0 8px ${region.glowColor})` : 'none'
                  }}
                />
              </g>
            );
          })}

          {/* Render city markers on zoomed or hovered regions */}
          {MAP_REGIONS.map((region) => {
            const isRegionActive = !selectedRegion || selectedRegion === region.id;
            
            if (!isRegionActive) return null;

            return region.cities.map((city) => {
              const isCityHovered = hoveredRegion === region.id;
              
              return (
                <g 
                  key={city.id} 
                  className="cursor-pointer" 
                  onClick={(e) => {
                    e.stopPropagation();
                    playBeep();
                    onSelectCity(city.id);
                  }}
                >
                  {/* Glowing pulsing ripple rings */}
                  <circle
                    cx={city.x}
                    cy={city.y}
                    r="8"
                    fill="none"
                    stroke="#06b6d4"
                    strokeWidth="1.5"
                    className="animate-pulse"
                    style={{
                      transformOrigin: `${city.x}px ${city.y}px`,
                      animation: 'markerPulse 1.8s infinite'
                    }}
                  />

                  {/* Inner Solid core */}
                  <circle
                    cx={city.x}
                    cy={city.y}
                    r="4"
                    fill="#06b6d4"
                    stroke="#fff"
                    strokeWidth="1"
                    className="hover:scale-125 transition-transform"
                    style={{
                      filter: 'drop-shadow(0 0 6px #06b6d4)'
                    }}
                  />

                  {/* Futuristic Label tags */}
                  <text
                    x={city.x}
                    y={city.y - 10}
                    textAnchor="middle"
                    fill="#fff"
                    fontSize="6"
                    fontWeight="bold"
                    fontFamily="Outfit, sans-serif"
                    letterSpacing="0.5px"
                    className="pointer-events-none"
                    style={{
                      textShadow: '0 0 5px rgba(0,0,0,0.9), 0 0 2px #06b6d4'
                    }}
                  >
                    {city.name.toUpperCase()}
                  </text>
                </g>
              );
            });
          })}
        </motion.svg>

        {/* 3. Floating Custom HTML Tooltip */}
        <AnimatePresence>
          {tooltip.show && tooltip.content && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 5 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute pointer-events-none glass-panel p-3 border-cyan-500/30 max-w-[200px] z-50 text-[10px] flex flex-col space-y-1.5"
              style={{
                left: `${tooltip.x}px`,
                top: `${tooltip.y}px`,
                boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.4), 0 0 10px rgba(6, 182, 212, 0.15)'
              }}
            >
              <div className="flex items-center space-x-1.5 border-b border-white/5 pb-1">
                <Info className="w-3.5 h-3.5 text-cyber-accent" />
                <span className="font-bold text-white uppercase text-[11px] font-sans">
                  {tooltip.content.name[currentLang] || tooltip.content.name.en}
                </span>
              </div>
              <p className="text-gray-400 font-sans leading-relaxed tracking-tighter">
                {tooltip.content.shortInfo[currentLang] || tooltip.content.shortInfo.en}
              </p>
              
              <div className="grid grid-cols-2 gap-1 border-t border-white/5 pt-1.5 text-[9px] font-mono text-gray-400">
                <div className="flex items-center space-x-1">
                  <Users className="w-2.5 h-2.5 text-cyber-purple" />
                  <span>{tooltip.content.population}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <MapPin className="w-2.5 h-2.5 text-cyber-gold" />
                  <span>{tooltip.content.sightCount} Sights</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 4. Footer HUD Coordinates */}
      <div className="border-t border-white/5 pt-2 flex items-center justify-between text-[9px] font-mono text-gray-500">
        <span>LOC: KZ_GEO_GRID</span>
        <span>RADAR_SWEEP: STABLE</span>
        <span>LATENCY: 12MS</span>
      </div>
    </div>
  );
};
export default InteractiveMap;
