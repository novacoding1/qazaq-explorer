import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { X, Compass, History, Star, Landmark, Users, MapPin, Calendar, HelpCircle, Waves, ChevronLeft, ChevronRight } from 'lucide-react';
import { WeatherWidget } from '../Weather/WeatherWidget';
import { PanoramaViewer } from '../Panorama/PanoramaViewer';

// Premium Cyberpunk Safe Image Component with high-tech neon fallback
const SafeImage = ({ src, alt, className }) => {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  if (hasError || !src) {
    return (
      <div className={`relative bg-gradient-to-br from-purple-950/40 to-cyan-950/40 flex flex-col items-center justify-center overflow-hidden border border-purple-500/25 ${className}`}>
        {/* Subtle high-tech grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(147,51,234,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(147,51,234,0.05)_1px,transparent_1px)] bg-[size:6px_6px] pointer-events-none"></div>
        <div className="w-5 h-5 rounded bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 text-[8px] font-mono animate-pulse shadow-sm">
          SCAN
        </div>
        <span className="text-[6px] font-mono text-purple-400 mt-1 font-bold uppercase tracking-widest opacity-80 animate-pulse">IMG_OFFLINE</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {isLoading && (
        <div className="absolute inset-0 bg-slate-950 flex items-center justify-center">
          <div className="w-4 h-4 border border-purple-500/30 border-t-purple-400 rounded-full animate-spin"></div>
        </div>
      )}
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
        onLoad={() => setIsLoading(false)}
        onError={() => setHasError(true)}
      />
    </div>
  );
};

export const CityDrawer = ({ city, onClose }) => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language;
  const [activeTab, setActiveTab] = useState('history');
  const [lightboxImage, setLightboxImage] = useState(null); // Active gallery image for fullscreen lightbox

  const handleGalleryNavigate = (direction) => {
    if (!city.gallery || city.gallery.length === 0) return;
    const currentIndex = city.gallery.indexOf(lightboxImage);
    let nextIndex = currentIndex + direction;
    if (nextIndex < 0) nextIndex = city.gallery.length - 1;
    if (nextIndex >= city.gallery.length) nextIndex = 0;
    setLightboxImage(city.gallery[nextIndex]);
  };

  if (!city) return null;

  const cityName = city.name[currentLang] || city.name.en;

  // Custom tab indicators with dynamic language support
  const tabs = [
    { 
      id: 'history', 
      label: currentLang === 'kk' ? 'Тарих' : currentLang === 'ru' ? 'История' : 'History', 
      icon: History 
    },
    { 
      id: 'geography', 
      label: currentLang === 'kk' ? 'География' : currentLang === 'ru' ? 'География' : 'Geography', 
      icon: Compass 
    },
    { 
      id: 'facts', 
      label: currentLang === 'kk' ? 'Деректер' : currentLang === 'ru' ? 'Факты' : 'Facts', 
      icon: Star 
    }
  ];

  return (
    <motion.div
      initial={{ x: '100%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '100%', opacity: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 18 }}
      className="absolute top-20 right-6 bottom-6 z-30 w-full max-w-[420px] glass-panel-purple border-cyber-purple/20 flex flex-col overflow-hidden text-left shadow-glow-purple"
    >
      {/* 1. Gorgeous City Banner Header with Close Button */}
      <div className="w-full h-36 relative shrink-0">
        <SafeImage src={city.bannerImage} alt={cityName} className="w-full h-full" />
        {/* Premium Overlay Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c15] via-[#0b0c15]/50 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-purple-950/20 to-cyan-950/20 mix-blend-color"></div>

        {/* Title elements in absolute layering */}
        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between z-10">
          <div className="flex flex-col space-y-0.5">
            <span className="text-[7px] font-mono text-cyan-400 font-bold uppercase tracking-widest">QUERYED CITY CORE</span>
            <h2 className="text-xl font-black text-white uppercase font-sans tracking-wide leading-none">{cityName}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 bg-slate-950/60 backdrop-blur-md hover:bg-slate-900/80 border border-white/10 rounded-lg text-gray-400 hover:text-white transition-all shadow-md"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Scrollable Body Contents */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        
        {/* Dynamic Weather Widget */}
        <WeatherWidget 
          lat={city.weatherCoords.lat}
          lon={city.weatherCoords.lon}
          cityName={cityName}
        />

        {/* Quick Facts Grid Panel */}
        <div className="grid grid-cols-3 gap-2 text-[10px] font-mono shrink-0">
          <div className="glass-panel border-white/5 bg-slate-950/40 p-2.5 flex flex-col text-left space-y-0.5 shadow-sm hover:border-purple-500/10 transition-colors">
            <span className="text-[7px] uppercase text-purple-400 font-bold flex items-center">
              <Calendar className="w-2.5 h-2.5 text-purple-400 mr-1" />
              {currentLang === 'kk' ? 'ҚҰРЫЛДЫ' : currentLang === 'ru' ? 'ОСНОВАН' : 'EST.'}
            </span>
            <span className="font-bold text-white truncate text-[10px]">{city.foundingYear[currentLang] || city.foundingYear.en}</span>
          </div>
          <div className="glass-panel border-white/5 bg-slate-950/40 p-2.5 flex flex-col text-left space-y-0.5 shadow-sm hover:border-cyan-500/10 transition-colors">
            <span className="text-[7px] uppercase text-cyan-400 font-bold flex items-center">
              <MapPin className="w-2.5 h-2.5 text-cyan-400 mr-1" />
              {currentLang === 'kk' ? 'АЙМАҚ' : currentLang === 'ru' ? 'РЕГИОН' : 'REGION'}
            </span>
            <span className="font-bold text-white truncate text-[10px]">{city.region[currentLang] || city.region.en}</span>
          </div>
          <div className="glass-panel border-white/5 bg-slate-950/40 p-2.5 flex flex-col text-left space-y-0.5 shadow-sm hover:border-amber-500/10 transition-colors">
            <span className="text-[7px] uppercase text-amber-400 font-bold flex items-center">
              <Waves className="w-2.5 h-2.5 text-amber-400 mr-1" />
              {currentLang === 'kk' ? 'СУ ҚОЙМАСЫ' : currentLang === 'ru' ? 'ВОДОЕМ' : 'WATER'}
            </span>
            <span className="font-bold text-white truncate text-[10px]">{city.waterBody[currentLang] || city.waterBody.en}</span>
          </div>
        </div>

        {/* Demographics & Coordinates stats */}
        <div className="grid grid-cols-2 gap-3 text-xs shrink-0">
          <div className="glass-panel border-white/5 p-3 flex flex-col text-left space-y-1 bg-slate-950/30">
            <span className="text-[9px] uppercase tracking-wider text-gray-500 font-mono flex items-center">
              <Users className="w-3 h-3 text-cyber-purple mr-1" />
              {t('populationLabel')}
            </span>
            <span className="font-bold text-white font-sans">{city.population}</span>
          </div>

          <div className="glass-panel border-white/5 p-3 flex flex-col text-left space-y-1 bg-slate-950/30">
            <span className="text-[9px] uppercase tracking-wider text-gray-500 font-mono flex items-center">
              <Compass className="w-3 h-3 text-cyber-accent mr-1" />
              {t('coordinates')}
            </span>
            <span className="font-bold text-white font-mono text-[9px] truncate">{city.coordinates}</span>
          </div>
        </div>

        {/* Embedded 3D VR Panorama Sphere Viewer (230px Height fit) */}
        <div className="flex flex-col space-y-2 shrink-0">
          <span className="text-[9px] font-mono uppercase tracking-widest text-cyber-accent flex items-center">
            <HelpCircle className="w-3 h-3 text-cyber-accent mr-1 animate-pulse" />
            IMMERSIVE VR_3D ENVIRONMENT
          </span>
          <div className="h-[210px] rounded-xl overflow-hidden border border-cyan-500/10 relative">
            <PanoramaViewer 
              panoramaData={city.panorama} 
              cityName={cityName}
              cityId={city.id}
            />
          </div>
        </div>

        {/* Rich Tabbed Info details */}
        <div className="flex flex-col glass-panel border-white/5 bg-slate-950/20 overflow-hidden shrink-0">
          <div className="flex border-b border-white/5 bg-white/[0.01]">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center space-x-1.5 py-2.5 text-[9px] font-mono uppercase font-bold border-r border-white/5 last:border-0 transition-all ${
                    isSelected ? 'bg-purple-950/35 text-cyber-purple border-b border-cyber-purple shadow-inner' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
          <div className="p-4 text-xs text-gray-300 font-sans leading-relaxed min-h-[100px]">
            {activeTab === 'facts' ? (
              <ul className="space-y-2.5 text-xs text-gray-300">
                {(city.info.facts[currentLang] || city.info.facts.en).map((fact, index) => (
                  <li key={index} className="flex items-start space-x-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 shrink-0 shadow-[0_0_8px_rgba(34,211,238,0.8)]"></span>
                    <span className="leading-relaxed font-sans">{fact}</span>
                  </li>
                ))}
              </ul>
            ) : (
              city.info[activeTab] ? (
                city.info[activeTab][currentLang] || city.info[activeTab].en
              ) : (
                "Data loading..."
              )
            )}
          </div>
        </div>

        {/* Local Attractions / Sights */}
        {city.attractions && city.attractions.length > 0 && (
          <div className="flex flex-col space-y-2 shrink-0">
            <span className="text-[9px] font-mono uppercase tracking-widest text-cyber-purple flex items-center">
              <Landmark className="w-3.5 h-3.5 text-cyber-purple mr-1" />
              Sights index
            </span>
            {city.attractions.map((attr) => (
              <div 
                key={attr.id}
                className="glass-panel border-white/5 bg-slate-950/20 p-3 flex items-center space-x-3 hover:border-cyan-500/20 transition-all text-left"
              >
                <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-white/5">
                  <SafeImage src={attr.image} alt={attr.name[currentLang] || attr.name.en} className="w-full h-full" />
                </div>
                <div className="flex flex-col space-y-0.5">
                  <h4 className="text-[11px] font-bold text-white font-sans uppercase">
                    {attr.name[currentLang] || attr.name.en}
                  </h4>
                  <span className="text-[8px] font-mono text-gray-500">{attr.location}</span>
                </div>
              </div>
            ))}
          </div>
        )}
        {/* Interactive Photo Gallery */}
        {city.gallery && city.gallery.length > 0 && (
          <div className="flex flex-col space-y-2 shrink-0">
            <span className="text-[9px] font-mono uppercase tracking-widest text-cyber-accent flex items-center">
              <Star className="w-3.5 h-3.5 text-cyber-accent mr-1 animate-pulse" />
              {currentLang === 'kk' ? 'Интерактивті галерея' : currentLang === 'ru' ? 'Интерактивная галерея' : 'Interactive Gallery'}
            </span>
            <div className="flex space-x-2.5 overflow-x-auto pb-2 scrollbar-thin">
              {city.gallery.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setLightboxImage(item)}
                  className="w-24 h-16 rounded-lg overflow-hidden shrink-0 border border-white/5 hover:border-cyan-500/35 active:scale-95 transition-all relative group focus:outline-none"
                >
                  <SafeImage src={item.image} alt={item.name[currentLang] || item.name.en} className="w-full h-full" />
                  <div className="absolute inset-0 bg-slate-950/40 group-hover:bg-transparent transition-colors"></div>
                </button>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* 3. Immersive Lightbox Modal Overlay */}
      {lightboxImage && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-slate-950/95 backdrop-blur-lg select-none p-4">
          {/* Close button top right */}
          <button 
            onClick={() => setLightboxImage(null)}
            className="absolute top-6 right-6 p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-gray-400 hover:text-white transition-all z-[110] cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Left Arrow Button */}
          <button 
            onClick={() => handleGalleryNavigate(-1)}
            className="absolute left-6 p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-gray-400 hover:text-white transition-all z-[110] cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Right Arrow Button */}
          <button 
            onClick={() => handleGalleryNavigate(1)}
            className="absolute right-6 p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-gray-400 hover:text-white transition-all z-[110] cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Active Image container */}
          <div className="max-w-[90%] max-h-[75%] flex items-center justify-center overflow-hidden rounded-xl border border-white/10 shadow-2xl bg-black/40">
            <img 
              src={lightboxImage.image} 
              alt={lightboxImage.name[currentLang] || lightboxImage.name.en} 
              className="max-w-full max-h-[70vh] object-contain transition-all duration-300"
            />
          </div>

          {/* Captions and indicators */}
          <div className="mt-6 flex flex-col items-center text-center space-y-1">
            <span className="text-[9px] font-mono text-cyan-400 uppercase tracking-widest font-black">INTERACTIVE GALLERY</span>
            <h3 className="text-base font-bold text-white uppercase font-sans tracking-wide">
              {lightboxImage.name[currentLang] || lightboxImage.name.en}
            </h3>
            <span className="text-[10px] font-mono text-gray-500">
              {city.gallery.indexOf(lightboxImage) + 1} / {city.gallery.length}
            </span>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default CityDrawer;
