import React from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Users, Landmark, Maximize2, Compass, Map, ShieldAlert } from 'lucide-react';

export const RegionSidebar = ({ region, onSelectCity, onClose }) => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language;

  if (!region) return null;

  // Custom localized title extraction
  const regionName = region.name[currentLang] || region.name.en;
  const description = region.shortInfo[currentLang] || region.shortInfo.en;

  return (
    <motion.div
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -100, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 18 }}
      className="glass-panel-purple border-cyber-purple/20 p-5 flex flex-col space-y-4 w-full md:max-w-[340px] relative overflow-hidden"
    >
      {/* Dynamic light rays decoration in background */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-cyber-purple/5 rounded-full blur-2xl pointer-events-none"></div>

      {/* Header with name and close button */}
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex items-center space-x-2">
          <Map className="w-5 h-5 text-cyber-purple" />
          <h2 className="text-lg font-bold text-white font-sans tracking-wide uppercase">{regionName}</h2>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white transition-colors p-1"
        >
          <Maximize2 className="w-4 h-4 rotate-45" />
        </button>
      </div>

      {/* Description text */}
      <p className="text-xs text-gray-300 font-sans leading-relaxed">
        {description}
      </p>

      {/* Statistics block */}
      <div className="grid grid-cols-2 gap-3">
        {/* Population */}
        <div className="glass-panel border-white/5 p-3 flex flex-col space-y-1">
          <span className="text-[9px] uppercase tracking-wider text-gray-400 font-mono flex items-center space-x-1">
            <Users className="w-3 h-3 text-cyber-purple mr-1" />
            {t('populationLabel')}
          </span>
          <span className="text-sm font-bold text-white font-sans">{region.population}</span>
        </div>

        {/* Area */}
        <div className="glass-panel border-white/5 p-3 flex flex-col space-y-1">
          <span className="text-[9px] uppercase tracking-wider text-gray-400 font-mono flex items-center space-x-1">
            <Compass className="w-3 h-3 text-cyber-accent mr-1" />
            {t('areaLabel')}
          </span>
          <span className="text-sm font-bold text-white font-sans truncate">{region.area}</span>
        </div>
      </div>

      {/* Sight Count Banner */}
      <div className="glass-panel-glow border-cyan-500/10 p-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Landmark className="w-4 h-4 text-cyber-accent" />
          <span className="text-xs text-gray-200 font-sans">{t('sightsLabel')}</span>
        </div>
        <span className="text-sm font-bold text-neon-cyan">{region.sightCount} SIGHTS</span>
      </div>

      {/* Cities list directory */}
      <div className="flex-1 flex flex-col space-y-2 pt-2">
        <span className="text-[10px] uppercase tracking-widest text-cyber-purple font-mono font-bold">
          {t('citiesLabel')}
        </span>
        
        {region.cities.length > 0 ? (
          <div className="flex flex-col space-y-2">
            {region.cities.map((cityId) => {
              // Convert lowercase ID to TitleCase for clean rendering
              const formattedName = cityId.charAt(0).toUpperCase() + cityId.slice(1);
              
              return (
                <motion.button
                  key={cityId}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onSelectCity(cityId)}
                  className="w-full py-2.5 px-4 glass-button text-left text-xs text-white font-sans font-medium flex items-center justify-between group"
                >
                  <span className="group-hover:text-cyber-accent transition-colors">
                    {formattedName}
                  </span>
                  <div className="w-2 h-2 rounded-full bg-cyber-accent animate-pulse shadow-glow-cyan"></div>
                </motion.button>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center space-x-2 text-xs text-gray-400 font-mono p-3 border border-dashed border-white/5 rounded-lg">
            <ShieldAlert className="w-4 h-4 text-cyber-purple" />
            <span>Cities database loading...</span>
          </div>
        )}
      </div>
    </motion.div>
  );
};
export default RegionSidebar;
