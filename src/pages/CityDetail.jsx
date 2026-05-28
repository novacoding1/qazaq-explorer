import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Compass, MapPin, Star, History, Globe2, BookOpen, Coins, ChevronLeft, Maximize2, X, Play } from 'lucide-react';
import { kazakhstanData } from '../data/kazakhstanData';
import { WeatherWidget } from '../components/Weather/WeatherWidget';
import { PanoramaViewer } from '../components/Panorama/PanoramaViewer';

// Leaflet styles import is required to avoid grid distortion
import 'leaflet/dist/leaflet.css';

export const CityDetail = () => {
  const { cityId } = useParams();
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language;
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  const [cityData, setCityData] = useState(null);
  const [activeTab, setActiveTab] = useState('history');
  const [isFavorited, setIsFavorited] = useState(false);
  const [lightboxImage, setLightboxImage] = useState(null);

  // Load city records
  useEffect(() => {
    const city = kazakhstanData.cities[cityId];
    if (city) {
      setCityData(city);
      
      // Sync favorite state
      const favs = JSON.parse(localStorage.getItem('qazaq_explorer_favorites') || '[]');
      setIsFavorited(favs.includes(city.id));
    }
  }, [cityId]);

  // Handle Dynamic Leaflet Map setup
  useEffect(() => {
    if (!cityData || !mapContainerRef.current) return;

    // Load Leaflet dynamically to prevent server-side render issues
    let L;
    import('leaflet').then((leafletModule) => {
      L = leafletModule.default || leafletModule;

      // Avoid double initialization
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      // Initialize Map
      const instance = L.map(mapContainerRef.current, {
        center: [cityData.weatherCoords.lat, cityData.weatherCoords.lon],
        zoom: 12,
        scrollWheelZoom: false,
        zoomControl: true
      });

      // Apply futuristic dark-matter tile layer
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; CartoDB'
      }).addTo(instance);

      // Map dynamic markers for all city attractions
      cityData.attractions.forEach((attr) => {
        const markerIcon = L.divIcon({
          className: 'custom-leaflet-marker',
          html: `<div class="w-3.5 h-3.5 bg-cyan-400 border border-white rounded-full shadow-glow-cyan animate-pulse"></div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7]
        });

        const marker = L.marker([attr.lat, attr.lon], { icon: markerIcon }).addTo(instance);
        marker.bindPopup(`
          <div style="font-family: 'Inter', sans-serif; text-align: left; background: transparent; padding: 4px; max-width: 160px;">
            <h5 style="margin: 0 0 2px 0; color: #22d3ee; font-weight: bold; font-size: 11px;">${attr.name[currentLang] || attr.name.en}</h5>
            <p style="margin: 0; color: #e5e7eb; font-size: 9px; line-height: 1.2;">${attr.location}</p>
          </div>
        `);
      });

      mapInstanceRef.current = instance;
    }).catch(err => {
      console.error("Leaflet loading failed:", err);
    });

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [cityData, currentLang]);

  const toggleFavorite = () => {
    if (!cityData) return;
    const favs = JSON.parse(localStorage.getItem('qazaq_explorer_favorites') || '[]');
    let updated = [];

    if (isFavorited) {
      updated = favs.filter(id => id !== cityData.id);
      setIsFavorited(false);
    } else {
      updated = [...favs, cityData.id];
      setIsFavorited(true);
    }

    localStorage.setItem('qazaq_explorer_favorites', JSON.stringify(updated));
  };

  const scrollToVR = () => {
    const el = document.getElementById('vr-panorama-portal');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  if (!cityData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Globe2 className="w-10 h-10 text-cyber-accent animate-spin" />
        <span className="text-xs font-mono uppercase text-gray-500 tracking-wider">RESOLVING CITY RECORDS...</span>
      </div>
    );
  }

  const localizedName = cityData.name[currentLang] || cityData.name.en;

  // Custom configuration of Tab navigation items
  const tabs = [
    { id: 'history', label: t('historyTab'), icon: History },
    { id: 'geography', label: t('geoTab'), icon: Compass },
    { id: 'culture', label: t('cultureTab'), icon: Globe2 },
    { id: 'economy', label: t('economyTab'), icon: Coins },
    { id: 'education', label: t('eduTab'), icon: BookOpen }
  ];

  return (
    <div className="flex flex-col space-y-12 py-4 pb-20">
      
      {/* Back button link */}
      <div className="flex justify-start">
        <Link to="/" className="flex items-center space-x-1 py-1.5 px-3 glass-button text-[10px] uppercase font-mono text-cyber-accent border-cyber-accent/30 font-bold">
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Return to Map</span>
        </Link>
      </div>

      {/* 1. Futuristic Hero Banner Suite */}
      <section className="relative h-[40vh] md:h-[50vh] rounded-3xl overflow-hidden glass-panel border-white/10 flex flex-col justify-end p-6 md:p-10">
        {/* Background Image Banner */}
        <div 
          className="absolute inset-0 bg-cover bg-center -z-10 brightness-[0.4]"
          style={{ backgroundImage: `url(${cityData.bannerImage})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-cyber-bg via-transparent to-transparent -z-10"></div>

        {/* HUD coordinates */}
        <div className="absolute top-6 left-6 glass-panel py-1 px-3 text-[9px] font-mono text-cyan-400 border-cyan-500/10">
          KZ_REF: {cityData.coordinates}
        </div>

        {/* Header HUD Content */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between space-y-4 md:space-y-0">
          <div className="flex flex-col text-left space-y-2">
            <span className="text-[10px] uppercase tracking-widest text-cyber-accent font-mono font-bold">DISCOVER_CITY_ENVIRONMENT</span>
            <h1 className="text-4xl md:text-6xl font-black uppercase text-white font-sans leading-none">{localizedName}</h1>
          </div>

          {/* Action anchors: Favorite + View VR */}
          <div className="flex items-center space-x-3">
            <button
              onClick={toggleFavorite}
              className={`p-3 rounded-xl border transition-all ${
                isFavorited 
                  ? 'bg-rose-500/15 border-rose-500/40 text-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.3)]' 
                  : 'glass-button text-gray-400 hover:text-rose-400 hover:border-rose-500/30'
              }`}
            >
              <Heart className={`w-5 h-5 ${isFavorited ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>
            <button
              onClick={scrollToVR}
              className="py-3 px-5 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white font-mono text-xs uppercase tracking-wider rounded-xl border border-cyan-500/25 transition-all shadow-glow-cyan flex items-center space-x-2"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>{t('view3d')}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. Demographics, Weather, and Tabbed Details Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        
        {/* Left Column (Weather & Stats) */}
        <div className="lg:col-span-1 flex flex-col space-y-6 justify-between">
          <WeatherWidget 
            lat={cityData.weatherCoords.lat}
            lon={cityData.weatherCoords.lon}
            cityName={localizedName}
          />

          <div className="glass-panel border-white/5 p-4 flex flex-col space-y-3 flex-1 justify-center text-left">
            <h3 className="text-xs font-bold text-white uppercase font-sans tracking-wide border-b border-white/5 pb-1">CITY STATISTICS</h3>
            
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-400">{t('populationLabel')}</span>
              <span className="font-bold text-white">{cityData.population}</span>
            </div>

            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-400">Total Attractions</span>
              <span className="font-bold text-cyber-accent">{cityData.attractions.length}</span>
            </div>

            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-400">Environment Type</span>
              <span className="font-bold text-cyber-purple font-mono uppercase">VIRTUAL VR_3D</span>
            </div>
          </div>
        </div>

        {/* Right Columns (Tabbed information dashboard) */}
        <div className="lg:col-span-2 flex flex-col glass-panel border-white/5 overflow-hidden">
          
          {/* Custom Tabs selection */}
          <div className="flex overflow-x-auto border-b border-white/5 p-2 bg-white/[0.01] scrollbar-thin">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-2.5 px-4 rounded-xl text-xs font-sans font-medium transition-all shrink-0 ${
                    isSelected 
                      ? 'bg-gradient-to-r from-cyan-950/40 to-purple-950/40 text-cyber-accent border border-cyan-500/20 shadow-glow-cyan font-bold' 
                      : 'text-gray-400 hover:text-white border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Tab contents */}
          <div className="flex-1 p-6 text-left">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.25 }}
                className="text-xs md:text-sm text-gray-300 font-sans leading-relaxed whitespace-pre-line"
              >
                {cityData.info[activeTab] ? (
                  cityData.info[activeTab][currentLang] || cityData.info[activeTab].en
                ) : (
                  "Content database loading..."
                )}
              </motion.div>
            </AnimatePresence>
          </div>

        </div>
      </section>

      {/* 3. Attractions listing cards section */}
      <section className="flex flex-col space-y-6">
        <div className="flex items-center space-x-2.5 border-b border-white/5 pb-3 text-left">
          <MapPin className="w-5 h-5 text-cyber-accent" />
          <h2 className="text-xl font-bold uppercase text-white font-sans tracking-wide">{t('attractionsTitle')}</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {cityData.attractions.map((attr) => (
            <div 
              key={attr.id}
              className="glass-panel border-white/5 overflow-hidden flex flex-col group hover:border-cyan-500/30 transition-all text-left"
            >
              {/* Photo top */}
              <div className="h-44 overflow-hidden relative">
                <img 
                  src={attr.image} 
                  alt={attr.name[currentLang] || attr.name.en}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                
                {/* Rating overlay */}
                <div className="absolute top-3 right-3 glass-panel py-1 px-2 text-[9px] font-mono text-cyber-gold font-bold flex items-center space-x-1">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  <span>{attr.rating}</span>
                </div>
              </div>

              {/* Details card content */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                <div className="flex flex-col space-y-1">
                  <h4 className="text-xs font-bold text-white uppercase font-sans tracking-wide">
                    {attr.name[currentLang] || attr.name.en}
                  </h4>
                  <span className="text-[8px] font-mono text-gray-500">{attr.location}</span>
                  <p className="text-[10px] text-gray-400 font-sans leading-relaxed pt-1.5">
                    {attr.description[currentLang] || attr.description.en}
                  </p>
                </div>

                <button
                  onClick={scrollToVR}
                  className="w-full py-2 bg-cyan-950/20 hover:bg-cyan-950/40 border border-cyan-500/20 text-[10px] uppercase font-mono text-cyber-accent rounded-lg transition-colors hover:text-white flex items-center justify-center space-x-1"
                >
                  <Maximize2 className="w-3 h-3" />
                  <span>View in VR</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Immersive Three.js 360 Panorama VR Portal */}
      <section id="vr-panorama-portal" className="flex flex-col space-y-6">
        <div className="flex items-center space-x-2.5 border-b border-white/5 pb-3 text-left">
          <Globe2 className="w-5 h-5 text-cyber-purple animate-pulse" />
          <h2 className="text-xl font-bold uppercase text-white font-sans tracking-wide">IMMERSIVE 3D VR PORTAL</h2>
        </div>

        {cityData.panoramas && cityData.panoramas.length > 0 ? (
          <PanoramaViewer 
            panoramaData={cityData.panoramas[0]} 
            cityName={localizedName}
          />
        ) : (
          <div className="glass-panel p-8 flex flex-col items-center justify-center text-center space-y-3">
            <Globe2 className="w-8 h-8 text-gray-600 animate-spin" />
            <span className="text-xs font-mono text-gray-500 uppercase tracking-widest">Procedural starfield panorama loading...</span>
          </div>
        )}
      </section>

      {/* 5. Custom Interactive Local Sights Leaflet Map */}
      <section className="flex flex-col space-y-6">
        <div className="flex items-center space-x-2.5 border-b border-white/5 pb-3 text-left">
          <Compass className="w-5 h-5 text-cyber-accent" />
          <h2 className="text-xl font-bold uppercase text-white font-sans tracking-wide">LOCAL GEOGRAPHICAL MARKERS</h2>
        </div>

        {/* Leaflet map container mounting target */}
        <div 
          ref={mapContainerRef} 
          className="w-full h-[320px] md:h-[420px] rounded-2xl overflow-hidden glass-panel-glow border-cyan-500/10 shadow-inner"
        ></div>
      </section>

      {/* 6. High-Performance Visual Masonry Gallery */}
      <section className="flex flex-col space-y-6">
        <div className="flex items-center space-x-2.5 border-b border-white/5 pb-3 text-left">
          <Maximize2 className="w-5 h-5 text-cyber-accent" />
          <h2 className="text-xl font-bold uppercase text-white font-sans tracking-wide">{t('galleryTitle')}</h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {cityData.gallery && cityData.gallery.map((img, idx) => (
            <motion.div
              key={idx}
              whileHover={{ scale: 1.02, y: -2 }}
              onClick={() => setLightboxImage(img)}
              className="h-44 md:h-56 rounded-xl overflow-hidden cursor-pointer border border-white/5 hover:border-cyber-accent/30 transition-all"
            >
              <img 
                src={img} 
                alt="City landscape" 
                className="w-full h-full object-cover"
              />
            </motion.div>
          ))}
        </div>
      </section>

      {/* 7. Beautiful Glassmorphism Lightbox Overlay */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxImage(null)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          >
            {/* Close button top right */}
            <button 
              onClick={() => setLightboxImage(null)}
              className="absolute top-6 right-6 p-2 rounded-xl glass-button text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Centered high-res photo */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 120, damping: 18 }}
              className="relative max-w-5xl max-h-[85vh] rounded-2xl overflow-hidden border border-white/10"
              onClick={(e) => e.stopPropagation()} // Prevent close on clicking photo
            >
              <img 
                src={lightboxImage} 
                alt="Enlarged gallery view"
                className="w-full h-full object-contain"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
export default CityDetail;
