import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Compass, Globe, Landmark, ChevronRight, BarChart3, Star } from 'lucide-react';
import { InteractiveMap } from '../components/Map/InteractiveMap';
import { RegionSidebar } from '../components/Map/RegionSidebar';
import { kazakhstanData } from '../data/kazakhstanData';

export const Home = () => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language;
  const navigate = useNavigate();

  const [selectedRegion, setSelectedRegion] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);

  // Handle fuzzy search matching for cities & attractions
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    
    if (value.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const valueLower = value.toLowerCase();
    const matches = [];

    // Search inside cities
    Object.values(kazakhstanData.cities).forEach(city => {
      const cityName = (city.name[currentLang] || city.name.en).toLowerCase();
      if (cityName.includes(valueLower)) {
        matches.push({ type: 'city', id: city.id, name: city.name[currentLang] || city.name.en, subText: 'City' });
      }

      // Search inside attractions
      city.attractions.forEach(attr => {
        const attrName = (attr.name[currentLang] || attr.name.en).toLowerCase();
        if (attrName.includes(valueLower)) {
          matches.push({ 
            type: 'attraction', 
            id: city.id, 
            name: attr.name[currentLang] || attr.name.en, 
            subText: `Sight in ${city.name[currentLang] || city.name.en}` 
          });
        }
      });
    });

    setSuggestions(matches.slice(0, 5)); // Limit suggestions to top 5
  };

  const handleSuggestionClick = (sug) => {
    setSearchQuery('');
    setSuggestions([]);
    navigate(`/city/${sug.id}`);
  };

  const handleSelectCity = (cityId) => {
    navigate(`/city/${cityId}`);
  };

  return (
    <div className="flex flex-col space-y-12 md:space-y-20 py-4 pb-16">
      
      {/* 1. Cinematic Hero HUD Section */}
      <section className="relative min-h-[40vh] flex flex-col justify-center items-center text-center space-y-6 px-4">
        {/* Futuristic glowing radar arcs in background */}
        <div className="absolute w-[500px] h-[100px] bg-cyan-500/10 rounded-full blur-[80px] -z-10"></div>
        
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="flex items-center space-x-2 px-3 py-1.5 rounded-full border border-cyan-500/20 bg-cyan-950/20 text-cyber-accent text-[9px] uppercase font-mono tracking-widest shadow-glow-cyan"
        >
          <Globe className="w-3.5 h-3.5 animate-spin-slow" />
          <span>PORTAL READY // EXTREME HIGH-FIDELITY ACTIVE</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.1 }}
          className="text-4xl md:text-6xl lg:text-7xl font-black uppercase tracking-tight text-white font-sans max-w-4xl leading-none"
        >
          {t('discover')}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="text-xs md:text-sm text-gray-400 font-sans max-w-2xl leading-relaxed"
        >
          {t('heroSubtitle')}
        </motion.p>

        {/* Autocomplete Search input bar */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="relative w-full max-w-md z-30"
        >
          <div className="glass-panel border-white/10 flex items-center p-2">
            <Search className="w-4 h-4 text-cyber-accent ml-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder={t('searchPlaceholder')}
              className="flex-1 bg-transparent text-xs text-white placeholder-gray-500 px-3 py-1 focus:outline-none"
            />
            <ChevronRight className="w-4 h-4 text-gray-500" />
          </div>

          {/* Autocomplete suggestion popups */}
          <AnimatePresence>
            {suggestions.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                className="absolute left-0 right-0 mt-2 glass-panel-glow border-cyan-500/20 overflow-hidden divide-y divide-white/5 z-40 text-left"
              >
                {suggestions.map((sug, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSuggestionClick(sug)}
                    className="w-full py-2.5 px-4 text-xs hover:bg-cyan-950/20 hover:text-cyber-accent text-gray-300 font-sans transition-colors flex items-center justify-between"
                  >
                    <span>{sug.name}</span>
                    <span className="text-[9px] font-mono text-gray-500 uppercase">{sug.subText}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* 2. Map split cockpit grid Section */}
      <section className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch">
        
        {/* Left Interactive SVG Map (3 columns width) */}
        <div className="lg:col-span-3 flex flex-col justify-between">
          <InteractiveMap 
            onSelectCity={handleSelectCity}
            onSelectRegion={setSelectedRegion}
          />
        </div>

        {/* Right Info Panels (2 columns width) */}
        <div className="lg:col-span-2 flex flex-col items-stretch h-full">
          <AnimatePresence mode="wait">
            {selectedRegion ? (
              <RegionSidebar
                key={selectedRegion.id}
                region={selectedRegion}
                onSelectCity={handleSelectCity}
                onClose={() => setSelectedRegion(null)}
              />
            ) : (
              // Default Stats screen if no region selected
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glass-panel border-white/5 p-5 flex flex-col justify-between h-full space-y-6 relative overflow-hidden"
              >
                {/* Visual lights decors */}
                <div className="absolute bottom-0 left-0 w-36 h-36 bg-cyber-accent/5 rounded-full blur-3xl pointer-events-none"></div>

                <div className="flex flex-col space-y-3">
                  <div className="flex items-center space-x-2 border-b border-white/5 pb-3">
                    <BarChart3 className="w-5 h-5 text-cyber-accent" />
                    <h3 className="text-sm font-bold uppercase tracking-wider text-white font-sans">KZ_TOURISM_CORE_TELEMETRY</h3>
                  </div>
                  <p className="text-xs text-gray-400 font-sans leading-relaxed text-left">
                    Welcome to the digital metaverse portal of the Republic of Kazakhstan. Select a region on the interactive map system to initialize data queries, reveal cities, and explore immersive 360-degree panoramas.
                  </p>
                </div>

                {/* Dashboard Stats */}
                <div className="grid grid-cols-2 gap-4 my-2">
                  <div className="glass-panel-glow border-cyan-500/10 p-4 flex flex-col space-y-1 text-left">
                    <span className="text-[8px] font-mono text-cyan-400 uppercase tracking-widest flex items-center space-x-1">
                      <Star className="w-3 h-3 text-cyan-400 mr-1" />
                      UNESCO HERITAGE
                    </span>
                    <span className="text-2xl font-black text-white font-sans">5 LANDMARKS</span>
                  </div>

                  <div className="glass-panel-purple border-purple-500/10 p-4 flex flex-col space-y-1 text-left">
                    <span className="text-[8px] font-mono text-purple-400 uppercase tracking-widest flex items-center space-x-1">
                      <Landmark className="w-3 h-3 text-purple-400 mr-1" />
                      ANNUAL TOURISTS
                    </span>
                    <span className="text-2xl font-black text-white font-sans">10M+ GUESTS</span>
                  </div>
                </div>

                <div className="border-t border-white/5 pt-4 text-[10px] text-gray-500 font-mono text-left">
                  SYSTEM STATUS: OPERATIONAL // ALL LINKS STABLE
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </section>

    </div>
  );
};
export default Home;
